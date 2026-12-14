import { dev } from '$app/environment';
import { error } from '@sveltejs/kit';
import { hasAdminKey } from '$lib/server/admin-db.js';
import * as intake from '$lib/server/intake.js';
import { addActions } from '$lib/server/intake-actions.js';

/** The add form only needs to know the database is ready; the list lives in Listings. */
export async function load() {
	if (!dev) error(404, 'Not found');
	if (!hasAdminKey()) return { setup: 'key' };
	try {
		await intake.checkReady();
		return { setup: null };
	} catch (err) {
		if (err instanceof intake.SetupError) return { setup: 'migration', message: err.message };
		throw err;
	}
}

export const actions = addActions;
