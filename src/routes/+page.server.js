import { supabase } from '$lib/supabaseClient';
import { LISTING_FIELDS, withImage } from '$lib/server/listings.js';

async function getFeatured() {
	const { data, error } = await supabase
		.from('fpc_listings')
		.select(LISTING_FIELDS)
		.eq('is_active', true)
		.eq('is_featured', true)
		.limit(12);

	if (error) console.error('getFeatured', error.message);
	return shuffle((data ?? []).map(withImage));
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
			'id, review_text, author_title, review_timestamp, fpc_listings!inner(id, name, city, is_active, rating_ave, review_count)'
		)
		.eq('fpc_listings.is_active', true)
		.not('review_text', 'is', null)
		.order('review_timestamp', { ascending: false, nullsFirst: false })
		.limit(12);

	if (error) console.error('getRecentReviews', error.message);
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
				name: r.fpc_listings.name,
				city: r.fpc_listings.city,
				rating: r.fpc_listings.rating_ave,
				reviewCount: r.fpc_listings.review_count
			}
		}));
}

/** @type {import('./$types').PageServerLoad} */
export async function load() {
	const [featured, reviews] = await Promise.all([getFeatured(), getRecentReviews()]);
	return { featured: featured.slice(0, 4), reviews };
}
