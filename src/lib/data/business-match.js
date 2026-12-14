/**
 * Comparing businesses: website domains and business names. Shared by the
 * admin intake (duplicate checks) and scripts/discovery.
 */
import { placeKey } from './regions.js';

/** Host without "www.", lower case; '' for anything that isn't http(s). Accepts "example.co.nz" too. */
export function domainOf(url = '') {
	const raw = String(url).trim();
	if (!raw) return '';
	try {
		const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`);
		if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return '';
		return u.hostname.toLowerCase().replace(/^www\./, '');
	} catch {
		return '';
	}
}

const GENERIC = new Set(['ltd', 'limited', 'nz', 'new', 'zealand', 'the', 'and', 'co', 'company', 'services', 'service']);

/** Comparison key for business names: "Sparkle Cleaning Ltd" -> "sparkle cleaning". */
export function nameKey(name = '') {
	return placeKey(name)
		.split(' ')
		.filter((w) => w && !GENERIC.has(w))
		.join(' ');
}

/** Word-overlap similarity of two names, 0–1. */
export function nameSimilarity(a = '', b = '') {
	const A = new Set(nameKey(a).split(' ').filter(Boolean));
	const B = new Set(nameKey(b).split(' ').filter(Boolean));
	if (!A.size || !B.size) return 0;
	let shared = 0;
	for (const w of A) if (B.has(w)) shared++;
	return shared / new Set([...A, ...B]).size;
}
