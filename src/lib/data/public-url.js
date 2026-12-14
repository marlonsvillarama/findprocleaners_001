/**
 * Is a pasted link a public web address? Used before the server fetches
 * anything from a link (images, video previews) and by the video link check.
 * Only http(s); no localhost, .local/.internal names, bare hostnames or
 * private and reserved IP ranges. No Node imports, so the page can use it too.
 */

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

/** 4 or 6 for an IP address (IPv6 may be in [brackets]), 0 otherwise. */
export function ipVersion(address) {
	const a = String(address).replace(/^\[|\]$/g, '');
	const m = IPV4.exec(a);
	if (m) return m.slice(1).every((n) => Number(n) <= 255) ? 4 : 0;
	return /^[0-9a-f:.]+$/i.test(a) && a.includes(':') ? 6 : 0;
}

/** Whether an IPv4 or IPv6 address is private, local or reserved. */
export function isPrivateIp(address) {
	const a = String(address).replace(/^\[|\]$/g, '').toLowerCase();
	const v = ipVersion(a);
	if (v === 4) {
		const [p, q] = a.split('.').map(Number);
		return (
			p === 0 || p === 10 || p === 127 || p >= 224 ||
			(p === 169 && q === 254) ||
			(p === 172 && q >= 16 && q <= 31) ||
			(p === 192 && q === 168) ||
			(p === 100 && q >= 64 && q <= 127) ||
			(p === 192 && q === 0) ||
			(p === 198 && (q === 18 || q === 19))
		);
	}
	if (v === 6) {
		if (a === '::' || a === '::1') return true;
		const mapped = a.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
		if (mapped) return isPrivateIp(mapped[1]);
		if (/^::ffff:/.test(a)) return true; // hex-written mapped addresses: refuse rather than decode
		return /^(fc|fd|fe[89ab]|ff)/.test(a);
	}
	return false;
}

/**
 * A pasted link checked as a public web address. A missing scheme means https.
 * @returns {{ url: URL } | { error: string }}
 */
export function checkPublicUrl(raw, { allowLocal = false } = {}) {
	const text = String(raw ?? '').trim();
	if (!text) return { error: 'Paste a link.' };
	// new URL() would turn "not a link" into the host "not%20a%20link".
	if (/\s/.test(text)) return { error: "That isn't a link. Paste the full address, starting with https://" };
	let url;
	try {
		url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
	} catch {
		return { error: "That isn't a link. Paste the full address, starting with https://" };
	}
	if (url.protocol !== 'https:' && url.protocol !== 'http:') return { error: 'Use a link that starts with https:// or http://' };
	if (url.username || url.password) return { error: 'Use a link without a username or password in it.' };
	const host = url.hostname.toLowerCase().replace(/\.$/, '');
	const local = host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal') || isPrivateIp(host) || (!host.includes('.') && !ipVersion(host));
	if (local && !allowLocal) return { error: 'Use a link to a public website.' };
	return { url };
}
