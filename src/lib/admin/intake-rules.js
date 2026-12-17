/**
 * Intake rules shared by the form (instant feedback) and the server (the
 * real check): what each field accepts, how pasted values are tidied, and
 * what a listing needs before it can go live.
 *
 * Status is outreach only (To contact → Contacted → Details in, or Not
 * listing). Whether the listing is on the site is separate: a switch, stored
 * as the listing's is_active (see isLive).
 */
import { domainOf } from '$lib/data/business-match.js';
import { formatPhone, normalisePhone } from '$lib/data/nz-phone.js';
import { findTown } from '$lib/data/regions.js';
import { cleanAreaPhones, cleanRegions } from '$lib/data/service-areas.js';
import { serviceData } from '$lib/data/services-data.js';

export const STATUSES = {
	new: { label: 'To contact', tab: 'new' },
	reviewing: { label: 'To contact', tab: 'new' },
	contacted: { label: 'Contacted', tab: 'contacted' },
	details_in: { label: 'Details in', tab: 'details_in' },
	// Older rows from when Live was a status: their details were in.
	approved: { label: 'Details in', tab: 'details_in' },
	rejected: { label: 'Not listing', tab: 'closed' },
	opted_out: { label: 'Asked not to be listed', tab: 'closed' }
};

export const TABS = [
	{ key: 'new', label: 'To contact' },
	{ key: 'contacted', label: 'Contacted' },
	{ key: 'details_in', label: 'Details in' },
	{ key: 'closed', label: 'Not listing' }
];

/** The "On the site" filter. */
export const SITE_FILTERS = [
	{ key: 'live', label: 'Live' },
	{ key: 'off', label: 'Not live' }
];

/** The Listings status tab a business belongs in. */
export const tabOf = (d) => STATUSES[d.status]?.tab ?? 'new';

/** On the site: it has a listing and that listing is switched on. `listingActive` is the listing's is_active. */
export const isLive = (d, listingActive) => Boolean(d.listing_id) && listingActive === true;

/** Not listing or asked not to be listed: these can't go live until moved back. */
export const isClosed = (d) => tabOf(d) === 'closed';

export const NOT_LISTING_REASONS = ['Not interested', 'Closed down', 'Not a cleaning business', 'Could not reach them'];
export const BUSINESS_TYPES = ['Sole trader', 'Partnership', 'Company'];
export const SERVICE_SLUGS = serviceData.map((s) => s.slug);

/** What part of a home a House cleaning business cleans (CRM only, not shown on the site). */
export const HOUSE_SCOPES = [
	{ slug: 'interior', label: 'Interior' },
	{ slug: 'exterior', label: 'Exterior' },
	{ slug: 'roof', label: 'Roof' },
	{ slug: 'floor', label: 'Floor' }
];
export const DEFAULT_HOUSE_SCOPES = ['interior'];

/**
 * The House cleaning choices to store: none without House cleaning,
 * Interior when it's ticked with nothing chosen, unknown values dropped.
 */
export function cleanHouseScopes(services = [], scopes = []) {
	if (!services.includes('house')) return [];
	const known = HOUSE_SCOPES.map((h) => h.slug);
	const picked = known.filter((k) => [].concat(scopes ?? []).map(String).includes(k));
	return picked.length ? picked : [...DEFAULT_HOUSE_SCOPES];
}

/** "021 555 0199" from anything that is a NZ number; the input unchanged otherwise. */
export const tidyPhone = (v = '') => formatPhone(v) || String(v).trim();

/** "https://example.co.nz" from "www.example.co.nz/", "example.co.nz" or a full URL (keeps a path). */
export function tidyWebsite(v = '') {
	const raw = String(v).trim();
	const domain = domainOf(raw);
	if (!domain) return raw;
	const u = new URL(/^https?:/i.test(raw) ? raw : `https://${raw}`);
	const path = u.pathname.replace(/\/+$/, '');
	return `https://${domain}${path}`;
}

/**
 * An NZBN as 13 digits (spaces and dashes typed in are ignored): { value } or { error }.
 * Every NZBN starts with 94 (the GS1 prefix for New Zealand).
 */
export function cleanNzbn(v = '') {
	const raw = String(v ?? '').trim();
	if (!raw) return { value: '' };
	const digits = raw.replace(/[\s-]/g, '');
	if (!/^94\d{11}$/.test(digits)) return { error: 'An NZBN is 13 digits and starts with 94.' };
	return { value: digits };
}

/** A link to a Facebook page (facebook.com, m.facebook.com or fb.com). */
export function isFacebookUrl(v = '') {
	const domain = domainOf(v);
	return /(^|\.)(facebook\.com|fb\.com)$/.test(domain);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Check and tidy the contact fields a quick-add needs.
 * @returns {{ values: object, errors: Record<string,string> }}
 */
export function checkContact(input) {
	const values = {
		name: String(input.name ?? '').trim().replace(/\s+/g, ' '),
		phone: tidyPhone(input.phone ?? ''),
		mobile: tidyPhone(input.mobile ?? ''),
		website: tidyWebsite(input.website ?? ''),
		facebook_url: String(input.facebook_url ?? '').trim(),
		email: String(input.email ?? '').trim().toLowerCase(),
		regions: cleanRegions(input.regions ?? []),
		town: String(input.town ?? '').trim(),
		services: [...new Set((input.services ?? []).filter((s) => SERVICE_SLUGS.includes(s)))],
		maps_url: String(input.maps_url ?? '').trim()
	};
	values.house_scopes = cleanHouseScopes(values.services, input.house_scopes);
	const errors = {};
	if (values.name.length < 2) errors.name = 'Enter the business name.';
	else if (values.name.length > 120) errors.name = 'Keep the name under 120 characters.';
	// The town is optional ("based in"); a chosen one also covers its region.
	const town = values.town ? findTown(values.town) : null;
	if (values.town && !town) errors.town = 'Choose a town from the list, or leave it empty.';
	else if (town) {
		values.town = town.name;
		if (!values.regions.includes(town.region.slug)) values.regions.push(town.region.slug);
	}
	if (!values.regions.length) errors.regions = 'Choose at least one region.';
	values.areas = [input.areas ?? []].flat().map(String);
	const phones = cleanAreaPhones(input, values.regions, values.areas);
	values.area_phones = phones.values;
	Object.assign(errors, phones.errors);
	if (values.phone && !normalisePhone(values.phone)) errors.phone = 'Enter a NZ phone number, like 021 555 0199.';
	if (values.mobile && !normalisePhone(values.mobile)) errors.mobile = 'Enter a NZ phone number, like 021 555 0199.';
	if (values.website && !domainOf(values.website)) errors.website = 'Enter a website address, like example.co.nz.';
	if (values.facebook_url && !isFacebookUrl(values.facebook_url)) errors.facebook_url = 'Paste a link to their Facebook page.';
	else if (values.facebook_url) values.facebook_url = tidyWebsite(values.facebook_url);
	if (values.email && !EMAIL.test(values.email)) errors.email = 'Enter an email address, like name@example.co.nz.';
	const anyTownPhone = Object.keys(values.area_phones).length > 0;
	if (!values.phone && !values.mobile && !anyTownPhone && !values.website && !values.facebook_url && !values.email && !errors.phone && !errors.mobile) errors.phone = 'Add a phone number, mobile, website, Facebook page or email, so you can get in touch.';
	if (values.maps_url && !/^https?:\/\/\S+$/i.test(values.maps_url)) errors.maps_url = 'Paste the full link, starting with https://.';
	return { values, errors, region: values.regions[0] ?? null };
}

/** What a listing needs before it can go live, and what makes it complete. */
export function readiness(d) {
	const checks = [
		{ key: 'name', label: 'Business name', done: Boolean(d.name), required: true },
		{ key: 'contact', label: 'Phone or email', done: Boolean(d.phone || d.mobile || d.email || Object.keys(d.area_phones ?? {}).length), required: true },
		{ key: 'regions', label: 'At least one region', done: Boolean(d.regions?.length), required: true },
		{ key: 'services', label: 'At least one service', done: Boolean(d.services?.length), required: true },
		{ key: 'description', label: 'About the business, in their words', done: Boolean(d.description?.trim()), required: false },
		{ key: 'town', label: 'Based in (town)', done: Boolean(d.town), required: false },
		{ key: 'business_type', label: 'Business type', done: Boolean(d.business_type), required: false },
		{ key: 'image', label: 'Main image', done: Boolean(d.image?.key), required: false },
		{ key: 'photos', label: 'Work photos', done: Boolean(d.photos?.length), required: false }
	];
	return { checks, ready: checks.every((c) => !c.required || c.done) };
}
