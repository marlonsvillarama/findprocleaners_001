// node --test src/lib/admin/intake-rules.test.mjs
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const lib = fileURLToPath(new URL('..', import.meta.url));
registerHooks({
	resolve: (spec, ctx, next) => next(spec.startsWith('$lib/') ? pathToFileURL(lib + spec.slice(5)).href : spec, ctx)
});
const { checkContact } = await import('./intake-rules.js');

const base = { name: 'Test delete me FB', regions: ['waikato'] };

test('Facebook page: a link elsewhere is an error', () => {
	const { errors } = checkContact({ ...base, phone: '021 555 0199', facebook_url: 'example.co.nz' });
	assert.equal(errors.facebook_url, 'Paste a link to their Facebook page.');
});

test('Facebook page: tidied to a full link', () => {
	const { values, errors } = checkContact({ ...base, facebook_url: ' facebook.com/testdeleteme.example/ ' });
	assert.equal(errors.facebook_url, undefined);
	assert.equal(values.facebook_url, 'https://facebook.com/testdeleteme.example');
	assert.equal(checkContact({ ...base, facebook_url: 'https://m.facebook.com/x' }).values.facebook_url, 'https://m.facebook.com/x');
});

test('Facebook page alone is enough contact', () => {
	const { errors } = checkContact({ ...base, facebook_url: 'facebook.com/x' });
	assert.deepEqual(errors, {});
});

test('No contact at all: the message names Facebook too', () => {
	const { errors } = checkContact(base);
	assert.equal(errors.phone, 'Add a phone number, mobile, website, Facebook page or email, so you can get in touch.');
});

test('Mobile: a bad number is an error', () => {
	assert.equal(checkContact({ ...base, mobile: '12' }).errors.mobile, 'Enter a NZ phone number, like 021 555 0199.');
});

test('Mobile alone is enough contact, and is tidied', () => {
	const { values, errors } = checkContact({ ...base, mobile: '0215550199' });
	assert.deepEqual(errors, {});
	assert.equal(values.mobile, '021 555 0199');
});
