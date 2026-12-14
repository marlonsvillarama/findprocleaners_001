import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const lib = fileURLToPath(new URL('..', import.meta.url));
registerHooks({
	resolve: (spec, ctx, next) => next(spec.startsWith('$lib/') ? pathToFileURL(lib + spec.slice(5)).href : spec, ctx)
});
const { cleanHouseScopes, checkContact, HOUSE_SCOPES } = await import('./intake-rules.js');

test('house scopes: the four choices, in order', () => {
	assert.deepEqual(HOUSE_SCOPES.map((h) => h.label), ['Interior', 'Exterior', 'Roof', 'Floor']);
});

test('house scopes: Interior by default when House cleaning has nothing chosen', () => {
	assert.deepEqual(cleanHouseScopes(['house'], []), ['interior']);
	assert.deepEqual(cleanHouseScopes(['house', 'carpet'], undefined), ['interior']);
});

test('house scopes: none without House cleaning', () => {
	assert.deepEqual(cleanHouseScopes(['carpet'], ['roof']), []);
	assert.deepEqual(cleanHouseScopes([], ['interior']), []);
});

test('house scopes: unknown values dropped, order kept, no repeats', () => {
	assert.deepEqual(cleanHouseScopes(['house'], ['floor', 'garage', 'roof', 'roof']), ['roof', 'floor']);
	assert.deepEqual(cleanHouseScopes(['house'], ['garage']), ['interior']);
});

test('house scopes: checkContact carries them with the services', () => {
	const { values } = checkContact({ name: 'Test', phone: '021 555 0100', services: ['house'], house_scopes: ['exterior'] });
	assert.deepEqual(values.house_scopes, ['exterior']);
});
