/**
 * Sample reviews, photos and videos for looking at layouts on the dev server.
 *
 * Made up in memory, never written to the database, and only while `vite dev`
 * runs (`dev` is false in the production build, so none of this ships). Each
 * listing with no real reviews gets 2 to 6, the same ones on every reload, and
 * one with no photos gets up to 8 sample photos (static/sample) and sometimes a
 * video (a sample photo as its poster).
 * Turn them off with SAMPLE_REVIEWS=off in .env.
 */
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { serviceData } from '$lib/data/services-data.js';

export const sampleReviewsOn = () => dev && env.SAMPLE_REVIEWS !== 'off';

const TEXTS = [
	'Great job, thank you.',
	'On time, friendly and the house looked amazing. Will book again.',
	'Really happy with the clean. They were in and out in under three hours and nothing was missed.',
	'Good communication from the first message. The quote was clear and the final price matched it exactly.',
	'They did a solid job overall, though they ran about forty minutes late. They texted ahead, which I appreciated.',
	'We used them for the end-of-tenancy clean and got our full bond back. The property manager even commented on how clean the oven was.',
	'Brilliant. The bathroom grout looks new again and they cleaned behind the fridge without being asked.',
	'Second time using them and just as good as the first. Same cleaner both times, which makes a difference.',
	'The team was polite and careful around our two dogs. Floors were spotless.',
	'Decent clean but a couple of the windowsills were missed. They came back the next day to sort it, no fuss.',
	'Booked a deep clean before family came to stay for Christmas. Kitchen cupboards, skirting boards, the lot. Worth every dollar.',
	'Quick to reply, easy to book online and turned up exactly when they said they would.',
	'Not the cheapest quote we got, but the quality was noticeably better than the last company we used.',
	'Our office has been cleaned by them for six months now. Reliable every week, and they let us know in advance about the public holiday changes.',
	'Carpets came up much better than I expected, even the stain by the ranch slider that I thought was permanent.',
	'Fine. Did what was asked.',
	'They cleaned the outside of our two-storey house and the deck in one visit. Moss is gone and the paths look brand new. Would recommend to anyone in the area.',
	'Lovely people. Took the time to ask what mattered most to us before starting and focused on those rooms.',
	'Price went up a little from the quote because the job took longer than planned. They explained why, but I would have liked a heads-up before they started.',
	'Five stars. Honest, hard-working and they left the place smelling fresh without any heavy chemical smell.'
];

const NAMES = ['Sarah T.', 'Mike R.', 'Aroha W.', 'James P.', 'Priya K.', 'Tom H.', 'Hannah L.', 'Wiremu N.', 'Emma C.', 'David S.', 'Mei L.', 'Grace M.', 'Ben F.', 'Anika D.', 'Liam O.', 'Rachel B.'];

const JOBS = {
	house: ['Weekly clean, 3-bedroom house', 'Fortnightly clean, 2-bedroom apartment', 'One-off spring clean'],
	'end-of-tenancy': ['End-of-tenancy clean, 3-bedroom rental', 'Move-out clean before inspection'],
	'deep-clean': ['Deep clean before guests arrived', 'Deep clean after renovation dust'],
	commercial: ['Office clean, 20 desks', 'Weekly clean for a small clinic'],
	'post-construction': ['Builders clean, new townhouse'],
	carpet: ['Carpet clean before moving out', 'Lounge and hallway carpet clean'],
	window: ['Exterior windows, two-storey house', 'Inside and out window clean'],
	upholstery: ['Sofa and armchair clean', 'Dining chairs upholstery clean'],
	pressure: ['House wash before selling', 'Driveway and deck water blast'],
	vehicle: ['Full interior detail, family SUV'],
	'pest-control': ['Ant treatment, whole house'],
	garden: ['Lawn mow and hedge trim']
};

const SUBURBS = {
	auckland: ['Ponsonby', 'Mount Eden', 'Takapuna', 'Remuera', 'Henderson', 'Howick', 'Papakura'],
	wellington: ['Karori', 'Newtown', 'Johnsonville', 'Kelburn', 'Island Bay'],
	christchurch: ['Riccarton', 'Fendalton', 'Sumner', 'Papanui', 'Halswell'],
	hamilton: ['Hillcrest', 'Rototuna', 'Chartwell', 'Flagstaff'],
	tauranga: ['Mount Maunganui', 'Bethlehem', 'Papamoa', 'Otumoetai'],
	dunedin: ['Roslyn', 'Mornington', 'St Clair', 'Andersons Bay']
};

/** Small seeded generator, so a listing gets the same reviews on every load. */
function rng(seed) {
	let t = (Number(seed) || 1) * 2654435761;
	return () => {
		t += 0x6d2b79f5;
		let x = t;
		x = Math.imul(x ^ (x >>> 15), x | 1);
		x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
		return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
	};
}

const pick = (r, list) => list[Math.floor(r() * list.length)];

/** Mostly 4s and 5s, now and then a 2 or 3, so low scores show too. */
const score = (r) => {
	const x = r();
	return x < 0.08 ? 2 : x < 0.22 ? 3 : x < 0.55 ? 4 : 5;
};

function servicesOf(listing) {
	const types = String(listing.types ?? '').toLowerCase();
	const slugs = serviceData.filter((s) => s.types.some((t) => types.includes(t))).map((s) => s.slug);
	return slugs.length ? slugs : ['house'];
}

function suburbsOf(listing) {
	const city = String(listing.city ?? '').toLowerCase();
	const key = Object.keys(SUBURBS).find((k) => city.includes(k));
	return key ? SUBURBS[key] : [listing.city?.replace(/ region$/i, '') || 'Auckland'];
}

/** @param {any} listing */
export function sampleReviewsFor(listing) {
	const r = rng(listing.id);
	const count = 2 + Math.floor(r() * 5);
	const services = servicesOf(listing);
	const suburbs = suburbsOf(listing);
	const now = Date.now();
	return Array.from({ length: count }, (_, n) => {
		const base = score(r);
		const cats = [0, 0, 0, 0].map(() => Math.max(1, Math.min(5, base + (r() < 0.3 ? (r() < 0.5 ? -1 : 1) : 0))));
		const rating = Math.round((cats.reduce((a, b) => a + b, 0) / 4) * 10) / 10;
		const service = pick(r, services);
		const at = new Date(now - Math.floor(r() * 300 + n * 3) * 86_400_000);
		return {
			id: `sample-${listing.id}-${n}`,
			review_id: `sample-${listing.id}-${n}`,
			review_link: null,
			review_timestamp: at.toISOString(),
			review_text: pick(r, TEXTS),
			author_title: pick(r, NAMES),
			rating,
			job_title: pick(r, JOBS[service] ?? JOBS.house),
			service,
			suburb: pick(r, suburbs),
			rating_quality: cats[0],
			rating_cost: cats[1],
			rating_schedule: cats[2],
			rating_communication: cats[3]
		};
	}).sort((a, b) => b.review_timestamp.localeCompare(a.review_timestamp));
}

const PHOTOS = ['kitchen', 'bathroom', 'lounge', 'living-room', 'dining-room', 'carpet', 'office', 'driveway'];

/** Sample photos and maybe a video for a listing with none (photo_sources, as withImage builds them). */
function addSampleMedia(listing) {
	if (listing.photo_sources?.length || listing.video) return listing;
	const r = rng(Number(listing.id) * 7 + 3);
	const count = Math.floor(r() * 9);
	const start = Math.floor(r() * PHOTOS.length);
	const photo_sources = Array.from({ length: count }, (_, i) => ({ src: `/sample/${PHOTOS[(start + i) % PHOTOS.length]}.jpg`, width: 1200, height: 900 }));
	const video = r() < 0.35 ? { provider: 'sample', id: '', thumb: `/sample/${PHOTOS[(start + 3) % PHOTOS.length]}.jpg` } : null;
	return { ...listing, photo_sources, video };
}

/**
 * The listing with sample reviews (its rating and count too) when it has no
 * real reviews, and sample photos and video when it has none.
 */
export function addSampleReviews(listing) {
	if (!sampleReviewsOn() || !listing?.id) return listing;
	listing = addSampleMedia(listing);
	if (listing.review_count > 0 || listing.fpc_reviews?.length) return listing;
	const reviews = sampleReviewsFor(listing);
	const avg = reviews.reduce((a, b) => a + b.rating, 0) / reviews.length;
	return { ...listing, fpc_reviews: reviews, review_count: reviews.length, rating_ave: Math.round(avg * 10) / 10 };
}

/** Re-sort a page of rows after adding sample ratings (featured first, as the query does). */
export function resortSample(rows, sort) {
	if (!sampleReviewsOn() || (sort !== 'rating' && sort !== 'reviews')) return rows;
	const key = sort === 'rating' ? 'rating_ave' : 'review_count';
	return [...rows].sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || (b[key] ?? 0) - (a[key] ?? 0) || a.name.localeCompare(b.name));
}
