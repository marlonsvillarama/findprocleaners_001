/**
 * The current URL with some search params changed. Empty values are removed,
 * so default views keep clean, shareable URLs.
 * @param {URL} url
 * @param {Record<string, string | number | null | undefined>} patch
 */
export function withParams(url, patch) {
	const next = new URL(url);
	for (const [key, value] of Object.entries(patch)) {
		if (value === null || value === undefined || value === '') next.searchParams.delete(key);
		else next.searchParams.set(key, String(value));
	}
	const search = next.searchParams.toString();
	return `${next.pathname}${search ? `?${search}` : ''}`;
}

/** True when a key press should be left alone (typing, or a list is open). */
export function isTyping(e) {
	const el = /** @type {HTMLElement} */ (e.target);
	if (e.metaKey || e.ctrlKey || e.altKey) return true;
	if (!el || !el.closest) return false;
	if (el.closest('input, textarea, select, [contenteditable="true"]')) return true;
	return el.getAttribute('role') === 'combobox' && el.getAttribute('aria-expanded') === 'true';
}
