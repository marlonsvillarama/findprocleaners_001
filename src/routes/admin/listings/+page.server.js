import { dev } from '$app/environment';
import { error, fail, redirect } from '@sveltejs/kit';
import { listQuery } from '$lib/admin/listing-filter.js';
import { hasAdminKey } from '$lib/server/admin-db.js';
import * as intake from '$lib/server/intake.js';
import * as listings from '$lib/server/admin-listings.js';
import { outreachActions } from '$lib/server/intake-actions.js';

/**
 * Every business: intake entries through outreach to live, plus listings
 * added before Intake (no entry). The page sorts them into tabs.
 */
export async function load({ url }) {
	if (!dev) error(404, 'Not found');
	// Older ?id= links opened the modal; each business now has its own page.
	const openId = Number(url.searchParams.get('id'));
	if (openId) redirect(307, `/admin/listings/${openId}${listQuery(url.searchParams)}`);
	if (!hasAdminKey()) return { setup: 'key', drafts: [], listings: [] };
	try {
		const [drafts, all] = await Promise.all([intake.listDrafts(), listings.listListings()]);
		return { setup: null, drafts, listings: all };
	} catch (err) {
		if (err instanceof intake.SetupError) return { setup: 'migration', message: err.message, drafts: [], listings: [] };
		throw err;
	}
}

/** Show or hide a listing that has no intake entry. */
async function toggle(request, active) {
	if (!dev) error(404, 'Not found');
	const id = Number((await request.formData()).get('id'));
	if (!id) error(400, 'Missing id');
	try {
		const result = await listings.setActive(id, active);
		return result.errors ? fail(400, result) : result;
	} catch (err) {
		return fail(500, { errors: { form: err.message } });
	}
}

export const actions = {
	...outreachActions,
	listingHide: ({ request }) => toggle(request, false),
	listingShow: ({ request }) => toggle(request, true)
};
