import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseListingParam } from './listing-url.js';

test('listing url: a slug is looked up as a slug, with no id', () => {
	assert.deepEqual(parseListingParam('kiwi-shine-cleaning'), { slug: 'kiwi-shine-cleaning', id: null });
	assert.deepEqual(parseListingParam('Kiwi-Shine-Cleaning'), { slug: 'kiwi-shine-cleaning', id: null });
	assert.deepEqual(parseListingParam('kiwi-shine-cleaning-2'), { slug: 'kiwi-shine-cleaning-2', id: null });
});

test('listing url: older links also carry their id', () => {
	assert.deepEqual(parseListingParam('123-kiwi-shine-cleaning'), { slug: '123-kiwi-shine-cleaning', id: '123' });
	assert.deepEqual(parseListingParam('123'), { slug: '123', id: '123' });
	// A name that starts with a number is a slug first; its "id" is only a fallback.
	assert.deepEqual(parseListingParam('24-7-cleaning'), { slug: '24-7-cleaning', id: '24' });
	assert.equal(parseListingParam('123abc').id, null);
});

test('listing url: empty or overlong is a 404', () => {
	assert.equal(parseListingParam(''), null);
	assert.equal(parseListingParam(undefined), null);
	assert.equal(parseListingParam('a'.repeat(121)), null);
});
