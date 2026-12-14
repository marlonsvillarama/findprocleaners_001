/**
 * Review batches. Each discovery source (web search, NZBN register) hands over
 * at most LIMITS.batchSize new results per run as one batch, then stops.
 * A person checks the batch's CSV (setting `keep` to "no" on rows to drop)
 * and approves it; only then are the kept rows passed on, and only then can
 * the next batch be made.
 *
 * Files, in data/discovery/batches/:
 *   <source>-001.jsonl   the full rows
 *   <source>-001.csv     the review sheet (first column: keep)
 *   <source>-001.done    written on approval, with the counts
 */
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dataPath, ensureDataDir } from './io.js';

export const SOURCES = {
	web: { label: 'web search', approvedFile: 'candidates.jsonl' },
	nzbn: { label: 'NZBN register', approvedFile: 'nzbn-candidates.jsonl' }
};

const dir = () => {
	ensureDataDir();
	const d = dataPath('batches/');
	mkdirSync(d, { recursive: true });
	return d;
};

const batchNames = (source) =>
	readdirSync(dir())
		.filter((f) => f.startsWith(`${source}-`) && f.endsWith('.jsonl'))
		.map((f) => f.slice(0, -'.jsonl'.length))
		.sort();

const readRows = (name) =>
	readFileSync(`${dir()}${name}.jsonl`, 'utf8')
		.split('\n')
		.filter(Boolean)
		.map((l) => JSON.parse(l));

/** The batch waiting for a person's check, or null. */
export function pendingBatch(source) {
	return batchNames(source).find((n) => !existsSync(`${dir()}${n}.done`)) ?? null;
}

/** Keys of every row already handed over (approved or dropped), so nothing is offered twice. */
export function seenKeys(source) {
	const keys = new Set();
	for (const n of batchNames(source)) for (const r of readRows(n)) keys.add(r.key);
	return keys;
}

const cell = (v) => {
	const s = Array.isArray(v) ? v.join('; ') : String(v ?? '');
	return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Minimal CSV reader (quoted fields, doubled quotes, CRLF), enough for our own sheets after a spreadsheet save. */
export function parseCsv(text) {
	const rows = [];
	let row = [];
	let field = '';
	let quoted = false;
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		if (quoted) {
			if (ch === '"' && text[i + 1] === '"') (field += '"'), i++;
			else if (ch === '"') quoted = false;
			else field += ch;
		} else if (ch === '"') quoted = true;
		else if (ch === ',') row.push(field), (field = '');
		else if (ch === '\n' || ch === '\r') {
			if (ch === '\r' && text[i + 1] === '\n') i++;
			row.push(field), rows.push(row), (row = []), (field = '');
		} else field += ch;
	}
	if (field || row.length) row.push(field), rows.push(row);
	return rows.filter((r) => r.some((c) => c !== ''));
}

/**
 * Save one batch for review.
 * @param rows objects with a unique `key`
 * @param columns [header, (row) => value] pairs for the review sheet; `keep` and `key` are added first
 * @returns the batch name
 */
export function writeBatch(source, rows, columns) {
	const n = batchNames(source).length + 1;
	const name = `${source}-${String(n).padStart(3, '0')}`;
	writeFileSync(`${dir()}${name}.jsonl`, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
	const lines = [['keep', 'key', ...columns.map(([h]) => h)].map(cell).join(',')];
	for (const r of rows) lines.push(['yes', r.key, ...columns.map(([, get]) => get(r))].map(cell).join(','));
	writeFileSync(`${dir()}${name}.csv`, lines.join('\n') + '\n');
	return name;
}

const NO = /^(n|no|x|drop|0|false)$/i;

/**
 * Approve the pending batch: rows whose `keep` cell says no are dropped for
 * good; the rest are appended to the source's approved file.
 */
export function approveBatch(source) {
	const name = pendingBatch(source);
	if (!name) throw new Error(`No ${SOURCES[source].label} batch is waiting for a check.`);
	const sheet = parseCsv(readFileSync(`${dir()}${name}.csv`, 'utf8'));
	const head = sheet[0].map((h) => h.trim().toLowerCase());
	const keepCol = head.indexOf('keep');
	const keyCol = head.indexOf('key');
	if (keepCol < 0 || keyCol < 0) throw new Error(`${name}.csv must keep its "keep" and "key" columns.`);
	const dropped = new Set(sheet.slice(1).filter((r) => NO.test((r[keepCol] ?? '').trim())).map((r) => r[keyCol]));
	const rows = readRows(name);
	const kept = rows.filter((r) => !dropped.has(r.key));
	if (kept.length) appendFileSync(dataPath(SOURCES[source].approvedFile), kept.map((r) => JSON.stringify(r)).join('\n') + '\n');
	writeFileSync(`${dir()}${name}.done`, JSON.stringify({ approvedAt: new Date().toISOString(), kept: kept.length, dropped: rows.length - kept.length }) + '\n');
	return { name, kept: kept.length, dropped: rows.length - kept.length };
}

/** One line per batch, for the status command. */
export function batchStatus(source) {
	return batchNames(source).map((n) => {
		const done = existsSync(`${dir()}${n}.done`) ? JSON.parse(readFileSync(`${dir()}${n}.done`, 'utf8')) : null;
		const count = readRows(n).length;
		return done ? `${n}: ${count} results, approved (${done.kept} kept, ${done.dropped} dropped)` : `${n}: ${count} results, WAITING for your check`;
	});
}

/** Printed when a run is refused because a batch is still waiting. */
export function waitingMessage(source, name) {
	return [
		`Batch ${name} (${SOURCES[source].label}) is waiting for your check, so no new results were fetched.`,
		`  1. Open data/discovery/batches/${name}.csv and set keep to "no" on any row to drop.`,
		`  2. Then run: npm run discover:batch -- approve ${source}`
	].join('\n');
}
