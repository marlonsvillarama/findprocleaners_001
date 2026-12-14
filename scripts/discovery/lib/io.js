/** Small file helpers: each pipeline step reads and writes JSON Lines in data/discovery/. */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DATA_DIR } from '../config.js';

export const dataPath = (name) => fileURLToPath(new URL(name, DATA_DIR));

export function ensureDataDir() {
	mkdirSync(fileURLToPath(DATA_DIR), { recursive: true });
	mkdirSync(dataPath('cache/'), { recursive: true });
}

export function readJsonl(name) {
	const file = dataPath(name);
	if (!existsSync(file)) throw new Error(`Missing ${name}. Run the previous step first (see README.md).`);
	return readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

export function writeJsonl(name, rows) {
	ensureDataDir();
	writeFileSync(dataPath(name), rows.map((r) => JSON.stringify(r)).join('\n') + (rows.length ? '\n' : ''));
	console.log(`Wrote ${rows.length} rows to data/discovery/${name}`);
}

/** Command-line flags: --limit 5, --dry-run, --only auckland */
export function flags(argv = process.argv.slice(2)) {
	const out = {};
	for (let i = 0; i < argv.length; i++) {
		if (!argv[i].startsWith('--')) continue;
		const key = argv[i].slice(2);
		const next = argv[i + 1];
		if (next && !next.startsWith('--')) {
			out[key] = next;
			i++;
		} else out[key] = true;
	}
	return out;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
