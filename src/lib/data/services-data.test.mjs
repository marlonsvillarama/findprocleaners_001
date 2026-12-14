import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listingServiceItems } from './services-data.js';

const slugs = (t) => listingServiceItems(t).map((s) => s.slug);

test('services: the CRM words map to one entry each, in order', () => {
	assert.deepEqual(slugs('house cleaning service, commercial cleaning service, establishment, pressure washing service, pest control service'), ['house', 'commercial', 'pressure', 'pest-control']);
	assert.deepEqual(slugs('commercial cleaning service, establishment, carpet cleaning service, upholstery cleaning service, commercial cleaning service'), ['commercial', 'carpet', 'upholstery']);
	assert.deepEqual(listingServiceItems('garden and lawn maintenance service'), [{ slug: 'garden', label: 'Garden and lawn maintenance' }]);
});

test('services: house is House cleaning only (not end-of-tenancy or deep clean)', () => {
	assert.deepEqual(listingServiceItems('house cleaning service'), [{ slug: 'house', label: 'House cleaning' }]);
});

test('services: vehicle words, not carpet', () => {
	assert.deepEqual(slugs('vehicle detailing service, carpet cleaning service'), ['vehicle', 'carpet']);
	assert.deepEqual(slugs('car wash'), ['vehicle']);
});

test('services: unknown phrases are kept, tidied', () => {
	assert.deepEqual(listingServiceItems('Oven cleaning service, point_of_interest'), [{ slug: null, label: 'Oven' }]);
	assert.deepEqual(listingServiceItems('Rubbish removal'), [{ slug: null, label: 'Rubbish removal' }]);
});

test('services: nothing gives nothing', () => {
	assert.deepEqual(listingServiceItems(''), []);
	assert.deepEqual(listingServiceItems(null), []);
});
