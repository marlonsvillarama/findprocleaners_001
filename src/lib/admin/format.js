import { NOW } from './sample-data.js';
import { services } from '$lib/data/services.js';
import { regions } from '$lib/data/regions.js';
import { FREQUENCY_QUESTION } from '$lib/data/enquiries.js';

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** Short age for tables: "now", "40 min", "5 h", "3 days", then a date. */
export function age(value, now = NOW) {
	const ms = Math.max(0, now - Date.parse(value));
	if (ms < MIN) return 'now';
	if (ms < HOUR) return `${Math.floor(ms / MIN)} min`;
	if (ms < DAY) return `${Math.floor(ms / HOUR)} h`;
	if (ms < 30 * DAY) {
		const d = Math.floor(ms / DAY);
		return `${d} ${d === 1 ? 'day' : 'days'}`;
	}
	return shortDate(value);
}

const dateFmt = new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', timeZone: 'Pacific/Auckland' });
const yearFmt = new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland' });
const timeFmt = new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Pacific/Auckland' });

/** "12 Dec", or "12 Dec 2025" outside the current year. */
export function shortDate(value) {
	const d = new Date(value);
	return d.getUTCFullYear() === new Date(NOW).getUTCFullYear() ? dateFmt.format(d) : yearFmt.format(d);
}

/** "12 Dec, 3:40 pm" for timelines. */
export function dateTime(value) {
	return timeFmt.format(new Date(value));
}

/** Whole days from now until a date; negative when it has passed. */
export function daysUntil(value, now = NOW) {
	return Math.ceil((Date.parse(value) - now) / DAY);
}

export function serviceLabel(slug) {
	return services.find((s) => s.slug === slug)?.label ?? slug;
}

export function regionName(slug) {
	return regions.find((r) => r.slug === slug)?.name ?? slug;
}

export const FREQUENCY_LABELS = Object.fromEntries(FREQUENCY_QUESTION.options.map((o) => [o.value, o.label]));

/** "just now", "5 h ago", "3 days ago", or a date for anything older than 30 days. */
export function ago(value, now = NOW) {
	const ms = now - Date.parse(value);
	if (ms < MIN) return 'just now';
	return ms < 30 * DAY ? `${age(value, now)} ago` : shortDate(value);
}
