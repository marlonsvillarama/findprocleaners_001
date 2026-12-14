/**
 * New Zealand phone numbers: find them in text and normalise them to one
 * comparable form (national digits, e.g. "0211234567", "093001234").
 * Shared by the admin intake and scripts/discovery.
 */

// 0 or +64 / 64, then a mobile (2x) or landline (3–9) prefix, then 6–8 digits with optional spaces/dashes.
const PHONE_RE = /(?:\+?64[\s-]?\(?0?\)?|\(?0)\s?(?:2\d|[3-9])\)?[\s-]?\d{3}[\s-]?\d{3,5}|0800[\s-]?\d{3}[\s-]?\d{3,4}|0508[\s-]?\d{3}[\s-]?\d{3}/g;

/** National digits, or '' if it isn't a plausible NZ number. */
export function normalisePhone(raw = '') {
	let d = String(raw).replace(/[^\d+]/g, '');
	if (d.startsWith('+64')) d = '0' + d.slice(3);
	else if (d.startsWith('64') && d.length >= 10) d = '0' + d.slice(2);
	d = d.replace(/^00/, '0').replace(/\+/g, '');
	if (!d.startsWith('0')) d = '0' + d;
	if (/^0(800|508)\d{6,7}$/.test(d)) return d;
	if (/^02\d{7,9}$/.test(d)) return d; // mobiles
	if (/^0[3-9]\d{7}$/.test(d)) return d; // landlines: area code + 7 digits
	return '';
}

/** Readable form for people: "021 123 4567", "09 300 1234", "0800 123 456". */
export function formatPhone(national = '') {
	const d = normalisePhone(national);
	if (!d) return '';
	if (/^0(800|508)/.test(d)) return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
	// Mobiles: "021 123 4567"; an 11-digit one splits evenly, "021 1234 5678".
	if (d.startsWith('02')) return d.length === 11 ? `${d.slice(0, 3)} ${d.slice(3, 7)} ${d.slice(7)}` : `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
	return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
}

/**
 * Group digits while someone types, the same way formatPhone does:
 * "021 555 0199", "09 300 1234", "0800 123 456". Capped at 11 digits.
 * A number typed with +64 or 64 is left as typed (tidied on blur instead).
 */
export function formatPhoneTyping(raw = '') {
	const s = String(raw);
	if (/^\s*\+/.test(s)) return s;
	const d = s.replace(/\D/g, '');
	if (!d) return '';
	if (!d.startsWith('0')) return s;
	const x = d.slice(0, 11);
	const groups = /^0(800|508)/.test(x) ? [4, 3] : x.startsWith('02') ? (x.length === 11 ? [3, 4] : [3, 3]) : [2, 3];
	const out = [];
	let i = 0;
	for (const g of groups) {
		if (i >= x.length) break;
		out.push(x.slice(i, i + g));
		i += g;
	}
	if (i < x.length) out.push(x.slice(i));
	return out.join(' ');
}

/** Distinct normalised phone numbers found in text. */
export function findPhones(text = '') {
	const found = new Set();
	for (const m of String(text).matchAll(PHONE_RE)) {
		const n = normalisePhone(m[0]);
		if (n) found.add(n);
	}
	return [...found];
}
