/**
 * Brave Search API adapter (https://api.search.brave.com). A licensed web
 * search API: we keep only result URLs and titles, never page snippets.
 * Check the plan's terms for storing results before a real run (README.md).
 * Another provider can replace this file if it exports the same search().
 */
const ENDPOINT = 'https://api.search.brave.com/res/v1/web/search';

/** @returns {Promise<{ url: string, title: string }[]>} */
export async function search(query, { count = 20, key = process.env.SEARCH_API_KEY } = {}) {
	if (!key) throw new Error('SEARCH_API_KEY is not set. Add it to .env.local (see README.md).');
	const url = new URL(ENDPOINT);
	url.search = new URLSearchParams({ q: query, country: 'NZ', search_lang: 'en', count: String(count), safesearch: 'strict' });
	const res = await fetch(url, { headers: { Accept: 'application/json', 'X-Subscription-Token': key } });
	if (res.status === 429) throw Object.assign(new Error('Search API rate limit reached'), { retry: true });
	if (!res.ok) throw new Error(`Search API error ${res.status}: ${(await res.text()).slice(0, 200)}`);
	const data = await res.json();
	return (data.web?.results ?? []).map((r) => ({ url: r.url, title: r.title ?? '' }));
}
