import { PUBLIC_SUPABASE_URL } from '$env/static/public';
import { supabase } from '$lib/supabaseClient';
import { stripDiacritics } from '$lib/data/regions.js';

export const LISTING_FIELDS = `
	id,
	name,
	types,
	address_1,
	address_2,
	city,
	zip,
	website,
	email_1,
	email_2,
	phone_1,
	phone_2,
	is_active,
	is_featured,
	review_count,
	rating_ave,
	area_service,
	image_path
`;

export const REVIEW_FIELDS = `
	fpc_reviews (
		id,
		review_timestamp,
		review_text,
		author_title,
		review_id,
		review_link
	)
`;

/** Profile-only listing columns (migrations/2026-12-profile-details.sql). */
export const PROFILE_FIELDS = `
	description,
	business_type,
	free_quotes,
	areas_served,
	jobs_completed
`;

/** Reviews with the customer-review columns from the same migration. */
export const REVIEW_DETAIL_FIELDS = `
	fpc_reviews (
		id,
		review_timestamp,
		review_text,
		author_title,
		review_id,
		review_link,
		rating,
		job_title,
		service,
		suburb,
		rating_quality,
		rating_cost,
		rating_schedule,
		rating_communication
	)
`;

/** Public URL for a stored file; site paths ('/sample/x.jpg') and full URLs pass through. */
export function storageUrl(path = '') {
	if (!path) return '';
	if (path.startsWith('/') || /^https?:\/\//.test(path)) return path;
	return `${PUBLIC_SUPABASE_URL}/storage/v1/object/public/fpc_listings/${path}`;
}

export function withImage(listing) {
	return {
		...listing,
		image_url: listing.image_path
			? `${PUBLIC_SUPABASE_URL}/storage/v1/object/public/fpc_listings/${listing.image_path}`
			: ''
	};
}

/**
 * ilike patterns for a set of place names. Spaces and "+" become wildcards and
 * macrons are matched both with and without, so "Whangārei", "Whangarei" and
 * "whangarei" all find the same rows.
 */
export function placeFilter(names) {
	const patterns = new Set();
	for (const name of names) {
		for (const variant of [name, stripDiacritics(name)]) {
			const p = variant
				.toLowerCase()
				.replace(/[+\s-]+/g, '%')
				.replace(/[,()'"]/g, '%')
				.replace(/%+/g, '%');
			if (p) patterns.add(`%${p}%`);
		}
	}
	return [...patterns].map((p) => `city.ilike.${p}`).join(',');
}

/**
 * Apply place and type filters to a query. Both are OR-lists, so they're
 * combined into a single `or=(and(or(...),or(...)))` expression rather than
 * two `.or()` calls.
 */
export function applyFilters(query, { places = [], types = [] } = {}) {
	const place = places.length ? placeFilter(places) : '';
	const type = types.length ? typesFilter(types) : '';
	if (place && type) return query.or(`and(or(${place}),or(${type}))`);
	if (place) return query.or(place);
	if (type) return query.or(type);
	return query;
}

export function typesFilter(types) {
	return types
		.filter(Boolean)
		.map((t) => `types.ilike.%${t.replace(/[,()]/g, '')}%`)
		.join(',');
}
