/**
 * Checks for an image link pasted in the CRM, before the server fetches it.
 * The address rules live in $lib/data/public-url.js (shared with the page).
 */
import { checkPublicUrl, isPrivateIp } from '../data/public-url.js';

export { isPrivateIp };

/**
 * @returns {{ url: URL } | { error: string }}
 */
export function checkImageUrl(raw, options = {}) {
	if (!String(raw ?? '').trim()) return { error: 'Paste a link to an image.' };
	const r = checkPublicUrl(raw, options);
	if ('error' in r && r.error === 'Use a link to a public website.') return { error: 'Use a link to an image on a public website.' };
	return r;
}
