/**
 * Visitor activity, browser side. Each event goes to our own database
 * (/api/events -> fpc_events) and, except page views, to Google Analytics as a
 * named event. GA4 already counts page views itself, so sending them again
 * would double them.
 *
 * Anonymous: a random id per visit (sessionStorage), never a name, email or
 * phone number. Events:
 *  - page_view       every page, on landing and on each navigation
 *  - search          a results page with its filters (place, service, types, sort, page)
 *  - select_cleaner  a click through to a cleaner (which one, where it was listed)
 *  - request_sent    an enquiry sent to a cleaner
 */
import { browser } from '$app/environment';

const KEY = 'fpc_sid';
const GA_NAMES = { search: 'search', select_cleaner: 'select_cleaner', request_sent: 'generate_lead' };

function sessionId() {
	try {
		let id = sessionStorage.getItem(KEY);
		if (!id) {
			id = crypto.randomUUID();
			sessionStorage.setItem(KEY, id);
		}
		return id;
	} catch {
		// Storage blocked: one id for this page load.
		return (sessionId.fallback ??= crypto.randomUUID());
	}
}

function device() {
	const w = window.innerWidth;
	return w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop';
}

/** The external site that sent this visit, on the first page only. */
let firstPage = true;
function externalReferrer() {
	if (!firstPage) return null;
	firstPage = false;
	try {
		const ref = document.referrer && new URL(document.referrer);
		return ref && ref.host !== location.host ? `${ref.host}${ref.pathname}`.slice(0, 300) : null;
	} catch {
		return null;
	}
}

/**
 * Record one event. Never throws, never blocks navigation (sendBeacon).
 * @param {'page_view'|'search'|'select_cleaner'|'request_sent'} event
 * @param {{ path?: string, place?: string, service?: string, filters?: object, listing_id?: number, position?: number, source?: string }} [data]
 */
export function track(event, data = {}) {
	if (!browser) return;
	try {
		const path = data.path ?? location.pathname + location.search;
		if (path.startsWith('/admin')) return;
		const body = { event, session_id: sessionId(), device: device(), ...data, path };
		if (event === 'page_view') body.referrer = externalReferrer();
		const json = JSON.stringify(body);
		const sent = navigator.sendBeacon?.('/api/events', new Blob([json], { type: 'application/json' }));
		if (!sent) fetch('/api/events', { method: 'POST', body: json, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});

		const ga = GA_NAMES[event];
		if (ga && typeof window.gtag === 'function') {
			const { filters, ...rest } = data;
			window.gtag('event', ga, { ...rest, ...(filters ?? {}), types: filters?.types?.join(',') });
		}
	} catch {
		// Tracking must never break the page.
	}
}

/**
 * Svelte action for a link to a cleaner's profile:
 * <a use:trackCleaner={{ listing_id, position, source }}>. Records on click
 * (including middle and ctrl clicks that open a new tab).
 */
export function trackCleaner(node, params) {
	let p = params;
	const record = (e) => {
		if (e.type === 'auxclick' && e.button !== 1) return;
		track('select_cleaner', { listing_id: p.listing_id, position: p.position, source: p.source });
	};
	node.addEventListener('click', record);
	node.addEventListener('auxclick', record);
	return {
		update(next) {
			p = next;
		},
		destroy() {
			node.removeEventListener('click', record);
			node.removeEventListener('auxclick', record);
		}
	};
}
