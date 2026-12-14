// Run: node --test src/lib/admin/email-templates.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// The app's $lib alias, for plain node.
const LIB = new URL('../', import.meta.url).href;
registerHooks({ resolve: (s, c, next) => next(s.startsWith('$lib/') ? LIB + s.slice(5) : s, c) });
const { DEFAULT_TEMPLATE } = await import('./details-request.js');
const { REQUEST_ID, TEMPLATES_MAX, cleanEntry, pickTemplate, readTemplates, removeEntry, restoreEntry, saveEntry, seedTemplates } = await import('./email-templates.js');

const legacy = { subject: 'Saved subject', body: 'Saved body' };

test('seed: Request details from the old template, else the default', () => {
	const [t] = seedTemplates(legacy);
	assert.equal(t.id, REQUEST_ID);
	assert.equal(t.status, 'contacted');
	assert.equal(t.subject, 'Saved subject');
	assert.equal(seedTemplates(null)[0].body, DEFAULT_TEMPLATE.body);
	assert.equal(readTemplates(null, legacy)[0].subject, 'Saved subject');
	assert.equal(readTemplates({ templates: [{ id: 'a', name: 'A', status: 'bogus', subject: 's', body: 'b' }] }, legacy)[0].status, null);
});

test('cleanEntry: names required, short and unique; text checked', () => {
	const list = seedTemplates(null);
	assert.equal(cleanEntry({ name: ' ', subject: 's', body: 'b' }, list).errors.template_name, 'Give the template a name.');
	assert.equal(cleanEntry({ name: 'request DETAILS', subject: 's', body: 'b' }, list).errors.template_name, 'Another template has this name.');
	assert.ok(cleanEntry({ name: 'x'.repeat(61), subject: 's', body: 'b' }, list).errors.template_name);
	assert.ok(cleanEntry({ name: 'Nudge', subject: '', body: '' }, list).errors.template_subject);
	const ok = cleanEntry({ name: '  Follow  up ', status: 'details_in', subject: 'Hi', body: 'Body' }, list);
	assert.equal(ok.values.name, 'Follow up');
	assert.equal(ok.values.status, 'details_in');
	assert.ok(ok.values.id && ok.values.id !== REQUEST_ID);
	// Renaming itself to the same name is fine; a deleted id is refused.
	assert.ok(cleanEntry({ id: REQUEST_ID, name: 'Request details', subject: 's', body: 'b' }, list).values);
	assert.ok(cleanEntry({ id: 'gone', name: 'Gone', subject: 's', body: 'b' }, list).errors.form);
	const full = Array.from({ length: TEMPLATES_MAX }, (_, i) => ({ id: `t${i}`, name: `T${i}`, status: null, subject: 's', body: 'b' }));
	assert.ok(cleanEntry({ name: 'One more', subject: 's', body: 'b' }, full).errors.form);
});

test('save, remove, restore in place; last one stays', () => {
	const a = seedTemplates(null)[0];
	const b = { id: 'b', name: 'B', status: 'details_in', subject: 's', body: 'b' };
	const c = { id: 'c', name: 'C', status: null, subject: 's', body: 'b' };
	let list = saveEntry(saveEntry([a], b), c);
	assert.deepEqual(list.map((t) => t.id), [REQUEST_ID, 'b', 'c']);
	list = saveEntry(list, { ...b, name: 'B2' });
	assert.equal(list[1].name, 'B2');
	const r = removeEntry(list, 'b');
	assert.equal(r.index, 1);
	assert.deepEqual(r.list.map((t) => t.id), [REQUEST_ID, 'c']);
	assert.deepEqual(restoreEntry(r.list, r.removed, r.index).map((t) => t.id), [REQUEST_ID, 'b', 'c']);
	assert.equal(restoreEntry([a, { ...c, name: 'B2' }], r.removed, 1)[1].name, 'B2 (restored)');
	assert.ok(removeEntry([a], REQUEST_ID).error);
});

test('pickTemplate: by status tab, else the first', () => {
	const list = [{ id: 'x', status: null }, { id: 'y', status: 'contacted' }, { id: 'z', status: 'new' }];
	assert.equal(pickTemplate(list, 'contacted').id, 'y');
	assert.equal(pickTemplate(list, 'reviewing').id, 'z');
	assert.equal(pickTemplate(list, 'approved').id, 'x');
});
