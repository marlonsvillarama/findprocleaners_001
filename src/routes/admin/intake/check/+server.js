/** Live duplicate check for the intake form. Dev only, like the page. */
import { dev } from '$app/environment';
import { error, json } from '@sveltejs/kit';
import { hasAdminKey } from '$lib/server/admin-db.js';
import { findDuplicates } from '$lib/server/intake.js';

export async function GET({ url }) {
	if (!dev) error(404, 'Not found');
	if (!hasAdminKey()) return json({ exact: [], near: [] });
	const q = (k) => url.searchParams.get(k) ?? '';
	const excludeId = Number(q('exclude')) || null;
	try {
		return json(await findDuplicates({ name: q('name'), phone: q('phone'), mobile: q('mobile'), website: q('website'), excludeId }));
	} catch {
		return json({ exact: [], near: [] });
	}
}
