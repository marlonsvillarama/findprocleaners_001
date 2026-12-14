/**
 * Reading a profile URL's /cleaner/<param>: the listing's slug
 * (/cleaner/kiwi-shine-cleaning), plus the id at the front of an older link
 * (/cleaner/123-kiwi-shine-cleaning or /cleaner/123), tried when no slug matches.
 * Null for an empty or overlong param (a 404).
 * @param {string} param
 * @returns {{ slug: string, id: string | null } | null}
 */
export function parseListingParam(param) {
	const p = String(param ?? '').trim().toLowerCase();
	if (!p || p.length > 120) return null;
	return { slug: p, id: /^\d+(?=-|$)/.exec(p)?.[0] ?? null };
}
