/**
 * Step 5: look each business up on the official NZBN register (NZ Business
 * Number, run by MBIE) to confirm it exists and is registered. Used for
 * verification only; never published as-is.
 *
 * Endpoint and header are configurable because MBIE versions its API:
 *   NZBN_API_BASE (default https://api.business.govt.nz/gateway/nzbn/v5)
 *   NZBN_API_KEY  (subscription key from api.business.govt.nz)
 *
 * Incremental: businesses already checked in verified.jsonl keep their result.
 *
 *   npm run discover:verify -- [--limit 5]
 */
import { existsSync } from 'node:fs';
import { dataPath, flags, readJsonl, sleep, writeJsonl } from './lib/io.js';
import { nameSimilarity } from './lib/match.js';
import { hasNzbnKey, nzbnGet, searchItems } from './lib/nzbn-api.js';
import { USE_NZBN_REGISTER } from './config.js';

const KEY = USE_NZBN_REGISTER && hasNzbnKey();

/** Best register match for a business name, or null. */
export async function lookup(name) {
	const term = name.replace(/\b(ltd|limited)\b\.?/gi, '').trim();
	const { items } = searchItems(await nzbnGet('/entities', { 'search-term': term, 'page-size': '10' }));
	let best = null;
	for (const item of items) {
		const names = [item.entityName, ...(item.tradingNames ?? []).map((t) => t.name ?? t)].filter(Boolean);
		const score = Math.max(...names.map((n) => nameSimilarity(name, n)), 0);
		if (!best || score > best.confidence) {
			best = {
				nzbn: item.nzbn,
				entityName: item.entityName,
				status: item.entityStatusDescription ?? item.entityStatusCode ?? '',
				registered: item.registrationDate ?? '',
				confidence: Math.round(score * 100) / 100
			};
		}
	}
	return best && best.confidence >= 0.5 ? best : null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const opts = flags();
	const before = existsSync(dataPath('verified.jsonl')) ? readJsonl('verified.jsonl') : [];
	const checked = new Map(before.filter((r) => r.nzbn?.checked).map((r) => [r.domain, r.nzbn]));
	let rows = readJsonl('classified.jsonl');
	if (opts.limit) rows = rows.slice(0, Number(opts.limit));
	if (!KEY) console.warn(USE_NZBN_REGISTER ? 'NZBN_API_KEY is not set: skipping register checks (rows are kept, marked unchecked).' : 'The NZBN register is switched off: no register checks (rows are kept, marked unchecked).');
	for (const [i, r] of rows.entries()) {
		const name = r.fields?.name?.value;
		if (checked.has(r.domain)) {
			r.nzbn = checked.get(r.domain);
			continue;
		}
		if (!KEY || !name) {
			r.nzbn = { checked: false };
			continue;
		}
		try {
			const match = await lookup(name);
			r.nzbn = match ? { checked: true, ...match } : { checked: true, match: null };
			console.log(`[${i + 1}/${rows.length}] ${name}: ${match ? `${match.entityName} (${match.status}, ${match.confidence})` : 'no register match'}`);
		} catch (err) {
			r.nzbn = { checked: false, error: err.message };
			console.log(`[${i + 1}/${rows.length}] ${name}: ${err.message}`);
		}
		await sleep(500);
	}
	writeJsonl('verified.jsonl', rows);
}
