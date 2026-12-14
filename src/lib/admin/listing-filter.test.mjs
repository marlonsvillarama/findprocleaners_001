// Run: node --test src/lib/admin/listing-filter.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// The app's $lib alias, for plain node.
const LIB = new URL('../', import.meta.url).href;
registerHooks({ resolve: (s, c, next) => next(s.startsWith('$lib/') ? LIB + s.slice(5) : s, c) });
const { filterDrafts, listQuery, siteKeyOf, statusKeyOf } = await import('./listing-filter.js');
const { STATUSES, isClosed, isLive, tabOf } = await import('./intake-rules.js');

const drafts = [
	{ id: 1, name: 'Alpha', status: 'new', listing_id: 11 },
	{ id: 2, name: 'Bravo', status: 'contacted', listing_id: 12 },
	{ id: 3, name: 'Charlie', status: 'details_in', listing_id: null },
	{ id: 4, name: 'Delta', status: 'approved', listing_id: 14 },
	{ id: 5, name: 'Echo', status: 'rejected', listing_id: 15 }
];
const active = new Map([[11, true], [12, false], [14, true], [15, false]]);
const names = (q) => filterDrafts(drafts, new URLSearchParams(q), active).map((d) => d.name);

test('live is the listing switch, not the status', () => {
	assert.equal(isLive(drafts[0], true), true);
	assert.equal(isLive(drafts[1], false), false);
	assert.equal(isLive(drafts[2], true), false); // no listing yet
	assert.equal(isLive({ listing_id: 9 }, undefined), false);
	assert.equal(isClosed(drafts[4]), true);
	assert.equal(isClosed(drafts[0]), false);
});

test('older approved rows read as Details in', () => {
	assert.equal(tabOf(drafts[3]), 'details_in');
	assert.equal(STATUSES.approved.label, 'Details in');
});

test('status and site filters combine', () => {
	assert.deepEqual(names(''), ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo']);
	assert.deepEqual(names('site=live'), ['Alpha', 'Delta']);
	assert.deepEqual(names('site=off'), ['Bravo', 'Charlie', 'Echo']);
	assert.deepEqual(names('status=details_in'), ['Charlie', 'Delta']);
	assert.deepEqual(names('status=details_in&site=live'), ['Delta']);
	assert.deepEqual(names('status=new&site=live&q=alp'), ['Alpha']);
});

test('old status links fall back; the filter carries across', () => {
	assert.equal(statusKeyOf(new URLSearchParams('status=approved')), 'all');
	assert.equal(statusKeyOf(new URLSearchParams('status=hidden')), 'all');
	assert.equal(siteKeyOf(new URLSearchParams('site=nope')), 'any');
	assert.equal(listQuery(new URLSearchParams('status=contacted&site=live&q=hutt&x=1')), '?status=contacted&site=live&q=hutt');
	assert.equal(listQuery(new URLSearchParams('status=approved')), '');
});
