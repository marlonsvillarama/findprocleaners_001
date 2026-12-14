/**
 * Step 4: score how likely each site is a New Zealand cleaning business.
 * Nothing is thrown away here: low scores are flagged for a person to check.
 *
 *   npm run discover:classify
 */
import { LIMITS } from './config.js';
import { readJsonl, writeJsonl } from './lib/io.js';

/** 0–100, plus the reasons, so the team can see why. */
export function classify(c) {
	const f = c.fields;
	if (!f) return { score: 0, reasons: [c.skipped ?? 'no details'], needsLook: true };
	const reasons = [];
	let score = 0;
	const add = (n, why) => {
		score += n;
		reasons.push(`${n > 0 ? '+' : ''}${n} ${why}`);
	};
	if (f.cleaningWords >= 3) add(30, 'talks about cleaning');
	else if (f.cleaningWords >= 1) add(10, 'mentions cleaning');
	if (f.services?.value.length) add(20, `offers ${f.services.value.length} service(s)`);
	if (f.phone) add(15, 'NZ phone number');
	if (c.domain.endsWith('.nz')) add(10, '.nz domain');
	if (f.town) add(15, 'names a NZ town');
	if (f.hasBusinessSchema) add(10, 'business details marked up');
	if (f.franchiseSignals) add(-15, 'franchise recruitment page (may be a head office)');
	if (!f.name) add(-20, 'no business name found');
	score = Math.max(0, Math.min(100, score));
	return { score, reasons, needsLook: score < LIMITS.needsLookBelow || f.franchiseSignals };
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const rows = readJsonl('extracted.jsonl').map((c) => ({ ...c, ...classify(c) }));
	writeJsonl('classified.jsonl', rows);
	const flagged = rows.filter((r) => r.needsLook).length;
	console.log(`${rows.length - flagged} look like cleaning businesses; ${flagged} need a person to check.`);
}
