/**
 * The Listings filter, shared by the table and the business page (so Previous
 * and Next walk the same list): status from ?status= (older ?tab= links too),
 * region from ?region=, on the site or not from ?site=, the ?q= search, and
 * A to Z by name.
 */
import { SITE_FILTERS, TABS, isLive, tabOf } from '$lib/admin/intake-rules.js';
import { placeForListing } from '$lib/data/places.js';
import { regions } from '$lib/data/regions.js';
import { describeCoverage } from '$lib/data/service-areas.js';

/** The Status filter: a tab key, or 'all' (older ?status=approved / hidden links too). */
export function statusKeyOf(params) {
	const v = params.get('status') ?? params.get('tab');
	return TABS.some((t) => t.key === v) ? v : 'all';
}

/** The On the site filter: 'live', 'off', or 'any'. */
export function siteKeyOf(params) {
	const v = params.get('site');
	return SITE_FILTERS.some((t) => t.key === v) ? v : 'any';
}

/** The Region filter: a region slug, or 'all'. */
export function regionKeyOf(params) {
	const v = params.get('region');
	return regions.some((r) => r.slug === v) ? v : 'all';
}

/** Regions a business works in: its chosen regions (an older entry: its one region). */
export const regionsOf = (d) => (d.regions?.length ? d.regions : [d.region].filter(Boolean));

/** An older listing with no intake entry: the region its town is in, or null. */
export const listingRegionOf = (l) => placeForListing({ city: l.city ?? '' })?.region?.slug ?? null;

/** "Wellington region", "Lower Hutt and Upper Hutt", or an older entry's town. */
export const placeOf = (d) => describeCoverage(d.regions?.length ? d.regions : [d.region].filter(Boolean), d.areas) || d.town || 'No region';

/** What the search box matches against. */
export const draftText = (d) => `${d.name} ${d.phone ?? ''} ${Object.values(d.area_phones ?? {}).join(' ')} ${d.email ?? ''} ${d.website ?? ''} ${placeOf(d)}`;

const collator = new Intl.Collator('en-NZ', { sensitivity: 'base', numeric: true });
/** A to Z, case and macrons ignored, numbers in order. */
export const byName = (a, b) => collator.compare(a.name ?? '', b.name ?? '');

/**
 * Entries in the filter, sorted by name.
 * @param {any[]} drafts
 * @param {URLSearchParams} params
 * @param {Map<number, boolean>} activeById listing id -> is_active
 */
export function filterDrafts(drafts, params, activeById) {
	const statusKey = statusKeyOf(params);
	const siteKey = siteKeyOf(params);
	const regionKey = regionKeyOf(params);
	const term = (params.get('q') ?? '').toLowerCase();
	return drafts
		.filter((d) => {
			const live = isLive(d, activeById.get(d.listing_id));
			return (
				(statusKey === 'all' || tabOf(d) === statusKey) &&
				(regionKey === 'all' || regionsOf(d).includes(regionKey)) &&
				(siteKey === 'any' || (siteKey === 'live') === live) &&
				(!term || draftText(d).toLowerCase().includes(term))
			);
		})
		.sort(byName);
}

/** "?status=contacted&region=wellington&site=live&q=hutt": the list's filter, carried to the business page and back. */
export function listQuery(params) {
	const next = new URLSearchParams();
	const status = statusKeyOf(params);
	if (status !== 'all') next.set('status', status);
	const region = regionKeyOf(params);
	if (region !== 'all') next.set('region', region);
	const site = siteKeyOf(params);
	if (site !== 'any') next.set('site', site);
	const q = params.get('q');
	if (q) next.set('q', q);
	const s = next.toString();
	return s ? `?${s}` : '';
}
