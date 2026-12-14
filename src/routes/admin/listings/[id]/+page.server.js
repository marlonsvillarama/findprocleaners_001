/**
 * One business's page in the CRM: everything the old modal held, as sections
 * (Overview, Services, Images/Videos, Regions, Activity, History). Keeps the
 * Listings filter (?status=, ?q=) in its links back. Local only, like the list.
 */
import { dev } from '$app/environment';
import { error, fail } from '@sveltejs/kit';
import { hasAdminKey } from '$lib/server/admin-db.js';
import * as intake from '$lib/server/intake.js';
import * as listings from '$lib/server/admin-listings.js';
import { journeysFor } from '$lib/server/admin-activity.js';
import { outreachActions } from '$lib/server/intake-actions.js';
import { getSetting, setSetting } from '$lib/server/settings.js';
import { byName, filterDrafts } from '$lib/admin/listing-filter.js';
import { LEGACY_KEY, TEMPLATES_KEY, cleanEntry, readTemplates, removeEntry, restoreEntry, saveEntry } from '$lib/admin/email-templates.js';

/**
 * The saved email templates (one fpc_settings row). Until the first save,
 * the list is Request details, from the older single-template row.
 */
async function loadTemplates() {
	const stored = await getSetting(TEMPLATES_KEY);
	if (stored.missing) return { list: readTemplates(null, null), missing: true };
	const legacy = stored.value ? null : (await getSetting(LEGACY_KEY)).value;
	return { list: readTemplates(stored.value, legacy), missing: false };
}
const writeTemplates = (list) => setSetting(TEMPLATES_KEY, { templates: list });

/** Run a template action: dev only, errors as 400 (bad input) or 503 (not set up). */
const templateAction = (name, fn) => async ({ request }) => {
	if (!dev) error(404, 'Not found');
	const fd = await request.formData();
	const { list, missing } = await loadTemplates();
	if (missing) return fail(503, { action: name, errors: { form: 'Run supabase/migrations/2026-12-crm-settings.sql in the Supabase SQL editor to save templates.' } });
	const r = fn(fd, list);
	if (r.errors) return fail(400, { action: name, errors: r.errors });
	const saved = await writeTemplates(r.list);
	if (saved.errors) return fail(503, { action: name, errors: saved.errors });
	return { action: name, ...r.data, templates: r.list };
};

/**
 * Previous and Next: the business's neighbours in the Listings table as
 * filtered (?status=, ?site=, ?q=), A to Z. A business outside the filter
 * (e.g. its status just changed) walks the whole list instead.
 */
function neighbours(drafts, draft, params, activeById) {
	let list = filterDrafts(drafts, params, activeById);
	if (!list.some((d) => d.id === draft.id)) list = [...drafts].sort(byName);
	const i = list.findIndex((d) => d.id === draft.id);
	const pick = (d) => (d ? { id: d.id, name: d.name } : null);
	return { prev: pick(list[i - 1]), next: pick(list[i + 1]), index: i, total: list.length };
}

export async function load({ params, url, depends }) {
	if (!dev) error(404, 'Not found');
	if (!hasAdminKey()) error(503, 'SUPABASE_SERVICE_ROLE_KEY is not set in .env');
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) error(404, 'No business with that number');
	depends('crm:business');

	let draft, all, templates, drafts;
	try {
		[draft, all, templates, drafts] = await Promise.all([intake.getEntry(id), listings.listListings(), loadTemplates(), intake.listDrafts()]);
	} catch (err) {
		if (err instanceof intake.SetupError) error(503, err.message);
		error(404, 'No business with that number');
	}
	const activeById = new Map(all.map((l) => [l.id, l.is_active]));

	return {
		draft,
		nav: neighbours(drafts, draft, url.searchParams, activeById),
		listingActive: draft.listing_id ? (activeById.get(draft.listing_id) ?? null) : null,
		listingSlug: draft.listing_id ? (all.find((l) => l.id === draft.listing_id)?.slug ?? null) : null,
		journeys: await journeysFor(draft.listing_id),
		reviews: await intake.listReviews(draft.listing_id),
		emailTemplates: templates.list,
		settingsReady: !templates.missing
	};
}

export const actions = {
	...outreachActions,
	/** Save one email template (new when templateId is empty; `id` is the business). Shared by every business. */
	template: templateAction('template', (fd, list) => {
		const t = cleanEntry({ id: fd.get('templateId'), name: fd.get('name'), status: fd.get('status'), subject: fd.get('subject'), body: fd.get('body') }, list);
		return t.errors ? t : { list: saveEntry(list, t.values), data: { template: t.values } };
	}),
	/** Delete a template; returns it and its place, for Undo. */
	templateDelete: templateAction('templateDelete', (fd, list) => {
		const r = removeEntry(list, String(fd.get('templateId') ?? ''));
		if (r.error) return { errors: { form: r.error } };
		if (!r.removed) return { errors: { form: 'That template was already deleted.' } };
		return { list: r.list, data: { removed: r.removed, index: r.index } };
	}),
	/** Undo a delete. */
	templateRestore: templateAction('templateRestore', (fd, list) => {
		let entry;
		try {
			entry = JSON.parse(String(fd.get('template') ?? ''));
		} catch {
			return { errors: { form: 'Could not restore that template.' } };
		}
		const t = cleanEntry({ ...entry, id: '' }, []);
		if (t.errors || typeof entry?.id !== 'string') return { errors: { form: 'Could not restore that template.' } };
		const back = restoreEntry(list, { ...t.values, id: entry.id }, Number(fd.get('index')));
		return { list: back, data: { template: back.find((x) => x.id === entry.id) } };
	})
};
