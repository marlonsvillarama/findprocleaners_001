/** Step 1: the searches to run, from the seed towns and core services. */
import { QUERY_TEMPLATES, SEED_TOWNS } from './config.js';

/** @returns {{ query: string, town: string, service: string }[]} */
export function buildQueries({ towns = SEED_TOWNS, services = Object.keys(QUERY_TEMPLATES) } = {}) {
	const out = [];
	for (const town of towns) {
		for (const service of services) {
			for (const template of QUERY_TEMPLATES[service] ?? []) {
				out.push({ query: template.replace('{town}', town), town, service });
			}
		}
	}
	return out;
}

// Run directly to preview: node scripts/discovery/queries.js
if (import.meta.url === `file://${process.argv[1]}`) {
	const qs = buildQueries();
	for (const q of qs) console.log(q.query);
	console.log(`\n${qs.length} queries (${SEED_TOWNS.length} towns x ${Object.keys(QUERY_TEMPLATES).length} services x variants)`);
}
