/**
 * Review batches: see where each source stands, or approve the batch you
 * have checked so the next one can be made.
 *
 *   npm run discover:batch -- status
 *   npm run discover:batch -- approve web
 *   npm run discover:batch -- approve nzbn
 */
import { SOURCES, approveBatch, batchStatus } from './lib/batch.js';

const [command = 'status', source] = process.argv.slice(2);

if (command === 'status') {
	for (const s of Object.keys(SOURCES)) {
		const lines = batchStatus(s);
		console.log(`${SOURCES[s].label}:${lines.length ? '' : ' no batches yet'}`);
		for (const l of lines) console.log(`  ${l}`);
	}
} else if (command === 'approve' && SOURCES[source]) {
	const { name, kept, dropped } = approveBatch(source);
	console.log(`Approved ${name}: ${kept} kept, ${dropped} dropped for good.`);
	console.log(source === 'web' ? 'Next: npm run discover:extract (new sites only), or npm run discover for the next batch.' : 'Next: npm run discover:dedupe, or npm run discover:nzbn for the next batch.');
} else {
	console.error('Usage: npm run discover:batch -- status | approve web | approve nzbn');
	process.exit(1);
}
