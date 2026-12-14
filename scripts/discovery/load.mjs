/**
 * Step 7: save candidates as unpublished drafts in fpc_listing_drafts.
 * Re-running updates the details but never resets a draft's status or notes.
 * Nothing here touches fpc_listings or the public site.
 *
 *   npm run discover:load -- --dry-run
 *   npm run discover:load
 */
import { db } from './lib/db.js';
import { flags, readJsonl } from './lib/io.js';

const opts = flags();
const rows = readJsonl('deduped.jsonl');
if (rows.some((r) => r.offline)) throw new Error('deduped.jsonl was made offline (no opt-out check). Re-run dedupe with the database first.');

const v = (f) => f?.value ?? null;
const drafts = rows
	.filter((r) => r.fields?.name)
	.map((r) => ({
		source_key: r.key ?? r.domain,
		source: r.source ?? 'web',
		domain: r.domain || null,
		website: r.homepage || null,
		name: v(r.fields.name),
		phone: r.fields.phone?.display ?? null,
		email: v(r.fields.email),
		street: v(r.fields.street),
		postcode: v(r.fields.postcode),
		town: v(r.fields.town),
		region: v(r.fields.region),
		services: v(r.fields.services) ?? [],
		areas: v(r.fields.areas) ?? [],
		logo_hint: v(r.fields.logoHint),
		sources: Object.fromEntries(
			Object.entries(r.fields)
				.filter(([, f]) => f && typeof f === 'object' && 'source' in f)
				.map(([k, f]) => [k, { source: f.source, at: r.extractedAt }])
		),
		score: r.score ?? 0,
		needs_look: Boolean(r.needsLook),
		score_reasons: r.reasons ?? [],
		nzbn: r.nzbn?.nzbn ?? null,
		nzbn_name: r.nzbn?.entityName ?? null,
		nzbn_status: r.nzbn?.status ?? null,
		nzbn_confidence: r.nzbn?.confidence ?? null,
		found_by: (r.hits ?? []).map((h) => h.query),
		discovered_at: r.discoveredAt
	}));

console.log(`${drafts.length} drafts ready (${rows.length - drafts.length} skipped without a business name).`);
if (opts['dry-run']) {
	for (const d of drafts.slice(0, 10)) console.log(`  ${d.name} | ${d.source} | ${d.town ?? '?'} | ${d.phone ?? '-'} | score ${d.score}${d.needs_look ? ' (check)' : ''}`);
	console.log('Dry run: nothing saved.');
} else {
	const client = db();
	for (let i = 0; i < drafts.length; i += 200) {
		const { error } = await client.from('fpc_listing_drafts').upsert(drafts.slice(i, i + 200), { onConflict: 'source_key' });
		if (error) throw new Error(error.message);
	}
	console.log(`Saved ${drafts.length} drafts to fpc_listing_drafts.`);
}
