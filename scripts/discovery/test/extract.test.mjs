import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extractPage, mergePages, cleanTitle } from '../lib/extract-page.js';
import { classify } from '../classify.mjs';

const html = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');

test('JSON-LD business details win, with sources', () => {
	const page = extractPage(html('home.html'), 'https://kowhai.example/');
	const f = mergePages([page], { hits: [{ town: 'Lower Hutt' }] });
	assert.equal(f.name.value, 'Kōwhai Sparkle Cleaning Ltd');
	assert.equal(f.name.source, 'https://kowhai.example/');
	assert.equal(f.phone.value, '0215550199');
	assert.equal(f.phone.display, '021 555 0199');
	assert.equal(f.email.value, 'hello@kowhai.example');
	assert.equal(f.town.value, 'Lower Hutt');
	assert.equal(f.region.value, 'wellington');
	assert.equal(f.street.value, '12 Example Street');
	assert.ok(f.areas.value.includes('Upper Hutt'));
	assert.ok(!f.areas.value.includes('Lower Hutt'));
	for (const s of ['house', 'end-of-tenancy', 'carpet', 'commercial']) assert.ok(f.services.value.includes(s), s);
	assert.equal(f.logoHint.value, 'https://kowhai.example/img/logo.png');
});

test('contact and about links stay on the same site', () => {
	const page = extractPage(html('home.html'), 'https://kowhai.example/');
	assert.deepEqual(page.innerLinks, ['https://kowhai.example/contact-us', 'https://kowhai.example/about']);
});

test('script text and image file names are not treated as contacts', () => {
	const page = extractPage(html('home.html'), 'https://kowhai.example/');
	assert.ok(!page.textPhones.includes('099999999'));
	assert.ok(!page.textEmails.some((e) => e.includes('png')));
});

test('no description or page text is kept in the merged fields', () => {
	const f = mergePages([extractPage(html('home.html'), 'https://kowhai.example/')]);
	assert.ok(!('description' in f));
	assert.ok(!JSON.stringify(f).includes('We offer regular cleaning'));
});

test('falls back to the title and text; franchise pages are flagged', () => {
	const page = extractPage(html('plain.html'), 'https://brightpanes.example/');
	const f = mergePages([page], { hits: [{ town: 'Hamilton' }] });
	assert.equal(f.name.value, 'Bright Panes Window Co');
	assert.equal(f.phone.value, '078381234');
	assert.equal(f.town.value, 'Hamilton');
	assert.deepEqual(f.services.value, ['window']);
	const c = classify({ domain: 'brightpanes.example', fields: f });
	assert.equal(c.needsLook, true);
});

test('cleanTitle drops generic parts', () => {
	assert.equal(cleanTitle('Home | Acme Cleaners'), 'Acme Cleaners');
	assert.equal(cleanTitle('Contact Us'), '');
});
