/**
 * Intake writes real data with the service-role key, and the CRM has no
 * sign-in yet, so it exists only on the dev server (npm run dev on your own
 * computer). Any production build answers 404 here.
 */
import { dev } from '$app/environment';
import { error } from '@sveltejs/kit';

export function load() {
	if (!dev) error(404, 'Not found');
	return {};
}
