/**
 * Visitor journeys for one business, from the site's activity log
 * (fpc_events, see src/routes/api/events). Read with the service-role key,
 * for the CRM only. Each journey is one anonymous visit that reached this
 * business: its steps in order, up to its last touch of the business, plus
 * a request sent afterwards.
 */
import { adminDb } from '$lib/server/admin-db.js';
import { findPlace } from '$lib/data/places.js';
import { findService } from '$lib/data/services.js';

const DAYS = 30;
const MAX_VISITS = 25;

const ordinal = (n) => {
	const s = ['th', 'st', 'nd', 'rd'];
	const v = n % 100;
	return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
const SORT_WORDS = { nearest: 'nearest first', rating: 'sorted by rating', reviews: 'sorted by most reviews', name: 'sorted by name' };
const SOURCE_WORDS = { results: 'in search results', nearby: 'in nearby results', featured: 'on the home page', similar: 'under similar cleaners' };

/** Does this event belong to the business (its listing id or its pages)? */
function touches(e, listingId) {
	return e.listing_id === listingId || new RegExp(`^/cleaner/${listingId}(?:-|/|$)`).test(e.path ?? '');
}

/** One step in plain words, with a kind for the icon. */
function describe(e, listingId) {
	const mine = touches(e, listingId);
	if (e.event === 'search') {
		const place = findPlace(e.place ?? '')?.name ?? e.place ?? 'everywhere';
		const service = e.service ? findService(e.service)?.label : null;
		const f = e.filters ?? {};
		const near = f.near ? `near ${findPlace(f.near)?.name ?? f.near}` : f.postcode ? `postcode ${f.postcode}` : null;
		const bits = [place, near, service, SORT_WORDS[f.sort], f.page > 1 ? `page ${f.page}` : null, Number.isInteger(f.results) ? `${f.results} ${f.results === 1 ? 'result' : 'results'}` : null].filter(Boolean);
		return { kind: 'search', text: `Searched ${bits.join(' · ')}` };
	}
	if (e.event === 'select_cleaner') {
		if (!mine) return { kind: 'click', text: 'Clicked another business' };
		const where = SOURCE_WORDS[e.source] ?? '';
		return { kind: 'click', mine, text: `Clicked this business${e.position ? ` (${ordinal(e.position)} ${where || 'in the list'})` : where ? ` ${where}` : ''}` };
	}
	if (e.event === 'request_sent') {
		const service = e.service ? findService(e.service)?.label : null;
		return mine ? { kind: 'request', mine, text: `Sent a request${service ? ` (${service})` : ''}` } : { kind: 'request', text: 'Sent a request to another business' };
	}
	// page_view
	const path = e.path ?? '';
	if (path === '/') return { kind: 'page', text: 'Home page' };
	if (mine) return { kind: 'page', mine, text: /\/enquire/.test(path) ? 'Opened the request form' : /\/review/.test(path) ? 'Opened the review form' : 'Viewed the profile' };
	if (/^\/cleaner\//.test(path)) return { kind: 'page', text: 'Viewed another business' };
	// Search pages also record a search event with the details; keep the page view short.
	if (/^\/cleaners(\/|$)/.test(path)) return { kind: 'page', text: 'Results page', skip: true };
	return { kind: 'page', text: path.split('?')[0] };
}

/**
 * @param {number | null} listingId
 * @returns {Promise<{ totals: { views: number, clicks: number, requests: number }, visits: any[], days: number }>}
 */
export async function journeysFor(listingId) {
	const empty = { totals: { views: 0, clicks: 0, requests: 0 }, visits: [], days: DAYS };
	if (!listingId) return empty;
	const db = adminDb();
	const since = new Date(Date.now() - DAYS * 86_400_000).toISOString();

	const { data: touched, error } = await db
		.from('fpc_events')
		.select('session_id, event, path, listing_id, created_at')
		.gte('created_at', since)
		.or(`listing_id.eq.${listingId},path.eq./cleaner/${listingId},path.like./cleaner/${listingId}-*,path.like./cleaner/${listingId}/*`)
		.order('created_at', { ascending: false })
		.limit(2000);
	// No events table yet (migration not run): no journeys rather than a broken page.
	if (error) return empty;

	const mine = touched.filter((e) => touches(e, listingId));
	const totals = {
		views: mine.filter((e) => e.event === 'page_view' && !/\/(enquire|review)/.test(e.path)).length,
		clicks: mine.filter((e) => e.event === 'select_cleaner').length,
		requests: mine.filter((e) => e.event === 'request_sent').length
	};
	const sessions = [...new Set(mine.map((e) => e.session_id))].slice(0, MAX_VISITS);
	if (!sessions.length) return { ...empty, totals };

	const { data: events } = await db
		.from('fpc_events')
		.select('session_id, created_at, event, path, referrer, place, service, filters, listing_id, position, source, device')
		.in('session_id', sessions)
		.order('created_at', { ascending: true })
		.limit(5000);

	const visits = sessions.map((sid) => {
		const all = (events ?? []).filter((e) => e.session_id === sid);
		// Up to the last time this visit touched the business, then a request to it if one followed.
		let end = -1;
		all.forEach((e, i) => touches(e, listingId) && (end = i));
		const steps = all.slice(0, end + 1).map((e) => ({ at: e.created_at, ...describe(e, listingId) })).filter((s) => !s.skip);
		// Repeated identical steps (a reload) show once.
		const tidy = steps.filter((s, i) => i === 0 || s.text !== steps[i - 1].text);
		const first = all[0] ?? {};
		return {
			id: sid,
			at: all[end]?.created_at ?? first.created_at,
			started: first.created_at,
			device: first.device ?? null,
			from: all.find((e) => e.referrer)?.referrer ?? null,
			requested: tidy.some((s) => s.kind === 'request' && s.mine),
			steps: tidy
		};
	});
	visits.sort((a, b) => String(b.at).localeCompare(String(a.at)));
	return { totals, visits, days: DAYS };
}
