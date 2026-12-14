/**
 * Step 2: run each search through the licensed search API and keep one
 * candidate per business website. Directories and social sites are dropped.
 * Search responses are cached in data/discovery/cache/ so re-runs are free.
 *
 * Stops after LIMITS.batchSize (100) new sites and saves them as a review
 * batch. The next run is refused until that batch is checked and approved
 * (npm run discover:batch -- approve web). See lib/batch.js.
 *
 *   npm run discover -- [--limit 5] [--town Hamilton]
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { LIMITS } from './config.js';
import { buildQueries } from './queries.js';
import { search } from './providers/brave.js';
import { dataPath, ensureDataDir, flags, sleep } from './lib/io.js';
import { pendingBatch, seenKeys, waitingMessage, writeBatch } from './lib/batch.js';
import { domainOf, isExcluded } from './lib/match.js';

const opts = flags();
ensureDataDir();

const waiting = pendingBatch('web');
if (waiting) {
	console.log(waitingMessage('web', waiting));
	process.exit(0);
}
const seen = seenKeys('web');

let queries = buildQueries();
if (opts.town) queries = queries.filter((q) => q.town.toLowerCase() === String(opts.town).toLowerCase());
if (opts.limit) queries = queries.slice(0, Number(opts.limit));

async function cachedSearch(query) {
	const file = dataPath(`cache/search-${createHash('sha1').update(query).digest('hex')}.json`);
	if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
	for (let attempt = 0; attempt < 3; attempt++) {
		try {
			const results = await search(query, { count: LIMITS.resultsPerQuery });
			writeFileSync(file, JSON.stringify(results));
			await sleep(LIMITS.searchDelayMs);
			return results;
		} catch (err) {
			if (!err.retry || attempt === 2) throw err;
			await sleep(5000 * (attempt + 1));
		}
	}
}

const byDomain = new Map();
let dropped = 0;
let searched = 0;
for (const [i, q] of queries.entries()) {
	if (byDomain.size >= LIMITS.batchSize) break;
	const results = await cachedSearch(q.query);
	searched++;
	console.log(`[${i + 1}/${queries.length}] ${q.query}: ${results.length} results`);
	results.forEach((r, rank) => {
		const domain = domainOf(r.url);
		if (!domain || isExcluded(domain)) return void dropped++;
		if (seen.has(domain)) return;
		const hit = { query: q.query, town: q.town, service: q.service, rank: rank + 1 };
		const known = byDomain.get(domain);
		if (known) known.hits.push(hit);
		else byDomain.set(domain, { key: domain, source: 'web', domain, homepage: `https://${new URL(r.url).host}/`, title: r.title, hits: [hit], discoveredAt: new Date().toISOString() });
	});
}

const batch = [...byDomain.values()].slice(0, LIMITS.batchSize);
if (!batch.length) {
	console.log(`No new business sites: all ${queries.length} searches have been worked through.`);
	process.exit(0);
}
const name = writeBatch('web', batch, [
	['title', (r) => r.title],
	['website', (r) => r.homepage],
	['towns', (r) => [...new Set(r.hits.map((h) => h.town))]],
	['found by', (r) => r.hits.slice(0, 3).map((h) => h.query)]
]);
console.log(`${batch.length} new business sites in batch ${name} (${searched} searches run; ${dropped} directory or social results dropped).`);
console.log(`Stopped for your check. Review data/discovery/batches/${name}.csv, then: npm run discover:batch -- approve web`);
