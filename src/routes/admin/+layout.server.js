/**
 * The internal CRM. Prototype: sample data only, no sign-in yet.
 * Never indexed, and never prerendered into the public build.
 */
export const prerender = false;

export function load({ setHeaders }) {
	setHeaders({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' });
	return {};
}
