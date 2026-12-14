// Run: node --test src/lib/data/service-areas.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// For the later dynamic imports: resolve $lib/ and stub .svelte icons, so modules
// written for SvelteKit (services.js, intake-rules.js) load under plain node.
const LIB = new URL('../', import.meta.url).href;
registerHooks({
	resolve: (s, c, next) => next(s.startsWith('$lib/') ? LIB + s.slice(5) : s, c),
	load: (url, c, next) => (url.endsWith('.svelte') ? { format: 'module', source: 'export default {}', shortCircuit: true } : next(url, c))
});
import { regions } from './regions.js';
import { cleanRegions, chosenTowns, coverage, coveredTowns, describeAreasServed, describeCoverage, listWords } from './service-areas.js';

const wellington = regions.find((r) => r.slug === 'wellington');
const waikato = regions.find((r) => r.slug === 'waikato');

test('cleanRegions keeps known slugs once, in order', () => {
	assert.deepEqual(cleanRegions(['Wellington', 'nowhere', 'waikato', 'wellington']), ['wellington', 'waikato']);
	assert.deepEqual(cleanRegions('auckland'), ['auckland']);
	assert.deepEqual(cleanRegions([]), []);
});

test('listWords joins naturally', () => {
	assert.equal(listWords(['A']), 'A');
	assert.equal(listWords(['A', 'B']), 'A and B');
	assert.equal(listWords(['A', 'B', 'C']), 'A, B and C');
});

test('a region with no chosen towns is covered whole', () => {
	const [c] = coverage(['wellington'], []);
	assert.equal(c.whole, true);
	assert.deepEqual(coveredTowns(['wellington'], []), wellington.towns.map((t) => t.name));
});

test('chosen towns narrow only their own region', () => {
	const c = coverage(['wellington', 'waikato'], ['lower hutt', 'Hamilton', 'Queenstown']);
	assert.deepEqual(c.map((x) => [x.region.slug, x.whole, x.towns]), [
		['wellington', false, ['Lower Hutt']],
		['waikato', false, ['Hamilton']]
	]);
	assert.deepEqual(chosenTowns(['wellington'], ['Lower Hutt', 'Hamilton']), ['Lower Hutt']);
	assert.deepEqual(coveredTowns(['wellington', 'waikato'], ['Lower Hutt']), ['Lower Hutt', ...waikato.towns.map((t) => t.name)]);
});

test('describeCoverage labels', () => {
	assert.equal(describeCoverage(['wellington'], []), 'Wellington region');
	assert.equal(describeCoverage(['wellington', 'waikato'], []), 'Wellington and Waikato regions');
	assert.equal(describeCoverage(['wellington'], ['Upper Hutt', 'Lower Hutt']), 'Lower Hutt and Upper Hutt');
	assert.equal(describeCoverage(['wellington', 'waikato'], ['Hamilton']), 'Wellington region, Hamilton');
	assert.equal(describeCoverage([], []), '');
});

test('describeAreasServed collapses a full region and keeps older text', () => {
	assert.equal(describeAreasServed(coveredTowns(['wellington'], []).join(', ')), 'All of Wellington region');
	assert.equal(describeAreasServed('Lower Hutt, Upper Hutt'), 'Lower Hutt, Upper Hutt');
	assert.equal(describeAreasServed(`${coveredTowns(['waikato'], []).join(', ')}, Lower Hutt`), 'All of Waikato region; Lower Hutt');
	assert.equal(describeAreasServed('Hamilton, Ponsonby suburbs'), 'Hamilton; Ponsonby suburbs');
	assert.equal(describeAreasServed(''), '');
});

test('All regions', async () => {
	const { ALL_REGION_SLUGS, isAllRegions } = await import('./service-areas.js');
	assert.equal(ALL_REGION_SLUGS.length, regions.length);
	assert.equal(isAllRegions(ALL_REGION_SLUGS, []), true);
	assert.equal(isAllRegions(ALL_REGION_SLUGS, ['Lower Hutt']), false);
	assert.equal(isAllRegions(['wellington'], []), false);
	assert.equal(describeCoverage(ALL_REGION_SLUGS, []), 'All regions');
	assert.equal(describeAreasServed(coveredTowns(ALL_REGION_SLUGS, []).join(', ')), 'Across New Zealand');
});

test('formatPhoneTyping groups digits as they are typed', async () => {
	const { formatPhoneTyping, formatPhone } = await import('./nz-phone.js');
	const typed = (s) => [...s].map((_, i) => formatPhoneTyping(s.slice(0, i + 1)));
	assert.deepEqual(typed('0215550199'), ['0', '02', '021', '021 5', '021 55', '021 555', '021 555 0', '021 555 01', '021 555 019', '021 555 0199']);
	assert.equal(formatPhoneTyping('093001234'), '09 300 1234');
	assert.equal(formatPhoneTyping('0800123456'), '0800 123 456');
	assert.equal(formatPhoneTyping('021 555 01999999'), '021 5550 1999');
	assert.equal(formatPhoneTyping('+64 21 555'), '+64 21 555');
	assert.equal(formatPhoneTyping('21555'), '21555');
	assert.equal(formatPhoneTyping('abc'), '');
	// Finished numbers match the blur formatting.
	for (const n of ['0215550199', '093001234', '0800123456', '02755501999']) assert.equal(formatPhoneTyping(n), formatPhone(n));
});

test('cleanAreaPhones keeps chosen towns only, tidied, and flags bad numbers', async () => {
	const { cleanAreaPhones } = await import('./service-areas.js');
	const input = { 'area_phone::Hamilton': '075550101', 'area_phone::Cambridge': '12', 'area_phone::Lower Hutt': '04 555 0101' };
	const { values, errors } = cleanAreaPhones(input, ['waikato'], ['Hamilton', 'Cambridge']);
	assert.deepEqual(values, { Hamilton: '07 555 0101' });
	assert.deepEqual(Object.keys(errors), ['area_phone::Cambridge']);
	// A whole region has no chosen towns, so no town phones.
	assert.deepEqual(cleanAreaPhones(input, ['waikato'], []).values, {});
	// Saved values (the panel's object form) are read too.
	assert.deepEqual(cleanAreaPhones({ area_phones: { Hamilton: '07 555 0101' } }, ['waikato'], ['Hamilton']).values, { Hamilton: '07 555 0101' });
});

test('cleanAreaPhones keeps a covered region\'s main number, and drops it with the region', async () => {
	const { cleanAreaPhones, regionPhoneKey } = await import('./service-areas.js');
	const input = { 'area_phone::region:waikato': '02131111111', 'area_phone::region:northland': '09 555 0101', 'area_phone::region:otago': 'x' };
	const { values, errors } = cleanAreaPhones(input, ['waikato', 'otago'], []);
	assert.equal(regionPhoneKey('waikato'), 'region:waikato');
	assert.deepEqual(values, { 'region:waikato': '021 3111 1111' });
	assert.deepEqual(Object.keys(errors), ['area_phone::region:otago']);
});

test('new services: vehicle and pest control match their own words, not carpet', async () => {
	const { typesFor } = await import('./services-data.js');
	const { services, listingOffers } = await import('./services.js');
	const vehicle = services.find((s) => s.slug === 'vehicle');
	const pest = services.find((s) => s.slug === 'pest-control');
	assert.equal(typesFor(['vehicle', 'pest-control']), 'vehicle detailing service, pest control service');
	assert.ok(listingOffers(typesFor(['vehicle']), vehicle));
	assert.ok(listingOffers(typesFor(['pest-control']), pest));
	assert.ok(!listingOffers('carpet cleaning', vehicle));
	assert.ok(!listingOffers('carpet cleaning', pest));
});

test('tabOf: the outreach status only; being live is separate', async () => {
	const { tabOf } = await import('../admin/intake-rules.js');
	assert.equal(tabOf({ status: 'new' }), 'new');
	assert.equal(tabOf({ status: 'reviewing' }), 'new');
	assert.equal(tabOf({ status: 'contacted' }), 'contacted');
	assert.equal(tabOf({ status: 'details_in' }), 'details_in');
	// Older rows from when Live was a status read as Details in.
	assert.equal(tabOf({ status: 'approved', listing_id: 'x' }), 'details_in');
	// A listing switched on or off doesn't change the status tab.
	assert.equal(tabOf({ status: 'new', listing_id: 'x' }), 'new');
	assert.equal(tabOf({ status: 'rejected' }), 'closed');
	assert.equal(tabOf({ status: 'opted_out', listing_id: 'x' }), 'closed');
});

test('garden service matches garden and lawn, not cleaning text', async () => {
	const { typesFor } = await import('./services-data.js');
	const { services, listingOffers } = await import('./services.js');
	const garden = services.find((s) => s.slug === 'garden');
	assert.equal(garden.path, 'garden-maintenance');
	assert.ok(listingOffers(typesFor(['garden']), garden));
	assert.ok(listingOffers('lawn mowing', garden));
	for (const other of ['carpet cleaning', 'house cleaning service', 'commercial cleaning service, establishment']) assert.ok(!listingOffers(other, garden), other);
	// No other service claims the garden words.
	for (const s of services.filter((s) => s.slug !== 'garden')) assert.ok(!listingOffers(typesFor(['garden']), s), s.slug);
});

test('Auckland is five areas; old town names resolve to their area', async () => {
	const { findTown, findRegionForTown } = await import('./regions.js');
	const auckland = regions.find((r) => r.slug === 'auckland');
	assert.deepEqual(auckland.towns.map((t) => t.name), ['Central Auckland', 'North Shore', 'West Auckland', 'East Auckland', 'South Auckland']);
	assert.equal(findTown('Manukau').name, 'South Auckland');
	assert.equal(findTown('waitakere').name, 'West Auckland');
	assert.equal(findTown('Auckland').name, 'Central Auckland');
	assert.equal(findRegionForTown('Howick').slug, 'auckland');
	assert.equal(findTown('Lower Hutt').name, 'Lower Hutt');
	assert.equal(findTown(''), null);
});

test('a stored old name counts as its area, not the whole region', () => {
	const [c] = coverage(['auckland'], ['Auckland', 'North Shore']);
	assert.equal(c.whole, false);
	assert.deepEqual(c.towns, ['Central Auckland', 'North Shore']);
	assert.deepEqual(chosenTowns(['auckland'], ['Manukau']), ['South Auckland']);
});

test('place pages: old slugs resolve, filters keep the region name with the region', async () => {
	const { resolvePlace, findPlace, placeForCity } = await import('./places.js');
	assert.equal(resolvePlace('waitakere').slug, 'west-auckland');
	assert.equal(resolvePlace('manukau').slug, 'south-auckland');
	assert.equal(resolvePlace('auckland').slug, 'auckland');
	assert.equal(placeForCity('Auckland').slug, 'auckland');
	assert.equal(placeForCity('Papakura').slug, 'south-auckland');
	assert.ok(!findPlace('central-auckland').names.includes('Auckland'));
	assert.ok(findPlace('south-auckland').names.includes('Manukau'));
	assert.ok(findPlace('auckland').names.includes('Auckland'));
	assert.equal(findPlace('manukau'), null);
});

test('phoneForTown: a town\'s own number, else its region\'s main number', async () => {
	const { phoneForTown } = await import('./service-areas.js');
	const phones = { 'region:northland': '09 407 0101', 'Whangārei': '021 3111 1111' };
	assert.deepEqual(phoneForTown(phones, 'Whangārei', 'northland'), { phone: '021 3111 1111', from: 'town' });
	assert.deepEqual(phoneForTown(phones, 'Kaitaia', 'northland'), { phone: '09 407 0101', from: 'region' });
	assert.deepEqual(phoneForTown(phones, 'Hamilton', 'waikato'), { phone: '', from: null });
});
