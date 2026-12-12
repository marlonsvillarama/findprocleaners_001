import { loadListingPage } from '$lib/server/listing-page.js';

/** @type {import('./$types').PageServerLoad} */
export async function load({ params }) {
	return loadListingPage(params, '/enquire');
}
