/**
 * Which CRM screens are switched on. Only screens connected to the real
 * database are shown; the sample-data prototypes (Today, Leads, Reviews,
 * Plans, Settings) stay in the code but are hidden
 * until each one is connected. To bring one back, add its path here.
 *
 * Every live screen uses the service-role key, so the whole CRM runs only on
 * the local dev server until it has a sign-in.
 */

/** Paths shown, matched exactly or as a prefix when `prefix` is set. */
export const LIVE_SCREENS = [
	{ path: '/admin/intake', prefix: true },
	// The list and each business's page (/admin/listings/[id]).
	{ path: '/admin/listings', prefix: true }
];

export const HOME = '/admin/listings';

export function isLive(pathname) {
	const path = pathname.replace(/\/+$/, '') || '/';
	return LIVE_SCREENS.some((s) => path === s.path || (s.prefix && path.startsWith(`${s.path}/`)));
}

/** Where a hidden screen sends you instead. */
export function fallbackFor(pathname) {
	return HOME;
}
