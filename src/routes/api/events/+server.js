/**
 * Records one visitor event (see src/lib/track.js and
 * supabase/migrations/2026-12-activity-events.sql). Only known fields are
 * kept, each trimmed to its column size; bots are ignored. Always answers 204,
 * so a missing table or a database hiccup never shows up for a visitor.
 */
import { supabase } from '$lib/supabaseClient';

const EVENTS = new Set(['page_view', 'search', 'select_cleaner', 'request_sent']);
const DEVICES = new Set(['mobile', 'tablet', 'desktop']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BOT = /bot|crawl|spider|slurp|preview|headlesschrome|lighthouse/i;

const text = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
const int = (v, min, max) => (Number.isInteger(v) && v >= min && v <= max ? v : null);

/** Search filters: a short, known set of keys only. */
function cleanFilters(f) {
	if (!f || typeof f !== 'object') return null;
	const out = {};
	if (Array.isArray(f.types)) out.types = f.types.filter((t) => typeof t === 'string').slice(0, 12).map((t) => t.slice(0, 40));
	if (typeof f.sort === 'string') out.sort = f.sort.slice(0, 20);
	if (int(f.page, 1, 1000)) out.page = f.page;
	if (int(f.results, 0, 100000) !== null) out.results = f.results;
	if (typeof f.near === 'string' && /^[a-z0-9-]{1,40}$/.test(f.near)) out.near = f.near;
	if (typeof f.postcode === 'string' && /^\d{4}$/.test(f.postcode)) out.postcode = f.postcode;
	return Object.keys(out).length ? out : null;
}

export async function POST({ request }) {
	if (BOT.test(request.headers.get('user-agent') ?? '')) return new Response(null, { status: 204 });
	let body;
	try {
		const raw = await request.text();
		if (raw.length > 4000) return new Response(null, { status: 204 });
		body = JSON.parse(raw);
	} catch {
		return new Response(null, { status: 204 });
	}
	if (!body || !EVENTS.has(body.event) || !UUID.test(body.session_id ?? '')) return new Response(null, { status: 204 });
	const path = text(body.path, 300);
	if (!path || !path.startsWith('/') || path.startsWith('/admin')) return new Response(null, { status: 204 });

	const row = {
		session_id: body.session_id,
		event: body.event,
		path,
		referrer: text(body.referrer, 300),
		place: text(body.place, 100),
		service: text(body.service, 100),
		filters: body.event === 'search' ? cleanFilters(body.filters) : null,
		listing_id: int(body.listing_id, 1, Number.MAX_SAFE_INTEGER),
		position: int(body.position, 1, 1000),
		source: text(body.source, 40),
		device: DEVICES.has(body.device) ? body.device : null
	};
	const { error } = await supabase.from('fpc_events').insert(row);
	if (error) console.error('events', error.message);
	return new Response(null, { status: 204 });
}
