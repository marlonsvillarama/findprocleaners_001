/**
 * Step 8: export drafts as a CSV in the outreach spreadsheet's layout
 * (GROWTH-PLAN.md §3.4), one row per business, with source and date.
 *
 *   npm run discover:export                 from the database (status new/reviewing)
 *   npm run discover:export -- --local      from data/discovery/deduped.jsonl
 */
import { writeFileSync } from 'node:fs';
import { db, selectAll } from './lib/db.js';
import { dataPath, ensureDataDir, flags, readJsonl } from './lib/io.js';

const opts = flags();
const STEPS = ['Research', 'First email', 'Follow-up call', 'Onboarding', 'Publish', 'Review invitations', 'Notes'];
const HEAD = ['Draft ID', 'Business', 'Town', 'Region', 'Services', 'Phone', 'Email', 'Website', 'NZBN', 'NZBN status', 'Score', 'Needs a look', 'Source', 'Found on', ...STEPS];

const csv = (v) => {
	const s = Array.isArray(v) ? v.join('; ') : String(v ?? '');
	return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

let rows;
if (opts.local) {
	rows = readJsonl('deduped.jsonl').map((r) => ({
		id: '', name: r.fields?.name?.value, town: r.fields?.town?.value, region: r.fields?.region?.value,
		services: r.fields?.services?.value ?? [], phone: r.fields?.phone?.display, email: r.fields?.email?.value,
		website: r.homepage, source: r.source, nzbn: r.nzbn?.nzbn, nzbn_status: r.nzbn?.status, score: r.score, needs_look: r.needsLook,
		sources: { name: { source: r.fields?.name?.source } }, discovered_at: r.discoveredAt
	}));
} else {
	rows = (await selectAll(db(), 'fpc_listing_drafts', '*')).filter((d) => ['new', 'reviewing'].includes(d.status));
}

const lines = [HEAD.join(',')];
for (const d of rows.sort((a, b) => String(a.town).localeCompare(String(b.town)) || (b.score ?? 0) - (a.score ?? 0))) {
	lines.push(
		[d.id, d.name, d.town, d.region, d.services, d.phone, d.email, d.website, d.nzbn, d.nzbn_status, d.score, d.needs_look ? 'Yes' : '', d.source === 'nzbn' ? 'NZBN register' : d.sources?.name?.source ?? d.website, String(d.discovered_at ?? '').slice(0, 10), ...STEPS.map(() => '')]
			.map(csv)
			.join(',')
	);
}
ensureDataDir();
writeFileSync(dataPath('drafts.csv'), lines.join('\n') + '\n');
console.log(`Wrote ${rows.length} rows to data/discovery/drafts.csv`);
