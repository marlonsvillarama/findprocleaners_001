import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Batches write files: point the pipeline at a throwaway folder before loading it.
const dir = mkdtempSync(join(tmpdir(), 'fpc-discovery-'));
process.env.DISCOVERY_DATA_DIR = dir;
const { parseEntity, evaluateEntity } = await import('../lib/nzbn-entity.js');
const batch = await import('../lib/batch.js');
const { dedupe } = await import('../dedupe.mjs');

const record = (over = {}) => ({
	nzbn: '9429000000001',
	entityName: 'KOWHAI SPARKLE LIMITED',
	entityTypeDescription: 'NZ Limited Company',
	entityStatusDescription: 'Registered',
	tradingNames: [{ name: 'Kōwhai Sparkle Cleaning' }],
	addresses: {
		addressList: [
			{ addressType: 'REGISTERED', address1: '1 Accountant Lane', address2: 'Auckland', postCode: '1010' },
			{ addressType: 'OFFICE', address1: '2 Example Street', address2: 'Lower Hutt', postCode: '5010' }
		]
	},
	phoneNumbers: [{ phoneCountryCode: '64', phoneAreaCode: '021', phoneNumber: '5550199' }],
	emailAddresses: [{ emailAddress: 'Hello@Kowhai.example' }],
	websites: [{ url: 'www.kowhai.example' }],
	industryClassifications: [{ classificationCode: 'N000000', classificationDescription: 'Cleaning service - domestic' }],
	roles: [{ rolePerson: { firstName: 'Should', lastName: 'Not Appear' } }],
	...over
});

test('register records are reduced without people or streets', () => {
	const e = parseEntity(record());
	assert.equal(e.phones[0], '0215550199');
	assert.equal(e.emails[0], 'hello@kowhai.example');
	assert.ok(!JSON.stringify(e).includes('Not Appear'), 'no people');
	assert.ok(!/Example Street|Accountant Lane|5010/.test(JSON.stringify(e)), 'no streets or postcodes');
	const { row } = evaluateEntity(e, { term: 'cleaning' });
	assert.equal(row.key, 'nzbn:9429000000001');
	assert.equal(row.fields.name.value, 'Kōwhai Sparkle Cleaning');
	assert.equal(row.fields.town.value, 'Lower Hutt', 'business address wins over the registered office');
	assert.deepEqual(row.fields.services.value, ['house']);
	assert.equal(row.domain, 'kowhai.example');
	assert.equal(row.fields.street, undefined);
	assert.equal(row.needsLook, false);
});

test('register records that are not seed-city cleaning businesses are left out', () => {
	const skip = (over) => evaluateEntity(parseEntity(record(over))).skip;
	assert.match(skip({ entityStatusDescription: 'Removed' }), /not registered/);
	assert.match(skip({ industryClassifications: [{ classificationDescription: 'Carpet laying' }] }), /not cleaning/);
	assert.match(skip({ addresses: { addressList: [{ addressType: 'OFFICE', address1: 'Dunedin' }] } }), /outside the seed cities/);
	assert.match(skip({ entityTypeDescription: 'Sole Trader', tradingNames: [] }), /sole trader/);
	const nameOnly = evaluateEntity(parseEntity(record({ industryClassifications: [] }))).row;
	assert.equal(nameOnly.needsLook, true, 'no industry on the register: a person checks it');
});

test('dedupe matches the same business across web and register rows', () => {
	const web = { key: 'kowhai.example', domain: 'kowhai.example', score: 90, fields: { name: { value: 'Kowhai Sparkle Cleaning' }, phone: { value: '0215550199' } }, nzbn: { nzbn: '9429000000001' } };
	const reg = evaluateEntity(parseEntity(record())).row;
	const noSite = { key: 'nzbn:2', domain: '', score: 70, fields: { name: { value: 'Tui Window Washing' } }, nzbn: { nzbn: '2' } };
	const other = { key: 'nzbn:3', domain: '', score: 70, fields: { name: { value: 'Rata Carpet Care' } }, nzbn: { nzbn: '3' } };
	const { kept, removed } = dedupe([web, reg, noSite, other], {}, { nzbns: ['3'] });
	assert.deepEqual(kept.map((r) => r.key).sort(), ['nzbn:2', 'nzbn:9429000000001'], 'the stronger record of the same business wins');
	assert.deepEqual(removed.map((r) => r.why).sort(), ['on the do-not-list', 'same website']);
	// A draft that is already saved is an update, not a duplicate of itself.
	const again = dedupe([reg], { nzbns: ['9429000000001'], domains: ['kowhai.example'] }, {}, new Set(['nzbn:9429000000001']));
	assert.equal(again.kept.length, 1);
});

test('a batch blocks the next until approved, and rows marked no are dropped for good', () => {
	try {
		const rows = [1, 2, 3].map((n) => ({ key: `site${n}.example`, title: `Site, "${n}"` }));
		assert.equal(batch.pendingBatch('web'), null);
		const name = batch.writeBatch('web', rows, [['title', (r) => r.title]]);
		assert.equal(name, 'web-001');
		assert.equal(batch.pendingBatch('web'), 'web-001');
		assert.deepEqual([...batch.seenKeys('web')], ['site1.example', 'site2.example', 'site3.example']);
		// A person marks the second row "no" (as a spreadsheet would save it).
		const file = join(dir, 'batches', 'web-001.csv');
		writeFileSync(file, readFileSync(file, 'utf8').replace('yes,site2.example', 'No,site2.example').replace(/\n/g, '\r\n'));
		const result = batch.approveBatch('web');
		assert.deepEqual(result, { name: 'web-001', kept: 2, dropped: 1 });
		assert.equal(batch.pendingBatch('web'), null);
		const approved = readFileSync(join(dir, 'candidates.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l).key);
		assert.deepEqual(approved, ['site1.example', 'site3.example']);
		assert.ok(batch.seenKeys('web').has('site2.example'), 'a dropped row is never offered again');
		assert.throws(() => batch.approveBatch('web'), /No web search batch/);
		assert.equal(batch.writeBatch('web', [{ key: 'site4.example' }], []), 'web-002');
	} finally {
		rmSync(dir, { recursive: true, force: true });
	}
});

test('CSV reader handles quotes, commas and CRLF', () => {
	assert.deepEqual(batch.parseCsv('a,b\r\n"x, ""y""",z\r\n'), [['a', 'b'], ['x, "y"', 'z']]);
});
