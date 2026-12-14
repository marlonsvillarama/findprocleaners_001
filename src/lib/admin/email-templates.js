/**
 * Saved email templates for the CRM's Email modal, kept as one fpc_settings
 * row ("email.templates": { templates: [{ id, name, status, subject, body }] }).
 * A template can be tied to a status so the modal opens on it for businesses
 * at that status. Pure list rules, so tests can load them.
 */
import { DEFAULT_TEMPLATE, cleanTemplate } from './details-request.js';
import { STATUSES } from './intake-rules.js';

export const TEMPLATES_KEY = 'email.templates';
export const LEGACY_KEY = 'email.request_details';
export const REQUEST_ID = 'request-details';
export const TEMPLATES_MAX = 20;
export const NAME_MAX = 60;

/** Statuses a template can be suggested at (the list tabs a business can be on). */
export const SUGGEST_AT = [
	{ value: 'new', label: 'To contact' },
	{ value: 'contacted', label: 'Contacted' },
	{ value: 'details_in', label: 'Details in' }
];
const SUGGEST = new Set(SUGGEST_AT.map((s) => s.value));
export const suggestLabel = (status) => SUGGEST_AT.find((s) => s.value === status)?.label ?? '';

/** The list before anything is saved: Request details, from the old single template if there is one. */
export function seedTemplates(legacy) {
	const t = legacy?.subject && legacy?.body ? legacy : DEFAULT_TEMPLATE;
	return [{ id: REQUEST_ID, name: 'Request details', status: 'contacted', subject: t.subject, body: t.body }];
}

/** The stored list, checked; anything unreadable falls back to the seed. */
export function readTemplates(stored, legacy) {
	const list = Array.isArray(stored?.templates)
		? stored.templates.filter((t) => t && typeof t.id === 'string' && t.name && t.subject && t.body).map((t) => ({ ...t, status: SUGGEST.has(t.status) ? t.status : null }))
		: [];
	return list.length ? list : seedTemplates(legacy);
}

const newId = () => (globalThis.crypto?.randomUUID?.() ?? `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);

/**
 * A template to save: { values } or { errors } keyed template_name,
 * template_subject, template_body (and form, when the list is full).
 */
export function cleanEntry(input = {}, list = []) {
	const id = String(input.id ?? '').trim();
	const existing = id ? list.find((t) => t.id === id) : null;
	const errors = {};
	if (id && !existing) errors.form = 'That template was deleted. Save it as a new template instead.';
	if (!existing && list.length >= TEMPLATES_MAX) errors.form = `You can keep up to ${TEMPLATES_MAX} templates. Delete one first.`;
	const name = String(input.name ?? '').replace(/\s+/g, ' ').trim();
	if (!name) errors.template_name = 'Give the template a name.';
	else if (name.length > NAME_MAX) errors.template_name = `Keep the name under ${NAME_MAX} characters.`;
	else if (list.some((t) => t.id !== id && t.name.toLowerCase() === name.toLowerCase())) errors.template_name = 'Another template has this name.';
	const status = String(input.status ?? '');
	const text = cleanTemplate(input);
	Object.assign(errors, text.errors);
	if (Object.keys(errors).length) return { errors };
	return { values: { id: existing?.id ?? newId(), name, status: SUGGEST.has(status) ? status : null, ...text.values } };
}

/** Update by id, or add at the end. */
export const saveEntry = (list, entry) => (list.some((t) => t.id === entry.id) ? list.map((t) => (t.id === entry.id ? entry : t)) : [...list, entry]);

/** { list, removed, index }; the last template can't go. */
export function removeEntry(list, id) {
	const index = list.findIndex((t) => t.id === id);
	if (index < 0) return { list, removed: null, index: -1 };
	if (list.length <= 1) return { list, removed: null, index, error: 'Keep at least one template.' };
	return { list: list.filter((t) => t.id !== id), removed: list[index], index };
}

/** Undo a delete: back at its old place (a name taken since gets " (restored)"). */
export function restoreEntry(list, entry, index) {
	if (list.some((t) => t.id === entry.id)) return list;
	const taken = list.some((t) => t.name.toLowerCase() === entry.name.toLowerCase());
	const back = taken ? { ...entry, name: `${entry.name} (restored)`.slice(0, NAME_MAX) } : entry;
	const at = Math.max(0, Math.min(Number.isInteger(index) ? index : list.length, list.length));
	return [...list.slice(0, at), back, ...list.slice(at)];
}

/** The template to open on: the first tied to this business's status, else the first. */
export function pickTemplate(list, status) {
	const tab = STATUSES[status]?.tab ?? status;
	return list.find((t) => t.status === tab) ?? list[0] ?? null;
}
