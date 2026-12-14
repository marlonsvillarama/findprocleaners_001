import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { stripDiacritics } from '$lib/data/regions.js';

export function cn(...inputs) {
	return twMerge(clsx(inputs));
}

/** URL slug for a business name: "Kiwi Shine Cleaning Ltd." -> "kiwi-shine-cleaning-ltd". */
export function nameSlug(name = '') {
	return stripDiacritics(String(name))
		.toLowerCase()
		.replace(/&/g, ' and ')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60)
		.replace(/-+$/g, '');
}

/**
 * Canonical profile URL: /cleaner/kiwi-shine-cleaning, from the listing's saved
 * slug (unique, set when the listing is created). Without one (a row from
 * before the slug migration), the older /cleaner/123-kiwi-shine-cleaning,
 * which still resolves.
 */
export function listingHref(listing) {
	if (listing.slug) return `/cleaner/${listing.slug}`;
	const slug = nameSlug(listing.name);
	return `/cleaner/${listing.id}${slug ? `-${slug}` : ''}`;
}

/** Human-readable place name from a slug: "palmerston+north" -> "Palmerston North". */
export function unslug(slug = '') {
	return decodeURIComponent(slug)
		.replace(/[+-]/g, ' ')
		.replace(/\b\w/g, (c) => c.toUpperCase());
}

const TYPE_LABELS = {
	establishment: 'Commercial',
	point_of_interest: null,
	'point of interest': null
};

/**
 * Turn the free-form `types` column into a short list of readable service tags.
 * e.g. "house cleaning service, carpet cleaner, establishment" ->
 *      ["House", "Carpet", "Commercial"]
 */
export function parseTypes(types, limit = 4) {
	if (!types) return [];
	const raw = Array.isArray(types) ? types : String(types).split(/[,;|]/);
	const seen = new Set();
	const out = [];
	for (const item of raw) {
		let t = String(item).replace(/[_[\]"]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
		if (!t) continue;
		if (t in TYPE_LABELS) {
			if (TYPE_LABELS[t] === null) continue;
			t = TYPE_LABELS[t].toLowerCase();
		}
		// Short chips: "upholstery cleaning service" -> "upholstery", "pressure washing service" -> "pressure washing".
		t = t.replace(/\s+(cleaning service|cleaning services|service|services|cleaners?|cleaning)$/, '').trim() || t;
		if (seen.has(t)) continue;
		seen.add(t);
		out.push(t.charAt(0).toUpperCase() + t.slice(1));
		if (out.length >= limit) break;
	}
	return out;
}

/** NZ phone numbers are stored without the leading 0 in some rows. */
export function formatPhone(phone) {
	if (phone === null || phone === undefined || phone === '') return '';
	const p = String(phone).trim();
	return /^(0|\+)/.test(p) ? p : `0${p}`;
}

export function telHref(phone) {
	const p = formatPhone(phone).replace(/[^\d+]/g, '');
	return p ? `tel:${p}` : '';
}

export function websiteHref(url) {
	if (!url) return '';
	const u = String(url).trim();
	const full = /^https?:\/\//i.test(u) ? u : `https://${u}`;
	try {
		const parsed = new URL(full);
		parsed.searchParams.set('ref', 'findprocleaners');
		return parsed.toString();
	} catch {
		return full;
	}
}

export function websiteLabel(url) {
	if (!url) return '';
	return String(url)
		.replace(/^https?:\/\//i, '')
		.replace(/^www\./i, '')
		.replace(/\/.*$/, '');
}

export function plural(n, one, many = `${one}s`) {
	return `${n} ${n === 1 ? one : many}`;
}

/** Tidy a stored place name: "palmerston north" -> "Palmerston North". */
export function formatPlace(value) {
	if (!value) return '';
	const v = String(value).trim();
	return v === v.toLowerCase() ? v.replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase()) : v;
}
