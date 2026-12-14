/**
 * "Nearest to <town>" ordering for a region's results. Pure, so tests and
 * scripts can load it (no UI or server imports).
 */
import { placeKey, regions, townNames, townsByDistance } from './regions.js';

/** The town in this region whose slug is `slug` (towns named like their region don't count). */
export function townInRegion(region, slug = '', slugOf) {
	if (!region || !slug) return null;
	return region.towns.find((t) => slugOf(t.name) === slug && slugOf(t.name) !== region.slug) ?? null;
}

/** Every town name and alias across NZ, longest first, as padded keys for whole-word matching. */
const ALL_TOWNS = regions
	.flatMap((r) => r.towns.flatMap((t) => townNames(t).map((n) => ({ key: placeKey(n), town: t }))))
	.filter((x) => x.key)
	.sort((a, b) => b.key.length - a.key.length);

const padded = (text) => ` ${placeKey(text)} `;

/**
 * How close a listing is to `town`: whether it names the town itself, and
 * the distance (km) to the nearest town it names (Infinity when it names none).
 */
export function closeness(listing, town) {
	const text = padded(`${listing.city ?? ''}, ${listing.areas_served ?? ''}`);
	const own = new Set(townNames(town).map(placeKey));
	const serves = [...own].some((k) => k && text.includes(` ${k} `));
	if (serves) return { serves, km: 0 };
	const distance = new Map(townsByDistance(town).map((t) => [t.name, t.km]));
	let km = Infinity;
	for (const { key, town: t } of ALL_TOWNS) {
		if (text.includes(` ${key} `)) km = Math.min(km, distance.get(t.name) ?? Infinity);
	}
	return { serves, km };
}

/** Featured first, then listings that name the town, then by distance, rating and name. */
export function sortNearest(rows, town) {
	return rows
		.map((row) => ({ row, ...closeness(row, town) }))
		.sort(
			(a, b) =>
				Number(Boolean(b.row.is_featured)) - Number(Boolean(a.row.is_featured)) ||
				Number(b.serves) - Number(a.serves) ||
				a.km - b.km ||
				(b.row.rating_ave ?? -1) - (a.row.rating_ave ?? -1) ||
				String(a.row.name ?? '').localeCompare(String(b.row.name ?? ''))
		)
		.map((x) => x.row);
}
