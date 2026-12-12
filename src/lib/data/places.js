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
	NATIONWIDE,
	nearbyTowns,
	placeKey,
	regions,
	stripDiacritics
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
	names: r.towns.map((t) => t.name)
}));

/** @type {Place[]} */
export const townPlaces = regions.flatMap((r) =>
	r.towns
		.filter((t) => placeSlug(t.name) !== r.slug)
		.map((t) => ({ kind: 'town', slug: placeSlug(t.name), name: t.name, region: r, names: [t.name] }))
);

/** @type {Place[]} */
export const places = [country, ...regionPlaces, ...townPlaces];

const bySlug = new Map(places.map((p) => [p.slug, p]));

/** Name lookup: region names first, then towns (a region-named town maps to its region). */
const byKey = new Map();
for (const p of regionPlaces) byKey.set(placeKey(p.name), p);
for (const r of regions) {
	for (const t of r.towns) {
		const key = placeKey(t.name);
		if (!byKey.has(key)) byKey.set(key, bySlug.get(placeSlug(t.name)) ?? bySlug.get(r.slug));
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

/** URL of a place page, optionally narrowed to a service. */
export function placeHref(place, service = null) {
	const slug = typeof place === 'string' ? place : place.slug;
	return `/cleaners/${slug}${service ? `/${service.path}` : ''}`;
}

/** Towns to suggest from a place: the same region's towns, then the nearest ones. */
export function nearbyPlaces(place, limit = 10) {
	if (place.kind === 'country') return [];
	const candidates = [
		...(place.region?.towns ?? []),
		...(place.kind === 'town' ? nearbyTowns(place.name, 8) : [])
	];
	const out = [];
	for (const t of candidates) {
		const p = byKey.get(placeKey(t.name));
		if (p && p.slug !== place.slug && !out.includes(p)) out.push(p);
	}
	return out.slice(0, limit);
}
