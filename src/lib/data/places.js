/**
 * The hard-coded registry of places the site serves pages for: the country,
 * its regions and their towns (from regions.js). Anything else is a 404, so
 * search engines never see made-up place pages.
 *
 * A town with the same name as its region (Auckland, Wellington, Nelson,
 * Gisborne) shares the region's page instead of getting a near-duplicate.
 */
import {
	COUNTRY,
	distanceKm,
	NATIONWIDE,
	placeKey,
	regions,
	stripDiacritics,
	townNames
} from './regions.js';

/** URL slug for a place name: "Palmerston North" -> "palmerston-north", "Whangārei" -> "whangarei". */
export function placeSlug(name = '') {
	return stripDiacritics(name)
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/**
 * @typedef {{ kind: 'country' | 'region' | 'town', slug: string, name: string,
 *   region: (typeof regions)[number] | null, names: string[] }} Place
 * `names` are the `city` values matched in the database (empty = everywhere).
 * A town matches its aliases too ("Manukau" rows show on South Auckland),
 * except one that is the region's own name, which stays with the region.
 */

/** @type {Place} */
export const country = {
	kind: 'country',
	slug: NATIONWIDE,
	name: COUNTRY.name,
	region: null,
	names: []
};

/** @type {Place[]} */
export const regionPlaces = regions.map((r) => ({
	kind: 'region',
	slug: r.slug,
	name: r.name,
	region: r,
	names: [...new Set([r.name, ...r.towns.flatMap(townNames)])]
}));

/** @type {Place[]} */
export const townPlaces = regions.flatMap((r) =>
	r.towns
		.filter((t) => placeSlug(t.name) !== r.slug)
		.map((t) => ({
			kind: 'town',
			slug: placeSlug(t.name),
			name: t.name,
			region: r,
			names: townNames(t).filter((n) => n === t.name || placeKey(n) !== placeKey(r.name))
		}))
);

/** @type {Place[]} */
export const places = [country, ...regionPlaces, ...townPlaces];

const bySlug = new Map(places.map((p) => [p.slug, p]));

/**
 * Name lookup: region names first, then towns, then town aliases (old links
 * like /cleaners/manukau resolve to South Auckland). A region-named town maps
 * to its region.
 */
const byKey = new Map();
for (const p of regionPlaces) byKey.set(placeKey(p.name), p);
for (const pass of ['name', 'alias']) {
	for (const r of regions) {
		for (const t of r.towns) {
			const target = bySlug.get(placeSlug(t.name)) ?? bySlug.get(r.slug);
			for (const n of pass === 'name' ? [t.name] : (t.aliases ?? [])) {
				const key = placeKey(n);
				if (!byKey.has(key)) byKey.set(key, target);
			}
		}
	}
}
byKey.set(placeKey(COUNTRY.name), country);

/** Place for an exact, canonical slug. */
export function findPlace(slug = '') {
	return bySlug.get(slug) ?? null;
}

/**
 * Place for a loose slug or name, e.g. legacy "palmerston+north", "Whangārei"
 * or "PALMERSTON-NORTH". Callers redirect to the canonical slug.
 */
export function resolvePlace(value = '') {
	let text = value;
	try {
		text = decodeURIComponent(value);
	} catch {
		/* keep the raw value */
	}
	return (
		bySlug.get(text) ??
		bySlug.get(placeSlug(text)) ??
		byKey.get(placeKey(text.replace(/[+_-]+/g, ' '))) ??
		null
	);
}

/** The place page a database `city` value belongs to (a town or region), if any. */
export function placeForCity(city = '') {
	return byKey.get(placeKey(city)) ?? null;
}

/**
 * The place a listing belongs to, for its breadcrumb and links. Tries:
 * its based-in town or region (`city`); then `city` read as coverage, as the
 * CRM writes it for whole regions ("Wellington region", "Wellington and
 * Nelson regions": the first region); then the region of the first known
 * town it serves. Null when nationwide or unknown.
 * `place` is the town when it's based in one, otherwise the region.
 * @param {{ city?: string | null, areas_served?: string | null }} listing
 * @returns {{ place: Place, region: Place } | null}
 */
export function placeForListing({ city = '', areas_served = '' } = {}) {
	const regionOf = (p) => bySlug.get(p.region.slug);
	const own = placeForCity(city ?? '');
	if (own && own.kind !== 'country') return { place: own, region: regionOf(own) };
	for (const part of String(city ?? '').split(/\s*,\s*|\s+and\s+/i)) {
		const p = byKey.get(placeKey(part.replace(/\s+regions?\s*$/i, '')));
		if (p?.kind === 'region') return { place: p, region: p };
	}
	for (const town of String(areas_served ?? '').split(',')) {
		const p = byKey.get(placeKey(town));
		if (p && p.kind !== 'country') return { place: regionOf(p), region: regionOf(p) };
	}
	return null;
}

/** URL of a place page, optionally narrowed to a service. */
export function placeHref(place, service = null) {
	const slug = typeof place === 'string' ? place : place.slug;
	return `/cleaners/${slug}${service ? `/${service.path}` : ''}`;
}

/**
 * A region's results page for someone who gave their town or postcode:
 * `?near=<town>` lists the cleaners serving that town first.
 */
export function regionHref(regionSlug, { near = '', postcode = '' } = {}) {
	const q = new URLSearchParams();
	if (near) q.set('near', near);
	if (postcode) q.set('postcode', postcode);
	const qs = q.toString();
	return `/cleaners/${regionSlug}${qs ? `?${qs}` : ''}`;
}

/**
 * Regions nearest to a region, by the shortest distance between any of their
 * towns (so neighbours across a border come first): "Nearby regions".
 */
export function nearbyRegions(regionSlug, limit = 6) {
	const from = regions.find((r) => r.slug === regionSlug);
	if (!from) return [];
	return regions
		.filter((r) => r !== from)
		.map((r) => ({ r, km: Math.min(...from.towns.flatMap((a) => r.towns.map((b) => distanceKm(a, b)))) }))
		.sort((a, b) => a.km - b.km)
		.slice(0, limit)
		.map(({ r }) => bySlug.get(r.slug));
}
