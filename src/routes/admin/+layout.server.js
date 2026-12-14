/**
 * The internal CRM. It has no sign-in yet and its live screens use the
 * service-role key, so it exists only on the local dev server: the public
 * build answers 404 for every /admin page. Screens still on sample data are
 * hidden (see $lib/admin/screens.js) and redirect to a live one.
 * Never indexed, and never prerendered into the public build.
 */
import { dev } from '$app/environment';
import { error, redirect } from '@sveltejs/kit';
import { fallbackFor, isLive } from '$lib/admin/screens.js';

export const prerender = false;

export async function load({ url, setHeaders }) {
	if (!dev) error(404, 'Not found');
	if (!isLive(url.pathname)) redirect(307, fallbackFor(url.pathname));
	setHeaders({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' });
	return { intake: await intakeCount() };
}

/** Businesses still to contact, for the nav badge. */
async function intakeCount() {
	const { hasAdminKey, adminDb } = await import('$lib/server/admin-db.js');
	if (!hasAdminKey()) return { toContact: 0 };
	try {
		const { count, error } = await adminDb().from('fpc_listing_drafts').select('id', { count: 'exact', head: true }).in('status', ['new', 'reviewing']);
		return { toContact: error ? 0 : (count ?? 0) };
	} catch {
		return { toContact: 0 };
	}
}
