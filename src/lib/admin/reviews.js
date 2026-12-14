/**
 * Reviews added in the CRM: what a customer wrote, who wrote it and a star
 * rating in half stars. Stored in fpc_reviews against the business's listing,
 * so the public profile shows them while the listing is live.
 */

export const REVIEW_TEXT_MAX = 4000;
export const REVIEW_AUTHOR_MAX = 80;
/** 5, 4.5, 4 … 1. */
export const RATING_STEPS = Array.from({ length: 9 }, (_, i) => 5 - i / 2);

/** Today in New Zealand, as YYYY-MM-DD. */
export const todayNz = (at = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(at);

/** The YYYY-MM-DD part of a stored timestamp, in New Zealand time. */
export const reviewDay = (timestamp) => (timestamp ? todayNz(new Date(timestamp)) : '');

/**
 * Check and tidy a review from the form.
 * @returns {{ values: { review_text: string, author_title: string, rating: number, day: string }, errors: Record<string,string> }}
 */
export function cleanReview(input = {}, today = todayNz()) {
	const text = String(input.text ?? '')
		.replace(/\r\n?/g, '\n')
		.replace(/[ \t]+/g, ' ')
		.replace(/ *\n */g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
	const author = String(input.author ?? '').trim().replace(/\s+/g, ' ');
	const rating = Number(input.rating);
	const day = String(input.date ?? '').trim() || today;
	const values = { review_text: text, author_title: author, rating, day };
	const errors = {};
	if (!text) errors.text = 'Paste what the customer wrote.';
	else if (text.length > REVIEW_TEXT_MAX) errors.text = `Keep it under ${REVIEW_TEXT_MAX.toLocaleString('en-NZ')} characters.`;
	if (!author) errors.author = 'Add who wrote it, e.g. Sarah K.';
	else if (author.length > REVIEW_AUTHOR_MAX) errors.author = `Keep the name under ${REVIEW_AUTHOR_MAX} characters.`;
	if (!RATING_STEPS.includes(rating)) errors.rating = 'Choose a rating from 1 to 5.';
	if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T00:00:00Z`))) errors.date = 'Enter the date as day, month and year.';
	else if (day > today) errors.date = "Use a date that isn't in the future.";
	return { values, errors };
}

/** The stored timestamp for a review day: 00:00 UTC is midday (or 1 pm) in New Zealand, so the day reads the same in either. */
export const reviewTimestamp = (day) => `${day}T00:00:00.000Z`;

/** A listing's review count and average rating (one decimal). */
export function reviewTotals(reviews = []) {
	const rated = reviews.map((r) => Number(r.rating)).filter((r) => r >= 1 && r <= 5);
	const avg = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : 0;
	return { review_count: reviews.length, rating_ave: Math.round(avg * 10) / 10 };
}
