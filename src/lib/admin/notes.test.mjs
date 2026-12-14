// Run: node --test src/lib/admin/notes.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOTE_MAX, addNoteItem, cleanNoteText, editNoteItem, readNoteItem, removeNoteItem, restoreNoteItem } from './notes.js';

const a = { id: 'a', text: 'First', at: '2026-12-01T00:00:00.000Z', edited_at: null };
const b = { id: 'b', text: 'Second', at: '2026-12-02T00:00:00.000Z', edited_at: null };
const c = { id: 'c', text: 'Third', at: '2026-12-03T00:00:00.000Z', edited_at: null };

test('note text: trimmed, required, capped', () => {
	assert.deepEqual(cleanNoteText('  Called\r\nleft msg '), { text: 'Called\nleft msg' });
	assert.equal(cleanNoteText('   ').error, 'Write a note first.');
	assert.ok(cleanNoteText('x'.repeat(NOTE_MAX + 1)).error);
});

test('add, edit, remove, restore in place', () => {
	let notes = addNoteItem([a, b], c);
	assert.deepEqual(notes.map((n) => n.id), ['a', 'b', 'c']);
	notes = editNoteItem(notes, 'b', 'Second, fixed', '2026-12-04T00:00:00.000Z');
	assert.equal(notes[1].text, 'Second, fixed');
	assert.equal(notes[1].edited_at, '2026-12-04T00:00:00.000Z');
	const removed = notes[1];
	notes = removeNoteItem(notes, 'b');
	assert.deepEqual(notes.map((n) => n.id), ['a', 'c']);
	notes = restoreNoteItem(notes, removed);
	assert.deepEqual(notes.map((n) => n.id), ['a', 'b', 'c']);
	assert.equal(restoreNoteItem(notes, removed).length, 3);
	assert.deepEqual(addNoteItem(null, a), [a]);
});

test('readNoteItem accepts only a well-formed note', () => {
	assert.deepEqual(readNoteItem(JSON.stringify({ ...a, extra: 1 })), a);
	assert.equal(readNoteItem('{bad'), null);
	assert.equal(readNoteItem({ id: '', text: 'x', at: a.at }), null);
	assert.equal(readNoteItem({ id: 'x', text: ' ', at: a.at }), null);
	assert.equal(readNoteItem({ id: 'x', text: 'ok', at: 'nope' }), null);
});
