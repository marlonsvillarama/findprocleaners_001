/** Matching helpers: towns, services, names and domains. */
import { placeKey, regions, townNames } from '../../../src/lib/data/regions.js';
import { EXCLUDE_DOMAINS, SERVICE_KEYWORDS } from '../config.js';
import { domainOf, nameKey, nameSimilarity } from '../../../src/lib/data/business-match.js';

export { domainOf, nameKey, nameSimilarity };

// Each name a town answers to, aliases included ("Manukau" counts for South
// Auckland). An alias that is the region's own name ("Auckland") is skipped:
// it would count every Auckland area as Central.
const ALL_TOWNS = regions.flatMap((r) =>
	r.towns.flatMap((t) =>
		townNames(t)
			.filter((n) => n === t.name || placeKey(n) !== placeKey(r.name))
			.map((n) => ({ name: t.name, key: placeKey(n), region: r.slug }))
	)
);

export function isExcluded(domain = '') {
	return EXCLUDE_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`));
}

/** How many times each NZ town is named in the text (macron- and case-insensitive). */
export function townMentions(text = '') {
	const hay = ` ${placeKey(text)} `;
	const counts = new Map();
	for (const t of ALL_TOWNS) {
		const n = hay.split(` ${t.key} `).length - 1;
		if (!n) continue;
		const seen = counts.get(t.name);
		if (seen) seen.n += n;
		else counts.set(t.name, { name: t.name, key: placeKey(t.name), region: t.region, n });
	}
	return [...counts.values()].sort((a, b) => b.n - a.n);
}

/** Service slugs whose keywords appear in the text, with the number of hits. */
export function serviceHits(text = '') {
	const hay = String(text).toLowerCase().replace(/\s+/g, ' ');
	const out = {};
	for (const [slug, words] of Object.entries(SERVICE_KEYWORDS)) {
		const n = words.reduce((sum, w) => sum + (hay.split(w).length - 1), 0);
		if (n) out[slug] = n;
	}
	return out;
}
