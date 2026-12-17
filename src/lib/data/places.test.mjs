import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeForListing } from './places.js';

const crumb = (l) => {
	const r = placeForListing(l);
	return r && [r.region.name, r.place.kind === 'town' ? r.place.name : null].filter(Boolean).join(' › ');
};

test('places: a listing based in a town keeps Region › Town', () => {
	assert.equal(crumb({ city: 'Lower Hutt' }), 'Wellington › Lower Hutt');
	assert.equal(placeForListing({ city: 'Lower Hutt' }).place.kind, 'town');
});

test('places: a whole region (no towns picked) gives its region', () => {
	assert.equal(crumb({ city: 'Wellington region' }), 'Wellington');
	assert.equal(placeForListing({ city: 'Wellington region' }).place.slug, 'wellington');
	assert.equal(crumb({ city: 'Wellington and Nelson regions' }), 'Wellington');
	assert.equal(crumb({ city: "Hawke's Bay region" }), "Hawke's Bay");
	assert.equal(crumb({ city: 'Bay of Plenty region, Hamilton' }), 'Bay of Plenty');
});

test('places: otherwise the region of the first known town served', () => {
	assert.equal(crumb({ city: 'Somewhere odd', areas_served: 'Nowhere, Lower Hutt, Upper Hutt' }), 'Wellington');
	assert.equal(placeForListing({ city: 'Somewhere odd', areas_served: 'Lower Hutt' }).place.kind, 'region');
});

test('places: nationwide or unknown gives none', () => {
	assert.equal(placeForListing({ city: null, areas_served: null }), null);
	assert.equal(placeForListing({ city: 'All regions' }), null);
	assert.equal(placeForListing({ city: 'New Zealand' }), null);
	assert.equal(placeForListing({}), null);
});

test('nearbyRegions: neighbours first, never itself', async () => {
	const { nearbyRegions } = await import('./places.js');
	const { regions } = await import('./regions.js');
	const wellington = nearbyRegions('wellington').map((r) => r.slug);
	assert.ok(wellington.includes('manawatu-whanganui'), wellington.join());
	assert.ok(!wellington.includes('wellington'));
	assert.equal(nearbyRegions('southland')[0].slug, 'otago');
	for (const r of regions) assert.ok(nearbyRegions(r.slug).length >= 2, r.slug);
	assert.deepEqual(nearbyRegions('nowhere'), []);
});
