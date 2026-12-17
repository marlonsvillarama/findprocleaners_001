/**
 * Main image for a listing: one upload, converted the way @sveltejs/enhanced-img
 * converts build-time images (same engine, sharp) so the site can serve it as
 * <picture> with AVIF and WebP sources and a JPEG or PNG fallback.
 *
 * enhanced-img itself only handles images that exist at build time; these
 * arrive later through the CRM, so they're converted here, at upload.
 *
 * Local only: called from the CRM actions, which 404 outside the dev server.
 * sharp is loaded on demand so the production server never loads it.
 */
import { createHash } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { adminDb } from '$lib/server/admin-db.js';
import { checkImageUrl, isPrivateIp } from '$lib/server/image-url.js';

export const BUCKET = 'fpc_listings';
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

/**
 * Widths per kind of image.
 * main: the 112px and 256px search card squares, and the profile's row above
 *   the photos (150px tall, as wide as the image's shape needs: up to 2x for a wide logo).
 * photos: a 56px result thumbnail at 2x, and the 100px-tall profile strip tile (about 134px wide) at 1x and 2x.
 */
export const KINDS = {
	main: [128, 256, 384, 512, 768, 1024],
	photos: [128, 384, 768],
	// A video's preview image: the 56px search thumbnail at 2x and the profile tile.
	video: [128, 384]
};
const TYPES = { avif: 'image/avif', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png' };

export class ImageError extends Error {}

/**
 * Read any image sharp understands and return the files to store.
 * @param {Uint8Array} input
 * @returns {Promise<{ widths: number[], fallback: 'jpg'|'png', width: number, height: number, files: { name: string, body: Buffer, type: string }[] }>}
 */
export async function convert(input, WIDTHS = KINDS.main) {
	// The CRM only runs on the dev server; this also keeps sharp out of the production build.
	if (!dev) throw new ImageError('Images can only be processed on the dev server.');
	const { default: sharp } = await import('sharp');
	// First frame only (animated GIF/WebP), upright per its EXIF orientation.
	const base = () => sharp(input, { animated: false, failOn: 'error', limitInputPixels: 50_000_000 }).rotate();

	let meta, stats;
	try {
		// Size after rotation: render once at full size to read it.
		const { info } = await base().toBuffer({ resolveWithObject: true });
		meta = info;
		stats = await base().stats();
	} catch {
		throw new ImageError("Couldn't read this image. Save it as JPEG or PNG and try again.");
	}

	const fallback = stats.isOpaque ? 'jpg' : 'png';
	const largest = Math.min(meta.width, WIDTHS.at(-1));
	// Never upscale: keep the widths the image can fill, plus its own width when smaller.
	const widths = [...new Set([...WIDTHS.filter((w) => w < largest), largest])];

	const files = [];
	let height = 0;
	for (const w of widths) {
		const resized = () => base().resize({ width: w, withoutEnlargement: true });
		const outputs = {
			avif: resized().avif({ quality: 55 }),
			webp: resized().webp({ quality: 78 }),
			[fallback]: fallback === 'jpg' ? resized().flatten({ background: '#ffffff' }).jpeg({ quality: 80, mozjpeg: true }) : resized().png({ compressionLevel: 9, palette: false })
		};
		for (const [ext, pipeline] of Object.entries(outputs)) {
			const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
			if (w === largest) height = info.height;
			files.push({ name: `${w}.${ext}`, body: data, type: TYPES[ext] });
		}
	}
	return { widths, fallback, width: largest, height, files };
}

/**
 * Convert and store an upload for a draft.
 * @param {number} draftId
 * @param {File} file
 * @param {{ prefix?: 'main' | 'photos' | 'video' }} [options]
 * @returns {Promise<{ key: string, widths: number[], fallback: string, width: number, height: number }>}
 */
export async function storeImage(draftId, file, { prefix = 'main' } = {}) {
	if (!file || typeof file === 'string' || !file.size) throw new ImageError('Choose an image to upload.');
	if (file.size > MAX_UPLOAD_BYTES) throw new ImageError('This image is over 15 MB. Choose a smaller one.');

	const input = new Uint8Array(await file.arrayBuffer());
	const { files, ...image } = await convert(input, KINDS[prefix]);
	const hash = createHash('sha256').update(input).digest('hex').slice(0, 10);
	const key = `${prefix}/${draftId}-${hash}`;

	const storage = adminDb().storage.from(BUCKET);
	for (const f of files) {
		const { error } = await storage.upload(`${key}/${f.name}`, f.body, { contentType: f.type, upsert: true, cacheControl: '31536000' });
		if (error) {
			if (/bucket not found/i.test(error.message)) throw new ImageError('The image bucket is missing. Run supabase/migrations/2026-12-listing-image.sql, then try again.');
			throw new Error(`Could not store the image: ${error.message}`);
		}
	}
	return { key, ...image };
}

const LINK_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;
const loadFailed = (why) => new ImageError(`Could not load the image from that link (${why}). Check the link, or download it and upload the file.`);
/** Local links are allowed only on the dev server with FPC_ALLOW_LOCAL_IMAGE_URLS=1 (for tests). */
export const allowLocalLinks = () => dev && env.FPC_ALLOW_LOCAL_IMAGE_URLS === '1';

/** A link's host must resolve only to public addresses (unless local links are allowed for testing). */
async function checkHost(url, allowLocal) {
	if (allowLocal) return;
	let addresses;
	try {
		addresses = await lookup(url.hostname.replace(/^\[|\]$/g, ''), { all: true, verbatim: true });
	} catch {
		throw loadFailed('the website could not be found');
	}
	if (!addresses.length || addresses.some((a) => isPrivateIp(a.address))) throw new ImageError('Use a link to an image on a public website.');
}

/**
 * Fetch a public link: http(s) only, every redirect checked, a time limit and
 * a size limit. `truncate` keeps the first maxBytes instead of refusing more
 * (for reading a page's head). Throws ImageError with a message for people.
 * @returns {Promise<{ bytes: Uint8Array, type: string, url: URL }>}
 */
export async function fetchPublic(raw, { accept = '*/*', maxBytes = MAX_UPLOAD_BYTES, timeout = LINK_TIMEOUT_MS, truncate = false, check = (type) => null } = {}) {
	const allowLocal = allowLocalLinks();
	const checked = checkImageUrl(raw, { allowLocal });
	if ('error' in checked) throw new ImageError(checked.error);
	let url = checked.url;
	const signal = AbortSignal.timeout(timeout);
	let res;
	try {
		for (let hop = 0; ; hop++) {
			await checkHost(url, allowLocal);
			res = await fetch(url, { redirect: 'manual', signal, headers: { accept, 'user-agent': 'Mozilla/5.0 (compatible; FindProCleaners link check)' } });
			if (res.status < 300 || res.status >= 400) break;
			const next = res.headers.get('location');
			if (!next || hop >= MAX_REDIRECTS) throw loadFailed('too many redirects');
			const again = checkImageUrl(new URL(next, url).href, { allowLocal });
			if ('error' in again) throw new ImageError(again.error);
			url = again.url;
		}
	} catch (err) {
		if (err instanceof ImageError) throw err;
		throw loadFailed(err?.name === 'TimeoutError' ? 'it took too long' : 'the website did not answer');
	}
	if (!res.ok) throw loadFailed(String(res.status));
	const type = (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
	const refusal = check(type);
	if (refusal) {
		await res.body?.cancel();
		throw new ImageError(refusal);
	}
	if (!truncate && Number(res.headers.get('content-length')) > maxBytes) {
		await res.body?.cancel();
		throw new ImageError('This image is over 15 MB. Choose a smaller one.');
	}
	const chunks = [];
	let size = 0;
	try {
		for await (const chunk of res.body) {
			if (size + chunk.byteLength > maxBytes) {
				if (!truncate) throw new ImageError('This image is over 15 MB. Choose a smaller one.');
				chunks.push(chunk.subarray(0, maxBytes - size));
				size = maxBytes;
				break;
			}
			size += chunk.byteLength;
			chunks.push(chunk);
		}
	} catch (err) {
		if (err instanceof ImageError) throw err;
		throw loadFailed(err?.name === 'TimeoutError' ? 'it took too long' : 'the download stopped');
	} finally {
		if (truncate) res.body?.cancel().catch(() => {});
	}
	if (!size) throw loadFailed('it was empty');
	const bytes = new Uint8Array(size);
	let at = 0;
	for (const c of chunks) {
		bytes.set(c, at);
		at += c.byteLength;
	}
	return { bytes, type, url };
}

/**
 * Download an image from a pasted link, as a File for storeImage.
 * Public http(s) only, every redirect checked, 10 seconds and 15 MB at most.
 * @returns {Promise<{ file: File, url: URL }>}
 */
export async function fetchImage(raw) {
	const { bytes, type, url } = await fetchPublic(raw, {
		accept: 'image/avif,image/webp,image/*;q=0.9,*/*;q=0.5',
		check: (t) =>
			t === 'text/html' || t === 'application/xhtml+xml'
				? 'That link opens a page, not an image. Right-click the image and choose Copy image address.'
				: t && !t.startsWith('image/') && t !== 'application/octet-stream' && t !== 'binary/octet-stream'
					? "That link isn't an image. Right-click the image and choose Copy image address."
					: null
	});
	const name = decodeURIComponent(url.pathname.split('/').pop() || 'image');
	return { file: new File([bytes], name, { type: type || 'application/octet-stream' }), url };
}

/** Delete a stored image's files. Quietly does nothing for an empty or foreign key. */
export async function deleteImage(image) {
	const key = image?.key;
	if (!key || !/^(main|photos|video)\/\d+-[0-9a-f]+$/.test(key)) return;
	const storage = adminDb().storage.from(BUCKET);
	const { data } = await storage.list(key, { limit: 100 });
	const paths = (data ?? []).map((f) => `${key}/${f.name}`);
	if (paths.length) await storage.remove(paths);
}

/** The largest fallback file: what fpc_listings.image_path points at. */
export const fallbackPath = (image) => (image?.key ? `${image.key}/${image.width}.${image.fallback}` : null);
