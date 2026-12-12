import { error } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import {
	LISTING_FIELDS,
	PROFILE_FIELDS,
	REVIEW_FIELDS,
	REVIEW_DETAIL_FIELDS,
	applyFilters,
	storageUrl,
	withImage
} from '$lib/server/listings.js';
import { placeForCity, placeHref } from '$lib/data/places.js';
import { NOT_FOUND, canonicalise, listingId } from '$lib/server/listing-page.js';

async function getSimilar(listing) {
	if (!listing.city) return [];
	const { data, error: err } = await applyFilters(
		supabase
			.from('fpc_listings')
			.select(LISTING_FIELDS)
			.eq('is_active', true)
			.neq('id', listing.id)
			.gt('review_count', 0),
		{ places: [listing.city] }
	)
		.order('rating_ave', { ascending: false, nullsFirst: false })
		.limit(3);
	if (err) console.error('similar', err.message);
	return (data ?? []).map(withImage);
}

/** Review categories, in display order. */
const CATEGORIES = [
	{ key: 'rating_quality', label: 'Quality of work', hint: 'The standard of the cleaning' },
	{ key: 'rating_cost', label: 'Cost', hint: 'How well they kept to the quoted price' },
	{ key: 'rating_schedule', label: 'Schedule', hint: 'How well they kept to the agreed time' },
	{ key: 'rating_communication', label: 'Communication', hint: 'Responsiveness and professionalism' }
];

/**
 * The listing with its profile details and newest reviews. Falls back to the
 * basic columns when the profile-details migration hasn't been run yet
 * (Postgres 42703: undefined column), so the page never 404s because of it.
 */
async function getListing(id) {
	const query = (columns) =>
		supabase
			.from('fpc_listings')
			.select(columns)
			.eq('id', id)
			.eq('is_active', true)
			.order('review_timestamp', { referencedTable: 'fpc_reviews', ascending: false })
			.limit(60, { referencedTable: 'fpc_reviews' })
			.maybeSingle();

	let { data, error: err } = await query(`${LISTING_FIELDS}, ${PROFILE_FIELDS}, ${REVIEW_DETAIL_FIELDS}`);
	if (err?.code === '42703') ({ data, error: err } = await query(`${LISTING_FIELDS}, ${REVIEW_FIELDS}`));
	if (err) console.error('listing', err.message);
	return data;
}

async function getPhotos(listingId) {
	const { data, error: err } = await supabase
		.from('fpc_listing_photos')
		.select('id, path, caption')
		.eq('listing_id', listingId)
		.order('sort', { ascending: true })
		.limit(20);
	// Missing table (migration not run) or any other error: no gallery.
	if (err) return [];
	return (data ?? []).map((p) => ({ id: p.id, url: storageUrl(p.path), caption: p.caption ?? '' }));
}

/** Average of each category over the reviews that rated it; empty when none did. */
function categoryAverages(reviews) {
	return CATEGORIES.map((c) => {
		const values = reviews.map((r) => r[c.key]).filter((v) => typeof v === 'number' && v > 0);
		if (!values.length) return null;
		return { ...c, key: undefined, value: values.reduce((a, b) => a + b, 0) / values.length };
	}).filter(Boolean);
}

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	// /cleaner/123-kiwi-shine-cleaning: the leading number is the id, the rest is for people and search engines.
	const data = await getListing(listingId(params));
	if (!data) error(404, NOT_FOUND);
	canonicalise(data, params);

	const listing = withImage(data);
	listing.fpc_reviews = (listing.fpc_reviews ?? [])
		.filter((r) => r.review_text?.trim())
		.sort((a, b) => String(b.review_timestamp ?? '').localeCompare(String(a.review_timestamp ?? '')));

	// Breadcrumb: Home › Region › Town, from the hard-coded place registry.
	const place = placeForCity(listing.city ?? '');
	const crumbs = [];
	if (place?.region) crumbs.push({ name: place.region.name, href: placeHref(place.region.slug) });
	if (place?.kind === 'town') crumbs.push({ name: place.name, href: placeHref(place) });

	const [photos, similar] = await Promise.all([getPhotos(listing.id), getSimilar(listing)]);

	return {
		listing,
		photos,
		categories: categoryAverages(listing.fpc_reviews),
		crumbs,
		region: place?.region ? { name: place.region.name, slug: place.region.slug } : null,
		similar
	};
}
