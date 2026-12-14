/**
 * The Listings filter, shared by the table and the business page (so Previous
 * and Next walk the same list): status from ?status= (older ?tab= links too),
 * on the site or not from ?site=, the ?q= search, and A to Z by name.
 */
import { SITE_FILTERS, TABS, isLive, tabOf } from '$lib/admin/intake-rules.js';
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
	const term = (params.get('q') ?? '').toLowerCase();
	return drafts
		.filter((d) => {
			const live = isLive(d, activeById.get(d.listing_id));
			return (
				(statusKey === 'all' || tabOf(d) === statusKey) &&
				(siteKey === 'any' || (siteKey === 'live') === live) &&
				(!term || draftText(d).toLowerCase().includes(term))
			);
		})
		.sort(byName);
}

/** "?status=contacted&site=live&q=hutt": the list's filter, carried to the business page and back. */
export function listQuery(params) {
	const next = new URLSearchParams();
	const status = statusKeyOf(params);
	if (status !== 'all') next.set('status', status);
	const site = siteKeyOf(params);
	if (site !== 'any') next.set('site', site);
	const q = params.get('q');
	if (q) next.set('q', q);
	const s = next.toString();
	return s ? `?${s}` : '';
}
