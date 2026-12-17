import { error, redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { LISTING_FIELDS, withImage } from '$lib/server/listings.js';
import { placeForListing } from '$lib/data/places.js';
import { listingHref } from '$lib/utils.js';
import { parseListingParam } from '$lib/data/listing-url.js';
import { addSampleReviews } from '$lib/server/sample-reviews.js';

export const NOT_FOUND = 'We couldn’t find that cleaner. They may no longer be listed.';

/**
 * How to find the listing from /cleaner/<param>[/…]: its slug
 * (/cleaner/kiwi-shine-cleaning), else the id at the front of an older link
 * (/cleaner/123-kiwi-shine-cleaning or /cleaner/123), which canonicalise()
 * then redirects to the slug.
 * @returns {{ slug: string, id: string | null }}
 */
export function listingKey(params) {
	const key = parseListingParam(params.id);
	if (!key) error(404, NOT_FOUND);
	return key;
}

/**
 * Run a listing query by slug, then (for an older link) by id.
 * @param {{ slug: string, id: string | null }} key
 * @param {(column: 'slug' | 'id', value: string) => PromiseLike<{ data: any, error: any }>} run
 */
export async function findListing(key, run) {
	let result = await run('slug', key.slug);
	if (!result.data && key.id) result = await run('id', key.id);
	return result;
}

/** 301 to the canonical slug when the URL's differs; suffix is e.g. '/review'. */
export function canonicalise(listing, params, suffix = '') {
	const canonical = listingHref(listing) + suffix;
	if (`/cleaner/${params.id}${suffix}` !== canonical) redirect(301, canonical);
}

/**
 * Basic listing for the pages under a profile (review, enquire): 404 when
 * unknown or inactive, 301 to the canonical slug, plus the place it's in.
 */
export async function loadListingPage(params, suffix) {
	const key = listingKey(params);
	const query = (columns) => findListing(key, (column, value) => supabase.from('fpc_listings').select(columns).eq(column, value).eq('is_active', true).maybeSingle());
	// description comes from the profile-details migration; without it, carry on.
	let { data, error: err } = await query(`${LISTING_FIELDS}, description`);
	if (err?.code === '42703') ({ data, error: err } = await query(LISTING_FIELDS));
	if (err) console.error('listing', err.message);
	if (!data) error(404, NOT_FOUND);
	canonicalise(data, params, suffix);
	// Its region (browsing is by region): "Other cleaners in Wellington".
	return { listing: addSampleReviews(withImage(data)), place: placeForListing(data)?.region ?? null };
}
