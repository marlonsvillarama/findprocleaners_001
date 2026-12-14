import { PUBLIC_SUPABASE_URL } from '$env/static/public';

/**
 * srcsets for a listing's converted main image (src/lib/server/listing-image.js),
 * the same set enhanced-img builds for build-time images: AVIF, WebP and a JPEG
 * or PNG fallback. Shared by the site (withImage) and the CRM preview.
 * @param {{ key: string, widths: number[], fallback: string, width: number, height: number } | null | undefined} image
 */
export function imageSources(image) {
	if (!image?.key || !image.widths?.length) return null;
	const url = (file) => `${PUBLIC_SUPABASE_URL}/storage/v1/object/public/fpc_listings/${image.key}/${file}`;
	const set = (ext) => image.widths.map((w) => `${url(`${w}.${ext}`)} ${w}w`).join(', ');
	return {
		avif: set('avif'),
		webp: set('webp'),
		fallback: set(image.fallback),
		src: url(`${image.width}.${image.fallback}`),
		width: image.width,
		height: image.height
	};
}
