import { supabase } from '$lib/supabaseClient';
import { LISTING_FIELDS, withImage } from '$lib/server/listings.js';
import { addSampleReviews, sampleReviewsOn } from '$lib/server/sample-reviews.js';

async function getFeatured() {
	const { data, error } = await supabase
		.from('fpc_listings')
		.select(LISTING_FIELDS)
		.eq('is_active', true)
		.eq('is_featured', true)
		.limit(12);

	if (error) console.error('getFeatured', error.message);
	return shuffle((data ?? []).map((l) => addSampleReviews(withImage(l))));
}

/** Sponsors rotate on every request so each paid listing gets fair exposure. */
function shuffle(list) {
	const a = [...list];
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
}


async function getRecentReviews() {
	const { data, error } = await supabase
		.from('fpc_reviews')
		.select(
			'id, review_text, author_title, review_timestamp, fpc_listings!inner(id, slug, name, city, is_active, rating_ave, review_count)'
		)
		.eq('fpc_listings.is_active', true)
		.not('review_text', 'is', null)
		.order('review_timestamp', { ascending: false, nullsFirst: false })
		.limit(12);

	if (error) console.error('getRecentReviews', error.message);
	if (!data?.length && sampleReviewsOn()) return sampleRecentReviews();
	return (data ?? [])
		.filter((r) => r.review_text?.trim() && r.fpc_listings)
		.slice(0, 6)
		.map((r) => ({
			id: r.id,
			text: r.review_text.trim(),
			author: r.author_title,
			date: r.review_timestamp,
			listing: {
				id: r.fpc_listings.id,
				slug: r.fpc_listings.slug,
				name: r.fpc_listings.name,
				city: r.fpc_listings.city,
				rating: r.fpc_listings.rating_ave,
				reviewCount: r.fpc_listings.review_count
			}
		}));
}

/** Dev only: the newest sample reviews across active listings, when there are no real ones. */
async function sampleRecentReviews() {
	const { data } = await supabase.from('fpc_listings').select('id, slug, name, city, types').eq('is_active', true).limit(50);
	return (data ?? [])
		.map(addSampleReviews)
		.flatMap((l) =>
			(l.fpc_reviews ?? []).map((r) => ({
				id: r.id,
				text: r.review_text,
				author: r.author_title,
				date: r.review_timestamp,
				listing: { id: l.id, slug: l.slug, name: l.name, city: l.city, rating: l.rating_ave, reviewCount: l.review_count }
			}))
		)
		.sort((a, b) => b.date.localeCompare(a.date))
		.slice(0, 6);
}

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	const [featured, reviews] = await Promise.all([getFeatured(), getRecentReviews()]);
	return { featured: featured.slice(0, 4), reviews };
}
