// node --test src/lib/data/nz-postcodes.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EXCEPTIONS, RANGES, cleanPostcode, postcodeDestination, postcodeDigits, regionSlugForPostcode } from './nz-postcodes.js';
import { regions } from './regions.js';

const KNOWN = {
	northland: ['0110', '0230', '0310', '0410', '0505'],
	auckland: ['0610', '0632', '0931', '1010', '1081', '2104', '2120'],
	waikato: ['3204', '3434', '3500', '3330', '3910', '2121', '2402', '4376'],
	'bay-of-plenty': ['3010', '3110', '3120', '3611'],
	gisborne: ['4010'],
	'hawkes-bay': ['4110', '4120', '4108', '4200'],
	taranaki: ['4310', '4610', '4510', '4520'],
	'manawatu-whanganui': ['4410', '4500', '4702', '4814', '4930', '5510', '3920', '4625'],
	wellington: ['5010', '5022', '5032', '5512', '5810', '6011'],
	tasman: ['7020', '7120', '7110'],
	nelson: ['7010', '7011'],
	marlborough: ['7201', '7220', '7100'],
	'west-coast': ['7805', '7810', '7825'],
	canterbury: ['7300', '7400', '7614', '7700', '7910', '7924', '8011'],
	otago: ['9016', '9300', '9305', '9400', '9230'],
	southland: ['9600', '9710', '9810']
};

test('known postcodes map to their region', () => {
	for (const [slug, codes] of Object.entries(KNOWN)) {
		for (const code of codes) assert.equal(regionSlugForPostcode(code), slug, `${code} should be ${slug}`);
	}
});

test('every region is reachable and every slug is a real region', () => {
	const slugs = new Set(regions.map((r) => r.slug));
	for (const [, , slug] of [...RANGES, ...EXCEPTIONS]) assert.ok(slugs.has(slug), slug);
	for (const r of regions) assert.ok(KNOWN[r.slug]?.length, `${r.slug} has test postcodes`);
});

test('main ranges and exceptions each never overlap', () => {
	for (const list of [RANGES, EXCEPTIONS]) {
		const sorted = [...list].sort((a, b) => a[0] - b[0]);
		for (let i = 1; i < sorted.length; i++) assert.ok(sorted[i][0] > sorted[i - 1][1], `${sorted[i - 1]} overlaps ${sorted[i]}`);
	}
});

test('only four digits count as a postcode', () => {
	assert.equal(cleanPostcode(' 6011 '), '6011');
	assert.equal(cleanPostcode('601'), '');
	assert.equal(cleanPostcode('60111'), '');
	assert.equal(cleanPostcode('Lower Hutt'), '');
	assert.equal(regionSlugForPostcode('0050'), null);
	assert.equal(regionSlugForPostcode('abcd'), null);
});

test('postcodeDigits keeps digits only, at most 8', () => {
	assert.equal(postcodeDigits(' 60-11a'), '6011');
	assert.equal(postcodeDigits('Lower Hutt'), '');
	assert.equal(postcodeDigits('1234567890'), '12345678');
});

test('postcodeDestination: region for an NZ postcode, nationwide error page otherwise', () => {
	assert.deepEqual(postcodeDestination('6011'), { href: '/cleaners/wellington?postcode=6011', region: 'wellington' });
	assert.equal(postcodeDestination('2121').href, '/cleaners/waikato?postcode=2121');
	assert.deepEqual(postcodeDestination('90210'), { href: '/cleaners/new-zealand?postcode=90210', region: null });
	assert.equal(postcodeDestination('0001').href, '/cleaners/new-zealand?postcode=0001');
	assert.equal(postcodeDestination('601').href, '/cleaners/new-zealand?postcode=601');
	assert.deepEqual(postcodeDestination(''), { empty: true });
	assert.deepEqual(postcodeDestination('abc'), { empty: true });
});
