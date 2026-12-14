/**
 * "Request details": the follow-up email for a business we've already spoken
 * with. Built here for the CRM to preview and copy; nothing is sent.
 */
import { formatPhone } from '$lib/data/nz-phone.js';
import { describeCoverage } from '$lib/data/service-areas.js';
import { serviceData } from '$lib/data/services-data.js';
import { readiness, tidyWebsite } from './intake-rules.js';

/** Optional checklist items, as plain asks to the business. */
const ASKS = {
	description: 'a short description of your business, in your own words',
	town: 'the town you’re based in',
	business_type: 'whether you’re a sole trader, a partnership or a company',
	image: 'your logo or a main photo',
	photos: 'a few photos of your work'
};

const listJoin = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);

/** The built-in wording: today's email. Placeholders in braces are filled per business. */
export const DEFAULT_TEMPLATE = {
	subject: 'Your FindProCleaners listing: please check your details',
	body: [
		'Hi {greeting_name},',
		'',
		'Thanks for talking with us earlier. Before we add {business_name} to FindProCleaners, could you check these details and reply with any corrections?',
		'',
		'{details}',
		'',
		'{about}',
		'',
		'{missing}',
		'',
		'If you have customer reviews or ratings you’d like to share, send them through (links or screenshots are fine).',
		'',
		'{facebook_ask}',
		'',
		'Just reply to this email with any changes.',
		'',
		'Thanks,',
		'FindProCleaners'
	].join('\n')
};

/** What each placeholder becomes, for the template editor. */
export const PLACEHOLDERS = [
	{ key: 'greeting_name', help: 'Their first name, or “Business team”' },
	{ key: 'first_name', help: 'The contact’s first name (empty if none)' },
	{ key: 'business_name', help: 'The business name' },
	{ key: 'details', help: 'Their details to check (phone, services, areas…)' },
	{ key: 'about', help: 'Their About text, with a heading (or nothing)' },
	{ key: 'missing', help: 'What’s still missing, as a list (or nothing)' },
	{ key: 'facebook_ask', help: 'Asks to use their Facebook content, or for the link' },
	{ key: 'facebook_url', help: 'Their Facebook page link' },
	{ key: 'email', help: 'Their email' },
	{ key: 'phone', help: 'Their phone' },
	{ key: 'website', help: 'Their website' },
	{ key: 'nzbn', help: 'Their NZBN' }
];
const KNOWN = new Set(PLACEHOLDERS.map((p) => p.key));

export const TEMPLATE_SUBJECT_MAX = 200;
export const TEMPLATE_BODY_MAX = 5000;

/** Placeholder values for this business (saved details plus any unsaved edits). */
export function requestValues(d) {
	const name = String(d.name ?? '').trim() || 'your business';
	// Greet the person we spoke with by first name; otherwise the business.
	const firstName = String(d.contact_name ?? '').trim().split(/\s+/)[0] ?? '';
	const services = (d.services ?? []).map((s) => serviceData.find((x) => x.slug === s)?.label).filter(Boolean);
	const facebook = d.facebook_url ? tidyWebsite(d.facebook_url) : '';
	const website = d.website ? tidyWebsite(d.website) : '';
	const phone = d.phone ? formatPhone(d.phone) || String(d.phone).trim() : '';
	const email = String(d.email ?? '').trim();
	const nzbn = String(d.nzbn ?? '').trim();
	const areas = d.regions?.length ? describeCoverage(d.regions, d.areas ?? []) : '';
	const details = [
		['Business name', String(d.name ?? '').trim()],
		['Phone', phone],
		['Email', email],
		['Website', website],
		['Facebook', facebook],
		['Services', listJoin(services)],
		['Areas', areas],
		['Based in', String(d.town ?? '').trim()],
		['NZBN', nzbn]
	].filter(([, v]) => v);
	const asks = readiness(d).checks.filter((c) => !c.done && ASKS[c.key]).map((c) => ASKS[c.key]);
	// Their About text as the listing would show it, for them to check word for word.
	const about = String(d.description ?? '').replace(/\r\n?/g, '\n').trim();
	return {
		greeting_name: firstName || `${name} team`,
		first_name: firstName,
		business_name: name,
		details: details.map(([k, v]) => `${k}: ${v}`).join('\n'),
		about: about ? `About your business (as it will appear on your listing):\n\n${about}` : '',
		missing: asks.length ? ['To finish your listing, it would also help to have:', ...asks.map((a) => `- ${a}`)].join('\n') : '',
		facebook_ask: facebook
			? `We found your Facebook page (${facebook}). Is it OK for us to use photos, videos and reviews from it on your listing?`
			: 'If you have a Facebook page, could you send us the link, and let us know if it’s OK to use photos, videos and reviews from it on your listing?',
		facebook_url: facebook,
		email,
		phone,
		website,
		nzbn
	};
}

/**
 * Fill {placeholders}. A line that is only a placeholder with nothing to say
 * goes, and blank lines collapse to one. Unknown names stay as typed and are
 * returned so the editor can flag them.
 */
export function renderTemplate(text, values) {
	const unknown = new Set();
	const filled = String(text ?? '')
		.replace(/\r\n?/g, '\n')
		.split('\n')
		.flatMap((line) => {
			const only = line.trim().match(/^\{([a-z_]+)\}$/);
			if (only && KNOWN.has(only[1]) && !values[only[1]]) return [];
			return [
				line.replace(/\{([a-z_]+)\}/g, (m, key) => {
					if (!KNOWN.has(key)) {
						unknown.add(m);
						return m;
					}
					return values[key] ?? '';
				})
			];
		})
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
	return { text: filled, unknown: [...unknown] };
}

/** Placeholders in a template that aren't known (likely typos). */
export const unknownPlaceholders = (text) => [...new Set((String(text ?? '').match(/\{[a-z_]+\}/g) ?? []).filter((m) => !KNOWN.has(m.slice(1, -1))))];

/** A template to save: { values } or { errors } keyed template_subject / template_body. */
export function cleanTemplate(input = {}) {
	const subject = String(input.subject ?? '').replace(/\s+/g, ' ').trim();
	const body = String(input.body ?? '').replace(/\r\n?/g, '\n').trim();
	const errors = {};
	if (!subject) errors.template_subject = 'Write a subject line.';
	else if (subject.length > TEMPLATE_SUBJECT_MAX) errors.template_subject = `Keep the subject under ${TEMPLATE_SUBJECT_MAX} characters.`;
	if (!body) errors.template_body = 'Write the message.';
	else if (body.length > TEMPLATE_BODY_MAX) errors.template_body = `Keep the message under ${TEMPLATE_BODY_MAX} characters.`;
	return Object.keys(errors).length ? { errors } : { values: { subject, body } };
}

/** { to, subject, body } for this business, from the saved template (or the default). */
export function detailsRequestEmail(d, template = DEFAULT_TEMPLATE) {
	const values = requestValues(d);
	const t = template?.subject && template?.body ? template : DEFAULT_TEMPLATE;
	return {
		to: values.email,
		subject: renderTemplate(t.subject, values).text,
		body: renderTemplate(t.body, values).text
	};
}
