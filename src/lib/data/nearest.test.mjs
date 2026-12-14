// node --test src/lib/data/nearest.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { closeness, sortNearest, townInRegion } from './nearest.js';
import { findRegionBySlug, findTown } from './regions.js';
import { placeSlug } from './places.js';

const wellington = findRegionBySlug('wellington');
const lowerHutt = findTown('Lower Hutt');

test('townInRegion finds a town of this region by slug, and nothing else', () => {
	assert.equal(townInRegion(wellington, 'lower-hutt', placeSlug)?.name, 'Lower Hutt');
	assert.equal(townInRegion(wellington, 'hamilton', placeSlug), null);
	assert.equal(townInRegion(wellington, 'wellington', placeSlug), null); // shares the region page
	assert.equal(townInRegion(wellington, '', placeSlug), null);
});

test('closeness: naming the town wins; otherwise the nearest named town', () => {
	assert.deepEqual(closeness({ city: 'Lower Hutt' }, lowerHutt), { serves: true, km: 0 });
	assert.equal(closeness({ areas_served: 'Wellington, Lower Hutt, Porirua' }, lowerHutt).serves, true);
	const upper = closeness({ city: 'Upper Hutt' }, lowerHutt);
	const masterton = closeness({ city: 'Masterton' }, lowerHutt);
	assert.equal(upper.serves, false);
	assert.ok(upper.km < masterton.km, `${upper.km} < ${masterton.km}`);
	assert.equal(closeness({ city: 'Somewhere' }, lowerHutt).km, Infinity);
	// "Lower Hutt" is not matched inside a longer word
	assert.equal(closeness({ city: 'Lower Huttville' }, lowerHutt).serves, false);
});

test('sortNearest: featured, then serves the town, then distance, rating, name', () => {
	const rows = [
		{ name: 'Far', city: 'Masterton', rating_ave: 5 },
		{ name: 'Near', city: 'Upper Hutt', rating_ave: 3 },
		{ name: 'Here B', city: 'Lower Hutt', rating_ave: 4 },
		{ name: 'Here A', areas_served: 'Lower Hutt', rating_ave: 4 },
		{ name: 'Here low', city: 'Lower Hutt', rating_ave: null },
		{ name: 'Nowhere', city: null, rating_ave: 5 },
		{ name: 'Featured far', city: 'Masterton', is_featured: true }
	];
	assert.deepEqual(
		sortNearest(rows, lowerHutt).map((r) => r.name),
		['Featured far', 'Here A', 'Here B', 'Here low', 'Near', 'Far', 'Nowhere']
	);
});
