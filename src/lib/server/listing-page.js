import { error, redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { LISTING_FIELDS, withImage } from '$lib/server/listings.js';
import { placeForCity } from '$lib/data/places.js';
import { listingHref } from '$lib/utils.js';

export const NOT_FOUND = 'We couldn’t find that cleaner. They may no longer be listed.';

/** The listing id from /cleaner/123-kiwi-shine-cleaning[/…], or a 404. */
export function listingId(params) {
	const id = /^\d+/.exec(params.id ?? '')?.[0];
	if (!id) error(404, NOT_FOUND);
	return id;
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
	const id = listingId(params);
	const query = (columns) =>
		supabase.from('fpc_listings').select(columns).eq('id', id).eq('is_active', true).maybeSingle();
	// description comes from the profile-details migration; without it, carry on.
	let { data, error: err } = await query(`${LISTING_FIELDS}, description`);
	if (err?.code === '42703') ({ data, error: err } = await query(LISTING_FIELDS));
	if (err) console.error('listing', err.message);
	if (!data) error(404, NOT_FOUND);
	canonicalise(data, params, suffix);
	return { listing: withImage(data), place: placeForCity(data.city ?? '') ?? null };
}
