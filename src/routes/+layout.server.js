import { sampleReviewsOn } from '$lib/server/sample-reviews.js';

/** @type {import('./$types').LayoutServerLoad} */
export function load() {
	// Dev only: flags the made-up reviews (src/lib/server/sample-reviews.js).
	return { sampleReviews: sampleReviewsOn() };
}
