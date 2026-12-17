import { error, redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { LISTING_FIELDS, REVIEW_FIELDS, applyFilters, withImage } from '$lib/server/listings.js';
import { findServiceByPath, findService, services } from '$lib/data/services.js';
import { findPlace, nearbyRegions, placeHref, placeSlug, resolvePlace } from '$lib/data/places.js';
import { sortNearest, townInRegion } from '$lib/data/nearest.js';
import { cleanPostcode, postcodeDestination, postcodeDigits, regionSlugForPostcode } from '$lib/data/nz-postcodes.js';
import { addSampleReviews, resortSample } from '$lib/server/sample-reviews.js';

const PAGE_SIZE = 20;

/** Allowed sort keys, so the URL can't order by arbitrary columns. */
const SORTS = {
	rating: { column: 'rating_ave', ascending: false },
	reviews: { column: 'review_count', ascending: false },
	name: { column: 'name', ascending: true }
};

/** Legacy `?sort=rating_ave&order=desc` URLs map onto the new keys. `nearest` needs a town (`?near=`). */
function readSort(url, near = null) {
	const sort = (url.searchParams.get('sort') || '').toLowerCase();
	if (sort in SORTS) return sort;
	if (sort === 'nearest' && near) return sort;
	if (sort === 'rating_ave') return 'rating';
	if (sort === 'review_count') return 'reviews';
	return '';
}

/**
 * Listings that appear in search and the sitemap: every active listing.
 * (Listings are added by hand and switched on once the business has sent its
 * details, so a new one has no reviews yet and may have no website.)
 */
export function searchable(columns, options) {
	return supabase.from('fpc_listings').select(columns, options).eq('is_active', true);
}

/** `?types=a,b` (legacy links) and `?types=a&types=b` (filter form). */
function readTypes(url) {
	return [
		...new Set(
			url.searchParams
				.getAll('types')
				.flatMap((t) => t.toLowerCase().split(','))
				.map((t) => t.trim().replace(/[%,()]/g, ''))
				.filter(Boolean)
		)
	];
}

/** `?near=<town-slug>` on a region page: that town of the region, or null (anything else is ignored). */
function readNear(url, place) {
	if (place.kind !== 'region') return null;
	return townInRegion(place.region, (url.searchParams.get('near') || '').toLowerCase(), placeSlug);
}

/** `?postcode=NNNN` on a region page, kept only when the postcode belongs to that region. */
function readPostcode(url, place) {
	const code = cleanPostcode(url.searchParams.get('postcode') ?? '');
	return place.kind === 'region' && code && regionSlugForPostcode(code) === place.slug ? code : '';
}

/**
 * `?postcode=` on the nationwide page: the home search sends postcodes it
 * couldn't place here. An NZ postcode after all goes to its region; anything
 * else is shown as an error ({ code }), or null when there's no postcode.
 */
function readBadPostcode(url, place) {
	if (place.kind !== 'country' || !url.searchParams.has('postcode')) return null;
	const to = postcodeDestination(url.searchParams.get('postcode') ?? '');
	if (to.region) redirect(302, to.href);
	return { code: postcodeDigits(url.searchParams.get('postcode') ?? '') };
}

/**
 * Canonical URL for a place (+ service), keeping the query params that still
 * mean something (sort, types, page). Used for redirects from loose slugs and
 * from the legacy /search/{slug}?service= URLs.
 */
export function canonicalHref(place, service, url) {
	// Browsing is by region: a town's page is its region, with that town's cleaners first.
	if (place.kind === 'town') {
		const withNear = new URL(url);
		withNear.searchParams.set('near', place.slug);
		return canonicalHref(findPlace(place.region.slug), service, withNear);
	}
	const next = new URLSearchParams();
	// near and postcode are checked against the place when the page loads.
	for (const key of ['near', 'postcode']) {
		const v = url.searchParams.get(key);
		if (v && (place.kind === 'region' || (key === 'postcode' && place.kind === 'country'))) next.set(key, v);
	}
	const sort = readSort(url, next.has('near'));
	if (sort && sort !== 'rating') next.set('sort', sort);
	for (const t of readTypes(url)) next.append('types', t);
	const page = url.searchParams.get('page');
	if (page && page !== '1') next.set('page', page);
	const qs = next.toString();
	return `${placeHref(place, service)}${qs ? `?${qs}` : ''}`;
}

/**
 * "Nearest to <town>": rank the place's matching listings in JS (see nearest.js),
 * then load the full rows for this page in that order.
 */
async function getNearestResults({ names, types, page, near }) {
	const { data: light, error: lightError } = await applyFilters(
		searchable('id, name, city, areas_served, is_featured, rating_ave'),
		{ places: names, types }
	).limit(1000);
	if (lightError) console.error('nearest', lightError.message);
	const ranked = sortNearest(light ?? [], near);
	const from = PAGE_SIZE * (page - 1);
	const ids = ranked.slice(from, from + PAGE_SIZE).map((l) => l.id);
	if (!ids.length) return { total: ranked.length, results: [] };

	const { data, error: err } = await searchable(`${LISTING_FIELDS}, description, ${REVIEW_FIELDS}`).in('id', ids);
	if (err) console.error('nearest rows', err.message);
	const byId = new Map((data ?? []).map((l) => [l.id, l]));
	const results = ids.map((id) => byId.get(id)).filter(Boolean).map((l) => addSampleReviews(withImage(l)));
	return { total: ranked.length, results };
}

async function getResults({ names, types, sort, page, near }) {
	if (sort === 'nearest') return getNearestResults({ names, types, page, near });
	const { count, error: countError } = await applyFilters(
		searchable('id', { count: 'exact', head: true }),
		{ places: names, types }
	);
	if (countError) console.error('search count', countError.message);

	const total = count ?? 0;
	const from = PAGE_SIZE * (page - 1);
	const { column, ascending } = SORTS[sort];

	const { data, error: err } = await applyFilters(searchable(`${LISTING_FIELDS}, description, ${REVIEW_FIELDS}`), {
		places: names,
		types
	})
		.order('is_featured', { ascending: false })
		.order(column, { ascending, nullsFirst: false })
		.order('name')
		.range(from, from + PAGE_SIZE - 1);
	if (err) console.error('search results', err.message);

	// Dev only: sample reviews to look at (src/lib/server/sample-reviews.js).
	return { total, results: resortSample((data ?? []).map((l) => addSampleReviews(withImage(l))), sort) };
}

/** How many listings in this place offer each service (for the service links). */
async function getServiceCounts(names) {
	const counts = await Promise.all(
		services.map(async (s) => {
			const { count, error: err } = await applyFilters(
				searchable('id', { count: 'exact', head: true }),
				{ places: names, types: s.types }
			);
			if (err) console.error('service count', err.message);
			return { service: s, count: count ?? 0 };
		})
	);
	return counts.filter((s) => s.count > 0);
}

async function getNearbyListings(near, types) {
	if (!near.length) return [];
	const { data, error: err } = await applyFilters(searchable(`${LISTING_FIELDS}, description, ${REVIEW_FIELDS}`), {
		places: near.flatMap((p) => p.names),
		types
	})
		.order('rating_ave', { ascending: false, nullsFirst: false })
		.limit(6);
	if (err) console.error('nearby', err.message);
	return resortSample((data ?? []).map((l) => addSampleReviews(withImage(l))), 'rating');
}

/**
 * Load a results page for /cleaners/{place} or /cleaners/{place}/{service}.
 * Unknown places and services are 404s; loose slugs redirect to the canonical URL.
 */
export async function loadResults({ params, url }) {
	const place = resolvePlace(params.place);
	if (!place) error(404, 'We don’t have a page for that place yet.');

	let service = null;
	if (params.service) {
		service = findServiceByPath(params.service);
		if (!service) error(404, 'We don’t have a page for that service.');
	}

	// Legacy `?service=carpet` on a place page moves to its own path.
	const legacyService = !service && findService(url.searchParams.get('service') ?? '');
	if (place.kind === 'town' || place.slug !== params.place || legacyService || (service && service.path !== params.service)) {
		redirect(301, canonicalHref(place, service ?? legacyService ?? null, url));
	}

	const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
	const near = readNear(url, place);
	const postcode = readPostcode(url, place);
	const badPostcode = readBadPostcode(url, place);
	// With a town to be near, nearest first is the default.
	const sort = readSort(url, near) || (near ? 'nearest' : 'rating');
	const filterTypes = readTypes(url);
	// Filter checkboxes narrow the results; otherwise the page's service decides.
	const types = filterTypes.length ? filterTypes : (service?.types ?? []);

	const [{ total, results }, serviceCounts] = await Promise.all([
		getResults({ names: place.names, types, sort, page, near }),
		getServiceCounts(place.names)
	]);
	const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

	if (total > 0 && page > pageCount) {
		const next = new URL(url);
		next.searchParams.set('page', String(pageCount));
		redirect(302, `${next.pathname}${next.search}`);
	}

	// Neighbouring regions: linked at the bottom, and searched when this one has no one yet.
	const nearby = place.kind === 'region' ? nearbyRegions(place.slug) : [];
	const nearbyListings = total === 0 ? await getNearbyListings(nearby.slice(0, 3), types) : [];

	return {
		place: { name: place.name, slug: place.slug, kind: place.kind },
		region:
			place.region && place.kind === 'town'
				? { name: place.region.name, slug: place.region.slug }
				: null,
		service: service
			? { slug: service.slug, path: service.path, label: service.label, heading: service.heading ?? service.label, intro: service.intro }
			: null,
		types: filterTypes,
		activeTypes: types,
		filtered: filterTypes.length > 0,
		sort,
		near: near ? { name: near.name, slug: placeSlug(near.name) } : null,
		postcode,
		badPostcode,
		page,
		pageCount,
		pageSize: PAGE_SIZE,
		total,
		results,
		serviceCounts: serviceCounts.map((s) => ({
			path: s.service.path,
			label: s.service.label,
			count: s.count
		})),
		nearby: {
			regions: nearby.map((p) => ({ name: p.name, slug: p.slug })),
			listings: nearbyListings
		}
	};
}
