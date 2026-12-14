/**
 * New Zealand market copy (BRIEF.md §6 and §11).
 *
 * Keep market-specific phrases here so a new country can be launched by
 * swapping this file rather than editing components. Plain NZ English;
 * te reo Māori with correct macrons.
 */
export const site = {
	name: 'FindProCleaners',
	domain: 'findprocleaners.co.nz',
	url: 'https://findprocleaners.co.nz',
	country: 'New Zealand',
	countryShort: 'NZ',
	people: 'Kiwis',
	mission: 'To help Kiwis find the right cleaning professional, anywhere in New Zealand.'
};

export const hero = {
	headline: 'Find trusted local cleaners near you',
	subhead: 'Search cleaners in your town, compare their services and contact them directly. No booking fees.'
};

export const pillars = [
	{
		key: 'local',
		title: 'Local',
		body: 'Cleaners in every region, from the big cities to small towns.'
	},
	{
		key: 'trusted',
		title: 'Trusted',
		body: "Detailed profiles, services and service areas, so you know who you're hiring."
	},
	{
		key: 'easy',
		title: 'Easy',
		body: 'One search. Clear results. Contact them directly.'
	}
];

export const steps = [
	{
		key: 'search',
		title: 'Search',
		body: 'Tell us what needs cleaning and where. We cover every region, from Kaitaia to Bluff.'
	},
	{
		key: 'compare',
		title: 'Compare',
		body: 'Check services, service areas and what other customers say, side by side.'
	},
	{
		key: 'contact',
		title: 'Contact',
		body: 'Call, email or visit their website directly. No middleman and no booking fees.'
	}
];

export const cta = {
	search: 'Search',
	viewProfile: 'View profile',
	contact: 'Contact this cleaner',
	listBusiness: 'List your business'
};

export const providerCta = {
	headline: 'Are you a cleaning professional?',
	body: 'Get found by Kiwis looking for you. List your business and show customers the services and areas you cover.',
	premium: 'Want more enquiries? Premium plans put your business in Sponsored cleaners.'
};

export const empty = {
	noResults: (place) =>
		`No cleaners listed in ${place} yet. Here are professionals who service nearby areas.`,
	noResultsNoNearby: (place) =>
		`No cleaners listed in ${place} yet. Try a nearby town or browse by region.`,
	noFilterResults: 'No cleaners match those filters. Try removing a filter or widening your area.',
	missingPlace: 'Choose a region, e.g. Waikato or Canterbury, or type your town.',
	unknownService: 'Choose a service from the list, or leave it blank.',
	unknownPlace: (q) =>
		`We couldn't find "${q}". Pick a town or region from the list, or try a nearby town.`,
	unknownDistrict: (region) => `Choose a town in ${region} from the list, or All of ${region}.`,
	// The one-field search (home page hero): postcode or town.
	missingWhere: 'Enter your postcode or town, e.g. 6011 or Lower Hutt.',
	unknownWhere: (q) => `We couldn't find "${q}". Try your postcode, or a nearby town.`,
	unknownPostcode: (code) => `We don't recognise postcode ${code}. Try your town instead.`,
	referCleaner: 'Know a great cleaner here? Tell us about them'
};

export const localIntro = (place) =>
	`Compare professional cleaners who work in ${place}. Check the services they offer and the areas they cover, then contact them directly.`;
