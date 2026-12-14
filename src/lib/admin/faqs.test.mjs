// Run: node --test src/lib/admin/faqs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FAQ_MAX, cleanFaqs, shownFaqs } from './faqs.js';

test('trims, keeps order, drops fully empty pairs', () => {
	const { values, errors } = cleanFaqs(JSON.stringify([
		{ q: '  Are you insured? ', a: ' Yes.\r\nFully. ' },
		{ q: '', a: '   ' },
		{ q: 'One-off cleans?', a: 'Yes' }
	]));
	assert.deepEqual(errors, {});
	assert.deepEqual(values, [{ q: 'Are you insured?', a: 'Yes.\nFully.' }, { q: 'One-off cleans?', a: 'Yes' }]);
});

test('half-filled pairs get an error under the missing half, keyed by position', () => {
	const { errors } = cleanFaqs([{ q: 'Ok?', a: 'Ok' }, { q: 'No answer?', a: '' }, { q: '', a: 'No question' }]);
	assert.deepEqual(Object.keys(errors).sort(), ['faq-1-a', 'faq-2-q']);
});

test('caps lengths and count', () => {
	assert.ok(cleanFaqs([{ q: 'x'.repeat(201), a: 'a' }]).errors['faq-0-q']);
	assert.ok(cleanFaqs([{ q: 'q', a: 'x'.repeat(1001) }]).errors['faq-0-a']);
	const many = Array.from({ length: FAQ_MAX + 1 }, (_, i) => ({ q: `Q${i}`, a: 'A' }));
	assert.match(cleanFaqs(many).errors.faqs, /Remove 1/);
	assert.deepEqual(cleanFaqs(many.slice(0, FAQ_MAX)).errors, {});
});

test('bad input', () => {
	assert.ok(cleanFaqs('{nope').errors.faqs);
	assert.deepEqual(cleanFaqs('').values, []);
	assert.deepEqual(cleanFaqs(null).values, []);
	assert.deepEqual(cleanFaqs({}).values, []);
});

test('shownFaqs keeps complete pairs only', () => {
	assert.deepEqual(shownFaqs([{ q: 'Q', a: 'A' }, { q: 'Q2', a: '' }, null]), [{ q: 'Q', a: 'A' }]);
	assert.deepEqual(shownFaqs(null), []);
});
