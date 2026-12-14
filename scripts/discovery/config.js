/**
 * Settings for the listing discovery pipeline. See README.md for the rules
 * this pipeline follows (no Google scraping, no copied text or photos,
 * drafts only, opt-outs respected).
 */
import { pathToFileURL } from 'node:url';
import { findTown } from '../../src/lib/data/regions.js';
import { serviceData } from '../../src/lib/data/services-data.js';

/** Seed cities (GROWTH-PLAN.md §2). Each name must exist in regions.js. */
export const SEED_TOWNS = ['Auckland', 'North Shore', 'South Auckland', 'Wellington', 'Lower Hutt', 'Porirua', 'Christchurch', 'Hamilton'];

/** Core services and the search wording people use for them. {town} is replaced. */
export const QUERY_TEMPLATES = {
	house: ['house cleaning {town}', 'house cleaners {town} NZ'],
	'end-of-tenancy': ['end of tenancy cleaning {town}', 'bond cleaning {town}'],
	commercial: ['commercial cleaning {town}', 'office cleaners {town}'],
	carpet: ['carpet cleaning {town}', 'carpet cleaners {town} NZ'],
	window: ['window cleaning {town}', 'window cleaners {town} NZ']
};

/** Phrases that show a site offers a service (lower case, matched on page text). */
export const SERVICE_KEYWORDS = {
	house: ['house clean', 'home clean', 'residential clean', 'domestic clean', 'regular clean'],
	'end-of-tenancy': ['end of tenancy', 'end-of-tenancy', 'bond clean', 'move out clean', 'moving out clean', 'vacate clean'],
	commercial: ['commercial clean', 'office clean', 'janitorial', 'workplace clean'],
	carpet: ['carpet clean', 'carpet steam'],
	window: ['window clean', 'window washing'],
	'deep-clean': ['deep clean', 'spring clean'],
	upholstery: ['upholstery'],
	pressure: ['water blast', 'waterblast', 'pressure wash', 'soft wash'],
	'post-construction': ['builders clean', 'post construction', 'post-construction', 'construction clean', 'after builders']
};

/** The `types` words the public site parses, per service (shared with the admin intake). */
export { TYPE_WORDS } from '../../src/lib/data/services-data.js';

/**
 * Domains that are directories, marketplaces, social networks or search
 * engines, not businesses. Results on these (or their subdomains) are dropped.
 */
export const EXCLUDE_DOMAINS = [
	'findprocleaners.co.nz',
	'google.com', 'google.co.nz', 'youtube.com', 'bing.com',
	'facebook.com', 'instagram.com', 'linkedin.com', 'tiktok.com', 'x.com', 'twitter.com', 'pinterest.com', 'reddit.com',
	'builderscrack.co.nz', 'nocowboys.co.nz', 'yellow.co.nz', 'finda.co.nz', 'neighbourly.co.nz', 'trademe.co.nz',
	'seek.co.nz', 'gumtree.co.nz', 'hipages.com.au', 'yelp.com', 'localist.co.nz', 'zenbu.co.nz', 'nzdirectory.co.nz',
	'hotfrog.co.nz', 'cylex.co.nz', 'airtasker.com', 'tradie.co.nz', 'stuff.co.nz', 'nzherald.co.nz', 'rnz.co.nz',
	'wikipedia.org', 'govt.nz', 'tenancy.govt.nz', 'consumer.org.nz', 'mynextclean.com'
];

export const LIMITS = {
	resultsPerQuery: 20,
	pagesPerSite: 3, // home plus up to two contact/about pages
	perDomainDelayMs: 1000,
	searchDelayMs: 1100,
	fetchTimeoutMs: 15000,
	maxPageBytes: 2_000_000,
	needsLookBelow: 60, // classify score under this is flagged for a person to check
	batchSize: 100, // each discover run hands over at most this many new results, then stops for a person's check
	nzbnPageSize: 50,
	nzbnDelayMs: 500
};

/**
 * The NZBN register is switched off for now (no register searches, no
 * register checks in the verify step), even when NZBN_API_KEY is set.
 * Set to true to use it again.
 */
export const USE_NZBN_REGISTER = false;

/**
 * NZBN register search. The API searches business names, so these are the
 * words cleaning businesses put in their names; the register's industry
 * classification then decides what is kept (any classification whose
 * description mentions cleaning). Names alone are a weaker signal and are
 * flagged for a person to check.
 */
export const NZBN_SEARCH_TERMS = ['cleaning', 'cleaners', 'cleaner', 'carpet clean', 'window clean', 'clean'];

/**
 * Optional industry (BIC) codes to filter the register search by, e.g. the
 * cleaning codes from businessdescription.co.nz. Empty = search by name only.
 * Not filled in yet: confirm the codes (and that the API accepts an
 * `industry-code` filter) first. NZBN_INDUSTRY_CODES in .env.local overrides,
 * comma-separated.
 */
export const NZBN_INDUSTRY_CODES = (process.env.NZBN_INDUSTRY_CODES ?? '').split(',').map((c) => c.trim()).filter(Boolean);

/** Words in an industry description that map to our services. */
export const INDUSTRY_SERVICES = [
	[/carpet/i, 'carpet'],
	[/upholster/i, 'upholstery'],
	[/window/i, 'window'],
	[/domestic|house|home|residential/i, 'house'],
	[/commercial|building|office|industrial|contract/i, 'commercial']
];

/** Sent with every page request, so site owners can see who we are. */
export const USER_AGENT = 'FindProCleanersBot/0.1 (+https://findprocleaners.co.nz/contact)';

/** Working files (gitignored). DISCOVERY_DATA_DIR overrides it, for tests. */
export const DATA_DIR = process.env.DISCOVERY_DATA_DIR
	? pathToFileURL(process.env.DISCOVERY_DATA_DIR.replace(/\/?$/, '/'))
	: new URL('../../data/discovery/', import.meta.url);

export const SERVICES = serviceData;

// Fail early if a seed town or service is misspelled.
for (const name of SEED_TOWNS) if (!findTown(name)) throw new Error(`Seed town not in regions.js: ${name}`);
for (const slug of Object.keys(QUERY_TEMPLATES)) if (!serviceData.some((s) => s.slug === slug)) throw new Error(`Unknown service: ${slug}`);
