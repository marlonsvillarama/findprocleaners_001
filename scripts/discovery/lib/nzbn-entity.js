/**
 * Read an NZBN register record (GET /entities/{nzbn}) into the few fields the
 * pipeline uses, and decide whether it is a seed-city cleaning business.
 *
 * Field names follow MBIE's NZBN API v5 as we understand it, read defensively
 * (lists may come bare or as { items }). Run `npm run discover:nzbn -- --probe`
 * once with a key to see the real record's shape before the first batch.
 *
 * Privacy: people are never read (no directors, shareholders or roles), a
 * sole trader is only kept under a trading name (never their personal name),
 * and street addresses are not kept (many small businesses are run from home).
 */
import { INDUSTRY_SERVICES, SEED_TOWNS } from '../config.js';
import { domainOf, isExcluded, townMentions } from './match.js';
import { findTown } from '../../../src/lib/data/regions.js';
import { formatPhone, normalisePhone } from './nz-phone.js';

const list = (v) => (Array.isArray(v) ? v : Array.isArray(v?.items) ? v.items : []);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
// Canonical names: the seed "Auckland" is the town Central Auckland.
const SEED = new Set(SEED_TOWNS.map((n) => findTown(n)?.name ?? n));

function phoneOf(p) {
	if (typeof p === 'string') return normalisePhone(p);
	const area = str(p.phoneAreaCode ?? p.areaCode).replace(/^0/, '');
	const number = str(p.phoneNumber ?? p.number);
	return normalisePhone(area ? `0${area}${number}` : number);
}

/** The reduced record kept in the cache. Nothing about people; each address is reduced to the towns it names. */
export function parseEntity(raw = {}) {
	const addresses = list(raw.addresses?.addressList ?? raw.addresses).map((a) => {
		const text = [a.address1, a.address2, a.address3, a.address4].map(str).filter(Boolean).join(', ');
		return { type: str(a.addressType ?? a.type).toUpperCase(), towns: townMentions(text).map((t) => ({ name: t.name, region: t.region })) };
	});
	return {
		nzbn: str(raw.nzbn),
		entityName: str(raw.entityName),
		entityType: str(raw.entityTypeDescription ?? raw.entityTypeCode),
		status: str(raw.entityStatusDescription ?? raw.entityStatusCode),
		statusCode: str(raw.entityStatusCode),
		registered: str(raw.registrationDate),
		tradingNames: list(raw.tradingNames).map((t) => str(t?.name ?? t)).filter(Boolean),
		addresses: addresses.filter((a) => a.towns.length),
		phones: [...new Set(list(raw.phoneNumbers).map(phoneOf).filter(Boolean))],
		emails: [...new Set(list(raw.emailAddresses).map((e) => str(e?.emailAddress ?? e?.email ?? e).toLowerCase()).filter((e) => e.includes('@')))],
		websites: list(raw.websites).map((w) => str(w?.url ?? w?.website ?? w)).filter(Boolean),
		industries: list(raw.industryClassifications).map((c) => ({ code: str(c.classificationCode), description: str(c.classificationDescription) }))
	};
}

const isRegistered = (e) => /registered/i.test(e.status) || e.statusCode === '50';
const isSoleTrader = (e) => /sole/i.test(e.entityType);
const cleaningIndustry = (e) => e.industries.filter((c) => /clean/i.test(c.description));

/**
 * Turn a reduced record into a pipeline row, or say why it was left out.
 * @returns {{ row?: object, skip?: string }}
 */
export function evaluateEntity(e, { term = '' } = {}) {
	if (!e.nzbn) return { skip: 'no NZBN' };
	if (!isRegistered(e)) return { skip: `not registered (${e.status || 'unknown status'})` };

	const cleaning = cleaningIndustry(e);
	if (e.industries.length && !cleaning.length) return { skip: `industry is not cleaning (${e.industries.map((c) => c.description).join('; ')})` };

	const name = e.tradingNames[0] ?? (isSoleTrader(e) ? '' : e.entityName);
	if (!name) return { skip: 'sole trader with no trading name (only a personal name on the register)' };

	// Town: business addresses first; the registered office is often an accountant's.
	const ordered = [...e.addresses.filter((a) => !/REGISTERED/.test(a.type)), ...e.addresses.filter((a) => /REGISTERED/.test(a.type))];
	let town = null;
	let fromRegisteredOffice = false;
	for (const a of ordered) {
		if (a.towns[0]) {
			town = a.towns[0];
			fromRegisteredOffice = /REGISTERED/.test(a.type);
			break;
		}
	}
	if (!town) return { skip: 'no recognisable NZ town in its addresses' };
	if (!SEED.has(town.name)) return { skip: `outside the seed cities (${town.name})` };

	const website = e.websites.map((w) => (/^https?:/i.test(w) ? w : `https://${w}`)).find((w) => domainOf(w) && !isExcluded(domainOf(w))) ?? '';
	const domain = website ? domainOf(website) : '';
	const services = [...new Set(cleaning.flatMap((c) => INDUSTRY_SERVICES.filter(([re]) => re.test(c.description)).map(([, slug]) => slug)))];
	const source = `NZBN register (${e.nzbn})`;
	const at = new Date().toISOString();

	const reasons = [];
	let score = 0;
	const add = (n, why) => {
		score += n;
		reasons.push(`${n > 0 ? '+' : ''}${n} ${why}`);
	};
	if (cleaning.length) add(40, `cleaning industry on the register (${cleaning.map((c) => c.description).join('; ')})`);
	else add(10, 'cleaning word in its name only (no industry on the register)');
	add(20, 'registered business');
	if (e.phones.length) add(15, 'phone on the register');
	if (e.emails.length || website) add(10, 'email or website on the register');
	add(fromRegisteredOffice ? 5 : 15, fromRegisteredOffice ? 'town from the registered office only (may be the accountant)' : 'business address in a seed city');
	score = Math.min(100, score);

	return {
		row: {
			key: `nzbn:${e.nzbn}`,
			source: 'nzbn',
			domain,
			homepage: website ? `https://${new URL(website).host}/` : '',
			fields: {
				name: { value: name, source },
				...(e.phones[0] && { phone: { value: e.phones[0], display: formatPhone(e.phones[0]), source } }),
				...(e.emails[0] && { email: { value: e.emails[0], source } }),
				town: { value: town.name, source },
				region: { value: town.region, source },
				services: { value: services, source },
				areas: { value: [], source }
			},
			industries: e.industries,
			score,
			reasons,
			needsLook: score < 60 || fromRegisteredOffice || !cleaning.length,
			nzbn: { checked: true, nzbn: e.nzbn, entityName: name, status: e.status, registered: e.registered, confidence: 1 },
			hits: [{ query: `NZBN: ${term}` }],
			discoveredAt: at,
			extractedAt: at
		}
	};
}
