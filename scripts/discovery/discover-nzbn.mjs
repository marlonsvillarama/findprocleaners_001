/**
 * Second discovery source: the official NZBN register. Finds registered
 * cleaning businesses in the seed cities, including ones with no website,
 * which a web search can't find.
 *
 * Searches the register by name (NZBN_SEARCH_TERMS in config.js), reads each
 * business's register record, and keeps those that are registered, classed
 * as cleaning (or have no industry recorded: flagged for a check) and based
 * in a seed city. Only business contact details the business gave the
 * register are kept; never people, never street addresses (see
 * lib/nzbn-entity.js).
 *
 * Stops after LIMITS.batchSize (100) new businesses and saves them as a
 * review batch. The next run is refused until that batch is checked and
 * approved (npm run discover:batch -- approve nzbn).
 *
 *   npm run discover:nzbn -- --probe     first time: show one record's shape (no values), then stop
 *   npm run discover:nzbn                 the next batch of up to 100
 *   npm run discover:nzbn -- --term cleaners
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { LIMITS, NZBN_INDUSTRY_CODES, NZBN_SEARCH_TERMS, USE_NZBN_REGISTER } from './config.js';
import { pendingBatch, seenKeys, waitingMessage, writeBatch } from './lib/batch.js';
import { dataPath, ensureDataDir, flags, sleep } from './lib/io.js';
import { hasNzbnKey, nzbnGet, searchItems } from './lib/nzbn-api.js';
import { evaluateEntity, parseEntity } from './lib/nzbn-entity.js';

const MAX_PAGES_PER_TERM = 40;
const opts = flags();
ensureDataDir();

if (!USE_NZBN_REGISTER) {
	console.log('The NZBN register is switched off (USE_NZBN_REGISTER in config.js). Nothing fetched.');
	process.exit(0);
}
if (!hasNzbnKey()) {
	console.error('NZBN_API_KEY is not set in .env.local (free from api.business.govt.nz). Nothing fetched.');
	process.exit(1);
}

/** Field names and value types only, never the values: safe to print. */
function shape(v, depth = 0) {
	if (Array.isArray(v)) return v.length ? [shape(v[0], depth + 1)] : [];
	if (v && typeof v === 'object') return depth > 4 ? '{…}' : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x, depth + 1)]));
	return typeof v;
}

if (opts.probe) {
	const { items, total } = searchItems(await nzbnGet('/entities', { 'search-term': NZBN_SEARCH_TERMS[0], 'page-size': '5', page: '0' }));
	console.log(`Search "${NZBN_SEARCH_TERMS[0]}": ${items.length} items on the first page${Number.isNaN(total) ? '' : `, ${total} in all`}.`);
	if (!items.length) process.exit(0);
	console.log('Search item shape:', JSON.stringify(shape(items[0]), null, 2));
	const raw = await nzbnGet(`/entities/${items[0].nzbn}`);
	console.log('Record shape:', JSON.stringify(shape(raw), null, 2));
	const parsed = parseEntity(raw);
	console.log('Parsed:', {
		addresses: parsed.addresses.length,
		phones: parsed.phones.length,
		emails: parsed.emails.length,
		websites: parsed.websites.length,
		industries: parsed.industries.map((c) => `${c.code} ${c.description}`),
		status: parsed.status,
		entityType: parsed.entityType
	});
	console.log('If a count above is 0 but the record shape has that data, the field names in lib/nzbn-entity.js need adjusting.');
	process.exit(0);
}

const waiting = pendingBatch('nzbn');
if (waiting) {
	console.log(waitingMessage('nzbn', waiting));
	process.exit(0);
}
const seen = seenKeys('nzbn');

const cached = async (name, load) => {
	const file = dataPath(`cache/${name}.json`);
	if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8'));
	const value = await load();
	writeFileSync(file, JSON.stringify(value));
	await sleep(LIMITS.nzbnDelayMs);
	return value;
};

const terms = opts.term ? [String(opts.term)] : NZBN_SEARCH_TERMS;
const batch = [];
const skipped = {};
const looked = new Set();
outer: for (const term of terms) {
	let lastFirst = '';
	for (let page = 0; page < MAX_PAGES_PER_TERM; page++) {
		const params = { 'search-term': term, 'page-size': String(LIMITS.nzbnPageSize), page: String(page) };
		if (NZBN_INDUSTRY_CODES.length) params['industry-code'] = NZBN_INDUSTRY_CODES.join(',');
		const tag = createHash('sha1').update(JSON.stringify(params)).digest('hex');
		const { items } = searchItems(await cached(`nzbn-search-${tag}`, () => nzbnGet('/entities', params)));
		if (!items.length || items[0].nzbn === lastFirst) break; // end of results, or paging not honoured
		lastFirst = items[0].nzbn;
		for (const item of items) {
			if (!item.nzbn || looked.has(item.nzbn) || seen.has(`nzbn:${item.nzbn}`)) continue;
			looked.add(item.nzbn);
			// Reduced record only: nothing about people is written to disk.
			const entity = await cached(`nzbn-entity-${item.nzbn}`, async () => parseEntity(await nzbnGet(`/entities/${item.nzbn}`)));
			const { row, skip } = evaluateEntity(entity, { term });
			if (skip) {
				const why = skip.replace(/ \(.*\)$/, '');
				skipped[why] = (skipped[why] ?? 0) + 1;
				continue;
			}
			batch.push(row);
			console.log(`[${batch.length}/${LIMITS.batchSize}] ${row.fields.name.value}, ${row.fields.town.value}, score ${row.score}${row.needsLook ? ' (check)' : ''}`);
			if (batch.length >= LIMITS.batchSize) break outer;
		}
		if (items.length < LIMITS.nzbnPageSize) break;
	}
}

for (const [why, n] of Object.entries(skipped)) console.log(`  left out so far, ${n}: ${why}`);
if (!batch.length) {
	console.log('No new register matches for these search terms.');
	process.exit(0);
}
const name = writeBatch('nzbn', batch, [
	['business', (r) => r.fields.name.value],
	['town', (r) => r.fields.town.value],
	['industry', (r) => r.industries.map((c) => c.description)],
	['phone', (r) => r.fields.phone?.display],
	['email', (r) => r.fields.email?.value],
	['website', (r) => r.homepage],
	['score', (r) => r.score],
	['needs a look', (r) => (r.needsLook ? 'yes' : '')]
]);
console.log(`${batch.length} businesses in batch ${name}.`);
console.log(`Stopped for your check. Review data/discovery/batches/${name}.csv, then: npm run discover:batch -- approve nzbn`);
