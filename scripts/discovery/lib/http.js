/**
 * Polite fetching for business websites:
 *  - reads robots.txt and skips anything it disallows for us (or for everyone)
 *  - waits between requests to the same site
 *  - identifies itself with a clear user agent
 *  - caps page size and time, and never keeps the HTML on disk
 */
import { LIMITS, USER_AGENT } from '../config.js';
import { sleep } from './io.js';

const lastHit = new Map();
const robotsCache = new Map();

async function waitTurn(host) {
	const wait = (lastHit.get(host) ?? 0) + LIMITS.perDomainDelayMs - Date.now();
	if (wait > 0) await sleep(wait);
	lastHit.set(host, Date.now());
}

/** Fetch a URL as text, or null. Only HTML and plain text are read. */
export async function fetchText(url, { accept = 'text/html,application/xhtml+xml', checkRobots = true } = {}) {
	const u = new URL(url);
	if (checkRobots && !(await allowed(u))) return { url, blocked: true, text: null };
	await waitTurn(u.host);
	const ctrl = new AbortController();
	const timer = setTimeout(() => ctrl.abort(), LIMITS.fetchTimeoutMs);
	try {
		const res = await fetch(u, { headers: { 'User-Agent': USER_AGENT, Accept: accept }, redirect: 'follow', signal: ctrl.signal });
		const type = res.headers.get('content-type') ?? '';
		if (!res.ok || !/text\/(html|plain)|xhtml/.test(type)) return { url: res.url || url, status: res.status, text: null };
		const reader = res.body.getReader();
		const chunks = [];
		let size = 0;
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			size += value.length;
			if (size > LIMITS.maxPageBytes) {
				ctrl.abort();
				break;
			}
			chunks.push(value);
		}
		return { url: res.url || url, status: res.status, text: Buffer.concat(chunks).toString('utf8') };
	} catch (err) {
		return { url, error: err.name === 'AbortError' ? 'timeout' : err.message, text: null };
	} finally {
		clearTimeout(timer);
	}
}

/**
 * Parse robots.txt into the rules that apply to us: the group naming our bot
 * if there is one, otherwise the "*" group.
 */
export function parseRobots(text = '', agent = 'findprocleanersbot') {
	const groups = [];
	let current = null;
	let lastWasAgent = false;
	for (const raw of text.split(/\r?\n/)) {
		const line = raw.replace(/#.*/, '').trim();
		const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
		if (!m) continue;
		const key = m[1].toLowerCase();
		const value = m[2].trim();
		if (key === 'user-agent') {
			if (!lastWasAgent) groups.push((current = { agents: [], rules: [] }));
			current.agents.push(value.toLowerCase());
			lastWasAgent = true;
		} else {
			lastWasAgent = false;
			if (current && (key === 'allow' || key === 'disallow')) current.rules.push({ allow: key === 'allow', path: value });
		}
	}
	const mine = groups.find((g) => g.agents.some((a) => a !== '*' && agent.includes(a)));
	return (mine ?? groups.find((g) => g.agents.includes('*')))?.rules ?? [];
}

/** Longest matching rule wins; Allow wins a tie; an empty Disallow allows everything. */
export function isAllowed(rules, path) {
	let best = null;
	for (const r of rules) {
		if (!r.path) continue;
		const pattern = new RegExp('^' + r.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$'));
		if (pattern.test(path) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
	}
	return !best || best.allow;
}

async function allowed(u) {
	if (!robotsCache.has(u.host)) {
		const res = await fetchText(`${u.protocol}//${u.host}/robots.txt`, { accept: 'text/plain', checkRobots: false });
		// No robots.txt (404) means no restrictions; a server error means stay away for now.
		const rules = res.text != null ? parseRobots(res.text) : res.status && res.status >= 500 ? [{ allow: false, path: '/' }] : [];
		robotsCache.set(u.host, rules);
	}
	return isAllowed(robotsCache.get(u.host), u.pathname + u.search);
}
