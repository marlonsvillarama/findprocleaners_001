import { error, redirect } from '@sveltejs/kit';
import { supabase } from '$lib/supabaseClient';
import { LISTING_FIELDS, REVIEW_FIELDS, applyFilters, withImage } from '$lib/server/listings.js';
import { findServiceByPath, findService, services } from '$lib/data/services.js';
import { nearbyPlaces, placeHref, resolvePlace } from '$lib/data/places.js';

const PAGE_SIZE = 20;

/** Allowed sort keys, so the URL can't order by arbitrary columns. */
const SORTS = {
	rating: { column: 'rating_ave', ascending: false },
	reviews: { column: 'review_count', ascending: false },
	name: { column: 'name', ascending: true }
};

/** Legacy `?sort=rating_ave&order=desc` URLs map onto the new keys. */
function readSort(url) {
	const sort = (url.searchParams.get('sort') || '').toLowerCase();
	if (sort in SORTS) return sort;
	if (sort === 'rating_ave') return 'rating';
	if (sort === 'review_count') return 'reviews';
	return '';
}

/** Listings that appear in search: active, with a website and at least one review. */
export function searchable(columns, options) {
	return supabase
		.from('fpc_listings')
		.select(columns, options)
		.eq('is_active', true)
		.not('website', 'is', null)
		.gt('review_count', 0);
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

/**
 * Canonical URL for a place (+ service), keeping the query params that still
 * mean something (sort, types, page). Used for redirects from loose slugs and
 * from the legacy /search/{slug}?service= URLs.
 */
export function canonicalHref(place, service, url) {
	const next = new URLSearchParams();
	const sort = readSort(url);
	if (sort && sort !== 'rating') next.set('sort', sort);
	for (const t of readTypes(url)) next.append('types', t);
	const page = url.searchParams.get('page');
	if (page && page !== '1') next.set('page', page);
	const qs = next.toString();
	return `${placeHref(place, service)}${qs ? `?${qs}` : ''}`;
}

async function getResults({ names, types, sort, page }) {
	const { count, error: countError } = await applyFilters(
		searchable('id', { count: 'exact', head: true }),
		{ places: names, types }
	);
	if (countError) console.error('search count', countError.message);

	const total = count ?? 0;
	const from = PAGE_SIZE * (page - 1);
	const { column, ascending } = SORTS[sort];

	const { data, error: err } = await applyFilters(searchable(`${LISTING_FIELDS}, ${REVIEW_FIELDS}`), {
		places: names,
		types
	})
		.order('is_featured', { ascending: false })
		.order(column, { ascending, nullsFirst: false })
		.order('name')
		.range(from, from + PAGE_SIZE - 1);
	if (err) console.error('search results', err.message);

	return { total, results: (data ?? []).map(withImage) };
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

async function getNearbyListings(towns, types) {
	if (!towns.length) return [];
	const { data, error: err } = await applyFilters(searchable(`${LISTING_FIELDS}, ${REVIEW_FIELDS}`), {
		places: towns.flatMap((t) => t.names),
		types
	})
		.order('rating_ave', { ascending: false, nullsFirst: false })
		.limit(6);
	if (err) console.error('nearby', err.message);
	return (data ?? []).map(withImage);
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
	if (place.slug !== params.place || legacyService || (service && service.path !== params.service)) {
		redirect(301, canonicalHref(place, service ?? legacyService ?? null, url));
	}

	const page = Math.max(1, parseInt(url.searchParams.get('page') || '1', 10) || 1);
	const sort = readSort(url) || 'rating';
	const filterTypes = readTypes(url);
	// Filter checkboxes narrow the results; otherwise the page's service decides.
	const types = filterTypes.length ? filterTypes : (service?.types ?? []);

	const [{ total, results }, serviceCounts] = await Promise.all([
		getResults({ names: place.names, types, sort, page }),
		getServiceCounts(place.names)
	]);
	const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

	if (total > 0 && page > pageCount) {
		const next = new URL(url);
		next.searchParams.set('page', String(pageCount));
		redirect(302, `${next.pathname}${next.search}`);
	}

	const nearby = nearbyPlaces(place);
	const nearbyListings = total === 0 ? await getNearbyListings(nearby.slice(0, 8), types) : [];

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
			towns: nearby.map((p) => ({ name: p.name, slug: p.slug })),
			listings: nearbyListings
		}
	};
}
