/**
 * Pull the business details a website publishes about itself. Pure functions
 * (HTML in, fields out) so they can be tested with fixtures.
 *
 * Kept: name, phone, email, street address, town, areas served, services,
 * and a logo URL as a hint for outreach. Not kept: descriptions, photos,
 * logos themselves, or the page HTML.
 */
import * as cheerio from 'cheerio';
import { findTown } from '../../../src/lib/data/regions.js';
import { findPhones, formatPhone, normalisePhone } from './nz-phone.js';
import { serviceHits, townMentions } from './match.js';

const BUSINESS_TYPES = /LocalBusiness|Organization|ProfessionalService|HomeAndConstructionBusiness|Cleaning|Service|Store/i;
const JUNK_EMAIL = /(example\.(com|org)|sentry|wixpress|domain\.com|email\.com|yourdomain|@\d+x\.|\.(png|jpe?g|gif|svg|webp)$)/i;
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const GENERIC_TITLE = /^(home|homepage|welcome|index|contact( us)?|about( us)?)$/i;

/** schema.org business objects from JSON-LD, flattened (handles @graph and arrays). */
function jsonLdBusinesses($) {
	const found = [];
	const visit = (node) => {
		if (!node || typeof node !== 'object') return;
		if (Array.isArray(node)) return node.forEach(visit);
		if (node['@graph']) visit(node['@graph']);
		const type = [].concat(node['@type'] ?? []).join(' ');
		if (BUSINESS_TYPES.test(type) && node.name) found.push(node);
	};
	$('script[type="application/ld+json"]').each((_, el) => {
		try {
			visit(JSON.parse($(el).contents().text()));
		} catch {
			/* invalid JSON-LD is common; ignore it */
		}
	});
	return found;
}

/** "Sparkle Cleaning | Home" -> "Sparkle Cleaning". */
export function cleanTitle(title = '') {
	const parts = String(title)
		.split(/\s+[|–—:-]\s+|\s+::\s+/)
		.map((p) => p.trim())
		.filter((p) => p && !GENERIC_TITLE.test(p));
	return parts[0] ?? '';
}

/** Details from one page. `text` is kept in memory for merging, never written out. */
export function extractPage(html, url) {
	const $ = cheerio.load(html);
	const base = new URL(url);
	const ld = jsonLdBusinesses($)[0] ?? null;

	const tels = $('a[href^="tel:"]')
		.map((_, a) => normalisePhone(decodeURIComponent($(a).attr('href').slice(4))))
		.get()
		.filter(Boolean);
	const mailtos = $('a[href^="mailto:"]')
		.map((_, a) => decodeURIComponent($(a).attr('href').slice(7).split('?')[0]).trim().toLowerCase())
		.get()
		.filter((e) => e.includes('@') && !JUNK_EMAIL.test(e));

	// Contact and about pages on the same site, for the next fetches.
	const innerLinks = [];
	$('a[href]').each((_, a) => {
		const href = $(a).attr('href');
		const label = `${href} ${$(a).text()}`.toLowerCase();
		if (!/contact|about|get in touch|service area|areas we/.test(label)) return;
		try {
			const u = new URL(href, base);
			u.hash = '';
			if (u.host === base.host && u.href !== base.href && !innerLinks.includes(u.href)) innerLinks.push(u.href);
		} catch {
			/* bad href */
		}
	});

	const logo =
		(typeof ld?.logo === 'string' ? ld.logo : ld?.logo?.url) ||
		$('img[class*="logo" i], img[alt*="logo" i], img[src*="logo" i]').first().attr('src') ||
		'';

	$('script, style, noscript, svg, template').remove();
	const text = $('body').text().replace(/\s+/g, ' ').trim();

	return {
		url,
		ld: ld && {
			name: String(ld.name).trim(),
			telephone: ld.telephone ? normalisePhone(ld.telephone) : '',
			email: typeof ld.email === 'string' ? ld.email.replace(/^mailto:/, '').toLowerCase() : '',
			street: ld.address?.streetAddress ?? '',
			locality: ld.address?.addressLocality ?? '',
			postcode: ld.address?.postalCode ?? ''
		},
		siteName: $('meta[property="og:site_name"]').attr('content')?.trim() ?? '',
		title: cleanTitle($('title').first().text()),
		tels,
		mailtos,
		textPhones: findPhones(text),
		textEmails: [...new Set((text.match(EMAIL_RE) ?? []).map((e) => e.toLowerCase()))].filter((e) => !JUNK_EMAIL.test(e)),
		logo: logo ? new URL(logo, base).href : '',
		innerLinks,
		text
	};
}

const field = (value, source) => (value ? { value, source } : undefined);

/** First page (in order) where pick() finds a value, as { value, source }. */
function firstOf(pages, pick) {
	for (const p of pages) {
		const v = pick(p);
		if (v) return field(v, p.url);
	}
	return undefined;
}

/**
 * Combine the pages of one site into one set of fields.
 * @param {ReturnType<typeof extractPage>[]} pages home page first
 * @param {{ title?: string, hits?: { town: string }[] }} candidate from discover
 */
export function mergePages(pages, candidate = {}) {
	const name =
		firstOf(pages, (p) => p.ld?.name) ??
		firstOf(pages, (p) => p.siteName) ??
		firstOf(pages.slice(0, 1), (p) => p.title) ??
		field(cleanTitle(candidate.title), 'search result title');

	const phone =
		firstOf(pages, (p) => p.ld?.telephone) ?? firstOf(pages, (p) => p.tels[0]) ?? firstOf(pages, (p) => p.textPhones[0]);
	const email =
		firstOf(pages, (p) => p.ld?.email) ?? firstOf(pages, (p) => p.mailtos[0]) ?? firstOf(pages, (p) => p.textEmails[0]);
	const street = firstOf(pages, (p) => p.ld?.street);
	const postcode = firstOf(pages, (p) => p.ld?.postcode);

	// Town: the address the site gives, else the town it names most (ties go to the town we searched).
	const allText = pages.map((p) => p.text).join(' ');
	const mentions = townMentions(allText);
	const searched = new Set((candidate.hits ?? []).map((h) => h.town));
	let town = firstOf(pages, (p) => findTown(p.ld?.locality ?? '')?.name);
	if (!town && mentions.length) {
		const top = mentions[0].n;
		const best = mentions.find((m) => m.n === top && searched.has(m.name)) ?? mentions[0];
		const where = pages.find((p) => townMentions(p.text).some((m) => m.name === best.name));
		town = field(best.name, where?.url ?? pages[0].url);
	}
	const home = town && findTown(town.value);
	const areas = home
		? mentions.filter((m) => m.region === home.region.slug && m.name !== home.name).slice(0, 12).map((m) => m.name)
		: [];

	const hits = serviceHits(allText);
	const services = Object.entries(hits)
		.sort((a, b) => b[1] - a[1])
		.map(([slug]) => slug);

	return {
		name,
		phone: phone && { ...phone, display: formatPhone(phone.value) },
		otherPhones: [...new Set(pages.flatMap((p) => [...p.tels, ...p.textPhones]))].filter((n) => n !== phone?.value).slice(0, 3),
		email,
		street,
		postcode,
		town,
		region: home ? field(home.region.slug, town.source) : undefined,
		areas: areas.length ? field(areas, pages[0].url) : undefined,
		services: services.length ? field(services, pages[0].url) : undefined,
		serviceHits: hits,
		logoHint: firstOf(pages, (p) => p.logo),
		hasBusinessSchema: pages.some((p) => p.ld),
		cleaningWords: (allText.toLowerCase().match(/clean/g) ?? []).length,
		franchiseSignals: /franchise opportunit|become a franchisee|own your own franchise/i.test(allText)
	};
}
