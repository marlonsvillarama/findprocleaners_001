/**
 * Synthetic sample data for the CRM prototype (CRM-BRIEF.md).
 *
 * Every business, customer and review here is made up. Contacts use the
 * reserved .example domain and 555 numbers. The data is generated from a
 * fixed seed so the server render and the browser always agree, and ages are
 * measured from NOW (rounded to the hour) so "overdue" stays meaningful.
 */
import { regions } from '$lib/data/regions.js';
import { services } from '$lib/data/services.js';
import { overallRating } from '$lib/data/reviews.js';
import { nameSlug } from '$lib/utils.js';
import { TYPE_WORDS } from '$lib/data/services-data.js';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export const NOW = Math.floor(Date.now() / HOUR) * HOUR;

/** Small seeded generator (mulberry32): the same data on every load. */
function seeded(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const rand = seeded(20261213);
const pick = (list) => list[Math.floor(rand() * list.length)];
const between = (min, max) => min + Math.floor(rand() * (max - min + 1));
const chance = (p) => rand() < p;
const iso = (ms) => new Date(ms).toISOString();

// ---------------------------------------------------------------------------
// Fixed lists
// ---------------------------------------------------------------------------

/** Lead statuses in pipeline order; Spam and Closed sit outside it. */
export const LEAD_STATUSES = [
	{ id: 'new', label: 'New', key: '1' },
	{ id: 'contacted', label: 'Contacted', key: '2' },
	{ id: 'quoted', label: 'Quoted', key: '3' },
	{ id: 'won', label: 'Won', key: '4' },
	{ id: 'lost', label: 'Lost', key: '5' },
	{ id: 'closed', label: 'Closed', key: '6' },
	{ id: 'spam', label: 'Spam' }
];
export const OPEN_STATUSES = ['new', 'contacted', 'quoted'];
/** Hours a lead can stay New before it counts as overdue (CRM-BRIEF.md §5.3). */
export const OVERDUE_HOURS = 48;

export const REVIEW_STATUSES = [
	{ id: 'pending', label: 'Pending' },
	{ id: 'published', label: 'Published' },
	{ id: 'rejected', label: 'Rejected' }
];
export const REJECT_REASONS = [
	'Abusive or offensive',
	'Not a real customer',
	'Conflict of interest',
	'Contains private details'
];
export const REASSIGN_REASONS = [
	'Customer chose the wrong cleaner',
	'Cleaner does not offer this service',
	'Cleaner does not cover this town',
	'Listing is inactive'
];

export const PLANS = [
	{ id: 'free', label: 'Free', price: 0 },
	{ id: 'premium', label: 'Premium', price: 49 },
	{ id: 'sponsored', label: 'Sponsored', price: 129 }
];
export const SLOTS_PER_CELL = 3;

export const STAFF = [
	{ id: 'admin', name: 'Admin', role: 'Admin' },
	{ id: 'sam', name: 'Sam Rivera', role: 'Editor' },
	{ id: 'jo', name: 'Jo Kerr', role: 'Editor' },
	{ id: 'system', name: 'System', role: 'Automatic' }
];

// ---------------------------------------------------------------------------
// Listings
// ---------------------------------------------------------------------------

const NAME_START = [
	'Tidy', 'Sparkle', 'Fresh Start', 'Kiwi', 'Harbour', 'Southern', 'Clearview', 'Spotless',
	'Pure', 'Bright', 'Tūī', 'Kōwhai', 'Fern', 'Summit', 'Coastal', 'Pōhutukawa', 'Silverline',
	'True Blue', 'Rimu', 'Tōtara', 'Mainland', 'Northern', 'Bayside', 'Riverstone', 'Little Bird',
	'Greenleaf', 'Clean Slate', 'Shine On', 'Hilltop', 'Westside'
];
const NAME_END = {
	house: ['Cleaning', 'Home Cleaning', 'Cleaners', 'Home Services'],
	'end-of-tenancy': ['Bond Cleaning', 'Move-Out Cleaning', 'Cleaning'],
	commercial: ['Commercial Cleaning', 'Office Cleaning', 'Facility Services'],
	carpet: ['Carpet Care', 'Carpet Cleaning', 'Carpet and Upholstery'],
	window: ['Window Co.', 'Window Cleaning', 'Glass and Gutters'],
	'deep-clean': ['Cleaning Co.', 'Deep Cleaning', 'Cleaners'],
	upholstery: ['Upholstery Care', 'Fabric Care'],
	pressure: ['Pressure Washing', 'Exterior Wash', 'Wash Co.'],
	'post-construction': ['Builders Cleans', 'Construction Cleaning']
};
/** The `types` words the public site parses, per service. */
export { TYPE_WORDS };
const BLURBS = [
	'Locally owned and operated, with a small team who turn up when we say we will.',
	'Fully insured, police-vetted staff and eco-friendly products as standard.',
	'We bring our own equipment and leave the place ready to live in.',
	'Regular weekly and fortnightly cleans, plus one-off deep cleans before you move.',
	'Free quotes, no lock-in contracts and a re-clean if anything is missed.',
	'Family business with over ten years of experience across the region.'
];

const allTowns = regions.flatMap((r) => r.towns.map((t) => ({ ...t, region: r })));
// Weight towns by region size so Auckland, Wellington and Canterbury carry more listings.
const busyRegions = ['auckland', 'wellington', 'canterbury', 'waikato', 'bay-of-plenty', 'otago'];
function pickTown() {
	if (chance(0.6)) {
		const region = regions.find((r) => r.slug === pick(busyRegions)) ?? regions[0];
		return { ...pick(region.towns.slice(0, 4)), region };
	}
	return pick(allTowns);
}

const usedNames = new Set();
function businessName(service, town) {
	for (let i = 0; i < 12; i++) {
		const name = `${pick(NAME_START)} ${pick(NAME_END[service.slug] ?? ['Cleaning'])}`;
		if (!usedNames.has(name)) {
			usedNames.add(name);
			return name;
		}
	}
	const name = `${pick(NAME_START)} ${town.name} Cleaning`;
	usedNames.add(name);
	return name;
}

const PHOTO_FILES = ['kitchen', 'bathroom', 'living-room', 'lounge', 'dining-room', 'carpet', 'office', 'driveway'];

function makeListing(i) {
	const id = 1001 + i;
	const town = pickTown();
	const main = pick(services);
	const extra = chance(0.55) ? pick(services.filter((s) => s.slug !== main.slug)) : null;
	const serviceSlugs = extra ? [main.slug, extra.slug] : [main.slug];
	// One deliberately long name, so tables have to truncate it.
	const name = i === 7
		? 'The Original Mainland Carpet, Upholstery and Window Cleaning Company'
		: businessName(main, town);
	const slug = nameSlug(name);
	const plan = chance(0.14) ? 'sponsored' : chance(0.2) ? 'premium' : 'free';
	const sparse = chance(0.25); // imported listings that nobody has filled in yet
	const photos = sparse ? 0 : between(0, 6);
	const nearby = town.region.towns.filter((t) => t.name !== town.name).slice(0, between(0, 4));
	const reviewCount = chance(0.2) ? 0 : between(1, 46);

	return {
		id,
		name,
		city: town.name,
		region: town.region.slug,
		regionName: town.region.name,
		services: serviceSlugs,
		types: serviceSlugs.map((s) => TYPE_WORDS[s]).join(', '),
		description: sparse ? '' : `${pick(BLURBS)} ${pick(BLURBS)}`,
		phone: sparse && chance(0.5) ? '' : `021 555 0${String(100 + i).slice(-3)}`,
		email: sparse && chance(0.4) ? '' : `hello@${slug}.example`,
		website: sparse || chance(0.3) ? '' : `https://${slug}.example`,
		image_url: '',
		hasLogo: !sparse && chance(0.6),
		areas: nearby.map((t) => t.name),
		area_service: !chance(0.08),
		photos: Array.from({ length: photos }, (_, p) => ({
			id: `${id}-p${p}`,
			src: `/sample/${PHOTO_FILES[(i + p) % PHOTO_FILES.length]}.jpg`,
			caption: chance(0.5) ? '' : pick(['Kitchen after a deep clean', 'Bathroom tiles and grout', 'Lounge carpet', 'Office floor', 'Driveway before and after'])
		})),
		plan,
		is_featured: plan === 'sponsored',
		claimed: !sparse && chance(0.55),
		verified: !sparse && chance(0.35),
		active: !chance(0.07),
		free_quotes: chance(0.6),
		rating_ave: reviewCount ? Math.round((3.4 + rand() * 1.6) * 10) / 10 : 0,
		review_count: reviewCount,
		fpc_reviews: [],
		createdAt: iso(NOW - between(30, 700) * DAY),
		updatedAt: iso(NOW - between(1, 120) * DAY - between(0, 23) * HOUR)
	};
}

export const listings = Array.from({ length: 60 }, (_, i) => makeListing(i));

/** What a complete listing has, in the order the editor checklist shows it. */
export const COMPLETENESS_CHECKS = [
	{ key: 'logo', label: 'Logo', test: (l) => l.hasLogo },
	{ key: 'description', label: 'Description of 80 characters or more', test: (l) => (l.description ?? '').trim().length >= 80 },
	{ key: 'services', label: 'At least one service', test: (l) => l.services.length > 0 },
	{ key: 'areas', label: 'Areas served', test: (l) => l.areas.length > 0 || l.area_service === false },
	{ key: 'phone', label: 'Phone number', test: (l) => Boolean(l.phone) },
	{ key: 'email', label: 'Email address', test: (l) => Boolean(l.email) },
	{ key: 'website', label: 'Website', test: (l) => Boolean(l.website) },
	{ key: 'photos', label: 'Three photos or more', test: (l) => l.photos.length >= 3 }
];

export function completeness(listing) {
	const missing = COMPLETENESS_CHECKS.filter((c) => !c.test(listing));
	const score = Math.round(((COMPLETENESS_CHECKS.length - missing.length) / COMPLETENESS_CHECKS.length) * 100);
	return { score, missing };
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

const FIRST = ['Aroha', 'Ben', 'Charlotte', 'Daniel', 'Ella', 'Finn', 'Grace', 'Hemi', 'Isla', 'Jack', 'Kiri', 'Liam', 'Maia', 'Noah', 'Olivia', 'Pita', 'Ruby', 'Sam', 'Tama', 'Zoe', 'Wiremu', 'Anika', 'Priya', 'Leo', 'Mei', 'Hannah', 'Tom', 'Sione', 'Ana', 'Oscar'];
const LAST = ['Thompson', 'Ngata', 'Walker', 'Patel', 'Smith', 'Wilson', 'Tane', 'Brown', 'Taylor', 'Chen', 'Williams', 'Parata', 'Singh', 'Martin', 'Clarke', 'Kaur', 'Harris', 'Young', 'King', 'Moana'];

const JOBS = {
	house: [
		['Fortnightly clean for a 3-bedroom house', 'Looking for someone to do kitchen, two bathrooms, vacuuming and mopping every second week. We have a friendly dog who can be kept outside.'],
		['Weekly clean while we have a newborn', 'Weekly help with floors, bathrooms and the kitchen for the next few months. Mornings suit best.'],
		['Regular clean for an elderly parent', 'My mum lives alone in a 2-bedroom unit and needs a light clean each week. Someone patient and reliable please.']
	],
	'end-of-tenancy': [
		['End-of-tenancy clean, 2-bedroom flat', 'Moving out on the 20th and need the flat ready for the final inspection. Oven, windows inside, and carpets vacuumed.'],
		['Bond clean before handover', 'Three-bedroom rental, property manager inspects on Friday afternoon. Need ovens and rangehood done properly.']
	],
	commercial: [
		['Office cleaning, 12 desks', 'Small office on the first floor. Looking for two evening cleans a week: desks, kitchen, toilets and vacuuming.'],
		['After-hours clean for a café', 'Daily clean of kitchen floors and customer toilets after close at 4pm. Need someone food-safety aware.']
	],
	carpet: [
		['Carpet clean for lounge and hallway', 'Two kids and a cat. The lounge and hallway carpets need a proper steam clean, plus a few stains near the couch.'],
		['Carpet cleaning before we sell', 'Whole house, about 110 square metres of carpet, before photos for the listing next week.']
	],
	window: [
		['Two-storey house windows inside and out', 'Around 20 windows, some upstairs and hard to reach. Also the glass balustrade on the deck.'],
		['Shopfront windows every month', 'Single shopfront with large glass panels. Looking for a monthly clean before opening.']
	],
	'deep-clean': [
		['Deep clean after renovation of kitchen', 'Builders have just finished. Dust everywhere, cupboards inside need wiping out, and the floor needs a good scrub.'],
		['Spring deep clean, 4-bedroom home', 'Want a one-off deep clean: inside the oven and fridge, skirting boards, window tracks and behind appliances.']
	],
	upholstery: [
		['Clean a fabric couch and two armchairs', 'Light grey fabric suite with some marks from kids and a dog. Can you come to the house?'],
		['Mattress cleaning, three beds', 'Three queen mattresses that need freshening up before guests arrive next month.']
	],
	pressure: [
		['Water blast driveway and paths', 'Concrete driveway about 40 metres long plus the front path. Moss is making it slippery.'],
		['Wash the house exterior and deck', 'Weatherboard house, single storey, and a wooden deck that has gone green over winter.']
	],
	'post-construction': [
		['Builders clean for a new townhouse', 'New two-level townhouse ready for handover. Need windows, floors, cupboards and bathrooms cleaned.'],
		['Clean after an office fit-out', 'Fit-out finishing next Wednesday. About 200 square metres, lots of dust and some paint spots on glass.']
	],
	vehicle: [
		['Interior detail for a family SUV', 'Seats, carpets and boot need a proper clean after a camping trip. Sand and a juice spill in the back.'],
		['Wash and polish before selling the car', 'Small hatchback going on the market next week. Inside and out, plus a cut and polish if you do it.']
	],
	'pest-control': [
		['Ant treatment for kitchen and deck', 'Ants coming in along the kitchen bench and around the deck. Pets in the house, so need to know it is safe.'],
		['Rodent check for a rental', 'Tenant has heard scratching in the ceiling. Need an inspection and baiting at a 3-bedroom house.']
	],
	garden: [
		['Fortnightly lawn mowing, front and back', 'Flat section with a front and back lawn. Clippings taken away please. Gate code given on booking.'],
		['Tidy an overgrown garden before selling', 'Hedges need trimming, beds weeded and a green waste trailer load taken away before photos next week.']
	]
};
const INTROS = ['', '', 'Hi there,', 'Kia ora,', 'Hello, we found you through the site.', 'Hi, a friend recommended you.'];
const FREQUENCIES = ['once', 'few', 'regular'];

/** How many leads of each status to make, and how old they can be (hours). */
const LEAD_PLAN = [
	{ status: 'new', count: 8, age: [1, 22] },
	{ status: 'new', count: 6, age: [50, 140] }, // overdue
	{ status: 'contacted', count: 22, age: [20, 300] },
	{ status: 'quoted', count: 18, age: [40, 500] },
	{ status: 'won', count: 26, age: [72, 900] },
	{ status: 'lost', count: 16, age: [72, 900] },
	{ status: 'closed', count: 14, age: [100, 1200] },
	{ status: 'spam', count: 10, age: [2, 600] }
];
const PIPELINE = ['new', 'contacted', 'quoted', 'won'];

const activeListings = listings.filter((l) => l.active);
let leadNo = 2041;

function makeLead(status, ageHours) {
	const listing = pick(activeListings);
	const serviceSlug = pick(listing.services);
	const [title, description] = pick(JOBS[serviceSlug]);
	const first = pick(FIRST);
	const last = pick(LAST);
	const createdAt = NOW - ageHours * HOUR;
	const region = regions.find((r) => r.slug === listing.region);
	const town = chance(0.7) ? listing.city : pick(region?.towns ?? [{ name: listing.city }]).name;
	const id = `L-${leadNo++}`;
	const spam = status === 'spam';

	// The timeline: created, emailed, then each pipeline step up to the current status.
	const events = [
		{ at: createdAt, type: 'created', by: 'system', text: `Sent from the Contact this cleaner form` },
		{ at: createdAt + 60_000, type: 'emailed', by: 'system', text: `Emailed to ${listing.name}` }
	];
	let at = createdAt + 60_000;
	let updatedAt = at;
	if (spam) {
		at += between(1, 6) * HOUR;
		events.push({ at, type: 'status', by: pick(['sam', 'jo']), from: 'new', to: 'spam' });
		updatedAt = at;
	} else {
		const steps = status === 'lost' || status === 'closed'
			? [...PIPELINE.slice(1, between(1, 3)), status]
			: PIPELINE.slice(1, PIPELINE.indexOf(status) + 1);
		let from = 'new';
		const span = Math.max(1, ageHours - 2) * HOUR;
		for (const to of steps) {
			at = Math.min(NOW - HOUR, at + Math.floor(span / (steps.length + 1)));
			events.push({ at, type: 'status', by: pick(['sam', 'jo', 'admin']), from, to });
			from = to;
			updatedAt = at;
		}
		if (status === 'won') {
			events.push({ at: at + 600_000, type: 'invite', by: 'system', text: 'Review invitation emailed to the customer' });
		}
		if (chance(0.25) && status !== 'new') {
			const noteAt = Math.min(NOW - HOUR, updatedAt + 2 * HOUR);
			events.push({ at: noteAt, type: 'note', by: pick(['sam', 'jo']), text: pick(['Cleaner says they called twice, no answer yet.', 'Customer asked for a Saturday booking.', 'Quote was $240 for the first clean.', 'Cleaner confirmed they cover this suburb.']) });
		}
	}

	return {
		id,
		listingId: listing.id,
		title: spam ? pick(['Cheap SEO services for your business', 'Get more customers today', 'Partnership opportunity']) : title,
		intro: spam ? '' : pick(INTROS),
		service: serviceSlug,
		town,
		region: listing.region,
		description: spam ? 'We can put your website on the first page of search results. Reply for a price list.' : description,
		frequency: pick(FREQUENCIES),
		photos: spam || chance(0.55) ? [] : Array.from({ length: between(1, 3) }, (_, p) => `/sample/${PHOTO_FILES[(leadNo + p) % PHOTO_FILES.length]}.jpg`),
		name: spam ? 'Marketing Team' : `${first} ${last}`,
		email: spam ? `offers${between(10, 99)}@bulk-mail.example` : `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}@mail.example`,
		phone: spam || chance(0.4) ? '' : `022 555 ${String(between(1000, 9999))}`,
		source: `/cleaner/${listing.id}/enquire`,
		status,
		createdAt: iso(createdAt),
		updatedAt: iso(updatedAt),
		events: events.map((e, n) => ({ id: `${id}-e${n}`, ...e, at: iso(e.at) }))
	};
}

export const leads = LEAD_PLAN.flatMap(({ status, count, age }) =>
	Array.from({ length: count }, () => makeLead(status, between(age[0], age[1])))
).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------

const GOOD = [
	'Turned up on time and the house has never looked better.',
	'Really thorough, they even cleaned the window tracks without being asked.',
	'Friendly, easy to book and the price was exactly what was quoted.',
	'Great communication from the first message to the final clean.',
	'Our bond came back in full. Would use again for our next move.',
	'The carpets came up like new and dried within a few hours.'
];
const MIXED = [
	'Good clean overall, but they arrived about an hour late.',
	'The kitchen was spotless, the bathroom less so. Happy to give them another go.',
	'Price was a bit higher than the quote because of extra time needed.'
];
const BAD = [
	'Missed several areas we had agreed on and did not reply to my follow-up.',
	'Cancelled twice before the job finally happened.'
];

const wonLeads = leads.filter((l) => l.status === 'won');
const REVIEW_PLAN = [
	...Array(9).fill('pending'),
	...Array(25).fill('published'),
	...Array(6).fill('rejected')
];

export const reviews = REVIEW_PLAN.map((status, i) => {
	const lead = wonLeads[i % wonLeads.length];
	const mood = rand();
	const base = mood > 0.3 ? 5 : mood > 0.1 ? 3 : 2;
	const ratings = {
		quality: Math.max(1, Math.min(5, base - between(0, 1))),
		cost: Math.max(1, Math.min(5, base - between(0, 1))),
		schedule: Math.max(1, Math.min(5, base - between(0, 1))),
		communication: Math.max(1, Math.min(5, base - between(0, 1)))
	};
	const text = base >= 5 ? `${pick(GOOD)} ${pick(GOOD)}` : base >= 3 ? pick(MIXED) : pick(BAD);
	const submitted = Date.parse(lead.updatedAt) + between(1, 9) * DAY;
	// Pending reviews are recent; decided ones were sent long enough ago to have been checked.
	const submittedAt = Math.min(submitted, NOW - (status === 'pending' ? between(1, 40) : between(36, 500)) * HOUR);
	return {
		id: `R-${510 + i}`,
		listingId: lead.listingId,
		leadId: lead.id,
		author_title: `${lead.name.split(' ')[0]} ${lead.name.split(' ')[1]?.[0] ?? ''}.`,
		review_text: status === 'rejected' && i % 2 ? 'Call me on my mobile to discuss, the owner is my cousin and does great work!' : text,
		ratings,
		rating: overallRating(Object.values(ratings)),
		job_date: lead.updatedAt.slice(0, 10),
		review_timestamp: iso(submittedAt),
		status,
		rejectReason: status === 'rejected' ? (i % 2 ? 'Conflict of interest' : 'Not a real customer') : '',
		decidedBy: status === 'pending' ? '' : pick(['sam', 'jo']),
		decidedAt: status === 'pending' ? '' : iso(Math.min(NOW - HOUR, submittedAt + between(2, 30) * HOUR))
	};
});

// Published reviews feed the public card preview in the listing editor.
for (const r of reviews) {
	if (r.status !== 'published') continue;
	listings.find((l) => l.id === r.listingId)?.fpc_reviews.push({ review_text: r.review_text, author_title: r.author_title, review_timestamp: r.review_timestamp });
}

// ---------------------------------------------------------------------------
// Plans and sponsored slots
// ---------------------------------------------------------------------------

let invoiceNo = 1180;
export const listingPlans = listings
	.filter((l) => l.plan !== 'free')
	.map((l, i) => {
		// A few end inside the next 14 days, so Today has something to flag.
		const endsIn = i % 5 === 0 ? between(2, 13) : between(20, 200);
		const start = NOW - between(20, 300) * DAY;
		const paid = !chance(0.15);
		return {
			id: `P-${300 + i}`,
			listingId: l.id,
			plan: l.plan,
			start: iso(start),
			end: iso(NOW + endsIn * DAY),
			invoice: `INV-${invoiceNo++}`,
			paidAt: paid ? iso(start + between(1, 10) * DAY) : ''
		};
	});

/** Sponsored slots: up to three per region and service. Cells are keyed "region|service". */
export const slots = [];
for (const l of listings.filter((x) => x.plan === 'sponsored')) {
	const plan = listingPlans.find((p) => p.listingId === l.id);
	for (const service of l.services) {
		const taken = slots.filter((s) => s.region === l.region && s.service === service).length;
		if (taken >= SLOTS_PER_CELL) continue;
		slots.push({ id: `S-${slots.length + 1}`, region: l.region, service, position: taken + 1, listingId: l.id, start: plan.start, end: plan.end });
	}
}

// ---------------------------------------------------------------------------
// Reports and change requests waiting for a check (Today)
// ---------------------------------------------------------------------------

export const reports = [
	{ id: 'C-41', listingId: listings[3].id, kind: 'Report', text: 'A visitor says this business has closed down.', createdAt: iso(NOW - 30 * HOUR) },
	{ id: 'C-42', listingId: listings[12].id, kind: 'Change request', text: 'Owner asked to change the phone number by email.', createdAt: iso(NOW - 6 * HOUR) },
	{ id: 'C-43', listingId: listings[21].id, otherId: listings[22].id, kind: 'Possible duplicate', text: `Same phone number as ${listings[22].name}.`, createdAt: iso(NOW - 52 * HOUR) }
];

// ---------------------------------------------------------------------------
// Audit log (most recent first)
// ---------------------------------------------------------------------------

export const audit = [
	...leads.flatMap((lead) =>
		lead.events
			.filter((e) => e.type === 'status' && e.by !== 'system')
			.map((e) => ({ id: `A-${e.id}`, at: e.at, by: e.by, text: `Changed lead ${lead.id} from ${statusLabel(e.from)} to ${statusLabel(e.to)}`, href: `/admin/leads?lead=${lead.id}` }))
	),
	...reviews
		.filter((r) => r.decidedAt)
		.map((r) => ({ id: `A-${r.id}`, at: r.decidedAt, by: r.decidedBy, text: `${r.status === 'published' ? 'Published' : 'Rejected'} review ${r.id}`, href: `/admin/reviews?status=${r.status}&review=${r.id}` }))
]
	.sort((a, b) => b.at.localeCompare(a.at))
	.slice(0, 40);

export function statusLabel(id) {
	return LEAD_STATUSES.find((s) => s.id === id)?.label ?? id;
}

// ---------------------------------------------------------------------------
// Email templates (Settings)
// ---------------------------------------------------------------------------

export const EMAIL_TEMPLATES = [
	{
		id: 'lead-to-cleaner',
		name: 'New lead to the cleaner',
		when: 'As soon as a customer sends the Contact this cleaner form',
		subject: 'New job enquiry: {job_title}',
		body: `Kia ora {listing_name},

{customer_name} has asked about a job through FindProCleaners.

Job: {job_title}
Service: {service}
Where: {town}
How often: {frequency}

{description}

Reply to {customer_name} at {customer_email} or {customer_phone}.

These details were sent only to you. Please use them only to reply about this job.

FindProCleaners`
	},
	{
		id: 'customer-confirmation',
		name: 'Confirmation to the customer',
		when: 'Straight after the lead is saved',
		subject: 'We sent your enquiry to {listing_name}',
		body: `Hi {customer_name},

Thanks for using FindProCleaners. We sent your enquiry about "{job_title}" to {listing_name}, and only to them.

They will contact you directly. If you don't hear back within two working days, reply to this email and we'll follow up.

FindProCleaners`
	},
	{
		id: 'reminder-48h',
		name: '48-hour reminder to the cleaner',
		when: 'When a lead is still New after 48 hours',
		subject: 'Reminder: {customer_name} is waiting to hear from you',
		body: `Kia ora {listing_name},

{customer_name} sent you an enquiry about "{job_title}" two days ago and is waiting for a reply.

Reply to them at {customer_email} or {customer_phone}.

FindProCleaners`
	},
	{
		id: 'review-invite',
		name: 'Review invitation',
		when: 'When a lead is marked Won',
		subject: 'How did {listing_name} do?',
		body: `Hi {customer_name},

{listing_name} told us they did your job: "{job_title}". Could you take two minutes to review them?

{review_link}

Every review is published by the same rules, good or bad.

FindProCleaners`
	},
	{
		id: 'review-reminder',
		name: 'Review reminder',
		when: 'Once, 7 days after the invitation, if no review yet',
		subject: 'A quick reminder to review {listing_name}',
		body: `Hi {customer_name},

Just a reminder in case our last email got buried. Your review helps other people choose a cleaner.

{review_link}

We won't send another reminder.

FindProCleaners`
	}
];
