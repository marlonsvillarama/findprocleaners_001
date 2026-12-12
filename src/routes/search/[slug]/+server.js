import { error, redirect } from '@sveltejs/kit';
import { resolvePlace } from '$lib/data/places.js';
import { findService } from '$lib/data/services.js';
import { canonicalHref } from '$lib/server/search.js';

/**
 * Legacy /search/{slug}?service=… URLs move permanently to /cleaners/{place}/{service},
 * keeping sort, filters and page. Unknown places are 404s.
 */
export function GET({ params, url }) {
	const place = resolvePlace(params.slug);
	if (!place) error(404, 'We don’t have a page for that place yet.');
	const service = findService(url.searchParams.get('service') ?? '');
	redirect(301, canonicalHref(place, service, url));
}
