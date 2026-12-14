/**
 * Step 6: combine both sources (web: verified.jsonl; NZBN register:
 * nzbn-candidates.jsonl), drop duplicates (by website, NZBN, phone and name)
 * within this run and against listings and other drafts already saved, and
 * drop anything on the do-not-list (businesses that asked not to be listed).
 * A row whose own draft already exists is kept, so a re-load updates it.
 *
 *   npm run discover:dedupe            needs the database (opt-outs are mandatory)
 *   npm run discover:dedupe -- --offline   only for testing, never before a load
 */
import { existsSync } from 'node:fs';
import { db, selectAll } from './lib/db.js';
import { dataPath, flags, readJsonl, writeJsonl } from './lib/io.js';
import { domainOf, nameKey } from './lib/match.js';
import { normalisePhone } from './lib/nz-phone.js';

const keyOf = (r) => r.key ?? r.domain;

/**
 * @param rows candidates from either source
 * @param existing { domains, phones, names, nzbns } already listed or drafted under another key
 * @param blocked { domains, phones, nzbns } on the do-not-list
 * @param ownKeys draft keys already saved; a row with one of these is an update, not a duplicate
 */
export function dedupe(rows, existing = {}, blocked = {}, ownKeys = new Set()) {
	const seen = { domains: new Set(existing.domains), phones: new Set(existing.phones), names: new Set(existing.names), nzbns: new Set(existing.nzbns) };
	const bad = { domains: new Set(blocked.domains), phones: new Set(blocked.phones), nzbns: new Set(blocked.nzbns) };
	const kept = [];
	const removed = [];
	// Saved drafts first (they are updates), then the strongest candidates, so the better record wins a tie.
	const order = [...rows].sort((a, b) => Number(ownKeys.has(keyOf(b))) - Number(ownKeys.has(keyOf(a))) || (b.score ?? 0) - (a.score ?? 0));
	for (const r of order) {
		const domain = r.domain || '';
		const phone = r.fields?.phone?.value ?? '';
		const nzbn = r.nzbn?.nzbn ?? '';
		const name = nameKey(r.fields?.name?.value ?? '');
		const own = ownKeys.has(keyOf(r));
		let why = '';
		if ((domain && bad.domains.has(domain)) || (phone && bad.phones.has(phone)) || (nzbn && bad.nzbns.has(nzbn))) why = 'on the do-not-list';
		else if (!own && domain && seen.domains.has(domain)) why = 'same website';
		else if (!own && nzbn && seen.nzbns.has(nzbn)) why = 'same NZBN';
		else if (!own && phone && seen.phones.has(phone)) why = 'same phone';
		else if (!own && name && name.split(' ').length > 1 && seen.names.has(name)) why = 'same name';
		if (why) {
			removed.push({ key: keyOf(r), domain: domain || null, name: r.fields?.name?.value, why });
			continue;
		}
		if (domain) seen.domains.add(domain);
		if (nzbn) seen.nzbns.add(nzbn);
		if (phone) seen.phones.add(phone);
		if (name) seen.names.add(name);
		kept.push(r);
	}
	return { kept, removed };
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const opts = flags();
	const has = (f) => existsSync(dataPath(f));
	if (!has('verified.jsonl') && !has('nzbn-candidates.jsonl')) throw new Error('Nothing to dedupe yet: approve a batch first (see README.md).');
	const rows = [
		...(has('verified.jsonl') ? readJsonl('verified.jsonl').map((r) => ({ key: r.domain, source: 'web', ...r })) : []),
		...(has('nzbn-candidates.jsonl') ? readJsonl('nzbn-candidates.jsonl') : [])
	];
	let existing = {};
	let blocked = {};
	let ownKeys = new Set();
	if (opts.offline) {
		console.warn('Offline: not checking existing listings, drafts or the do-not-list. Do not load this output.');
	} else {
		const client = db();
		const listings = await selectAll(client, 'fpc_listings', 'name, website, phone_1, phone_2');
		const drafts = await selectAll(client, 'fpc_listing_drafts', 'source_key, domain, phone, nzbn, name, status');
		const optOuts = await selectAll(client, 'fpc_do_not_list', 'domain, phone, nzbn');
		const optedOut = drafts.filter((d) => d.status === 'opted_out');
		const otherDrafts = drafts.filter((d) => d.status !== 'opted_out');
		ownKeys = new Set(otherDrafts.map((d) => d.source_key));
		existing = {
			domains: [...listings.map((l) => domainOf(/^https?:/.test(l.website ?? '') ? l.website : `https://${l.website}`)), ...otherDrafts.map((d) => d.domain)].filter(Boolean),
			phones: [...listings.flatMap((l) => [l.phone_1, l.phone_2]), ...otherDrafts.map((d) => d.phone)].map((p) => normalisePhone(p ?? '')).filter(Boolean),
			names: [...listings.map((l) => l.name), ...otherDrafts.map((d) => d.name)].map((n) => nameKey(n ?? '')).filter(Boolean),
			nzbns: otherDrafts.map((d) => d.nzbn).filter(Boolean)
		};
		blocked = {
			domains: [...optOuts.map((o) => o.domain), ...optedOut.map((d) => d.domain)].filter(Boolean),
			phones: [...optOuts.map((o) => o.phone), ...optedOut.map((d) => d.phone)].map((p) => normalisePhone(p ?? '')).filter(Boolean),
			nzbns: [...optOuts.map((o) => o.nzbn), ...optedOut.map((d) => d.nzbn)].filter(Boolean)
		};
	}
	const { kept, removed } = dedupe(rows, existing, blocked, ownKeys);
	writeJsonl('deduped.jsonl', opts.offline ? kept.map((r) => ({ ...r, offline: true })) : kept);
	writeJsonl('dedupe-report.jsonl', removed);
	console.log(`${kept.length} kept, ${removed.length} removed (see dedupe-report.jsonl).`);
}
