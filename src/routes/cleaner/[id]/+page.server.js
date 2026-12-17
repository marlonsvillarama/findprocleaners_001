import { shownFaqs } from '$lib/admin/faqs.js';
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
import { placeForListing, placeHref } from '$lib/data/places.js';
import { renderMarkdown } from '$lib/data/markdown.js';
import { NOT_FOUND, canonicalise, findListing, listingKey } from '$lib/server/listing-page.js';
import { addSampleReviews, resortSample, sampleReviewsOn } from '$lib/server/sample-reviews.js';

async function getSimilar(listing, place) {
	const near = place?.name ?? listing.city;
	if (!near) return [];
	let query = supabase.from('fpc_listings').select(LISTING_FIELDS).eq('is_active', true).neq('id', listing.id);
	// Dev sample reviews: real counts are all 0, so don't filter on them there.
	if (!sampleReviewsOn()) query = query.gt('review_count', 0);
	const { data, error: err } = await applyFilters(query, { places: [near] })
		.order('rating_ave', { ascending: false, nullsFirst: false })
		.limit(3);
	if (err) console.error('similar', err.message);
	return resortSample((data ?? []).map((l) => addSampleReviews(withImage(l))), 'rating');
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
async function getListing(key) {
	const query = (columns) =>
		findListing(key, (column, value) =>
			supabase
				.from('fpc_listings')
				.select(columns)
				.eq(column, value)
				.eq('is_active', true)
				.order('review_timestamp', { referencedTable: 'fpc_reviews', ascending: false })
				.limit(60, { referencedTable: 'fpc_reviews' })
				.maybeSingle()
		);

	let { data, error: err } = await query(`${LISTING_FIELDS}, ${PROFILE_FIELDS}, ${REVIEW_DETAIL_FIELDS}`);
	if (err?.code === '42703') ({ data, error: err } = await query(`${LISTING_FIELDS}, ${REVIEW_FIELDS}`));
	if (err) console.error('listing', err.message);
	return data;
}

/** FAQs written in the CRM (listing-faqs migration). A missing column or any error: none. */
async function getFaqs(listingId) {
	const { data, error: err } = await supabase.from('fpc_listings').select('faqs').eq('id', listingId).maybeSingle();
	if (err) return [];
	return shownFaqs(data?.faqs).map(({ q, a }) => ({ q: q.trim(), a: a.trim() }));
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
	// /cleaner/kiwi-shine-cleaning by its slug; older /cleaner/123-… links redirect there.
	const data = await getListing(listingKey(params));
	if (!data) error(404, NOT_FOUND);
	canonicalise(data, params);

	const listing = addSampleReviews(withImage(data));
	listing.fpc_reviews = (listing.fpc_reviews ?? [])
		.filter((r) => r.review_text?.trim())
		.sort((a, b) => String(b.review_timestamp ?? '').localeCompare(String(a.review_timestamp ?? '')));

	// Breadcrumb: Home › Region (browsing is by region; the town only finds it).
	const found = placeForListing(listing);
	const place = found?.place ?? null;
	const crumbs = [];
	if (found) crumbs.push({ name: found.region.name, href: placeHref(found.region) });

	// Photos added in the CRM come with the listing; older ones live in fpc_listing_photos.
	const own = listing.photo_sources.map((sources, i) => ({ id: `p${i}`, url: sources.src, caption: '', sources }));
	const [photos, similar, faqs] = await Promise.all([own.length ? own : getPhotos(listing.id), getSimilar(listing, place), getFaqs(listing.id)]);

	return {
		listing,
		// "About the business" is Markdown: rendered here, so the library stays on the server.
		descriptionHtml: renderMarkdown(listing.description),
		photos,
		faqs,
		categories: categoryAverages(listing.fpc_reviews),
		crumbs,
		region: found ? { name: found.region.name, slug: found.region.slug } : null,
		similar
	};
}
