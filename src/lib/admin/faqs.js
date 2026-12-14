/**
 * Frequently asked questions for a business: written in the CRM, shown on the
 * public profile. Stored as [{ q, a }] in display order. Pure, so tests load it.
 */
export const FAQ_MAX = 15;
export const FAQ_Q_MAX = 200;
export const FAQ_A_MAX = 1000;

/** Questions people often ask cleaners; the answers come from the business. */
export const FAQ_SUGGESTIONS = [
	'Do you bring your own cleaning products?',
	'Are you insured?',
	'Do you do one-off cleans?',
	'How do I get a quote?'
];

const text = (v) => String(v ?? '').replace(/\r\n?/g, '\n').trim();

/**
 * Tidy a list (or its JSON) of { q, a }: trims, drops fully empty pairs and
 * keeps the order. Errors are keyed by the pair's position in the input,
 * as `faq-<i>-q` / `faq-<i>-a`, so the CRM can show them under the right field.
 */
export function cleanFaqs(raw) {
	let list = raw;
	if (typeof raw === 'string') {
		try {
			list = raw.trim() ? JSON.parse(raw) : [];
		} catch {
			return { values: [], errors: { faqs: 'The questions couldn’t be read. Reload and try again.' } };
		}
	}
	if (!Array.isArray(list)) list = [];
	const values = [];
	const errors = {};
	list.forEach((item, i) => {
		const q = text(item?.q);
		const a = text(item?.a);
		if (!q && !a) return;
		if (!q) errors[`faq-${i}-q`] = 'Write the question, or remove this one.';
		else if (q.length > FAQ_Q_MAX) errors[`faq-${i}-q`] = `Keep the question under ${FAQ_Q_MAX} characters.`;
		if (!a) errors[`faq-${i}-a`] = 'Write the answer, or remove this question.';
		else if (a.length > FAQ_A_MAX) errors[`faq-${i}-a`] = `Keep the answer under ${FAQ_A_MAX} characters.`;
		values.push({ q, a });
	});
	if (values.length > FAQ_MAX) errors.faqs = `Up to ${FAQ_MAX} questions. Remove ${values.length - FAQ_MAX} to save.`;
	return { values, errors };
}

/** Saved FAQs that are safe to show (both halves present). */
export const shownFaqs = (faqs) => (Array.isArray(faqs) ? faqs.filter((f) => text(f?.q) && text(f?.a)) : []);
