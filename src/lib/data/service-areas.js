/**
 * Where a business works: one or more regions, each either whole (the
 * default) or narrowed to chosen towns. Shared by the intake form, the server
 * and the public profile.
 *
 * Stored on an intake entry as `regions` (slugs) plus `areas` (town names):
 * a selected region with none of its towns in `areas` covers the whole region.
 * A published listing gets every covered town in `areas_served`, which is
 * what public search matches.
 */
import { formatPhone, normalisePhone } from './nz-phone.js';
import { findTown, placeKey, regions } from './regions.js';

const bySlug = new Map(regions.map((r) => [r.slug, r]));

/** Every region slug: what "All regions" stores. */
export const ALL_REGION_SLUGS = regions.map((r) => r.slug);

/** Known region slugs, in the order given, without repeats. */
export function cleanRegions(slugs = []) {
	return [...new Set([slugs].flat().map((s) => String(s ?? '').trim().toLowerCase()))].filter((s) => bySlug.has(s));
}

/** Join names as "A", "A and B", "A, B and C". */
export function listWords(items) {
	if (items.length < 2) return items.join('');
	return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/**
 * Per selected region: whole, or the chosen towns (canonical names, in the
 * region's own order). Towns outside the selected regions are dropped.
 * @returns {{ region: (typeof regions)[number], whole: boolean, towns: string[] }[]}
 */
export function coverage(regionSlugs = [], areas = []) {
	// Older names count as the town they now belong to ("Auckland" -> Central Auckland).
	const chosen = new Set((areas ?? []).map((a) => placeKey(findTown(a)?.name ?? a)));
	return cleanRegions(regionSlugs).map((slug) => {
		const region = bySlug.get(slug);
		const towns = region.towns.filter((t) => chosen.has(placeKey(t.name))).map((t) => t.name);
		return { region, whole: towns.length === 0, towns };
	});
}

/** Every region chosen, none narrowed to towns: the business works nationwide. */
export function isAllRegions(regionSlugs = [], areas = []) {
	const parts = coverage(regionSlugs, areas);
	return parts.length === regions.length && parts.every((c) => c.whole);
}

/** The chosen towns worth storing in `areas` (only those inside selected regions). */
export function chosenTowns(regionSlugs = [], areas = []) {
	return coverage(regionSlugs, areas).flatMap((c) => c.towns);
}

/** Every town covered: all of a whole region's towns, plus chosen ones. */
export function coveredTowns(regionSlugs = [], areas = []) {
	return coverage(regionSlugs, areas).flatMap((c) => (c.whole ? c.region.towns.map((t) => t.name) : c.towns));
}

/** Form field name for a town's phone number (or a region's, with regionPhoneKey). */
export const areaPhoneField = (town) => `area_phone::${town}`;

/**
 * A region's main number is kept with the town numbers, under "region:<slug>"
 * (no town name has a colon). Towns without their own number use it.
 */
export const regionPhoneKey = (slug) => `region:${slug}`;

/**
 * The number to call for a town: its own, else its region's main number.
 * @returns {{ phone: string, from: 'town' | 'region' | null }}
 */
export function phoneForTown(phones = {}, town = '', regionSlug = '') {
	if (phones[town]) return { phone: phones[town], from: 'town' };
	const main = phones[regionPhoneKey(regionSlug)];
	return main ? { phone: main, from: 'region' } : { phone: '', from: null };
}

/**
 * Optional phone numbers for covered regions and chosen towns, read from
 * `area_phone::region:<slug>` and `area_phone::<Town>` fields (or an
 * { key: phone } object). Only regions and towns still chosen are kept;
 * each number is tidied to "07 555 0101".
 * @returns {{ values: Record<string,string>, errors: Record<string,string> }}
 */
export function cleanAreaPhones(input = {}, regionSlugs = [], areas = []) {
	const towns = chosenTowns(regionSlugs, areas);
	const given = input.area_phones && typeof input.area_phones === 'object' ? input.area_phones : {};
	const values = {};
	const errors = {};
	const keys = [...cleanRegions(regionSlugs).map(regionPhoneKey), ...towns];
	for (const key of keys) {
		const raw = String(input[areaPhoneField(key)] ?? given[key] ?? '').trim();
		if (!raw) continue;
		const national = normalisePhone(raw);
		if (national) values[key] = formatPhone(national);
		else errors[areaPhoneField(key)] = 'Enter a NZ phone number, like 07 555 0101.';
	}
	return { values, errors };
}

/**
 * A short label: "Wellington region", "Wellington and Waikato regions",
 * "Lower Hutt and Upper Hutt", "Wellington region, Hamilton".
 */
export function describeCoverage(regionSlugs = [], areas = []) {
	const parts = coverage(regionSlugs, areas);
	if (parts.length === regions.length && parts.every((c) => c.whole)) return 'All regions';
	const whole = parts.filter((c) => c.whole).map((c) => c.region.name);
	const towns = parts.filter((c) => !c.whole).flatMap((c) => c.towns);
	const wholeLabel = whole.length ? `${listWords(whole)} region${whole.length > 1 ? 's' : ''}` : '';
	if (!towns.length) return wholeLabel;
	if (!wholeLabel) return listWords(towns);
	return `${wholeLabel}, ${towns.join(', ')}`;
}

/**
 * Readable "Areas served" for a profile from the stored comma list. A full
 * region collapses to "All of Wellington region"; partial regions list their
 * towns; anything not a known town (older free text) is kept as written.
 */
export function describeAreasServed(text = '') {
	const items = String(text ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	if (!items.length) return '';
	const groups = new Map();
	const other = [];
	for (const item of items) {
		const town = findTown(item);
		if (!town) {
			other.push(item);
			continue;
		}
		const g = groups.get(town.region.slug) ?? { region: town.region, towns: new Set() };
		g.towns.add(town.name);
		groups.set(town.region.slug, g);
	}
	const parts = [...groups.values()].map(({ region, towns }) =>
		towns.size === region.towns.length ? `All of ${region.name} region` : region.towns.filter((t) => towns.has(t.name)).map((t) => t.name).join(', ')
	);
	const full = [...groups.values()].filter(({ region, towns }) => towns.size === region.towns.length).length;
	if (full === regions.length && !other.length) return 'Across New Zealand';
	return [...parts, ...other].join('; ');
}
