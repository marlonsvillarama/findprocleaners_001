/**
 * NZBN register API (MBIE). Free subscription key from api.business.govt.nz.
 *   NZBN_API_BASE (default https://api.business.govt.nz/gateway/nzbn/v5)
 *   NZBN_API_KEY
 */
const BASE = process.env.NZBN_API_BASE ?? 'https://api.business.govt.nz/gateway/nzbn/v5';

export const hasNzbnKey = () => Boolean(process.env.NZBN_API_KEY);

/** GET a register path with query parameters; retries once on 429 or 5xx. */
export async function nzbnGet(path, params = {}) {
	const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== ''));
	const url = `${BASE}${path}${query.size ? `?${query}` : ''}`;
	for (let attempt = 0; ; attempt++) {
		const res = await fetch(url, { headers: { Accept: 'application/json', 'Ocp-Apim-Subscription-Key': process.env.NZBN_API_KEY ?? '' } });
		if (res.ok) return res.json();
		if (attempt === 0 && (res.status === 429 || res.status >= 500)) {
			await new Promise((r) => setTimeout(r, 5000));
			continue;
		}
		throw new Error(`NZBN API error ${res.status} on ${path}`);
	}
}

/** The result list and total from a search response, whatever the wrapper is called. */
export function searchItems(data = {}) {
	const items = data.items ?? data.entities ?? data.results ?? [];
	const total = Number(data.totalItems ?? data.total ?? data.totalCount ?? NaN);
	return { items: Array.isArray(items) ? items : [], total };
}
