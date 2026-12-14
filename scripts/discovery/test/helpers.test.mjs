import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalisePhone, formatPhone, findPhones } from '../lib/nz-phone.js';
import { domainOf, isExcluded, townMentions, nameKey, nameSimilarity } from '../lib/match.js';
import { parseRobots, isAllowed } from '../lib/http.js';
import { buildQueries } from '../queries.js';
import { dedupe } from '../dedupe.mjs';

test('NZ phone numbers normalise from common forms', () => {
	assert.equal(normalisePhone('021 555 0199'), '0215550199');
	assert.equal(normalisePhone('+64 21 555 0199'), '0215550199');
	assert.equal(normalisePhone('(09) 300-1234'), '093001234');
	assert.equal(normalisePhone('+64 9 300 1234'), '093001234');
	assert.equal(normalisePhone('0800 123 456'), '0800123456');
	assert.equal(normalisePhone('12345'), '');
	assert.equal(formatPhone('093001234'), '09 300 1234');
	assert.deepEqual(findPhones('Call 03 366 1234 or 027 123 4567, ABN 12 345 678 901'), ['033661234', '0271234567']);
});

test('domains and exclusions', () => {
	assert.equal(domainOf('https://www.Example.co.nz/page'), 'example.co.nz');
	assert.equal(domainOf('mailto:a@b.c'), '');
	assert.ok(isExcluded('builderscrack.co.nz'));
	assert.ok(isExcluded('nz.yelp.com'));
	assert.ok(isExcluded('www.tenancy.govt.nz'.replace('www.', '')));
	assert.ok(!isExcluded('sparkle.co.nz'));
});

test('town matching ignores macrons and case', () => {
	const names = townMentions('Cleaning in WHANGAREI, Papamoa and Pāpāmoa').map((t) => t.name);
	assert.ok(names.includes('Whangārei'));
	assert.equal(townMentions('Pāpāmoa and papamoa').find((t) => t.name === 'Pāpāmoa').n, 2);
});

test('name keys and similarity', () => {
	assert.equal(nameKey('Sparkle Cleaning Services Ltd'), 'sparkle cleaning');
	assert.ok(nameSimilarity('Sparkle Cleaning Ltd', 'SPARKLE CLEANING LIMITED') === 1);
	assert.ok(nameSimilarity('Sparkle Cleaning', 'Bright Panes') === 0);
});

test('robots.txt: our group, then *; longest rule wins', () => {
	const rules = parseRobots('User-agent: *\nDisallow: /private\nAllow: /private/contact\n\nUser-agent: GPTBot\nDisallow: /');
	assert.equal(isAllowed(rules, '/private/x'), false);
	assert.equal(isAllowed(rules, '/private/contact'), true);
	assert.equal(isAllowed(rules, '/'), true);
	const ours = parseRobots('User-agent: *\nAllow: /\n\nUser-agent: FindProCleanersBot\nDisallow: /');
	assert.equal(isAllowed(ours, '/'), false);
	assert.equal(isAllowed(parseRobots('User-agent: *\nDisallow:'), '/anything'), true);
	assert.equal(isAllowed(parseRobots('User-agent: *\nDisallow: /*.pdf$'), '/a.pdf'), false);
});

test('queries cover seed towns and core services only', () => {
	const qs = buildQueries();
	assert.equal(qs.length, 8 * 5 * 2);
	assert.ok(qs.some((q) => q.query === 'end of tenancy cleaning Lower Hutt'));
	assert.ok(!qs.some((q) => /Dunedin|upholstery/i.test(q.query)));
});

test('dedupe: do-not-list, same website, phone and name; stronger record kept', () => {
	const row = (domain, name, phone, score) => ({ domain, score, fields: { name: { value: name }, phone: phone ? { value: phone } : undefined } });
	const { kept, removed } = dedupe(
		[row('a.nz', 'Sparkle Cleaning', '0211111111', 50), row('b.nz', 'Sparkle Cleaning Ltd', '', 80), row('c.nz', 'Other', '0211111111', 40), row('blocked.nz', 'Blocked', '', 90), row('d.nz', 'Listed Already', '', 70)],
		{ domains: ['d.nz'] },
		{ domains: ['blocked.nz'] }
	);
	// b (80) beats a (50) on name; c keeps its phone because a, which shared it, was removed.
	assert.deepEqual(kept.map((k) => k.domain), ['b.nz', 'c.nz']);
	assert.ok(removed.some((r) => r.domain === 'blocked.nz' && r.why === 'on the do-not-list'));
	assert.ok(removed.some((r) => r.domain === 'a.nz' && r.why === 'same name'));
	assert.ok(removed.some((r) => r.domain === 'd.nz' && r.why === 'same website'));
});
