/**
 * Manual intake and outreach, on fpc_listing_drafts (source 'manual').
 * Local only: every caller sits behind the dev-only guard in
 * src/routes/admin/intake/+layout.server.js.
 *
 * Only contact details are taken from wherever the business was found.
 * Everything a listing shows publicly (description, areas, business facts)
 * is typed in from what the business itself sends.
 */
import { adminDb } from '$lib/server/admin-db.js';
import { checkContact, cleanNzbn, readiness } from '$lib/admin/intake-rules.js';
import { cleanFaqs } from '$lib/admin/faqs.js';
import { cleanReview, reviewTimestamp, reviewTotals } from '$lib/admin/reviews.js';
import { addNoteItem, cleanNoteText, editNoteItem, notePreview, readNoteItem, removeNoteItem, restoreNoteItem } from '$lib/admin/notes.js';
import { domainOf, nameKey, nameSimilarity } from '$lib/data/business-match.js';
import { normalisePhone } from '$lib/data/nz-phone.js';
import { areaPhoneField, chosenTowns, coveredTowns, describeCoverage, isAllRegions } from '$lib/data/service-areas.js';
import { typesFor } from '$lib/data/services-data.js';
import { nameSlug } from '$lib/utils.js';
import { ImageError, allowLocalLinks, deleteImage, fallbackPath, fetchImage, fetchPublic, storeImage } from '$lib/server/listing-image.js';
import { PUBLIC_SUPABASE_URL } from '$env/static/public';
import { parseVideo, youtubeThumb } from '$lib/data/video.js';

export const DRAFT_FIELDS =
	'id, source, status, name, contact_name, phone, mobile, email, website, facebook_url, nzbn, domain, street, postcode, town, region, regions, services, house_scopes, areas, area_phones, maps_url, description, business_type, free_quotes, jobs_completed, image, photos, video_url, video, faqs, notes, note_items, activity, listing_id, created_at, updated_at';

/** Thrown when the database is missing this migration: the page shows how to fix it. */
export class SetupError extends Error {}

const now = () => new Date().toISOString();
const entry = (kind, text) => ({ at: now(), kind, text });

function check(error, what) {
	if (!error) return;
	if (error.code === '42703' || error.code === 'PGRST204' || /column .* does not exist/i.test(error.message)) {
		const file = /\bmobile\b/.test(error.message) ? '2026-12-draft-mobile.sql' : /note_items/.test(error.message) ? '2026-12-draft-note-items.sql' : /contact_name/.test(error.message) ? '2026-12-draft-contact-name.sql' : /nzbn/.test(error.message) ? '2026-12-draft-nzbn.sql' : /faqs/.test(error.message) ? '2026-12-listing-faqs.sql' : /facebook_url/.test(error.message) ? '2026-12-draft-facebook.sql' : /\b(photos|video_url|video)\b/.test(error.message) ? '2026-12-listing-media.sql' : /\bimage\b/.test(error.message) ? '2026-12-listing-image.sql' : /area_phones/.test(error.message) ? '2026-12-area-phones.sql' : /regions/.test(error.message) ? '2026-12-intake-regions.sql' : '2026-12-manual-intake.sql';
		throw new SetupError(`Run supabase/migrations/${file} in the Supabase SQL editor, then reload.`);
	}
	throw new Error(`${what}: ${error.message}`);
}

export async function listDrafts() {
	const { data, error } = await adminDb().from('fpc_listing_drafts').select(DRAFT_FIELDS).order('updated_at', { ascending: false }).limit(2000);
	check(error, 'Could not load businesses');
	return data;
}

/** Throws SetupError when a migration is missing (selects every column, no rows). */
export async function checkReady() {
	const { error } = await adminDb().from('fpc_listing_drafts').select(DRAFT_FIELDS).limit(0);
	check(error, 'Could not reach the database');
}

/** One entry by id, for the business page. Throws when it doesn't exist. */
export const getEntry = (id) => getDraft(id);

async function getDraft(id) {
	const { data, error } = await adminDb().from('fpc_listing_drafts').select(DRAFT_FIELDS).eq('id', id).single();
	check(error, 'Could not find that business');
	return data;
}

async function save(id, patch, log) {
	const current = log ? await getDraft(id) : null;
	const row = { ...patch, updated_at: now() };
	if (log) row.activity = [...(current.activity ?? []), ...[log].flat()];
	const { data, error } = await adminDb().from('fpc_listing_drafts').update(row).eq('id', id).select(DRAFT_FIELDS).single();
	check(error, 'Could not save');
	return data;
}

/**
 * Businesses already in the drafts or the directory with the same phone
 * (main or a town's) or website (exact), or a similar name (near).
 * `areaPhones` ({ town: phone }) are checked too, reported on their own field.
 * The entry being edited and its own listing are left out.
 */
export async function findDuplicates({ name = '', phone = '', mobile = '', website = '', areaPhones = {}, excludeId = null, excludeListingId = null }) {
	const mine = [
		{ field: 'phone', n: normalisePhone(phone) },
		{ field: 'mobile', n: normalisePhone(mobile) },
		...Object.entries(areaPhones ?? {}).map(([town, num]) => ({ field: areaPhoneField(town), n: normalisePhone(num) }))
	].filter((x) => x.n);
	const d = domainOf(website);
	const n = nameKey(name);
	if (!mine.length && !d && n.length < 3) return { exact: [], near: [] };
	const db = adminDb();
	const [drafts, listings] = await Promise.all([
		db.from('fpc_listing_drafts').select('id, name, phone, mobile, area_phones, domain, status').limit(5000),
		db.from('fpc_listings').select('id, name, phone_1, phone_2, website').limit(5000)
	]);
	check(drafts.error, 'Could not check duplicates');
	check(listings.error, 'Could not check duplicates');
	const rows = [
		...drafts.data
			.filter((r) => r.id !== excludeId)
			.map((r) => ({ where: 'draft', id: r.id, name: r.name, status: r.status, phones: [r.phone, r.mobile, ...Object.values(r.area_phones ?? {})], domain: r.domain })),
		...listings.data.filter((r) => r.id !== excludeListingId).map((r) => ({ where: 'listing', id: r.id, name: r.name, phones: [r.phone_1, r.phone_2], domain: domainOf(r.website ?? '') }))
	];
	const exact = [];
	const near = [];
	for (const r of rows) {
		const hit = { where: r.where, id: r.id, name: r.name, status: r.status ?? null };
		const theirs = new Set(r.phones.map((x) => normalisePhone(x ?? '')).filter(Boolean));
		const same = mine.find((x) => theirs.has(x.n));
		if (same) exact.push({ ...hit, field: same.field });
		else if (d && r.domain === d) exact.push({ ...hit, field: 'website' });
		else if (n.length >= 3 && (nameKey(r.name) === n || nameSimilarity(name, r.name) >= 0.75)) near.push({ ...hit, field: 'name' });
	}
	return { exact, near: near.slice(0, 3) };
}

/** Quick-add from the intake form. Returns { draft } or { errors, values }. */
export async function addDraft(input) {
	const { values, errors, region } = checkContact(input);
	if (Object.keys(errors).length) return { errors, values };
	const dupes = await findDuplicates({ ...values, areaPhones: values.area_phones });
	if (dupes.exact.length) {
		const first = dupes.exact[0];
		return { values, errors: { [first.field]: `Already added as ${first.name}.` }, duplicate: first };
	}
	const domain = domainOf(values.website) || null;
	const at = now();
	const note = String(input.note ?? '').trim();
	const { data, error } = await adminDb()
		.from('fpc_listing_drafts')
		.insert({
			source: 'manual',
			source_key: domain ?? `manual:${crypto.randomUUID()}`,
			status: 'new',
			name: values.name,
			phone: values.phone || null,
			mobile: values.mobile || null,
			email: values.email || null,
			website: values.website || null,
			facebook_url: values.facebook_url || null,
			domain,
			town: values.town || null,
			region,
			regions: values.regions,
			areas: chosenTowns(values.regions, values.areas),
			area_phones: values.area_phones,
			services: values.services,
			house_scopes: values.house_scopes,
			maps_url: values.maps_url || null,
			description: String(input.description ?? '').trim() || null,
			notes: note || null,
			note_items: note ? [{ id: crypto.randomUUID(), text: note, at, edited_at: null }] : [],
			activity: [entry('added', 'Added'), ...(note ? [entry('note', note)] : [])],
			discovered_at: at,
			updated_at: at
		})
		.select(DRAFT_FIELDS)
		.single();
	if (error?.code === '23505') return { values, errors: { website: 'A business with this website is already in the list.' } };
	check(error, 'Could not add the business');
	return { draft: data };
}

/** Full details from the side panel. A live entry also updates its listing. */
export async function updateDraft(id, input) {
	const { values, errors, region } = checkContact(input);
	const jobs = String(input.jobs_completed ?? '').trim();
	const jobsCompleted = jobs === '' ? null : Number(jobs);
	if (jobs !== '' && (!Number.isInteger(jobsCompleted) || jobsCompleted < 0)) errors.jobs_completed = 'Enter a whole number, or leave it empty.';
	const videoUrl = String(input.video_url ?? '').trim();
	const parsedVideo = parseVideo(videoUrl, { allowLocal: allowLocalLinks() });
	if (videoUrl && !parsedVideo) errors.video_url = 'Paste a link to the video, starting with https://';
	const nzbn = cleanNzbn(input.nzbn);
	if (nzbn.error) errors.nzbn = nzbn.error;
	const faqs = cleanFaqs(input.faqs);
	Object.assign(errors, faqs.errors);
	if (Object.keys(errors).length) return { errors, values };
	const current = await getDraft(id);
	const dupes = await findDuplicates({ ...values, areaPhones: values.area_phones, excludeId: id, excludeListingId: current.listing_id });
	if (dupes.exact.length) {
		const first = dupes.exact[0];
		return { values, errors: { [first.field]: `${first.name} already has this ${first.field === 'website' ? 'website' : 'phone number'}.` } };
	}
	const patch = {
		name: values.name,
		phone: values.phone || null,
		mobile: values.mobile || null,
		email: values.email || null,
		website: values.website || null,
		facebook_url: values.facebook_url || null,
		contact_name: String(input.contact_name ?? '').trim().slice(0, 120) || null,
		nzbn: nzbn.value || null,
		domain: domainOf(values.website) || null,
		town: values.town || null,
		region,
		regions: values.regions,
		services: values.services,
		house_scopes: values.house_scopes,
		maps_url: values.maps_url || null,
		street: String(input.street ?? '').trim() || null,
		postcode: String(input.postcode ?? '').trim() || null,
		// Chosen towns narrow their region; none chosen means the whole region.
		areas: chosenTowns(values.regions, values.areas),
		area_phones: values.area_phones,
		description: String(input.description ?? '').trim() || null,
		business_type: String(input.business_type ?? '').trim() || null,
		free_quotes: input.free_quotes === 'yes' ? true : input.free_quotes === 'no' ? false : null,
		jobs_completed: jobsCompleted,
		video_url: parsedVideo ? videoUrl : null,
		video: parsedVideo ? await videoDetails(parsedVideo, current.video, id) : null,
		faqs: faqs.values
	};
	let draft = await save(id, patch, entry('updated', 'Details saved'));
	if (draft.listing_id) await writeListing(draft); // keep the listing current, live or not
	// A replaced or removed video's stored preview image goes afterwards.
	if (current.video?.poster?.key && current.video.poster.key !== patch.video?.poster?.key) await deleteImage(current.video.poster);
	return { draft };
}

/**
 * Main image: convert and store the upload, save it on the entry and, when the
 * business is live, on its listing too. The old image's files go afterwards.
 */
export async function setImage(id, file, from = '') {
	const current = await getDraft(id);
	let image;
	try {
		image = await storeImage(id, file);
	} catch (err) {
		if (err instanceof ImageError) return { errors: { image: err.message } };
		throw err;
	}
	const draft = await save(id, { image }, entry('updated', `${current.image ? 'Main image replaced' : 'Main image added'}${from ? ` from ${from}` : ''}`));
	if (draft.listing_id) await writeListing(draft); // keep the listing current, live or not
	if (current.image?.key !== image.key) await deleteImage(current.image);
	return { draft };
}

/** Main image from a pasted link: downloaded once and stored like an upload. */
export async function setImageFromUrl(id, link) {
	let fetched;
	try {
		fetched = await fetchImage(link);
	} catch (err) {
		if (err instanceof ImageError) return { errors: { image: err.message } };
		throw err;
	}
	return setImage(id, fetched.file, fetched.url.hostname.replace(/^www\./, ''));
}

export async function removeImage(id) {
	const current = await getDraft(id);
	if (!current.image) return { draft: current };
	const draft = await save(id, { image: null }, entry('updated', 'Main image removed'));
	if (draft.listing_id) await writeListing(draft); // keep the listing current, live or not
	await deleteImage(current.image);
	return { draft };
}

/**
 * { provider, id, thumb, poster? }, worked out once per link.
 * YouTube's preview comes from its id and Vimeo's from its public oEmbed.
 * TikTok's comes from its oEmbed, and any other page's from its og:image;
 * those are downloaded and stored with the listing (poster) so the profile
 * never loads a picture from the other site. A video file has none.
 * Any failure just means no preview image.
 */
async function videoDetails(video, previous, draftId) {
	if (previous?.provider === video.provider && previous?.id === video.id) return previous;
	if (video.provider === 'youtube') return { ...video, thumb: youtubeThumb(video.id) };
	if (video.provider === 'file') return { ...video, thumb: null };
	if (video.provider === 'vimeo') {
		try {
			const res = await fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(`https://vimeo.com/${video.id}`)}`, { signal: AbortSignal.timeout(4000) });
			const data = res.ok ? await res.json() : null;
			return { ...video, thumb: typeof data?.thumbnail_url === 'string' ? data.thumbnail_url : null };
		} catch {
			return { ...video, thumb: null };
		}
	}
	try {
		const imageLink = video.provider === 'tiktok' ? await tiktokThumb(video.id) : await pageImage(video.id);
		if (!imageLink) return { ...video, thumb: null };
		const { file } = await fetchImage(imageLink);
		const poster = await storeImage(draftId, file, { prefix: 'video' });
		return { ...video, thumb: `${PUBLIC_SUPABASE_URL}/storage/v1/object/public/fpc_listings/${fallbackPath(poster)}`, poster };
	} catch {
		return { ...video, thumb: null };
	}
}

async function tiktokThumb(link) {
	const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(link)}`, { signal: AbortSignal.timeout(5000) });
	const data = res.ok ? await res.json() : null;
	return typeof data?.thumbnail_url === 'string' ? data.thumbnail_url : null;
}

/** A page's og:image (or twitter:image), read from the first megabyte of its HTML. */
async function pageImage(link) {
	const { bytes, type, url } = await fetchPublic(link, { accept: 'text/html,application/xhtml+xml', maxBytes: 1_000_000, truncate: true, timeout: 5000 });
	if (type && type !== 'text/html' && type !== 'application/xhtml+xml') return null;
	const html = new TextDecoder().decode(bytes);
	for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
		const key = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
		if (key !== 'og:image' && key !== 'og:image:url' && key !== 'og:image:secure_url' && key !== 'twitter:image') continue;
		const content = /\bcontent\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
		if (!content) continue;
		const decoded = content.replace(/&amp;/g, '&').replace(/&#x2F;/gi, '/').replace(/&#47;/g, '/').trim();
		try {
			return new URL(decoded, url).href;
		} catch {}
	}
	return null;
}

export const MAX_PHOTOS = 20;

/** Save the photo list; a live listing gets it straight away. */
async function savePhotos(id, photos, text) {
	const draft = await save(id, { photos }, entry('updated', text));
	if (draft.listing_id) await writeListing(draft); // keep the listing current, live or not
	return draft;
}

/** Work photos: convert and add one upload to the end of the list. */
export async function addPhoto(id, file, from = '') {
	const current = await getDraft(id);
	const photos = current.photos ?? [];
	if (photos.length >= MAX_PHOTOS) return { errors: { photos: `Up to ${MAX_PHOTOS} photos. Remove one to add another.` } };
	let photo;
	try {
		photo = await storeImage(id, file, { prefix: 'photos' });
	} catch (err) {
		if (err instanceof ImageError) return { errors: { photos: err.message } };
		throw err;
	}
	if (photos.some((p) => p.key === photo.key)) return { draft: current };
	return { draft: await savePhotos(id, [...photos, photo], `Work photo added${from ? ` from ${from}` : ''}`) };
}

/** A work photo from a pasted link: downloaded once and stored like an upload. */
export async function addPhotoFromUrl(id, link) {
	const current = await getDraft(id);
	if ((current.photos ?? []).length >= MAX_PHOTOS) return { errors: { photos: `Up to ${MAX_PHOTOS} photos. Remove one to add another.` } };
	let fetched;
	try {
		fetched = await fetchImage(link);
	} catch (err) {
		if (err instanceof ImageError) return { errors: { photos: err.message } };
		throw err;
	}
	return addPhoto(id, fetched.file, fetched.url.hostname.replace(/^www\./, ''));
}

export async function removePhoto(id, key) {
	const current = await getDraft(id);
	const photo = (current.photos ?? []).find((p) => p.key === key);
	if (!photo) return { draft: current };
	const draft = await savePhotos(id, current.photos.filter((p) => p.key !== key), 'Work photo removed');
	await deleteImage(photo);
	return { draft };
}

/** A new photo order (drag and drop): the same photos, keys in their new order. */
export async function reorderPhotos(id, keys) {
	const current = await getDraft(id);
	const photos = current.photos ?? [];
	const byKey = new Map(photos.map((p) => [p.key, p]));
	if (keys.length !== photos.length || !keys.every((k) => byKey.has(k))) return { errors: { photos: 'The photos changed. Reload and try again.' } };
	if (keys.every((k, i) => photos[i].key === k)) return { draft: current };
	return { draft: await savePhotos(id, keys.map((k) => byKey.get(k)), 'Work photos reordered') };
}

/** Move a photo one place earlier (-1) or later (1). */
export async function movePhoto(id, key, step) {
	const current = await getDraft(id);
	const photos = [...(current.photos ?? [])];
	const from = photos.findIndex((p) => p.key === key);
	const to = from + (step < 0 ? -1 : 1);
	if (from < 0 || to < 0 || to >= photos.length) return { draft: current };
	[photos[from], photos[to]] = [photos[to], photos[from]];
	return { draft: await savePhotos(id, photos, 'Work photos reordered') };
}

/** Switch a business's listing off (kept, so switching on again reuses it). True when it was live. */
async function switchOff(d) {
	if (!d.listing_id) return false;
	const db = adminDb();
	const { data, error } = await db.from('fpc_listings').select('is_active').eq('id', d.listing_id).maybeSingle();
	check(error, 'Could not read the listing');
	if (!data?.is_active) return false;
	const { error: offError } = await db.from('fpc_listings').update({ is_active: false }).eq('id', d.listing_id);
	check(offError, 'Could not take the listing off the site');
	return true;
}

/**
 * A plain status step (outreach only; being live is a separate switch).
 * Not listing also takes a live listing off the site. Returns { draft, offline }.
 */
export async function setStatus(id, status, reason = '') {
	const words = { new: 'Moved back to To contact', contacted: 'Contacted', details_in: 'Details received', rejected: `Not listing${reason ? `: ${reason}` : ''}` };
	if (!words[status]) throw new Error('Unknown status');
	const d = await getDraft(id);
	const log = [];
	const offline = status === 'rejected' ? await switchOff(d) : false;
	if (offline) log.push(entry('hidden', 'Taken off the site'));
	log.push(entry('status', words[status]));
	return { draft: await save(id, { status }, log), offline };
}

/**
 * One status for many businesses (Listings bulk change). Not listing also
 * takes live ones off the site (listed in `offline`). Opted-out businesses are skipped.
 * @returns {Promise<{ updated: number[], offline: number[], failed: { id: number, name: string, reason: string }[] }>}
 */
export async function setStatusMany(ids, status, reason = '') {
	const updated = [];
	const offline = [];
	const failed = [];
	for (const id of ids) {
		let name = '';
		try {
			const d = await getDraft(id);
			name = d.name;
			if (d.status === 'opted_out') {
				failed.push({ id, name, reason: 'Asked not to be listed' });
				continue;
			}
			if (d.status !== status) {
				const r = await setStatus(id, status, reason);
				if (r.offline) offline.push(id);
			}
			updated.push(id);
		} catch (err) {
			failed.push({ id, name, reason: err.message });
		}
	}
	return { updated, offline, failed };
}

/**
 * The Live switch: put the listing on the site (creating it the first time)
 * or take it off. Status doesn't change. Going live needs the required
 * checklist items, and isn't possible for Not listing or opted-out businesses.
 * @returns {Promise<{ draft?: any, live?: boolean, changed?: boolean, errors?: { form: string } }>}
 */
export async function setLive(id, on) {
	const d = await getDraft(id);
	if (!on) {
		const changed = await switchOff(d);
		return { draft: changed ? await save(id, {}, entry('hidden', 'Taken off the site')) : d, live: false, changed };
	}
	if (d.status === 'opted_out') return { errors: { form: 'This business asked not to be listed.' } };
	if (d.status === 'rejected') return { errors: { form: 'This business is marked Not listing. Move it back to To contact first.' } };
	const { ready, checks } = readiness(d);
	if (!ready) return { errors: { form: `Still needed: ${checks.filter((c) => c.required && !c.done).map((c) => c.label.toLowerCase()).join(', ')}.` } };
	const listingId = await writeListing(d, { active: true });
	return { draft: await save(id, { listing_id: listingId }, entry('published', 'Put live on the site')), live: true, changed: true };
}

/**
 * The switch for many businesses (Listings bulk bar). Businesses already in
 * the requested state count as updated; `changed` lists the ones that moved,
 * for Undo.
 * @returns {Promise<{ updated: number[], changed: number[], failed: { id: number, name: string, reason: string }[] }>}
 */
export async function setLiveMany(ids, on) {
	const updated = [];
	const changed = [];
	const failed = [];
	for (const id of ids) {
		let name = '';
		try {
			name = (await getDraft(id)).name;
			const r = await setLive(id, on);
			if (r.errors) {
				failed.push({ id, name, reason: r.errors.form });
				continue;
			}
			updated.push(id);
			if (r.changed) changed.push(id);
		} catch (err) {
			failed.push({ id, name, reason: err.message });
		}
	}
	return { updated, changed, failed };
}

/** A quick note (Notes panel): kept in note_items, and logged in History. */
export async function addNote(id, text) {
	const clean = cleanNoteText(text);
	if (clean.error) return { errors: { note: clean.error } };
	const current = await getDraft(id);
	const note = { id: crypto.randomUUID(), text: clean.text, at: now(), edited_at: null };
	return { draft: await save(id, { note_items: addNoteItem(current.note_items, note) }, entry('note', clean.text)), note };
}

export async function editNote(id, noteId, text) {
	const clean = cleanNoteText(text);
	if (clean.error) return { errors: { [`note-${noteId}`]: clean.error } };
	const current = await getDraft(id);
	if (!(current.note_items ?? []).some((n) => n.id === noteId)) return { errors: { form: 'That note was already removed.' } };
	return { draft: await save(id, { note_items: editNoteItem(current.note_items, noteId, clean.text, now()) }, entry('note-edited', `Note edited: ${notePreview(clean.text)}`)) };
}

/** Remove a note; returns it so the page can offer Undo. */
export async function deleteNote(id, noteId) {
	const current = await getDraft(id);
	const note = (current.note_items ?? []).find((n) => n.id === noteId);
	if (!note) return { draft: current };
	return { draft: await save(id, { note_items: removeNoteItem(current.note_items, noteId) }, entry('note-deleted', `Note deleted: ${notePreview(note.text)}`)), note };
}

export async function restoreNote(id, raw) {
	const note = readNoteItem(raw);
	if (!note) return { errors: { form: 'Could not restore that note.' } };
	const current = await getDraft(id);
	return { draft: await save(id, { note_items: restoreNoteItem(current.note_items, note) }, entry('note-restored', `Note restored: ${notePreview(note.text)}`)) };
}

function listingRow(d) {
	const nationwide = isAllRegions(d.regions, d.areas);
	return {
		name: d.name,
		types: typesFor(d.services) || 'house cleaning service',
		address_1: d.street,
		// Based-in town, or the regions it covers ("Wellington region"); none when nationwide.
		city: d.town || (nationwide ? null : describeCoverage(d.regions, d.areas)) || null,
		zip: d.postcode,
		website: d.website,
		email_1: d.email,
		// The main phone first; a mobile alone is the first phone.
		phone_1: d.phone || d.mobile || null,
		phone_2: d.phone && d.mobile ? d.mobile : null,
		// Every covered town: what public search matches on.
		areas_served: coveredTowns(d.regions, d.areas).join(', ') || null,
		description: d.description,
		business_type: d.business_type,
		free_quotes: d.free_quotes,
		jobs_completed: d.jobs_completed,
		image: d.image ?? null,
		image_path: fallbackPath(d.image),
		photos: d.photos ?? [],
		video_url: d.video_url ?? null,
		video: d.video ?? null,
		faqs: d.faqs ?? [],
		// false is what the site shows as "Nationwide".
		area_service: !nationwide
	};
}

/**
 * A free slug for a new listing's URL (/cleaner/<slug>): the name as nameSlug
 * makes it, or "-2", "-3"… when another listing has it. The unique index on
 * fpc_listings.slug (2026-12-listing-slug.sql) is the final guard.
 */
async function uniqueSlug(name) {
	const base = nameSlug(name) || 'cleaner';
	const { data, error } = await adminDb().from('fpc_listings').select('slug').like('slug', `${base}%`).limit(1000);
	check(error, 'Could not check the listing address');
	const taken = new Set((data ?? []).map((r) => r.slug));
	if (!taken.has(base)) return base;
	for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

async function writeListing(d, { active } = {}) {
	const row = { ...listingRow(d), ...(active === undefined ? {} : { is_active: active }) };
	const db = adminDb();
	if (d.listing_id) {
		// The slug is set once, so renaming a business keeps its link; a listing without one gets one now.
		const { data: current } = await db.from('fpc_listings').select('slug').eq('id', d.listing_id).maybeSingle();
		if (current && !current.slug) row.slug = await uniqueSlug(d.name);
		const { error } = await db.from('fpc_listings').update(row).eq('id', d.listing_id);
		check(error, 'Could not update the listing');
		return d.listing_id;
	}
	const { data, error } = await db
		.from('fpc_listings')
		.insert({ ...row, slug: await uniqueSlug(d.name), is_active: active ?? false, is_featured: false, review_count: 0, rating_ave: 0 })
		.select('id')
		.single();
	check(error, 'Could not create the listing');
	return data.id;
}

// ---- Reviews: rows in fpc_reviews against the business's listing; each change saves at once ----

const REVIEW_COLUMNS = 'id, listing_id, review_text, author_title, rating, review_timestamp, review_id';
const stars = (r) => Number(r).toFixed(1).replace(/\.0$/, '');
const reviewLog = (verb, r) => `Review ${verb}: ${r.author_title} (${stars(r.rating)})`;

/** A listing's reviews, newest first. */
export async function listReviews(listingId) {
	if (!listingId) return [];
	const { data, error } = await adminDb()
		.from('fpc_reviews')
		.select(REVIEW_COLUMNS)
		.eq('listing_id', listingId)
		.order('review_timestamp', { ascending: false })
		.order('id', { ascending: false });
	check(error, 'Could not load the reviews');
	return data ?? [];
}

/** Keep the listing's review count and average in step (the public header and search sorts read them). */
async function syncReviewTotals(listingId) {
	const db = adminDb();
	const { data, error } = await db.from('fpc_reviews').select('rating').eq('listing_id', listingId);
	check(error, 'Could not count the reviews');
	const { error: e2 } = await db.from('fpc_listings').update(reviewTotals(data ?? [])).eq('id', listingId);
	check(e2, 'Could not update the rating');
}

/** One of this business's reviews, or a 400-style error. */
async function ownReview(d, reviewId) {
	if (!d.listing_id || !reviewId) return null;
	const { data, error } = await adminDb().from('fpc_reviews').select(REVIEW_COLUMNS).eq('id', reviewId).eq('listing_id', d.listing_id).maybeSingle();
	check(error, 'Could not find the review');
	return data;
}

/** Add a review. A business with no listing row yet gets one, still off the site. */
export async function addReview(id, input) {
	const { values, errors } = cleanReview(input);
	if (Object.keys(errors).length) return { errors };
	let d = await getDraft(id);
	if (!d.listing_id) {
		const listingId = await writeListing(d);
		d = await save(id, { listing_id: listingId }, entry('updated', 'Listing created to hold reviews (not on the site)'));
	}
	const row = { listing_id: d.listing_id, review_text: values.review_text, author_title: values.author_title, rating: values.rating, review_timestamp: reviewTimestamp(values.day), review_id: `crm-${crypto.randomUUID()}` };
	const { error } = await adminDb().from('fpc_reviews').insert(row);
	check(error, 'Could not add the review');
	await syncReviewTotals(d.listing_id);
	return { draft: await save(id, {}, entry('review', reviewLog('added', row))) };
}

export async function editReview(id, reviewId, input) {
	const { values, errors } = cleanReview(input);
	if (Object.keys(errors).length) return { errors };
	const d = await getDraft(id);
	const current = await ownReview(d, Number(reviewId));
	if (!current) return { errors: { form: 'That review is no longer here. Reload the page.' } };
	const patch = { review_text: values.review_text, author_title: values.author_title, rating: values.rating, review_timestamp: reviewTimestamp(values.day) };
	const { error } = await adminDb().from('fpc_reviews').update(patch).eq('id', current.id);
	check(error, 'Could not save the review');
	await syncReviewTotals(d.listing_id);
	return { draft: await save(id, {}, entry('review', reviewLog('edited', patch))) };
}

/** Delete a review; returns it so Undo can put it back. */
export async function deleteReview(id, reviewId) {
	const d = await getDraft(id);
	const current = await ownReview(d, Number(reviewId));
	if (!current) return { errors: { form: 'That review is no longer here. Reload the page.' } };
	const { error } = await adminDb().from('fpc_reviews').delete().eq('id', current.id);
	check(error, 'Could not delete the review');
	await syncReviewTotals(d.listing_id);
	const { id: _, listing_id: __, ...review } = current;
	return { draft: await save(id, {}, entry('review', reviewLog('deleted', current))), review };
}

/** Undo a delete: the same review again (a new row id). */
export async function restoreReview(id, json) {
	let r;
	try {
		r = JSON.parse(String(json ?? ''));
	} catch {
		return { errors: { form: 'Could not restore the review.' } };
	}
	const { values, errors } = cleanReview({ text: r?.review_text, author: r?.author_title, rating: r?.rating, date: String(r?.review_timestamp ?? '').slice(0, 10) });
	const d = await getDraft(id);
	if (Object.keys(errors).length || !d.listing_id) return { errors: { form: 'Could not restore the review.' } };
	const row = { listing_id: d.listing_id, review_text: values.review_text, author_title: values.author_title, rating: values.rating, review_timestamp: r.review_timestamp, review_id: String(r.review_id || `crm-${crypto.randomUUID()}`) };
	const { error } = await adminDb().from('fpc_reviews').insert(row);
	check(error, 'Could not restore the review');
	await syncReviewTotals(d.listing_id);
	return { draft: await save(id, {}, entry('review', reviewLog('restored', row))) };
}

/** Asked not to be listed: hide any listing and add them to the do-not-list. */
export async function optOut(id) {
	const d = await getDraft(id);
	const db = adminDb();
	if (d.listing_id) {
		const { error } = await db.from('fpc_listings').update({ is_active: false }).eq('id', d.listing_id);
		check(error, 'Could not hide the listing');
	}
	const phone = normalisePhone(d.phone ?? '');
	for (const row of [d.domain && { domain: d.domain, reason: 'Asked not to be listed' }, phone && { phone, reason: 'Asked not to be listed' }].filter(Boolean)) {
		const { error } = await db.from('fpc_do_not_list').insert(row);
		if (error && error.code !== '23505') check(error, 'Could not update the do-not-list');
	}
	return save(id, { status: 'opted_out' }, entry('status', 'Asked not to be listed (added to the do-not-list)'));
}

/** Remove an entry that never went live (Undo after adding, or a mistake). */
export async function removeDraft(id) {
	const d = await getDraft(id);
	if (d.listing_id) return { errors: { form: 'This business has a listing. Hide it instead.' } };
	const { error } = await adminDb().from('fpc_listing_drafts').delete().eq('id', id);
	check(error, 'Could not remove');
	return { removed: d };
}
