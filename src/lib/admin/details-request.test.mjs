// Run: node --test src/lib/admin/details-request.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

const LIB = new URL('../', import.meta.url).href;
registerHooks({
	resolve: (s, c, next) => next(s.startsWith('$lib/') ? LIB + s.slice(5) : s, c),
	load: (url, c, next) => (url.endsWith('.svelte') ? { format: 'module', source: 'export default {}', shortCircuit: true } : next(url, c))
});
const { detailsRequestEmail, renderTemplate, requestValues, cleanTemplate, unknownPlaceholders, DEFAULT_TEMPLATE } = await import('./details-request.js');

test('lists only the details that are set, with labels', () => {
	const { to, subject, body } = detailsRequestEmail({
		name: 'Sparkle Co',
		phone: '0215554606',
		website: 'www.sparkle.example/',
		services: ['house', 'carpet'],
		regions: ['wellington'],
		areas: []
	});
	assert.equal(to, '');
	assert.match(subject, /check your details/);
	assert.match(body, /^Hi Sparkle Co team,/);
	assert.match(body, /spoke|talking with us earlier/);
	assert.match(body, /Phone: 021 555 4606/);
	assert.match(body, /Website: https:\/\/sparkle\.example/);
	assert.match(body, /Services: House cleaning and Carpet cleaning/);
	assert.match(body, /Areas: Wellington/);
	assert.doesNotMatch(body, /Email:|Based in:/);
});

test('asks for what readiness() says is missing', () => {
	const { body } = detailsRequestEmail({ name: 'A', email: 'a@b.example', services: ['house'], regions: ['northland'] });
	assert.match(body, /To finish your listing/);
	for (const ask of ['description of your business', 'town you’re based in', 'logo or a main photo', 'photos of your work']) assert.ok(body.includes(ask), ask);
});

test('a complete business gets no "To finish" block', () => {
	const { body, to } = detailsRequestEmail({
		name: 'Full', email: 'f@x.example', services: ['house'], regions: ['northland'], areas: [],
		description: 'We clean.', town: 'Kerikeri', business_type: 'team', image: { key: 'k' }, photos: [{ key: 'p' }]
	});
	assert.equal(to, 'f@x.example');
	assert.doesNotMatch(body, /To finish/);
	assert.match(body, /Based in: Kerikeri/);
});

test('always asks for reviews; Facebook ask depends on a saved link', () => {
	const without = detailsRequestEmail({ name: 'A', services: ['house'], regions: ['northland'] }).body;
	assert.match(without, /customer reviews or ratings/);
	assert.match(without, /If you have a Facebook page, could you send us the link/);
	assert.doesNotMatch(without, /Facebook: /);
	const withFb = detailsRequestEmail({ name: 'A', facebook_url: 'facebook.com/sparkleco', services: ['house'], regions: ['northland'] }).body;
	assert.match(withFb, /Facebook: https:\/\/facebook\.com\/sparkleco/);
	assert.match(withFb, /We found your Facebook page \(https:\/\/facebook\.com\/sparkleco\)\. Is it OK for us to use photos, videos and reviews/);
});

test('isFacebookUrl accepts Facebook links only', async () => {
	const { isFacebookUrl } = await import('./intake-rules.js');
	for (const ok of ['facebook.com/sparkle', 'https://www.facebook.com/sparkle', 'm.facebook.com/x', 'fb.com/x']) assert.ok(isFacebookUrl(ok), ok);
	for (const no of ['', 'sparkle.co.nz', 'notfacebook.com/x', 'facebook']) assert.ok(!isFacebookUrl(no), no);
});

test('cleanNzbn: 13 digits starting 94, spaces ignored', async () => {
	const { cleanNzbn } = await import('./intake-rules.js');
	assert.deepEqual(cleanNzbn(''), { value: '' });
	assert.deepEqual(cleanNzbn(' 9429 0412 3456 7 '), { value: '9429041234567' });
	assert.deepEqual(cleanNzbn('9429-041234567'), { value: '9429041234567' });
	for (const bad of ['942904123456', '94290412345678', '1234567890123', 'NZBN9429041234567']) assert.ok(cleanNzbn(bad).error, bad);
	const { body } = detailsRequestEmail({ name: 'A', nzbn: '9429041234567', services: ['house'], regions: ['northland'] });
	assert.match(body, /NZBN: 9429041234567/);
});

test('greets the contact by first name when there is one', () => {
	assert.match(detailsRequestEmail({ name: 'Sparkle Co', contact_name: '  Aroha  Smith ' }).body, /^Hi Aroha,/);
	assert.match(detailsRequestEmail({ name: 'Sparkle Co', contact_name: '' }).body, /^Hi Sparkle Co team,/);
});

test('includes the About text to check, and asks for one only when it is missing', () => {
	const withAbout = detailsRequestEmail({ name: 'A', description: '  We clean homes.\r\nFamily run.  ', services: ['house'], regions: ['northland'] }).body;
	assert.match(withAbout, /About your business \(as it will appear on your listing\):\n\nWe clean homes\.\nFamily run\.\n/);
	assert.doesNotMatch(withAbout, /short description of your business/);
	const without = detailsRequestEmail({ name: 'A', services: ['house'], regions: ['northland'] }).body;
	assert.doesNotMatch(without, /About your business/);
	assert.match(without, /short description of your business/);
});

test('default template gives the exact original email', () => {
	const { body } = detailsRequestEmail({ name: 'Sparkle Co', contact_name: 'Aroha Smith', phone: '0215554606', services: ['house'], regions: ['wellington'], description: 'We clean.' });
	assert.equal(body, [
		'Hi Aroha,',
		'',
		'Thanks for talking with us earlier. Before we add Sparkle Co to FindProCleaners, could you check these details and reply with any corrections?',
		'',
		'Business name: Sparkle Co',
		'Phone: 021 555 4606',
		'Services: House cleaning',
		'Areas: Wellington region',
		'',
		'About your business (as it will appear on your listing):',
		'',
		'We clean.',
		'',
		'To finish your listing, it would also help to have:',
		'- the town you’re based in',
		'- whether you’re a sole trader, a partnership or a company',
		'- your logo or a main photo',
		'- a few photos of your work',
		'',
		'If you have customer reviews or ratings you’d like to share, send them through (links or screenshots are fine).',
		'',
		'If you have a Facebook page, could you send us the link, and let us know if it’s OK to use photos, videos and reviews from it on your listing?',
		'',
		'Just reply to this email with any changes.',
		'',
		'Thanks,',
		'FindProCleaners'
	].join('\n'));
});

test('a custom template: own wording, reordered blocks, empty blocks collapse', () => {
	const template = { subject: 'Hello {business_name}', body: 'Kia ora {greeting_name}!\n\n{missing}\n\n{about}\n\n{details}\n\nNgā mihi' };
	const full = { name: 'Full', email: 'f@x.example', services: ['house'], regions: ['northland'], areas: [], description: 'We clean.', town: 'Kerikeri', business_type: 'Company', image: { key: 'k' }, photos: [{ key: 'p' }] };
	const out = detailsRequestEmail(full, template);
	assert.equal(out.subject, 'Hello Full');
	assert.equal(out.body, 'Kia ora Full team!\n\nAbout your business (as it will appear on your listing):\n\nWe clean.\n\nBusiness name: Full\nEmail: f@x.example\nServices: House cleaning\nAreas: Northland region\nBased in: Kerikeri\n\nNgā mihi');
	// An empty inline placeholder just becomes empty text.
	assert.equal(renderTemplate('NZBN: {nzbn}.', requestValues({ name: 'A' })).text, 'NZBN: .');
	// A half-saved template falls back to the default.
	assert.match(detailsRequestEmail({ name: 'A' }, { subject: '', body: 'x' }).body, /^Hi A team,/);
});

test('unknown placeholders are kept and reported', () => {
	const r = renderTemplate('Hi {fist_name} {first_name}', requestValues({ name: 'A', contact_name: 'Bo' }));
	assert.equal(r.text, 'Hi {fist_name} Bo');
	assert.deepEqual(r.unknown, ['{fist_name}']);
	assert.deepEqual(unknownPlaceholders('{a_b} {details} {a_b}'), ['{a_b}']);
	assert.deepEqual(unknownPlaceholders(DEFAULT_TEMPLATE.body), []);
});

test('cleanTemplate needs both parts and keeps them under the limits', () => {
	assert.deepEqual(cleanTemplate({ subject: '  Hi  there ', body: ' Body\r\n ' }), { values: { subject: 'Hi there', body: 'Body' } });
	assert.deepEqual(Object.keys(cleanTemplate({ subject: '', body: '' }).errors).sort(), ['template_body', 'template_subject']);
	assert.ok(cleanTemplate({ subject: 'x'.repeat(201), body: 'b' }).errors.template_subject);
	assert.ok(cleanTemplate({ subject: 's', body: 'x'.repeat(5001) }).errors.template_body);
});
