/**
 * Step 3: read each candidate's own website (home page plus up to two contact
 * or about pages), respecting robots.txt, and pull out the business details
 * it publishes. Every field records the page it came from.
 *
 * Not copied: description text, photos, logos (copyright). The owner supplies
 * those during outreach. Raw HTML is never saved.
 *
 * Incremental: sites already in extracted.jsonl are not fetched again, so
 * each approved batch only costs its new sites. --again re-reads them all.
 *
 *   npm run discover:extract -- [--limit 5] [--again]
 */
import { LIMITS } from './config.js';
import { fetchText } from './lib/http.js';
import { existsSync } from 'node:fs';
import { dataPath, flags, readJsonl, writeJsonl } from './lib/io.js';
import { extractPage, mergePages } from './lib/extract-page.js';

const opts = flags();
const done = !opts.again && existsSync(dataPath('extracted.jsonl')) ? readJsonl('extracted.jsonl') : [];
const doneDomains = new Set(done.map((c) => c.domain));
let candidates = readJsonl('candidates.jsonl').filter((c) => !doneDomains.has(c.domain));
if (opts.limit) candidates = candidates.slice(0, Number(opts.limit));
console.log(`${candidates.length} new sites to read (${done.length} already read).`);

const out = [...done];
for (const [i, c] of candidates.entries()) {
	const home = await fetchText(c.homepage);
	if (home.blocked) {
		console.log(`[${i + 1}/${candidates.length}] ${c.domain}: robots.txt disallows us, skipped`);
		out.push({ ...c, skipped: 'robots' });
		continue;
	}
	if (!home.text) {
		console.log(`[${i + 1}/${candidates.length}] ${c.domain}: no page (${home.status ?? home.error})`);
		out.push({ ...c, skipped: `fetch: ${home.status ?? home.error}` });
		continue;
	}
	const pages = [extractPage(home.text, home.url)];
	for (const link of pages[0].innerLinks.slice(0, LIMITS.pagesPerSite - 1)) {
		const res = await fetchText(link);
		if (res.text) pages.push(extractPage(res.text, res.url));
	}
	const fields = mergePages(pages, c);
	console.log(`[${i + 1}/${candidates.length}] ${c.domain}: ${fields.name?.value ?? '(no name)'}, ${fields.town?.value ?? 'town ?'}, ${fields.phone?.value ?? 'no phone'}`);
	out.push({ ...c, fields, pagesRead: pages.map((p) => p.url), extractedAt: new Date().toISOString() });
}

writeJsonl('extracted.jsonl', out);
