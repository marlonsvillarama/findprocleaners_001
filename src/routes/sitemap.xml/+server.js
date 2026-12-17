import { site } from '$lib/content/nz.js';
import { country, placeForListing, placeHref } from '$lib/data/places.js';
import { listingOffers, services } from '$lib/data/services.js';
import { searchable } from '$lib/server/search.js';
import { listingHref } from '$lib/utils.js';

const STATIC_PAGES = [
	'/',
	'/how-it-works',
	'/about',
	'/list-your-business',
	'/contact',
	'/advertising',
	'/privacy',
	'/terms'
];

/** Every listing that appears in search, read in pages (PostgREST caps a response at 1000 rows). */
async function getListings() {
	const rows = [];
	for (let from = 0; ; from += 1000) {
		const { data, error } = await searchable('id, name, city, types').order('id').range(from, from + 999);
		if (error) {
			console.error('sitemap', error.message);
			break;
		}
		rows.push(...(data ?? []));
		if (!data || data.length < 1000) break;
	}
	return rows;
}

const xmlEscape = (s) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Only indexable URLs: static pages, places and place+service pages with at
 * least one listing, and every listed cleaner's profile. Empty places are
 * left out (their pages are noindex).
 */
export async function GET() {
	const listings = await getListings();

	const urls = new Set(STATIC_PAGES);
	const unknownCities = new Set();

	for (const listing of listings) {
		urls.add(listingHref(listing));

		const found = placeForListing(listing);
		if (!found) unknownCities.add(listing.city);
		const placesForListing = [country];
		// Region pages only: town URLs redirect to their region.
		if (found) placesForListing.push(found.region);
		const offered = services.filter((s) => listingOffers(listing.types, s));
		for (const place of placesForListing) {
			urls.add(placeHref(place));
			for (const s of offered) urls.add(placeHref(place, s));
		}
	}

	if (unknownCities.size) {
		console.warn('sitemap: listing cities not in the place registry:', [...unknownCities].join(', '));
	}

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls].map((u) => `<url><loc>${xmlEscape(site.url + u)}</loc></url>`).join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
