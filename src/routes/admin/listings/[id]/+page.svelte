<script>
	/**
	 * One business, on its own page: sections in a left sidebar (one shown at a
	 * time, ?section= in the URL), one Save for every field, and the
	 * status steps, media uploads and notes as instant actions.
	 */
	import X from '@lucide/svelte/icons/x';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
	import ListChecks from '@lucide/svelte/icons/list-checks';
	import Images from '@lucide/svelte/icons/images';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Activity from '@lucide/svelte/icons/activity';
	import History from '@lucide/svelte/icons/history';
	import MessageCircleQuestion from '@lucide/svelte/icons/message-circle-question-mark';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Plus from '@lucide/svelte/icons/plus';
	import Check from '@lucide/svelte/icons/check';
	import Circle from '@lucide/svelte/icons/circle';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Copy from '@lucide/svelte/icons/copy';
	import ImagePlus from '@lucide/svelte/icons/image-plus';
	import Link2 from '@lucide/svelte/icons/link-2';
	import Play from '@lucide/svelte/icons/play';
	import Search from '@lucide/svelte/icons/search';
	import MousePointerClick from '@lucide/svelte/icons/mouse-pointer-click';
	import Send from '@lucide/svelte/icons/send';
	import Eye from '@lucide/svelte/icons/eye';
	import House from '@lucide/svelte/icons/house';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import Mail from '@lucide/svelte/icons/mail';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Star from '@lucide/svelte/icons/star';
	import Stars from '$lib/components/provider/stars.svelte';
	import { RATING_STEPS, REVIEW_AUTHOR_MAX, REVIEW_TEXT_MAX, reviewDay, reviewTotals, todayNz } from '$lib/admin/reviews.js';
	import { tick } from 'svelte';
	import { pop } from '$lib/components/search/listbox.js';
	import { deserialize, enhance } from '$app/forms';
	import { beforeNavigate, invalidateAll, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import StatusBadge from '$lib/components/admin/status-badge.svelte';
	import SidePanel from '$lib/components/admin/side-panel.svelte';
	import RegionPicker from '$lib/components/admin/region-picker.svelte';
	import ComboField from '$lib/components/search/combo-field.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import ProviderLogo from '$lib/components/provider/provider-logo.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { dateTime } from '$lib/admin/format.js';
	import { BUSINESS_TYPES, DEFAULT_HOUSE_SCOPES, cleanHouseScopes, HOUSE_SCOPES, NOT_LISTING_REASONS, STATUSES, isFacebookUrl, isLive, readiness, tidyPhone, tidyWebsite } from '$lib/admin/intake-rules.js';
	import { domainOf } from '$lib/data/business-match.js';
	import { listQuery } from '$lib/admin/listing-filter.js';
	import { btn, input, label, textarea } from '$lib/admin/ui.js';
	import { DEFAULT_TEMPLATE, PLACEHOLDERS, TEMPLATE_BODY_MAX, TEMPLATE_SUBJECT_MAX, detailsRequestEmail, renderTemplate, requestValues } from '$lib/admin/details-request.js';
	import { NOTE_MAX } from '$lib/admin/notes.js';
	import { NAME_MAX, REQUEST_ID, SUGGEST_AT, pickTemplate, suggestLabel } from '$lib/admin/email-templates.js';
	import { FAQ_A_MAX, FAQ_MAX, FAQ_Q_MAX, FAQ_SUGGESTIONS } from '$lib/admin/faqs.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { withParams } from '$lib/admin/url.js';
	import { phoneFormat } from '$lib/admin/phone-format.js';
	import { imageSources } from '$lib/image-sources.js';
	import { parseVideo, videoSource, youtubeThumb } from '$lib/data/video.js';
	import { regions } from '$lib/data/regions.js';
	import { services } from '$lib/data/services.js';
	import { areaPhoneField, isAllRegions, regionPhoneKey } from '$lib/data/service-areas.js';
	import { cn, listingHref } from '$lib/utils.js';

	let { data } = $props();
	const draft = $derived(data.draft);
	/** Reviews on the business's listing, newest first (empty until it has a listing). */
	const reviews = $derived(data.reviews ?? []);

	const BADGE = { new: 'new', reviewing: 'new', contacted: 'contacted', details_in: 'quoted', approved: 'quoted', rejected: 'closed', opted_out: 'rejected' };
	const SECTIONS = [
		{ key: 'overview', label: 'Overview', icon: LayoutDashboard },
		{ key: 'services', label: 'Services', icon: ListChecks },
		{ key: 'media', label: 'Images/Videos', icon: Images },
		{ key: 'regions', label: 'Regions', icon: MapPin },
		{ key: 'faqs', label: 'FAQs', icon: MessageCircleQuestion },
		{ key: 'reviews', label: 'Reviews', icon: Star },
		{ key: 'activity', label: 'Activity', icon: Activity },
		{ key: 'history', label: 'History', icon: History }
	];
	/** Which section holds each form field (errors switch to it). */
	const FIELD_SECTION = { services: 'services', video_url: 'media', regions: 'regions', areas: 'regions', town: 'overview', faqs: 'faqs' };
	const sectionOf = (field) => FIELD_SECTION[field] ?? (field.startsWith('area_phone::') ? 'regions' : field.startsWith('faq-') ? 'faqs' : 'overview');
	const GROUPS = {
		overview: ['name', 'contact_name', 'phone', 'email', 'website', 'facebook_url', 'maps_url', 'town', 'street', 'postcode', 'description', 'business_type', 'nzbn', 'free_quotes', 'jobs_completed'],
		services: ['services', 'house_scopes'],
		media: ['video_url'],
		regions: ['regions', 'areas', 'area_phones']
	};

	// ---- The form: every editable field, saved together by Save ----
	let lastFaqId = 0;
	/** A key for each FAQ row on this page only (not saved). */
	const faqId = () => ++lastFaqId;
	const pick = (d) => ({
		name: d.name ?? '',
		contact_name: d.contact_name ?? '',
		phone: d.phone ?? '',
		email: d.email ?? '',
		website: d.website ?? '',
		facebook_url: d.facebook_url ?? '',
		maps_url: d.maps_url ?? '',
		town: d.town ?? '',
		street: d.street ?? '',
		postcode: d.postcode ?? '',
		description: d.description ?? '',
		business_type: d.business_type ?? '',
		nzbn: d.nzbn ?? '',
		free_quotes: d.free_quotes === true ? 'yes' : d.free_quotes === false ? 'no' : '',
		jobs_completed: d.jobs_completed ?? '',
		video_url: d.video_url ?? '',
		services: [...(d.services ?? [])],
		// Businesses saved before these choices existed read as Interior, as saving would store.
		house_scopes: cleanHouseScopes(d.services ?? [], d.house_scopes ?? []),
		regions: [...(d.regions?.length ? d.regions : d.region ? [d.region] : [])],
		areas: [...(d.areas ?? [])],
		area_phones: { ...(d.area_phones ?? {}) },
		faqs: (d.faqs ?? []).map((f) => ({ id: faqId(), q: f.q ?? '', a: f.a ?? '' }))
	});
	/** FAQs compare in order, ignoring row keys, spacing and fully empty rows (they're dropped on save). */
	const canonFaqs = (list) => JSON.stringify(list.map((f) => [f.q.trim(), f.a.trim()]).filter(([q, a]) => q || a));
	/** Order-free comparison, so ticking and unticking back isn't a change. */
	const canon = (v) => (Array.isArray(v) ? JSON.stringify([...v].map(String).sort()) : v && typeof v === 'object' ? JSON.stringify(Object.entries(v).filter(([, x]) => x).sort()) : String(v ?? ''));

	let form = $state(pick(data.draft));
	let errors = $state({});
	let loaded = $state({ id: data.draft.id, at: data.draft.updated_at });
	/** Unsaved edits to carry across a refresh after an instant action (status, media, note). */
	let carry = null;
	$effect.pre(() => {
		if (draft.id !== loaded.id || draft.updated_at !== loaded.at) {
			const same = draft.id === loaded.id;
			form = same && carry ? carry : pick(draft);
			if (!same) errors = {};
			carry = null;
			loaded = { id: draft.id, at: draft.updated_at };
		}
	});
	const saved = $derived(pick(draft));
	const changedKeys = $derived(Object.keys(saved).filter((k) => (k === 'faqs' ? canonFaqs(form.faqs) !== canonFaqs(saved.faqs) : canon(form[k]) !== canon(saved[k]))));
	const dirty = $derived(changedKeys.length > 0);
	const dirtySections = $derived(new Set(changedKeys.map((k) => (k === 'area_phones' ? 'regions' : sectionOf(k)))));

	const errorSections = $derived(new Set(Object.keys(errors).filter((k) => k !== 'form' && k !== 'image' && k !== 'photos' && k !== 'note').map(sectionOf)));
	let busy = $state('');

	// ---- Sections: one at a time, ?section= kept in the URL without a reload ----
	let section = $state(SECTIONS.some((s) => s.key === page.url.searchParams.get('section')) ? page.url.searchParams.get('section') : 'overview');
	const sectionHref = (key) => withParams(page.url, { section: key === 'overview' ? null : key });
	async function go(key, focus = true) {
		section = key;
		replaceState(sectionHref(key), {});
		if (focus) {
			await tick();
			document.getElementById('section-heading')?.focus({ preventScroll: true });
			window.scrollTo({ top: 0 });
		}
	}

	// ---- Derived facts ----
	const status = $derived(draft.status);
	// On the site is a switch (the listing's is_active), separate from the outreach status.
	const live = $derived(isLive(draft, data.listingActive));
	const closed = $derived(status === 'rejected' || status === 'opted_out');
	const statusLabel = $derived(STATUSES[status]?.label ?? 'To contact');
	const tabOfStatus = $derived(STATUSES[status]?.tab ?? 'new');
	const check = $derived(readiness({ ...draft, ...form, free_quotes: draft.free_quotes }));
	const savedCheck = $derived(readiness(draft));
	// Email: a saved template filled from what's on the page (unsaved edits too). Preview and copy only.
	let emailOpen = $state(false);
	let requestBody = $state(null);
	// Templates are shared by every business; the modal opens on the one tied to this status.
	const templates = $derived(data.emailTemplates);
	let chosenId = $state('');
	const chosen = $derived(templates.find((t) => t.id === chosenId) ?? pickTemplate(templates, status) ?? { id: '', name: 'Default', ...DEFAULT_TEMPLATE });
	const requestEmail = $derived(detailsRequestEmail({ ...draft, ...form }, chosen));
	const templateOptions = $derived(templates.map((t) => ({ value: t.id, label: t.name, hint: suggestLabel(t.status) })));
	const suggestOptions = [{ value: '', label: 'Not tied to a status' }, ...SUGGEST_AT];
	/** Open Email on the template for a status (this business's, by default). */
	function openEmail(forStatus = status) {
		chosenId = pickTemplate(templates, forStatus)?.id ?? '';
		emailOpen = true;
	}

	// ---- Editing a template (or a new one), inside the modal ----
	let tplEditing = $state(false);
	let tplId = $state(''); // '' while making a new one
	let tplName = $state('');
	let tplStatus = $state('');
	let tplSubject = $state('');
	let tplBody = $state('');
	let tplBase = $state(null);
	let tplErrors = $state({});
	let tplBusy = $state(false);
	let tplBodyEl = $state(null);
	const tplValues = $derived(requestValues({ ...draft, ...form }));
	const tplPreview = $derived({ subject: renderTemplate(tplSubject, tplValues), body: renderTemplate(tplBody, tplValues) });
	const tplUnknown = $derived([...new Set([...tplPreview.subject.unknown, ...tplPreview.body.unknown])]);
	const tplDirty = $derived(
		tplEditing && (!tplBase || tplName !== tplBase.name || tplStatus !== (tplBase.status ?? '') || tplSubject !== tplBase.subject || tplBody !== tplBase.body)
	);
	const tplIsDefault = $derived(tplSubject.trim() === DEFAULT_TEMPLATE.subject && tplBody.trim() === DEFAULT_TEMPLATE.body);
	const clearTplError = (key) => {
		if (tplErrors[key]) tplErrors = Object.fromEntries(Object.entries(tplErrors).filter(([k]) => k !== key));
	};
	async function startTemplateEdit() {
		tplId = chosen.id;
		tplBase = chosen;
		tplName = chosen.name;
		tplStatus = chosen.status ?? '';
		tplSubject = chosen.subject;
		tplBody = chosen.body;
		tplErrors = {};
		tplEditing = true;
		await tick();
		document.getElementById('tpl-subject')?.focus();
	}
	/** New template: a copy of the one shown ("Copy of …"), so it doubles as Duplicate. */
	async function startNewTemplate() {
		let name = `Copy of ${chosen.name}`.slice(0, NAME_MAX);
		for (let n = 2; templates.some((t) => t.name.toLowerCase() === name.toLowerCase()); n++) name = `Copy ${n} of ${chosen.name}`.slice(0, NAME_MAX);
		tplId = '';
		tplBase = null;
		tplName = name;
		tplStatus = '';
		tplSubject = chosen.subject;
		tplBody = chosen.body;
		tplErrors = {};
		tplEditing = true;
		await tick();
		const el = document.getElementById('tpl-name');
		el?.focus();
		el?.select();
	}
	async function stopTemplateEdit(focusId = 'tpl-edit') {
		tplEditing = false;
		tplErrors = {};
		await tick();
		document.getElementById(focusId)?.focus();
	}
	/** Put {key} at the cursor in the message (or at the end). */
	async function insertPlaceholder(key) {
		const el = tplBodyEl;
		const token = `{${key}}`;
		const start = el ? el.selectionStart : tplBody.length;
		const end = el ? el.selectionEnd : tplBody.length;
		tplBody = tplBody.slice(0, start) + token + tplBody.slice(end);
		clearTplError('template_body');
		await tick();
		el?.focus();
		el?.setSelectionRange(start + token.length, start + token.length);
	}
	/** Post a template action; returns the result data, or null (errors shown). */
	async function templatePost(action, fields) {
		const fd = new FormData();
		for (const [k, v] of Object.entries(fields)) fd.set(k, v);
		const result = await post(action, fd);
		if (result.type === 'success') return result.data ?? {};
		if (result.type === 'failure') {
			tplErrors = result.data?.errors ?? {};
			if (tplErrors.form) crm.notify(tplErrors.form);
		} else crm.notify('Could not save the template. Try again.');
		return null;
	}
	async function saveTemplate() {
		if (tplBusy) return;
		tplBusy = true;
		try {
			const done = await templatePost('template', { templateId: tplId, name: tplName, status: tplStatus, subject: tplSubject, body: tplBody });
			if (done) {
				chosenId = done.template.id;
				await refresh();
				crm.notify(tplId ? 'Template saved' : `Template “${done.template.name}” added`);
				await stopTemplateEdit();
			} else {
				await tick();
				const first = ['template_name', 'template_subject', 'template_body'].find((k) => tplErrors[k]);
				if (first) document.getElementById({ template_name: 'tpl-name', template_subject: 'tpl-subject', template_body: 'tpl-body' }[first])?.focus();
			}
		} catch {
			crm.notify('Could not reach the server. Your template edits are still here; try again.');
		} finally {
			tplBusy = false;
		}
	}
	async function deleteTemplate() {
		if (tplBusy || !tplId) return;
		if (!confirm(`Delete the “${tplBase?.name ?? tplName}” template? It's removed for every business.`)) return;
		tplBusy = true;
		try {
			const done = await templatePost('templateDelete', { templateId: tplId });
			if (!done) return;
			await refresh();
			const next = templates[done.index] ?? templates[done.index - 1] ?? templates[0];
			chosenId = next?.id ?? '';
			await stopTemplateEdit();
			const removed = done.removed;
			crm.notify(`Template “${removed.name}” deleted`, {
				undo: async () => {
					const back = await templatePost('templateRestore', { template: JSON.stringify(removed), index: String(done.index) });
					if (!back) return;
					await refresh();
					chosenId = back.template.id;
					crm.notify(`Template “${back.template.name}” restored`);
				}
			});
		} catch {
			crm.notify('Could not reach the server. Try again.');
		} finally {
			tplBusy = false;
		}
	}
	/** Esc or a click outside while editing: ask before throwing edits away. */
	function guardClose(e) {
		if (tplDirty && !confirm('Discard your template changes?')) e.preventDefault();
	}
	/** Cancel in the editor: ask too, then back to the preview. */
	function cancelTemplateEdit() {
		if (tplDirty && !confirm('Discard your template changes?')) return;
		stopTemplateEdit();
	}
	$effect(() => {
		if (!emailOpen) {
			tplEditing = false;
			tplErrors = {};
		}
	});
	// ---- Copy buttons in the Email modal: each turns into a "Copied" chip for 5 seconds ----
	const COPIED_MS = 5000;
	let copied = $state({});
	let copiedNote = $state('');
	const copyTimers = {};
	function resetCopied() {
		for (const t of Object.values(copyTimers)) clearTimeout(t);
		copied = {};
		copiedNote = '';
	}
	async function copyField(key, text, note) {
		try {
			await navigator.clipboard.writeText(text);
		} catch {
			// No clipboard access: select the message so Cmd/Ctrl+C works.
			if (key === 'body' && requestBody) {
				getSelection()?.selectAllChildren(requestBody);
				crm.notify('Couldn’t copy. The message is selected, so press Cmd+C or Ctrl+C.');
			} else {
				crm.notify('Couldn’t copy. Select the text and press Cmd+C or Ctrl+C.');
			}
			return;
		}
		clearTimeout(copyTimers[key]);
		copied = { ...copied, [key]: true };
		copiedNote = note;
		copyTimers[key] = setTimeout(() => (copied = { ...copied, [key]: false }), COPIED_MS);
	}
	// A different template, the editor or closing: any "Copied" would now be stale.
	$effect(() => {
		void [chosenId, tplEditing, emailOpen];
		resetCopied();
	});
	// ---- FAQs: add, reorder, remove (saved with Save) ----
	const faqSuggestions = $derived(FAQ_SUGGESTIONS.filter((q) => !form.faqs.some((f) => f.q.trim().toLowerCase() === q.toLowerCase())));
	/** Errors are keyed by row position, so drop them once rows move. */
	const clearFaqErrors = () => (errors = Object.fromEntries(Object.entries(errors).filter(([k]) => !k.startsWith('faq-') && k !== 'faqs')));
	async function addFaq(q = '') {
		if (form.faqs.length >= FAQ_MAX) return;
		form.faqs.push({ id: faqId(), q, a: '' });
		clearFaqErrors();
		await tick();
		const i = form.faqs.length - 1;
		document.getElementById(q ? `f-faq-${i}-a` : `f-faq-${i}-q`)?.focus();
	}
	async function moveFaq(i, step) {
		const j = i + step;
		if (j < 0 || j >= form.faqs.length) return;
		const [item] = form.faqs.splice(i, 1);
		form.faqs.splice(j, 0, item);
		clearFaqErrors();
		await tick();
		// Keep focus on the moved question's control; at an end, use the other direction.
		const atEnd = j === 0 || j === form.faqs.length - 1;
		document.getElementById(`faq-${j}-${atEnd ? (step < 0 ? 'down' : 'up') : step < 0 ? 'up' : 'down'}`)?.focus();
	}
	async function removeFaq(i) {
		form.faqs.splice(i, 1);
		clearFaqErrors();
		await tick();
		const nextRow = Math.min(i, form.faqs.length - 1);
		document.getElementById(nextRow >= 0 ? `f-faq-${nextRow}-q` : 'faq-add')?.focus();
	}
	const missing = $derived(savedCheck.checks.filter((c) => c.required && !c.done).map((c) => c.label.toLowerCase()).join(', '));
	const CHECK_SECTION = { regions: 'regions', services: 'services', image: 'media', photos: 'media' };
	const history = $derived([...(draft.activity ?? [])].reverse());
	const back = $derived(`/admin/listings${listQuery(page.url.searchParams)}`);
	const backFrom = $derived(withParams(new URL(back, page.url), { from: draft.id }));
	// Previous and Next walk the Listings table's order and filter, opening on Overview.
	const nav = $derived(data.nav ?? { prev: null, next: null, index: -1, total: 0 });
	const stepHref = (to) => (to ? withParams(new URL(`/admin/listings/${to.id}${page.url.search}`, page.url), { from: null, section: null }) : null);
	function step(e, to) {
		if (!dirty) return;
		e.preventDefault();
		crm.notify('Save or undo your changes first');
	}
	const counts = $derived({
		services: form.services.length,
		media: (draft.image ? 1 : 0) + (draft.photos?.length ?? 0) + (draft.video ? 1 : 0),
		regions: isAllRegions(form.regions, form.areas) ? 16 : form.regions.length,
		faqs: form.faqs.filter((f) => f.q.trim() || f.a.trim()).length,
		reviews: reviews.length,
		activity: data.journeys.visits.length,
		history: history.length
	});

	const NEXT = {
		new: { action: 'status', status: 'contacted', label: 'Mark as contacted' },
		reviewing: { action: 'status', status: 'contacted', label: 'Mark as contacted' },
		contacted: { action: 'status', status: 'details_in', label: 'Details received' }
	};
	const next = $derived(NEXT[status] ?? null);
	let reason = $state(NOT_LISTING_REASONS[0]);
	const reasonOptions = NOT_LISTING_REASONS.map((r) => ({ value: r, label: r }));
	let confirmOptOut = $state(false);

	// ---- Quick notes: a panel open from any section; each change saves at once ----
	const notes = $derived([...(draft.note_items ?? [])].reverse());
	let notesOpen = $state(false);
	let note = $state('');
	let noteError = $state('');
	let noteBusy = $state(false);
	let editingId = $state('');
	let editText = $state('');
	let editError = $state('');
	let notesButton = $state();
	let noteBox = $state();

	async function openNotes() {
		notesOpen = true;
		await tick();
		requestAnimationFrame(() => noteBox?.focus());
	}
	/** Focus goes back to Notes from the drawer's onclosing, once the page is no longer inert. */
	function closeNotes() {
		notesOpen = false;
		editingId = '';
	}
	/** Post a note action; refresh keeps unsaved form edits. Returns the result data, or null. */
	async function noteAction(action, fields, onError) {
		if (noteBusy) return null;
		noteBusy = true;
		try {
			const fd = new FormData();
			for (const [k, v] of Object.entries(fields)) fd.set(k, v);
			const result = await post(action, fd);
			if (result.type === 'success') {
				await refresh();
				return result.data ?? {};
			}
			const e = result.data?.errors ?? {};
			const text = Object.entries(e).find(([k]) => k !== 'form')?.[1];
			if (text) onError?.(text);
			else crm.notify(e.form ?? 'Could not save the note. Try again.');
			return null;
		} catch {
			crm.notify('Could not reach the server. Your note is still here; try again.');
			return null;
		} finally {
			noteBusy = false;
		}
	}
	async function addNote() {
		if (!note.trim()) return;
		noteError = '';
		const done = await noteAction('note', { note }, (t) => (noteError = t));
		if (done) {
			note = '';
			crm.notify('Note added');
			noteBox?.focus();
		}
	}
	/** Enter adds (Shift+Enter is a new line). */
	function noteKeys(e) {
		if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
			e.preventDefault();
			addNote();
		}
	}
	async function startEdit(n) {
		editingId = n.id;
		editText = n.text;
		editError = '';
		await tick();
		const box = document.getElementById(`note-edit-${n.id}`);
		box?.focus();
		box?.setSelectionRange(box.value.length, box.value.length);
	}
	async function endEdit(id) {
		editingId = '';
		editError = '';
		await tick();
		document.getElementById(`note-${id}-edit`)?.focus();
	}
	async function saveEdit(n) {
		if (editText.trim() === n.text) return endEdit(n.id);
		editError = '';
		const done = await noteAction('noteEdit', { noteId: n.id, text: editText }, (t) => (editError = t));
		if (done) {
			crm.notify('Note saved');
			endEdit(n.id);
		}
	}
	function editKeys(e, n) {
		if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
			e.preventDefault();
			saveEdit(n);
		} else if (e.key === 'Escape') {
			e.preventDefault();
			endEdit(n.id);
		}
	}
	async function deleteNote(n) {
		const i = notes.findIndex((x) => x.id === n.id);
		const done = await noteAction('noteDelete', { noteId: n.id });
		if (!done) return;
		await tick();
		// Focus the note that took its place, the one above at the end, or the note box.
		const nextNote = notes[i] ?? notes[i - 1];
		(nextNote ? document.getElementById(`note-${nextNote.id}-edit`) : noteBox)?.focus();
		const removed = done.note;
		crm.notify('Note deleted', {
			undo: removed
				? async () => {
						const back = await noteAction('noteRestore', { note: JSON.stringify(removed) });
						if (back) crm.notify('Note restored');
					}
				: null
		});
	}

	const townOptions = $derived(
		(form.regions.length ? regions.filter((r) => form.regions.includes(r.slug)) : regions).flatMap((r) => r.towns.map((t) => ({ key: `${r.slug}-${t.name}`, label: t.name, hint: r.name, also: t.aliases })))
	);

	// ---- Reviews: rows on the listing; each change saves at once ----
	const reviewSummary = $derived(reviewTotals(reviews));
	const ratingOptions = RATING_STEPS.map((v) => ({ value: String(v), label: `${v.toFixed(1)} ${v === 1 ? 'star' : 'stars'}` }));
	const blankReview = () => ({ text: '', author: '', rating: '', date: todayNz() });
	const reviewDate = (ts) => (ts ? new Intl.DateTimeFormat('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland' }).format(new Date(ts)) : '');
	const fmtRating = (r) => Number(r).toFixed(1);
	let rv = $state(blankReview());
	let rvErrors = $state({});
	let rvEditId = $state(0);
	let rvEdit = $state(blankReview());
	let rvEditErrors = $state({});
	let rvBusy = $state('');

	/** Post a review action; refresh keeps unsaved form edits. Returns { data } or { errors }. */
	async function reviewAction(action, fields) {
		if (rvBusy) return null;
		rvBusy = action;
		try {
			const fd = new FormData();
			for (const [k, v] of Object.entries(fields)) fd.set(k, v);
			const result = await post(action, fd);
			if (result.type === 'success') {
				await refresh();
				return { data: result.data ?? {} };
			}
			const e = result.data?.errors ?? {};
			if (e.form || !Object.keys(e).length) crm.notify(e.form ?? 'Could not save the review. Try again.');
			return { errors: e };
		} catch {
			crm.notify('Could not reach the server. The review is still here; try again.');
			return null;
		} finally {
			rvBusy = '';
		}
	}
	const firstError = (errs, prefix) => {
		const key = ['text', 'author', 'rating', 'date'].find((k) => errs[k]);
		if (key) document.getElementById(`${prefix}-${key}`)?.focus();
	};
	async function addReview() {
		rvErrors = {};
		const done = await reviewAction('review', rv);
		if (done?.errors) {
			rvErrors = done.errors;
			await tick();
			firstError(rvErrors, 'rv');
		} else if (done) {
			rv = blankReview();
			crm.notify('Review added');
			await tick();
			document.getElementById('rv-text')?.focus();
		}
	}
	async function startReviewEdit(r) {
		rvEditId = r.id;
		rvEdit = { text: r.review_text ?? '', author: r.author_title ?? '', rating: String(Number(r.rating)), date: reviewDay(r.review_timestamp) || todayNz() };
		rvEditErrors = {};
		await tick();
		document.getElementById('rve-text')?.focus();
	}
	async function endReviewEdit(id) {
		rvEditId = 0;
		rvEditErrors = {};
		await tick();
		document.getElementById(`review-${id}-edit`)?.focus();
	}
	async function saveReviewEdit(r) {
		rvEditErrors = {};
		const done = await reviewAction('reviewEdit', { reviewId: r.id, ...rvEdit });
		if (done?.errors) {
			rvEditErrors = done.errors;
			await tick();
			firstError(rvEditErrors, 'rve');
		} else if (done) {
			crm.notify('Review saved');
			endReviewEdit(r.id);
		}
	}
	async function deleteReview(r) {
		const i = reviews.findIndex((x) => x.id === r.id);
		const done = await reviewAction('reviewDelete', { reviewId: r.id });
		if (!done?.data) return;
		await tick();
		const next = reviews[i] ?? reviews[i - 1];
		document.getElementById(next ? `review-${next.id}-edit` : 'rv-text')?.focus();
		const removed = done.data.review;
		crm.notify('Review deleted', {
			undo: removed
				? async () => {
						const back = await reviewAction('reviewRestore', { review: JSON.stringify(removed) });
						if (back?.data) crm.notify('Review restored');
					}
				: null
		});
	}

	// ---- Talking to the server ----
	async function post(action, fd) {
		fd.set('id', String(draft.id));
		const res = await fetch(`?/${action}`, { method: 'POST', body: fd, headers: { 'x-sveltekit-action': 'true' } });
		return deserialize(await res.text());
	}

	/** Re-read the business, keeping unsaved edits. */
	async function refresh() {
		carry = dirty ? $state.snapshot(form) : null;
		await invalidateAll();
	}

	/** Ticking House cleaning starts on Interior; unticking clears its choices. */
	function houseTicked(on) {
		if (!on) form.house_scopes = [];
		else if (!form.house_scopes.length) form.house_scopes = [...DEFAULT_HOUSE_SCOPES];
	}

	function formData() {
		const fd = new FormData();
		for (const k of GROUPS.overview) fd.set(k, String(form[k] ?? ''));
		fd.set('video_url', form.video_url);
		for (const s of form.services) fd.append('services', s);
		for (const h of form.house_scopes) fd.append('house_scopes', h);
		for (const r of form.regions) fd.append('regions', r);
		for (const a of form.areas) fd.append('areas', a);
		// Town numbers for chosen towns, and each covered region's main number ("region:<slug>").
		const keep = new Set([...form.areas, ...form.regions.map(regionPhoneKey)]);
		for (const [key, phone] of Object.entries(form.area_phones)) if (keep.has(key) && phone) fd.set(areaPhoneField(key), phone);
		// Every row, empty ones too, so errors (faq-<i>-q) line up with the rows on screen.
		fd.set('faqs', JSON.stringify(form.faqs.map(({ q, a }) => ({ q, a }))));
		return fd;
	}

	/** Save: every field at once. Returns true when saved. */
	async function save() {
		if (!dirty || busy) return !dirty;
		busy = 'update';
		try {
			const result = await post('update', formData());
			if (result.type === 'success') {
				errors = {};
				await invalidateAll();
				crm.notify(live ? 'Saved and the listing updated' : 'Saved');
				return true;
			}
			if (result.type === 'failure') {
				errors = result.data?.errors ?? {};
				if (errors.form) crm.notify(errors.form);
				const first = Object.keys(errors).find((k) => k !== 'form');
				if (first) {
					await go(sectionOf(first), false);
					await tick();
					(document.querySelector('[data-section] [aria-invalid="true"]') ?? document.getElementById(`f-${first}`))?.focus();
				}
			} else crm.notify('Could not save. Try again.');
			return false;
		} catch {
			crm.notify('Could not reach the server. Your changes are still here; try again.');
			return false;
		} finally {
			busy = '';
		}
	}

	/** Instant actions (status, publish, note, opt-out) through their forms. */
	function act(kind, { toast, undo } = {}) {
		return () => {
			busy = kind;
			// The status before this step, for Undo (by the time it answers, the page has the new one).
			const previous = status;
			carry = dirty ? $state.snapshot(form) : null;
			return async ({ result, update }) => {
				busy = '';
				if (result.type === 'success') {
					await update({ reset: false, invalidateAll: true });
					if (kind === 'optout') confirmOptOut = false;
					const text = typeof toast === 'function' ? toast(result.data) : toast;
					if (text) crm.notify(text, undo ? { undo: undo(previous) } : {});
				} else if (result.type === 'failure') {
					carry = null;
					const e = result.data?.errors ?? {};
					errors = { ...errors, ...e };
					if (e.form) crm.notify(e.form);
				} else {
					carry = null;
					await update({ reset: false });
				}
			};
		};
	}

	/** Undo a status step: the previous status back (the Live switch has its own Undo). */
	const undoStatus = (previous) => async () => {
		const fd = new FormData();
		if (!['new', 'contacted', 'details_in'].includes(previous)) return;
		fd.set('status', previous);
		await post('status', fd);
		await refresh();
		crm.notify(`Back to ${STATUSES[previous].label}`);
	};

	// ---- The Live switch: on or off the site, whatever the status ----
	const missingNow = $derived(check.checks.filter((c) => c.required && !c.done).map((c) => c.label.toLowerCase()).join(', '));
	const canGoLive = $derived(!closed && check.ready);
	async function setLiveTo(on) {
		const fd = new FormData();
		fd.set('on', on ? '1' : '0');
		const result = await post('live', fd);
		await refresh();
		return result;
	}
	/** Flip the switch. Going live saves unsaved edits first, so the listing shows what's on screen. */
	async function toggleLive() {
		if (busy) return;
		const on = !live;
		if (on && dirty && !(await save())) return;
		busy = 'live';
		try {
			const result = await setLiveTo(on);
			if (result.type !== 'success') return crm.notify(result.data?.errors?.form ?? 'Could not change that. Try again.');
			const name = draft.name;
			crm.notify(on ? `${name} is live` : `${name} is off the site`, {
				undo: async () => {
					const back = await setLiveTo(!on);
					crm.notify(back.type === 'success' ? (on ? `${name} is off the site again` : `${name} is live again`) : (back.data?.errors?.form ?? 'Could not undo. Try again.'));
				}
			});
		} catch {
			crm.notify('Could not reach the server. Try again.');
		} finally {
			busy = '';
		}
	}

	// ---- Leaving with unsaved changes ----
	beforeNavigate(({ cancel, to, type }) => {
		if (!dirty || type === 'leave' || to?.url.pathname === page.url.pathname) return;
		if (!confirm(`Leave without saving? Your changes to ${form.name || 'this business'} will be lost.`)) cancel();
	});
	function onbeforeunload(e) {
		if (dirty) e.preventDefault();
	}
	function onkeydown(e) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
			e.preventDefault();
			save();
		}
	}

	// ---- Images/Videos: uploads save straight away ----
	const MAX_PHOTOS = 20;
	const mainImage = $derived(imageSources(draft.image));
	const photos = $derived((draft.photos ?? []).map((p) => ({ key: p.key, sources: imageSources(p) })));
	let imageInput = $state();
	// Main image from a link: a small row under the buttons.
	let linkOpen = $state(false);
	let imageLink = $state('');
	let linkButton = $state();
	let imageLinkField = $state();
	async function openLink() {
		linkOpen = !linkOpen;
		await tick();
		if (linkOpen) imageLinkField?.focus();
	}
	async function closeLink() {
		linkOpen = false;
		await tick();
		linkButton?.focus();
	}
	async function useImageLink() {
		if (!imageLink.trim()) {
			errors = { ...errors, image: 'Paste a link to an image.' };
			imageLinkField?.focus();
			return;
		}
		if (await mediaAction('imageUrl', { url: imageLink }, 'Image saved')) {
			imageLink = '';
			closeLink();
		} else {
			await tick();
			imageLinkField?.focus();
		}
	}
	let photoInput = $state();
	let dropOn = $state('');
	let photoProgress = $state(null);

	async function mediaAction(action, fields = {}, toast = '') {
		if (busy) return false;
		busy = action;
		errors = Object.fromEntries(Object.entries(errors).filter(([k]) => k !== 'image' && k !== 'photos'));
		try {
			const fd = new FormData();
			for (const [k, v] of Object.entries(fields)) [v].flat().forEach((x) => fd.append(k, x));
			const result = await post(action, fd);
			if (result.type === 'success') {
				await refresh();
				if (toast) crm.notify(`${toast}${live ? ' and the listing updated' : ''}`);
				return true;
			}
			const e = result.data?.errors ?? {};
			errors = { ...errors, [action.includes('mage') ? 'image' : 'photos']: e.image ?? e.photos ?? e.form ?? 'Could not save. Try again.' };
			return false;
		} catch {
			errors = { ...errors, [action.includes('mage') ? 'image' : 'photos']: 'Could not reach the server. Try again.' };
			return false;
		} finally {
			busy = '';
		}
	}

	/**
	 * Add photos one by one (files or links) with progress on the add tile.
	 * Returns the items that failed; failures are listed under the card.
	 */
	async function addPhotoBatch(items, send, nameOf) {
		const room = Math.max(MAX_PHOTOS - photos.length, 0);
		const batch = items.slice(0, room);
		const over = items.slice(batch.length);
		const failed = [];
		let added = 0;
		busy = 'photos';
		errors = Object.fromEntries(Object.entries(errors).filter(([k]) => k !== 'photos'));
		try {
			for (const [i, item] of batch.entries()) {
				photoProgress = { done: i + 1, total: batch.length };
				try {
					const result = await post(...send(item));
					if (result.type === 'success') added++;
					else failed.push({ item, why: result.data?.errors?.photos ?? result.data?.errors?.form ?? 'not saved' });
				} catch {
					failed.push({ item, why: 'could not reach the server' });
				}
			}
			if (added) {
				await refresh();
				crm.notify(`${added} ${added === 1 ? 'photo' : 'photos'} added${live ? ' and the listing updated' : ''}`);
			}
			const notes = [...failed.map((f) => `${nameOf(f.item)} (${f.why.replace(/\.$/, '')})`), ...(over.length ? [`${over.length} over the ${MAX_PHOTOS}-photo limit`] : [])];
			if (notes.length) errors = { ...errors, photos: `Not added: ${notes.join('; ')}.` };
			return [...failed.map((f) => f.item), ...over];
		} finally {
			busy = '';
			photoProgress = null;
		}
	}

	async function addPhotos(fileList) {
		const files = [...(fileList ?? [])];
		if (!files.length || busy) return;
		try {
			await addPhotoBatch(files, (file) => { const fd = new FormData(); fd.set('file', file); return ['addPhoto', fd]; }, (file) => file.name);
		} finally {
			if (photoInput) photoInput.value = '';
		}
	}

	// Work photos from links, one per line.
	let photoLinksOpen = $state(false);
	let photoLinks = $state('');
	let photoLinksButton = $state();
	let photoLinksBox = $state();
	/** "example.com/a.png" from a full link, for the failure list. */
	const shortLink = (u) => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/[?#].*$/, '');
	async function togglePhotoLinks() {
		photoLinksOpen = !photoLinksOpen;
		await tick();
		if (photoLinksOpen) photoLinksBox?.focus();
	}
	async function closePhotoLinks() {
		photoLinksOpen = false;
		await tick();
		photoLinksButton?.focus();
	}
	async function addPhotoLinks() {
		if (busy) return;
		const links = [...new Set(photoLinks.split(/\s*\n\s*/).map((l) => l.trim()).filter(Boolean))];
		if (!links.length) {
			errors = { ...errors, photos: 'Paste one or more image links, one per line.' };
			photoLinksBox?.focus();
			return;
		}
		const left = await addPhotoBatch(links, (url) => { const fd = new FormData(); fd.set('url', url); return ['addPhotoUrl', fd]; }, shortLink);
		photoLinks = left.join('\n');
		if (!left.length) closePhotoLinks();
		else {
			await tick();
			photoLinksBox?.focus();
		}
	}

	// Drag to reorder (keyboard: Move earlier / Move later).
	let dragKey = $state('');
	let dropIndex = $state(-1);
	function reorder(keys) {
		return mediaAction('reorderPhotos', { keys }, 'Photo order saved');
	}
	function moveBy(i, step) {
		const keys = photos.map((p) => p.key);
		const j = i + step;
		if (j < 0 || j >= keys.length) return;
		[keys[i], keys[j]] = [keys[j], keys[i]];
		reorder(keys);
	}
	function dropAt(index) {
		const keys = photos.map((p) => p.key).filter((k) => k !== dragKey);
		const from = photos.findIndex((p) => p.key === dragKey);
		keys.splice(index > from ? index - 1 : index, 0, dragKey);
		dragKey = '';
		dropIndex = -1;
		if (keys.some((k, i) => k !== photos[i].key)) reorder(keys);
	}

	// Local links pass here; the server decides when saving.
	const video = $derived(parseVideo(form.video_url, { allowLocal: true }));
	const videoSaved = $derived(!!video && draft.video?.provider === video.provider && draft.video?.id === video.id);
	const videoThumb = $derived(video?.provider === 'youtube' ? youtubeThumb(video.id) : videoSaved ? draft.video.thumb : null);
	const videoHref = $derived(!video ? null : video.provider === 'youtube' ? `https://www.youtube.com/watch?v=${video.id}` : video.provider === 'vimeo' ? `https://vimeo.com/${video.id}` : video.id);
	// YouTube's preview is known straight away; Vimeo's and other sites' arrive on saving, and a file has none.
	const videoNote = $derived(!video || videoThumb ? '' : video.provider === 'file' ? 'No preview image' : videoSaved ? 'No preview image found' : 'Preview after saving');

	// ---- Activity ----
	const STEP_ICON = { search: Search, click: MousePointerClick, request: Send, page: Eye };
	const deviceWord = (d) => ({ mobile: 'Phone', tablet: 'Tablet', desktop: 'Computer' })[d] ?? 'Unknown device';
	const fromWord = (r) => {
		if (!r) return 'Direct or unknown';
		try {
			return new URL(r).hostname.replace(/^www\./, '');
		} catch {
			return r;
		}
	};

	const fieldClass = (key, extra = '') => cn(input, extra);
	/** The typed website, saved or not, as a link to open; '' when it isn't a web address. */
	const websiteHref = $derived(domainOf(form.website) ? tidyWebsite(form.website) : '');
	const facebookHref = $derived(isFacebookUrl(form.facebook_url) ? tidyWebsite(form.facebook_url) : '');
</script>

<svelte:window {onkeydown} {onbeforeunload} />
<svelte:head><title>{form.name || 'Business'} · Listings · FindProCleaners CRM</title></svelte:head>

{#snippet reviewErr(errs, prefix, key)}
	{#if errs[key]}<p id="{prefix}-{key}-error" class="mt-1 text-sm font-medium text-destructive">{errs[key]}</p>{/if}
{/snippet}

<!-- The review fields, shared by Add a review (rv) and editing one (rve). -->
{#snippet reviewFields(f, errs, prefix)}
	<div>
		<label for="{prefix}-text" class={label}>What they said</label>
		<textarea
			id="{prefix}-text"
			bind:value={f.text}
			maxlength={REVIEW_TEXT_MAX}
			rows="4"
			placeholder="Paste the review as the customer wrote it"
			aria-invalid={errs.text ? 'true' : undefined}
			aria-describedby={errs.text ? `${prefix}-text-error` : undefined}
			class={textarea}
		></textarea>
		{@render reviewErr(errs, prefix, 'text')}
	</div>
	<div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12.5rem_10.5rem]">
		<div class="min-w-0">
			<label for="{prefix}-author" class={label}>Who wrote it</label>
			<input
				id="{prefix}-author"
				bind:value={f.author}
				maxlength={REVIEW_AUTHOR_MAX}
				autocomplete="off"
				placeholder="e.g. Sarah K."
				aria-invalid={errs.author ? 'true' : undefined}
				aria-describedby={errs.author ? `${prefix}-author-error` : undefined}
				class={input}
			/>
			{@render reviewErr(errs, prefix, 'author')}
		</div>
		<div class="min-w-0">
			<SelectField id="{prefix}-rating" label="Rating" size="sm" placeholder="Choose" options={ratingOptions} value={f.rating} error={errs.rating ?? ''} onchange={(v) => (f.rating = v)} />
			{#if f.rating}<Stars value={Number(f.rating)} class="mt-2" />{/if}
		</div>
		<div class="min-w-0">
			<label for="{prefix}-date" class={label}>Date</label>
			<input
				id="{prefix}-date"
				type="date"
				bind:value={f.date}
				max={todayNz()}
				aria-invalid={errs.date ? 'true' : undefined}
				aria-describedby={errs.date ? `${prefix}-date-error` : undefined}
				class={input}
			/>
			{@render reviewErr(errs, prefix, 'date')}
		</div>
	</div>
{/snippet}

{#snippet err(key)}
	{#if errors[key]}<p id="f-{key}-error" class="mt-1 text-sm font-medium text-destructive">{errors[key]}</p>{/if}
{/snippet}

{#snippet field(key, text, opts = {})}
	<div class={opts.class}>
		<label for="f-{key}" class={label}>{text}{#if opts.hint}{' '}<span class="font-normal text-slate">{opts.hint}</span>{/if}</label>
		<input
			id="f-{key}"
			type={opts.type ?? 'text'}
			inputmode={opts.inputmode}
			bind:value={form[key]}
			autocomplete="off"
			spellcheck={opts.spell ?? undefined}
			aria-invalid={errors[key] ? 'true' : undefined}
			aria-describedby={errors[key] ? `f-${key}-error` : undefined}
			class={fieldClass(key, opts.tabular && 'tabular-nums')}
		/>
		{@render err(key)}
	</div>
{/snippet}

<!-- A web address with an icon-only link at its right edge that opens it in a new tab. -->
{#snippet linkField(key, text, href, visit)}
	<div>
		<label for="f-{key}" class={label}>{text}</label>
		<div class="relative">
			<input
				id="f-{key}"
				type="text"
				inputmode="url"
				bind:value={form[key]}
				autocomplete="off"
				spellcheck="false"
				aria-invalid={errors[key] ? 'true' : undefined}
				aria-describedby={errors[key] ? `f-${key}-error` : undefined}
				class={fieldClass(key, href && 'pr-11')}
			/>
			{#if href}
				<a
					{href}
					target="_blank"
					rel="noopener noreferrer"
					title={visit}
					aria-label="{visit} (opens in a new tab)"
					class="absolute top-1/2 right-0.5 grid size-9 -translate-y-1/2 place-items-center rounded-md text-slate transition-colors hover:bg-cloud hover:text-teal focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
				>
					<ExternalLink class="size-4" aria-hidden="true" />
				</a>
			{/if}
		</div>
		{@render err(key)}
	</div>
{/snippet}

{#snippet card(title, children, opts = {})}
	<section aria-label={title} class={cn('rounded-xl border border-border bg-white p-5', opts.class)}>
		<h3 class="text-[0.95rem] font-bold text-navy">{title}</h3>
		{#if opts.note}<p class="mt-0.5 text-sm text-slate">{opts.note}</p>{/if}
		<div class="mt-4">{@render children()}</div>
	</section>
{/snippet}

<!-- Header: who this is, and saving. Sticks to the top (under the menu bar on narrow screens). -->
<div class="sticky top-16 z-30 border-b border-border bg-cloud/95 backdrop-blur supports-[backdrop-filter]:bg-cloud/85 lg:top-0">
	<div class="px-4 py-4 sm:px-6">
		<div class="flex items-center justify-between gap-4">
			<a href={backFrom} class="inline-flex items-center gap-1 rounded text-sm font-semibold text-teal underline-offset-3 hover:underline focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none">
				<ArrowLeft class="size-4" aria-hidden="true" />Listings
			</a>
			{#if nav.total > 1 && nav.index >= 0}
				<nav aria-label="Other businesses" class="flex items-center gap-2">
					{@render stepLink(nav.prev, 'Previous', 'First business', ChevronLeft)}
					<span class="min-w-[4.5rem] text-center text-sm text-slate tabular-nums">{nav.index + 1} of {nav.total}</span>
					{@render stepLink(nav.next, 'Next', 'Last business', ChevronRight)}
				</nav>
			{/if}
		</div>
		<div class="mt-0.5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
			<div class="min-w-0">
				<h1 class="min-w-0 text-xl leading-tight break-words sm:truncate sm:text-2xl font-bold tracking-tight text-navy">{form.name.trim() || 'Untitled business'}</h1>
				<div class="mt-1 flex flex-wrap items-center gap-2">
					<StatusBadge status={BADGE[status] ?? 'new'} label={statusLabel} />
					{#if live}<StatusBadge status="published" label="Live" />{/if}
				</div>
			</div>
			<div class="flex flex-wrap items-center gap-3">
				<p class="sr-only" role="status">{dirty ? 'Changes not saved' : ''}</p>
				<button
					type="button"
					bind:this={notesButton}
					class={cn(btn.secondary, notesOpen && 'border-teal/60 bg-mist')}
					aria-expanded={notesOpen}
					aria-controls="notes-panel"
					onclick={() => (notesOpen ? closeNotes() : openNotes())}
				>
					<NotebookPen class="size-4 text-teal" aria-hidden="true" />Notes{#if notes.length}<span class="tabular-nums text-slate">{notes.length}</span>{/if}
				</button>
				<button type="button" class={btn.secondary} aria-haspopup="dialog" onclick={() => openEmail()}>
					<Mail class="size-4 text-teal" aria-hidden="true" />Email
				</button>
				<a href={backFrom} class={btn.secondary}>Close</a>
				<button type="button" class={cn(btn.primary, 'min-w-[5.5rem]')} disabled={!dirty || !!busy} aria-busy={busy === 'update'} onclick={save} title="Save (Ctrl+S)">
					{busy === 'update' ? 'Saving…' : 'Save'}
				</button>
			</div>
		</div>
	</div>
</div>

{#snippet stepLink(to, word, endTitle, Icon)}
	{@const base = 'grid size-9 place-items-center rounded-lg border border-input bg-white text-navy transition-colors focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none'}
	{#if to}
		<a
			href={stepHref(to)}
			class={cn(base, dirty ? 'cursor-not-allowed opacity-50' : 'hover:border-slate/50 hover:bg-cloud active:scale-[0.97]')}
			aria-disabled={dirty ? 'true' : undefined}
			title={dirty ? 'Save your changes first' : `${word}: ${to.name}`}
			onclick={(e) => step(e, to)}
		>
			<Icon class="size-4" aria-hidden="true" /><span class="sr-only">{word} business: {to.name}</span>
		</a>
	{:else}
		<span class={cn(base, 'opacity-40')} title={endTitle} aria-hidden="true"><Icon class="size-4" /></span>
	{/if}
{/snippet}

<div class="grid gap-6 px-4 pt-5 pb-28 sm:px-6 md:grid-cols-[12.5rem_minmax(0,1fr)] md:pt-8 lg:gap-10">
	<!-- Sections -->
	<nav aria-label="Business sections" class="-mx-4 overflow-x-auto px-4 md:sticky md:top-[12.5rem] lg:top-[8.5rem] md:mx-0 md:self-start md:overflow-visible md:px-0">
		<ul class="flex gap-1 md:grid">
			{#each SECTIONS as s (s.key)}
				{@const Icon = s.icon}
				{@const current = section === s.key}
				<li class="shrink-0">
					<a
						href={sectionHref(s.key)}
						aria-current={current ? 'page' : undefined}
						onclick={(e) => {
							if (e.metaKey || e.ctrlKey || e.shiftKey) return;
							e.preventDefault();
							go(s.key);
						}}
						class={cn(
							'flex h-10 items-center gap-2.5 rounded-lg px-3 text-[0.95rem] font-semibold whitespace-nowrap transition-colors focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none',
							current ? 'bg-white text-navy shadow-[0_1px_2px_rgb(27_42_65/0.08)] ring-1 ring-border' : 'text-slate hover:bg-white/70 hover:text-navy'
						)}
					>
						<Icon class={cn('size-4 shrink-0', current ? 'text-teal' : '')} aria-hidden="true" />
						<span class="flex-1">{s.label}</span>
						{#if errorSections.has(s.key)}
							<span class="size-2 rounded-full bg-destructive" aria-hidden="true"></span><span class="sr-only">(has errors)</span>
						{:else if dirtySections.has(s.key)}
							<span class="size-2 rounded-full bg-[#d97706]" aria-hidden="true"></span><span class="sr-only">(changed, not saved)</span>
						{:else if counts[s.key] !== undefined}
							<span class="text-sm font-medium text-slate tabular-nums">{counts[s.key]}</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div data-section class="min-w-0">
		<h2 id="section-heading" tabindex="-1" class="text-xl font-bold text-navy focus:outline-none">{SECTIONS.find((s) => s.key === section)?.label}</h2>

		{#if section === 'overview'}
			<div class="mt-5 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
				<div class="grid gap-6">
					{#snippet basics()}
						<div class="grid gap-4">
							{@render field('name', 'Business name')}
							<div>
								<label for="f-description" class={label}>About the business <span class="font-normal text-slate">(in their own words)</span></label>
								<textarea id="f-description" rows="6" bind:value={form.description} class={textarea}></textarea>
							</div>
						</div>
					{/snippet}
					{@render card('Business', basics)}

					{#snippet contactFields()}
						<div class="grid gap-4 sm:grid-cols-2">
							{@render field('contact_name', 'Contact name', { hint: '(who you talk to)' })}
							<div>
								<label for="f-phone" class={label}>Phone</label>
								<input id="f-phone" type="tel" inputmode="tel" bind:value={form.phone} use:phoneFormat onblur={() => (form.phone = tidyPhone(form.phone))} autocomplete="off" aria-invalid={errors.phone ? 'true' : undefined} aria-describedby={errors.phone ? 'f-phone-error' : undefined} class={cn(input, 'tabular-nums')} />
								{@render err('phone')}
							</div>
							{@render field('email', 'Email', { type: 'email', spell: 'false' })}
							{@render linkField('website', 'Website', websiteHref, 'Visit website')}
							{@render linkField('facebook_url', 'Facebook page', facebookHref, 'Open Facebook page')}
							{@render field('maps_url', 'Map link', { inputmode: 'url', spell: 'false', hint: '(only you see it)' })}
						</div>
						<div class="mt-4 grid gap-4 border-t border-border pt-4 sm:grid-cols-[minmax(0,1fr)_7rem] lg:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1.2fr)]">
							<ComboField id="f-town" label="Based in (optional)" placeholder="Their home town" size="sm" bind:value={form.town} options={townOptions} error={errors.town ?? ''} />
							{@render field('postcode', 'Postcode', { inputmode: 'numeric', tabular: true })}
							{@render field('street', 'Street address', { class: 'sm:col-span-2 lg:col-span-1' })}
						</div>
					{/snippet}
					{@render card('Contact details', contactFields)}

					{#snippet facts()}
						<div class="grid gap-4 sm:grid-cols-2">
							<SelectField id="f-business-type" label="Business type" size="sm" options={[{ value: '', label: 'Not given' }, ...BUSINESS_TYPES.map((t) => ({ value: t, label: t }))]} value={form.business_type} onchange={(v) => (form.business_type = v)} />
							<SelectField id="f-free-quotes" label="Free quotes" size="sm" options={[{ value: '', label: 'Not given' }, { value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} value={form.free_quotes} onchange={(v) => (form.free_quotes = v)} />
							{@render field('jobs_completed', 'Jobs completed', { inputmode: 'numeric', tabular: true })}
							{@render field('nzbn', 'NZBN', { inputmode: 'numeric', tabular: true, hint: '(13 digits)', spell: 'false' })}
						</div>
					{/snippet}
					{@render card('Business facts', facts)}
				</div>

				<div class="grid gap-6">
					<!-- On the site: the Live switch, independent of the outreach status -->
					<section aria-labelledby="site-title" class="rounded-xl border border-border bg-white p-5">
						<div class="flex items-start justify-between gap-4">
							<div class="min-w-0">
								<h3 id="site-title" class="text-[0.95rem] font-bold text-navy">On the site</h3>
								<p id="site-note" class="mt-0.5 text-sm text-slate">
									{#if live}
										Live. Anyone can find it on FindProCleaners, and saved changes update it straight away.
									{:else if status === 'opted_out'}
										They asked not to be listed.
									{:else if closed}
										Marked Not listing. Move them back to To contact to list them.
									{:else if !check.ready}
										Still needed: {missingNow}.
									{:else}
										Not on the site. Switch on to make it public straight away{dirty ? ', with your unsaved changes' : ''}.
									{/if}
								</p>
							</div>
							<button
								type="button"
								role="switch"
								aria-checked={live}
								aria-label="Show on the site"
								aria-describedby="site-note"
								aria-busy={busy === 'live'}
								disabled={!!busy || (!live && !canGoLive)}
								onclick={toggleLive}
								class={cn(
									'relative mt-0.5 inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45',
									live ? 'bg-teal' : 'bg-slate/35'
								)}
							>
								<span
									class={cn(
										'size-5 rounded-full bg-white shadow-[0_1px_3px_rgb(27_42_65/0.25)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]',
										live ? 'translate-x-6' : 'translate-x-1'
									)}
								></span>
							</button>
						</div>
						{#if live}
							<a href={listingHref({ id: draft.listing_id, slug: data.listingSlug, name: draft.name })} target="_blank" rel="noopener noreferrer" class={cn(btn.secondary, 'mt-4')}>
								View listing<ExternalLink class="size-4" aria-hidden="true" /><span class="sr-only"> (opens in a new tab)</span>
							</a>
						{/if}
					</section>

					<!-- Status: where outreach is up to, and the one next step -->
					<section aria-labelledby="status-title" class="rounded-xl border border-border bg-white p-5">
						<h3 id="status-title" class="text-[0.95rem] font-bold text-navy">
							{#if closed}{STATUSES[status].label}{:else if tabOfStatus === 'details_in'}Details in{:else if status === 'contacted'}Waiting for their details{:else}Not contacted yet{/if}
						</h3>
						<p class="mt-0.5 text-sm text-slate">
							{#if closed}
								{status === 'opted_out' ? 'They are on the do-not-list and won’t be added again.' : 'Kept so they aren’t added twice.'}
							{:else if tabOfStatus === 'details_in'}
								Their details are in. When the listing is ready, switch it on above.
							{:else if status === 'contacted'}
								When they send their services, areas and a short description, add them here.
							{:else}
								Call or email them, then mark them as contacted.
							{/if}
						</p>
						{#if status === 'rejected' || next || status === 'contacted'}
							<div class="mt-4 flex flex-wrap gap-2">
								{#if status === 'rejected'}
									<form method="POST" action="?/status" use:enhance={act('status', { toast: 'Moved back to To contact' })}>
										<input type="hidden" name="id" value={draft.id} />
										<input type="hidden" name="status" value="new" />
										<button type="submit" class={btn.secondary} disabled={!!busy}>Move back to To contact</button>
									</form>
								{:else if next}
									<form method="POST" action="?/status" use:enhance={act('status', { toast: (d) => `${d.draft.name}: ${STATUSES[d.draft.status].label}`, undo: (previous) => undoStatus(previous) })}>
										<input type="hidden" name="id" value={draft.id} />
										<input type="hidden" name="status" value={next.status} />
										<button type="submit" class={btn.primary} disabled={!!busy} aria-busy={busy === 'status'}>{next.label}</button>
									</form>
								{/if}
								{#if status === 'contacted'}
									<button type="button" class={btn.secondary} onclick={() => openEmail('contacted')}>Request details</button>
								{/if}
							</div>
						{/if}
					</section>

					<!-- What the listing needs, each linked to where it's filled in -->
					<section aria-labelledby="checklist-title" class="rounded-xl border border-border bg-white p-5">
						<h3 id="checklist-title" class="text-[0.95rem] font-bold text-navy">Listing checklist</h3>
						<ul class="mt-3 grid gap-1">
							{#each check.checks as c (c.key)}
								{@const target = CHECK_SECTION[c.key] ?? 'overview'}
								<li>
									<a
										href={sectionHref(target)}
										onclick={(e) => {
											e.preventDefault();
											go(target);
										}}
										class={cn('flex min-h-8 items-center gap-2 rounded-md px-1.5 text-sm hover:bg-cloud focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none', c.done ? 'text-navy' : 'text-slate')}
									>
										{#if c.done}<Check class="size-4 shrink-0 text-verified" aria-hidden="true" strokeWidth={2.5} />{:else}<Circle class="size-4 shrink-0 text-slate/60" aria-hidden="true" />{/if}
										<span>{c.label}{#if c.required && !c.done}<span class="font-semibold text-[#854d0e]"> (needed to go live)</span>{/if}</span>
										<span class="sr-only">{c.done ? 'done' : 'not yet'}</span>
									</a>
								</li>
							{/each}
						</ul>
					</section>

					<!-- Not going ahead -->
					{#if !closed}
						<section aria-labelledby="close-title" class="grid gap-3 rounded-xl border border-border bg-white p-5">
							<div>
								<h3 id="close-title" class="text-[0.95rem] font-bold text-navy">Not going ahead?</h3>
								<p class="mt-0.5 text-sm text-slate">Either way they stay in the list, so they aren’t added twice.{live ? ' Their listing also comes off the site.' : ''}</p>
							</div>
							<form method="POST" action="?/status" class="flex flex-wrap items-end gap-2" use:enhance={act('status', { toast: (d) => `${d.draft.name}: not listing${d.offline ? ', and taken off the site' : ''}`, undo: (previous) => undoStatus(previous) })}>
								<input type="hidden" name="id" value={draft.id} />
								<input type="hidden" name="status" value="rejected" />
								<input type="hidden" name="reason" value={reason} />
								<SelectField id="f-reason" label="Reason" size="sm" options={reasonOptions} value={reason} onchange={(v) => (reason = v)} class="w-52" />
								<button type="submit" class={btn.secondary} disabled={!!busy}>Not listing</button>
							</form>
							{#if confirmOptOut}
								<form method="POST" action="?/optout" class="grid gap-2 rounded-xl border border-destructive/30 bg-[#fdecec]/50 p-3" use:enhance={act('optout', { toast: 'Added to the do-not-list' })}>
									<input type="hidden" name="id" value={draft.id} />
									<p class="text-sm text-navy">{draft.name} will be added to the do-not-list{live ? ' and their listing taken off the site' : ''}. They won't be added again. This can't be undone here.</p>
									<div class="flex flex-wrap gap-2">
										<button type="submit" class={btn.danger} disabled={!!busy} aria-busy={busy === 'optout'}>Yes, don't list {draft.name}</button>
										<button type="button" class={btn.ghost} onclick={() => (confirmOptOut = false)}>Cancel</button>
									</div>
								</form>
							{:else}
								<button type="button" class={cn(btn.ghost, '-ml-3 w-fit text-destructive hover:bg-[#fdecec]')} onclick={() => (confirmOptOut = true)}>Asked not to be listed</button>
							{/if}
						</section>
					{/if}
				</div>
			</div>
		{:else if section === 'services'}
			<p class="mt-1 text-[0.95rem] text-slate">Tick what they offer. The listing shows up in search for each one.</p>
			{@render err('services')}
			<fieldset class="mt-5 max-w-2xl min-w-0">
				<legend class="sr-only">Services</legend>
				<ul class="grid grid-cols-1 gap-2">
					{#each services as s (s.slug)}
						{@const Icon = s.icon}
						<li>
							<label class="flex min-h-[3.25rem] cursor-pointer items-center gap-3 rounded-xl border border-border bg-white px-4 py-2.5 transition-colors select-none hover:border-slate/40 has-checked:border-teal has-checked:bg-mist has-focus-visible:ring-3 has-focus-visible:ring-teal/30">
								<input
									type="checkbox"
									value={s.slug}
									bind:group={form.services}
									onchange={s.slug === 'house' ? (e) => houseTicked(e.currentTarget.checked) : undefined}
									aria-controls={s.slug === 'house' ? 'house-scopes' : undefined}
									class="size-4 shrink-0 accent-teal"
								/>
								<span class="grid size-9 shrink-0 place-items-center rounded-lg bg-mist text-teal"><Icon class="size-5" aria-hidden="true" /></span>
								<span class="min-w-0">
									<span class="block font-semibold text-navy">{s.label}</span>
									<span class="block truncate text-sm text-slate">{s.intro}</span>
								</span>
							</label>
							{#if s.slug === 'house' && form.services.includes('house')}
								<fieldset id="house-scopes" class="mt-2 ml-6 min-w-0 border-l border-teal/40 pt-1 pb-1 pl-4 sm:ml-[5.75rem]">
									<legend class="float-left mb-2 w-full text-sm font-semibold text-navy">Which parts?</legend>
									<div class="clear-left flex flex-wrap gap-2">
										{#each HOUSE_SCOPES as h (h.slug)}
											<label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-white px-3.5 text-[0.95rem] font-medium text-navy transition-colors select-none hover:border-slate/40 has-checked:border-teal has-checked:bg-mist has-focus-visible:ring-3 has-focus-visible:ring-teal/30">
												<input type="checkbox" value={h.slug} bind:group={form.house_scopes} class="size-4 shrink-0 accent-teal" />
												{h.label}
											</label>
										{/each}
									</div>
									{#if !form.house_scopes.length}
										<p class="mt-2 text-sm text-slate">Choose at least one, or untick House cleaning. Saving with none chosen keeps Interior.</p>
									{/if}
								</fieldset>
							{/if}
						</li>
					{/each}
				</ul>
			</fieldset>
		{:else if section === 'media'}
			<p class="mt-1 text-[0.95rem] text-slate">Images save as soon as you add them. The video link saves with Save.</p>
			<div class="mt-5 grid gap-6">
				<!-- Main image -->
				<section aria-labelledby="main-image-title" class="rounded-xl border border-border bg-white p-5">
					<h3 id="main-image-title" class="text-[0.95rem] font-bold text-navy">Main image</h3>
					<p class="mt-0.5 text-sm text-slate">The square in search results and on the profile. Upload any image format up to 15 MB, or paste a link to one.</p>
					<div class="mt-4 flex flex-wrap items-center gap-5">
						<div
							role="group"
							aria-label="Main image: drop a file here"
							class={cn('rounded-xl transition-shadow', dropOn === 'main' && 'ring-3 ring-teal/40')}
							ondragenter={(e) => { e.preventDefault(); dropOn = 'main'; }}
							ondragover={(e) => e.preventDefault()}
							ondragleave={() => (dropOn = '')}
							ondrop={(e) => { e.preventDefault(); dropOn = ''; const f = e.dataTransfer?.files?.[0]; if (f) { const fd = { file: f }; mediaAction('image', fd, 'Image saved'); } }}
						>
							{#key draft.image?.key}
								<ProviderLogo sources={mainImage} sizes="128px" name={form.name} initialsClass="text-3xl" class={cn('size-32 rounded-xl border-0 bg-cloud', (busy === 'image' || busy === 'imageUrl') && 'opacity-50')} />
							{/key}
						</div>
						<div class="flex flex-wrap gap-2">
							<button type="button" class={btn.secondary} disabled={!!busy} aria-busy={busy === 'image'} onclick={() => imageInput?.click()}>
								{busy === 'image' ? 'Uploading…' : mainImage ? 'Replace' : 'Upload image'}
							</button>
							{#if mainImage}<button type="button" class={btn.ghost} disabled={!!busy} onclick={() => mediaAction('removeImage', {}, 'Image removed')}>Remove</button>{/if}
							<button type="button" bind:this={linkButton} class={cn(btn.ghost, linkOpen && 'bg-cloud')} disabled={!!busy} aria-expanded={linkOpen} aria-controls="main-image-link" onclick={openLink}>
								<Link2 class="size-4" aria-hidden="true" />Use a link
							</button>
						</div>
					</div>
					{#if linkOpen}
						<form
							id="main-image-link"
							class="mt-4 flex max-w-2xl flex-wrap items-end gap-2"
							novalidate
							onsubmit={(e) => {
								e.preventDefault();
								useImageLink();
							}}
							onkeydown={(e) => {
								if (e.key === 'Escape') {
									e.preventDefault();
									closeLink();
								}
							}}
						>
							<div class="min-w-0 flex-1 basis-64">
								<label for="f-image-link" class={label}>Image link</label>
								<input
									id="f-image-link"
									bind:this={imageLinkField}
									bind:value={imageLink}
									type="url"
									inputmode="url"
									autocomplete="off"
									spellcheck="false"
									placeholder="https://…/logo.png"
									aria-invalid={errors.image ? 'true' : undefined}
									aria-describedby={errors.image ? 'main-image-error' : undefined}
									class={input}
								/>
							</div>
							<button type="submit" class={btn.primary} disabled={!!busy} aria-busy={busy === 'imageUrl'}>{busy === 'imageUrl' ? 'Loading…' : 'Use image'}</button>
						</form>
					{/if}
					<input bind:this={imageInput} type="file" accept="image/*,.heic,.heif,.svg" class="sr-only" tabindex="-1" aria-hidden="true" onchange={(e) => { const f = e.currentTarget.files?.[0]; if (f) mediaAction('image', { file: f }, 'Image saved'); e.currentTarget.value = ''; }} />
					<p aria-live="polite" class="empty:hidden">{#if errors.image}<span id="main-image-error" class="mt-2 block text-sm font-medium text-destructive">{errors.image}</span>{/if}</p>
				</section>

				<!-- Work photos -->
				<section aria-labelledby="photos-title" class="rounded-xl border border-border bg-white p-5">
					<div class="flex flex-wrap items-baseline justify-between gap-2">
						<h3 id="photos-title" class="text-[0.95rem] font-bold text-navy">Work photos</h3>
						<p class="text-sm text-slate tabular-nums">{photos.length} of {MAX_PHOTOS}</p>
					</div>
					<p class="mt-0.5 text-sm text-slate">Shown on the search card and in the profile gallery, in this order. Drag to reorder. Add files or paste links.</p>
					<ol class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4" aria-label="Work photos, in the order shown">
						<li>
							<button
								type="button"
								class={cn('grid aspect-[4/3] w-full place-content-center justify-items-center gap-1.5 rounded-xl border-2 border-dashed text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none disabled:opacity-50', dropOn === 'photos' ? 'border-teal bg-mist text-teal-dark' : 'border-input text-navy hover:border-slate/50 hover:bg-cloud')}
								disabled={!!busy || photos.length >= MAX_PHOTOS}
								aria-busy={busy === 'photos'}
								onclick={() => photoInput?.click()}
								ondragenter={(e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); dropOn = 'photos'; } }}
								ondragover={(e) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); }}
								ondragleave={() => (dropOn = '')}
								ondrop={(e) => { e.preventDefault(); dropOn = ''; addPhotos(e.dataTransfer?.files); }}
							>
								<ImagePlus class="size-6 text-teal" aria-hidden="true" />
								{photoProgress ? `Uploading ${photoProgress.done} of ${photoProgress.total}…` : 'Add photos'}
								<span class="text-xs font-normal text-slate">or drop them here</span>
							</button>
						</li>
						{#each photos as p, i (p.key)}
							<li
								class={cn('group relative', dragKey === p.key && 'opacity-40')}
								draggable={!busy}
								ondragstart={(e) => { dragKey = p.key; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', p.key); }}
								ondragend={() => { dragKey = ''; dropIndex = -1; }}
								ondragover={(e) => { if (!dragKey) return; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); dropIndex = e.clientX < r.left + r.width / 2 ? i : i + 1; }}
								ondrop={(e) => { if (!dragKey) return; e.preventDefault(); dropAt(dropIndex); }}
							>
								{#if dragKey && dropIndex === i}<span class="absolute -left-2 top-0 bottom-0 w-1 rounded-full bg-teal" aria-hidden="true"></span>{/if}
								{#if dragKey && dropIndex === i + 1 && i === photos.length - 1}<span class="absolute -right-2 top-0 bottom-0 w-1 rounded-full bg-teal" aria-hidden="true"></span>{/if}
								<div class="relative aspect-[4/3] cursor-grab overflow-hidden rounded-xl bg-cloud active:cursor-grabbing">
									{#if p.sources}
										<picture class="contents">
											<source type="image/avif" srcset={p.sources.avif} sizes="256px" />
											<source type="image/webp" srcset={p.sources.webp} sizes="256px" />
											<img src={p.sources.src} srcset={p.sources.fallback} sizes="256px" width={p.sources.width} height={p.sources.height} alt="Work photo {i + 1}" loading="lazy" decoding="async" class="size-full object-cover" draggable="false" />
										</picture>
									{/if}
									<span class="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-navy/80 text-xs font-bold text-white tabular-nums" aria-hidden="true">{i + 1}</span>
								</div>
								<div class="mt-1.5 flex justify-between">
									<span class="flex">
										<button type="button" class="grid size-8 place-items-center rounded-md text-slate hover:bg-cloud hover:text-navy disabled:opacity-30" disabled={!!busy || i === 0} onclick={() => moveBy(i, -1)}>
											<ChevronLeft class="size-4" aria-hidden="true" /><span class="sr-only">Move photo {i + 1} earlier</span>
										</button>
										<button type="button" class="grid size-8 place-items-center rounded-md text-slate hover:bg-cloud hover:text-navy disabled:opacity-30" disabled={!!busy || i === photos.length - 1} onclick={() => moveBy(i, 1)}>
											<ChevronRight class="size-4" aria-hidden="true" /><span class="sr-only">Move photo {i + 1} later</span>
										</button>
									</span>
									<button type="button" class="grid size-8 place-items-center rounded-md text-slate hover:bg-[#fdecec] hover:text-destructive disabled:opacity-30" disabled={!!busy} onclick={() => mediaAction('removePhoto', { key: p.key }, 'Photo removed')}>
										<X class="size-4" aria-hidden="true" /><span class="sr-only">Remove photo {i + 1}</span>
									</button>
								</div>
							</li>
						{/each}
					</ol>
					<div class="mt-4">
						<button type="button" bind:this={photoLinksButton} class={cn(btn.ghost, '-ml-3')} disabled={!!busy || photos.length >= MAX_PHOTOS} aria-expanded={photoLinksOpen} aria-controls="photo-links" onclick={togglePhotoLinks}>
							<Link2 class="size-4" aria-hidden="true" />Use links
						</button>
						{#if photoLinksOpen}
							<form
								id="photo-links"
								class="mt-2 grid max-w-2xl gap-2"
								novalidate
								onsubmit={(e) => {
									e.preventDefault();
									addPhotoLinks();
								}}
								onkeydown={(e) => {
									if (e.key === 'Escape') {
										e.preventDefault();
										closePhotoLinks();
									} else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
										e.preventDefault();
										addPhotoLinks();
									}
								}}
							>
								<div>
									<label for="f-photo-links" class={label}>Photo links <span class="font-normal text-slate">(one per line)</span></label>
									<textarea
										id="f-photo-links"
										bind:this={photoLinksBox}
										bind:value={photoLinks}
										rows="3"
										autocomplete="off"
										spellcheck="false"
										placeholder={'https://…/kitchen.jpg\nhttps://…/bathroom.jpg'}
										aria-invalid={errors.photos ? 'true' : undefined}
										aria-describedby={errors.photos ? 'photos-error' : undefined}
										class={textarea}
									></textarea>
								</div>
								<div>
									<button type="submit" class={btn.primary} disabled={!!busy} aria-busy={busy === 'photos'}>{busy === 'photos' ? 'Adding…' : 'Add photos'}</button>
								</div>
							</form>
						{/if}
					</div>
					<input bind:this={photoInput} type="file" multiple accept="image/*,.heic,.heif,.svg" class="sr-only" tabindex="-1" aria-hidden="true" onchange={(e) => addPhotos(e.currentTarget.files)} />
					<p aria-live="polite" class="empty:hidden">{#if errors.photos}<span id="photos-error" class="mt-3 block text-sm font-medium text-destructive">{errors.photos}</span>{/if}</p>
				</section>

				<!-- Video -->
				<section aria-labelledby="video-title" class="rounded-xl border border-border bg-white p-5">
					<h3 id="video-title" class="text-[0.95rem] font-bold text-navy">Video</h3>
					<p class="mt-0.5 text-sm text-slate">A link to their video: YouTube, Vimeo, Facebook, Instagram, TikTok or a video file. The search card shows “Video” when there is one.</p>
					<div class="mt-4 grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_10rem]">
						{@render linkField('video_url', 'Video link', videoHref, 'Open video')}
						{#if video}
							<div>
								<div class="relative aspect-video overflow-hidden rounded-lg bg-navy" aria-label="Video preview">
									{#if videoThumb}<img src={videoThumb} alt="" class="size-full object-cover" />{/if}
									<span class="absolute inset-0 grid place-items-center bg-navy/20"><span class="grid size-8 place-items-center rounded-full bg-white/90 text-navy"><Play class="size-4 translate-x-px fill-current" aria-hidden="true" /></span></span>
								</div>
								<p id="video-source" class="mt-1.5 truncate text-xs text-slate" title={videoSource(video)}>{videoSource(video)}{videoNote ? ` · ${videoNote}` : ''}</p>
							</div>
						{/if}
					</div>
				</section>
			</div>
		{:else if section === 'regions'}
			<p class="mt-1 text-[0.95rem] text-slate">Where they work. A region with no towns covers all of it; add towns to narrow it down, each with its own number if they have one.</p>
			<div class="mt-5 max-w-3xl">
				<RegionPicker bind:regions={form.regions} bind:areas={form.areas} bind:phones={form.area_phones} {errors} />
			</div>
		{:else if section === 'faqs'}
			<p class="mt-1 text-[0.95rem] text-slate">Questions customers ask, answered in the business's own words. They show on the public profile once it's live, and save with Save.</p>
			{@render err('faqs')}
			<div class="mt-5 grid max-w-3xl gap-4">
				{#if form.faqs.length}
					<ol class="grid gap-4">
						{#each form.faqs as f, i (f.id)}
							<li class="rounded-xl border border-border bg-white p-5">
								<div class="flex items-center justify-between gap-3">
									<p class="text-sm font-semibold text-slate">Question {i + 1} of {form.faqs.length}</p>
									<div class="flex gap-1">
										{#each [['up', ArrowUp, -1, 'Move up'], ['down', ArrowDown, 1, 'Move down']] as [dir, Icon, step, text] (dir)}
											<button
												type="button"
												id="faq-{i}-{dir}"
												class="grid size-9 place-items-center rounded-md text-slate transition-colors hover:bg-cloud hover:text-navy focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none disabled:opacity-35 disabled:hover:bg-transparent"
												disabled={(step < 0 && i === 0) || (step > 0 && i === form.faqs.length - 1)}
												aria-label="{text}: question {i + 1}"
												title={text}
												onclick={() => moveFaq(i, step)}
											>
												<Icon class="size-4" aria-hidden="true" />
											</button>
										{/each}
										<button
											type="button"
											class="grid size-9 place-items-center rounded-md text-slate transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
											aria-label="Remove question {i + 1}"
											title="Remove"
											onclick={() => removeFaq(i)}
										>
											<Trash2 class="size-4" aria-hidden="true" />
										</button>
									</div>
								</div>
								<div class="mt-3 grid gap-4">
									<div>
										<label for="f-faq-{i}-q" class={label}>Question</label>
										<input
											id="f-faq-{i}-q"
											bind:value={f.q}
											maxlength={FAQ_Q_MAX}
											autocomplete="off"
											placeholder="e.g. Do you bring your own cleaning products?"
											aria-invalid={errors[`faq-${i}-q`] ? 'true' : undefined}
											aria-describedby={errors[`faq-${i}-q`] ? `f-faq-${i}-q-error` : undefined}
											class={input}
										/>
										{@render err(`faq-${i}-q`)}
									</div>
									<div>
										<label for="f-faq-{i}-a" class={label}>Answer <span class="font-normal text-slate">(in their words)</span></label>
										<textarea
											id="f-faq-{i}-a"
											bind:value={f.a}
											maxlength={FAQ_A_MAX}
											rows="3"
											aria-invalid={errors[`faq-${i}-a`] ? 'true' : undefined}
											aria-describedby={errors[`faq-${i}-a`] ? `f-faq-${i}-a-error` : undefined}
											class={textarea}
										></textarea>
										{@render err(`faq-${i}-a`)}
									</div>
								</div>
							</li>
						{/each}
					</ol>
				{:else}
					<p class="rounded-xl border border-dashed border-border bg-white/60 p-5 text-slate">No questions yet. Add one, or start from a common question below.</p>
				{/if}
				<div class="flex flex-wrap items-center gap-3">
					<button type="button" id="faq-add" class={btn.secondary} disabled={form.faqs.length >= FAQ_MAX} onclick={() => addFaq()}>
						<Plus class="size-4" aria-hidden="true" />Add a question
					</button>
					{#if form.faqs.length >= FAQ_MAX}<p class="text-sm text-slate">Up to {FAQ_MAX} questions.</p>{/if}
				</div>
				{#if faqSuggestions.length && form.faqs.length < FAQ_MAX}
					<div>
						<p id="faq-suggest-label" class="text-sm font-semibold text-slate">Common questions</p>
						<ul aria-labelledby="faq-suggest-label" class="mt-2 flex flex-wrap gap-2">
							{#each faqSuggestions as q (q)}
								<li>
									<button
										type="button"
										class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-white px-3 text-sm text-charcoal transition-colors hover:border-teal hover:text-teal focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
										aria-label="Add the question: {q}"
										onclick={() => addFaq(q)}
									>
										<Plus class="size-3.5" aria-hidden="true" />{q}
									</button>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{:else if section === 'reviews'}
			<p class="mt-1 text-[0.95rem] text-slate">Reviews show on the public profile while the listing is live. They save as soon as you add them.</p>
			<div class="mt-5 grid max-w-3xl gap-6">
				<form
					aria-labelledby="rv-title"
					class="grid gap-4 rounded-xl border border-border bg-white p-5"
					novalidate
					onsubmit={(e) => {
						e.preventDefault();
						addReview();
					}}
				>
					<h3 id="rv-title" class="text-[0.95rem] font-bold text-navy">Add a review</h3>
					{@render reviewFields(rv, rvErrors, 'rv')}
					<div>
						<button type="submit" class={btn.primary} disabled={!!rvBusy} aria-busy={rvBusy === 'review'}>
							<Plus class="size-4" aria-hidden="true" />Add review
						</button>
					</div>
				</form>

				{#if reviews.length}
					<section aria-labelledby="rv-list-title" class="grid gap-3">
						<div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
							<h3 id="rv-list-title" class="text-[0.95rem] font-bold text-navy">On the profile</h3>
							<p class="flex items-center gap-2 text-sm text-slate">
								<Stars value={reviewSummary.rating_ave} />
								<span><span class="font-bold text-navy tabular-nums">{fmtRating(reviewSummary.rating_ave)}</span> from {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
							</p>
						</div>
						<ul class="grid gap-3">
							{#each reviews as r (r.id)}
								<li class="rounded-xl border border-border bg-white p-5">
									{#if rvEditId === r.id}
										<form
											aria-label="Edit the review by {r.author_title}"
											class="grid gap-4"
											novalidate
											onsubmit={(e) => {
												e.preventDefault();
												saveReviewEdit(r);
											}}
											onkeydown={(e) => {
												if (e.key === 'Escape' && !e.defaultPrevented) {
													e.preventDefault();
													endReviewEdit(r.id);
												}
											}}
										>
											{@render reviewFields(rvEdit, rvEditErrors, 'rve')}
											<div class="flex flex-wrap gap-2">
												<button type="submit" class={btn.primary} disabled={!!rvBusy} aria-busy={rvBusy === 'reviewEdit'}>Save review</button>
												<button type="button" class={btn.secondary} onclick={() => endReviewEdit(r.id)}>Cancel</button>
											</div>
										</form>
									{:else}
										<div class="flex items-start justify-between gap-3">
											<p class="flex items-center gap-2">
												<Stars value={r.rating} />
												<span class="font-bold text-navy tabular-nums" aria-hidden="true">{fmtRating(r.rating)}</span>
												<span class="sr-only">Rated {fmtRating(r.rating)} out of 5</span>
											</p>
											<div class="-mt-1.5 -mr-2 flex shrink-0 gap-1">
												<button
													type="button"
													id="review-{r.id}-edit"
													class="grid size-9 place-items-center rounded-md text-slate transition-colors hover:bg-cloud hover:text-navy focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
													aria-label="Edit the review by {r.author_title}"
													title="Edit"
													disabled={!!rvBusy}
													onclick={() => startReviewEdit(r)}
												>
													<Pencil class="size-4" aria-hidden="true" />
												</button>
												<button
													type="button"
													class="grid size-9 place-items-center rounded-md text-slate transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
													aria-label="Delete the review by {r.author_title}"
													title="Delete"
													disabled={!!rvBusy}
													onclick={() => deleteReview(r)}
												>
													<Trash2 class="size-4" aria-hidden="true" />
												</button>
											</div>
										</div>
										<p class="mt-2 max-w-[68ch] break-words whitespace-pre-line text-charcoal">{r.review_text}</p>
										<p class="mt-3 text-sm">
											<span class="font-semibold text-navy">{r.author_title}</span>{#if r.review_timestamp}<span class="text-slate">, <time datetime={reviewDay(r.review_timestamp)}>{reviewDate(r.review_timestamp)}</time></span>{/if}
										</p>
									{/if}
								</li>
							{/each}
						</ul>
					</section>
				{:else}
					<p class="text-[0.95rem] text-slate">No reviews yet. Paste one a customer left on Google or Facebook, or one they sent you.</p>
				{/if}
			</div>
		{:else if section === 'activity'}
			{@const j = data.journeys}
			<p class="mt-1 text-[0.95rem] text-slate">How visitors reached this business on the site in the last {j.days} days. Anonymous: no names or contact details.</p>
			<dl class="mt-5 grid max-w-2xl grid-cols-3 gap-3">
				{#each [['Profile views', j.totals.views], ['Clicks from search', j.totals.clicks], ['Requests sent', j.totals.requests]] as [name, value] (name)}
					<div class="rounded-xl border border-border bg-white px-4 py-3">
						<dt class="text-sm text-slate">{name}</dt>
						<dd class="text-2xl font-bold text-navy tabular-nums">{value}</dd>
					</div>
				{/each}
			</dl>
			{#if j.visits.length}
				<ol class="mt-6 grid max-w-3xl gap-3" aria-label="Recent visits">
					{#each j.visits as v, i (v.id)}
						<li class="rounded-xl border border-border bg-white">
							<details open={i === 0} class="group">
								<summary class="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-4 py-3 focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none [&::-webkit-details-marker]:hidden">
									<ChevronRight class="size-4 shrink-0 text-slate transition-transform group-open:rotate-90" aria-hidden="true" />
									<time datetime={v.at} class="font-semibold text-navy tabular-nums">{dateTime(v.at)}</time>
									<span class="text-sm text-slate">{deviceWord(v.device)} · from {fromWord(v.from)} · {v.steps.length} {v.steps.length === 1 ? 'step' : 'steps'}</span>
									{#if v.requested}<StatusBadge status="published" label="Sent a request" class="text-xs" />{/if}
								</summary>
								<ol class="grid gap-2 border-t border-border px-4 py-3">
									{#each v.steps as s, k (k)}
										{@const Icon = s.text === 'Home page' ? House : STEP_ICON[s.kind]}
										<li class="flex items-start gap-3 text-sm">
											<span class={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-md', s.mine ? 'bg-mist text-teal' : 'bg-cloud text-slate')}><Icon class="size-3.5" aria-hidden="true" /></span>
											<span class={cn('min-w-0 flex-1', s.mine ? 'font-semibold text-navy' : 'text-charcoal')}>{s.text}</span>
											<time datetime={s.at} class="shrink-0 text-xs text-slate tabular-nums">{new Date(s.at).toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit' })}</time>
										</li>
									{/each}
								</ol>
							</details>
						</li>
					{/each}
				</ol>
			{:else}
				<div class="mt-6 max-w-2xl rounded-xl border border-dashed border-input bg-white px-5 py-8 text-center">
					<p class="font-semibold text-navy">No visits yet</p>
					<p class="mt-1 text-sm text-slate">Visits appear here once the listing is live and people find it.</p>
				</div>
			{/if}
		{:else if section === 'history'}
			<p class="mt-1 text-[0.95rem] text-slate">Everything that happened to this business, newest first. Read-only.</p>
			<div class="mt-5 grid max-w-2xl gap-4">
				{#if history.length}
					<ol class="grid gap-3 rounded-xl border border-border bg-white p-5">
						{#each history as a, i (i)}
							<li class="grid gap-0.5 border-l-2 border-border pl-3 {a.kind?.startsWith('note') ? 'border-teal/50' : ''}">
								<span class="text-[0.95rem] break-words whitespace-pre-line text-navy">{a.kind === 'note' ? `Note: ${a.text}` : a.text}</span>
								<time datetime={a.at} class="text-xs text-slate tabular-nums">{dateTime(a.at)}</time>
							</li>
						{/each}
					</ol>
				{:else}
					<p class="text-sm text-slate">Nothing yet.</p>
				{/if}
			</div>
		{/if}

	</div>
</div>

<!-- Notes: quick notes from any section, in an overlay drawer from the right (modal, over a
     scrim) that never squeezes the page. Each change saves straight away. -->
{#if notesOpen}
	<div id="notes-panel" class="contents">
		<SidePanel
			title="Notes"
			subtitle={draft.name}
			label="Notes"
			drawer
			onclose={closeNotes}
			onclosing={() => notesButton?.focus()}
		>
			<div class="grid gap-5 px-5 py-4">
				<form
					class="grid gap-2"
					onsubmit={(e) => {
						e.preventDefault();
						addNote();
					}}
				>
					<label for="f-note" class={label}>New note</label>
					<textarea
						id="f-note"
						bind:this={noteBox}
						bind:value={note}
						onkeydown={noteKeys}
						oninput={() => (noteError = '')}
						rows="3"
						maxlength={NOTE_MAX}
						placeholder="Called, left a message"
						aria-invalid={noteError ? 'true' : undefined}
						aria-describedby={noteError ? 'f-note-error f-note-hint' : 'f-note-hint'}
						class={cn(textarea, 'resize-y aria-invalid:border-destructive')}
					></textarea>
					{#if noteError}<p id="f-note-error" class="text-sm font-medium text-destructive">{noteError}</p>{/if}
					<div class="flex items-center justify-between gap-3">
						<p id="f-note-hint" class="text-xs text-slate">Enter adds. Shift+Enter for a new line.</p>
						<button type="submit" class={cn(btn.primary, 'h-9 shrink-0 px-3 whitespace-nowrap')} disabled={!note.trim() || noteBusy}>Add note</button>
					</div>
				</form>

				{#if notes.length}
					<ol class="grid gap-3" aria-label="Notes, newest first">
						{#each notes as n (n.id)}
							<li class="rounded-lg border border-border bg-white p-3">
								{#if editingId === n.id}
									<label for="note-edit-{n.id}" class="sr-only">Edit note</label>
									<textarea
										id="note-edit-{n.id}"
										bind:value={editText}
										onkeydown={(e) => editKeys(e, n)}
										oninput={() => (editError = '')}
										rows="3"
										maxlength={NOTE_MAX}
										aria-invalid={editError ? 'true' : undefined}
										aria-describedby={editError ? `note-edit-${n.id}-error` : undefined}
										class={cn(textarea, 'resize-y aria-invalid:border-destructive')}
									></textarea>
									{#if editError}<p id="note-edit-{n.id}-error" class="mt-1 text-sm font-medium text-destructive">{editError}</p>{/if}
									<div class="mt-2 flex items-center gap-2">
										<button type="button" class={cn(btn.primary, 'h-9 px-3')} disabled={!editText.trim() || noteBusy} onclick={() => saveEdit(n)}>Save</button>
										<button type="button" class={cn(btn.secondary, 'h-9 px-3')} onclick={() => endEdit(n.id)}>Cancel</button>
										<span class="ml-auto text-xs text-slate">Enter saves, Esc cancels</span>
									</div>
								{:else}
									<p class="text-[0.95rem] break-words whitespace-pre-line text-navy">{n.text}</p>
									<div class="mt-1.5 flex items-center gap-1">
										<p class="min-w-0 flex-1 text-xs text-slate tabular-nums">
											<time datetime={n.at}>{dateTime(n.at)}</time>{#if n.edited_at}<span title={`Edited ${dateTime(n.edited_at)}`}>, edited</span>{/if}
										</p>
										<button
											type="button"
											id="note-{n.id}-edit"
											class="flex size-9 items-center justify-center rounded-lg text-slate hover:bg-cloud hover:text-navy focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none disabled:opacity-50"
											aria-label="Edit note from {dateTime(n.at)}"
											disabled={noteBusy}
											onclick={() => startEdit(n)}
										>
											<Pencil class="size-4" aria-hidden="true" />
										</button>
										<button
											type="button"
											class="flex size-9 items-center justify-center rounded-lg text-slate hover:bg-[#fdecec] hover:text-destructive focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none disabled:opacity-50"
											aria-label="Delete note from {dateTime(n.at)}"
											disabled={noteBusy}
											onclick={() => deleteNote(n)}
										>
											<Trash2 class="size-4" aria-hidden="true" />
										</button>
									</div>
								{/if}
							</li>
						{/each}
					</ol>
				{:else}
					<p class="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-slate">No notes yet. Jot down calls, quotes or anything to remember.</p>
				{/if}
			</div>
		</SidePanel>
	</div>
{/if}

<!-- A copy button that becomes a "Copied" chip (not clickable) for 5 seconds. The same
     element changes, so keyboard focus stays put; the live region says what was copied. -->
{#snippet copyAction(key, text, name, note, idle = '')}
	{@const done = copied[key]}
	<button
		type="button"
		aria-label={done ? `${name}: copied` : name}
		title={done ? undefined : name}
		aria-disabled={done ? 'true' : undefined}
		onclick={() => !done && copyField(key, text, note)}
		class={cn(
			'inline-flex shrink-0 items-center justify-center focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none',
			done
				? 'h-7 cursor-default rounded-full bg-mist px-2.5 text-xs font-semibold text-teal-dark'
				: cn('size-9 rounded-lg text-slate transition-colors hover:bg-cloud hover:text-teal active:scale-[0.96]', idle)
		)}
	>
		{#if done}
			<span in:pop class="inline-flex items-center gap-1"><Check class="size-3.5" aria-hidden="true" strokeWidth={2.5} />Copied</span>
		{:else}
			<Copy class="size-4" aria-hidden="true" />
		{/if}
	</button>
{/snippet}

<!-- Email: a saved template, filled for this business, to copy and send from your own inbox
     (nothing is sent from here). Edit template / New template switch the modal to an editor
     with a live preview. Templates are shared by every business. -->
<Dialog.Root bind:open={emailOpen}>
	<Dialog.Content
		showCloseButton={false}
		onEscapeKeydown={guardClose}
		onInteractOutside={guardClose}
		class={cn(
			'max-h-[calc(100dvh-2rem)] bg-white',
			tplEditing ? 'grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-5xl' : 'grid-rows-[auto_auto_auto_minmax(0,1fr)_auto] sm:max-w-3xl'
		)}
	>
		<Dialog.Header class="text-left">
			<Dialog.Title class="text-lg font-bold text-navy">{tplEditing ? (tplId ? 'Edit template' : 'New template') : 'Email'}</Dialog.Title>
			<Dialog.Description class="text-sm text-slate">
				{#if tplEditing}
					Used for every business. Placeholders in braces fill in each business's details; a line with nothing to fill disappears.
				{:else}
					Copy this email and send it from your own inbox. Pick another template, or edit them, below.
				{/if}
			</Dialog.Description>
		</Dialog.Header>

		{#if tplEditing}
			<div class="grid min-h-0 gap-6 overflow-y-auto lg:grid-cols-2">
				<div class="grid content-start gap-4">
					{#if !data.settingsReady}
						<p class="rounded-lg border border-[#d97706]/40 bg-[#fffbeb] px-3 py-2 text-sm text-charcoal">Run supabase/migrations/2026-12-crm-settings.sql in the Supabase SQL editor to save template changes.</p>
					{/if}
					<div class="grid gap-4 sm:grid-cols-[minmax(0,1fr)_13rem]">
						<div>
							<label for="tpl-name" class={label}>Name</label>
							<input
								id="tpl-name"
								bind:value={tplName}
								oninput={() => clearTplError('template_name')}
								maxlength={NAME_MAX}
								autocomplete="off"
								aria-invalid={tplErrors.template_name ? 'true' : undefined}
								aria-describedby={tplErrors.template_name ? 'tpl-name-error' : undefined}
								class={input}
							/>
							{#if tplErrors.template_name}<p id="tpl-name-error" class="mt-1 text-sm font-medium text-destructive">{tplErrors.template_name}</p>{/if}
						</div>
						<SelectField id="tpl-status" label="Suggest at" size="sm" options={suggestOptions} value={tplStatus} onchange={(v) => (tplStatus = v)} />
					</div>
					<div>
						<label for="tpl-subject" class={label}>Subject</label>
						<input
							id="tpl-subject"
							bind:value={tplSubject}
							oninput={() => clearTplError('template_subject')}
							maxlength={TEMPLATE_SUBJECT_MAX}
							autocomplete="off"
							aria-invalid={tplErrors.template_subject ? 'true' : undefined}
							aria-describedby={tplErrors.template_subject ? 'tpl-subject-error' : undefined}
							class={input}
						/>
						{#if tplErrors.template_subject}<p id="tpl-subject-error" class="mt-1 text-sm font-medium text-destructive">{tplErrors.template_subject}</p>{/if}
					</div>
					<div>
						<label for="tpl-body" class={label}>Message</label>
						<div class="mb-2 flex flex-wrap items-center gap-1.5">
							<span id="tpl-ph-label" class="text-sm text-slate">Insert at the cursor:</span>
							<ul aria-labelledby="tpl-ph-label" class="contents">
								{#each PLACEHOLDERS as ph (ph.key)}
									<li>
										<button
											type="button"
											title={ph.help}
											aria-label="Insert {'{'}{ph.key}{'}'}: {ph.help}"
											class="inline-flex min-h-8 items-center rounded-full border border-border bg-white px-2.5 font-mono text-xs font-semibold text-teal transition-colors hover:border-teal hover:bg-mist focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
											onclick={() => insertPlaceholder(ph.key)}
										>{'{'}{ph.key}{'}'}</button>
									</li>
								{/each}
							</ul>
						</div>
						<textarea
							id="tpl-body"
							bind:this={tplBodyEl}
							bind:value={tplBody}
							oninput={() => clearTplError('template_body')}
							maxlength={TEMPLATE_BODY_MAX}
							rows="14"
							spellcheck="true"
							aria-invalid={tplErrors.template_body ? 'true' : undefined}
							aria-describedby={[tplErrors.template_body && 'tpl-body-error', tplUnknown.length && 'tpl-unknown'].filter(Boolean).join(' ') || undefined}
							class={cn(textarea, 'leading-relaxed')}
						></textarea>
						{#if tplErrors.template_body}<p id="tpl-body-error" class="mt-1 text-sm font-medium text-destructive">{tplErrors.template_body}</p>{/if}
						{#if tplUnknown.length}
							<p id="tpl-unknown" role="status" class="mt-1 text-sm font-medium text-[#b45309]">
								Unknown placeholder{tplUnknown.length > 1 ? 's' : ''}: {tplUnknown.join(', ')}. Check the spelling, or it's sent as typed.
							</p>
						{/if}
					</div>
				</div>
				<section aria-labelledby="tpl-preview-heading" class="grid content-start gap-3">
					<h3 id="tpl-preview-heading" class="text-sm font-semibold text-slate">Preview for {tplValues.business_name}</h3>
					<p class="text-[0.9375rem] text-charcoal"><span class="font-semibold text-slate">Subject</span> {tplPreview.subject.text}</p>
					<div class="rounded-lg border border-border bg-cloud p-4 text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-charcoal">{tplPreview.body.text}</div>
				</section>
			</div>
			<Dialog.Footer class="gap-2 sm:items-center sm:justify-between [&_button]:whitespace-nowrap">
				<div class="flex flex-col-reverse gap-2 sm:flex-row">
					{#if tplId && templates.length > 1}
						<button type="button" class={btn.danger} disabled={tplBusy} onclick={deleteTemplate}><Trash2 class="size-4" aria-hidden="true" />Delete</button>
					{/if}
					{#if tplId === REQUEST_ID}
						<button type="button" class={btn.secondary} disabled={tplIsDefault} onclick={() => ((tplSubject = DEFAULT_TEMPLATE.subject), (tplBody = DEFAULT_TEMPLATE.body))}>Reset to default</button>
					{/if}
				</div>
				<div class="flex flex-col-reverse gap-2 sm:flex-row">
					<button type="button" class={btn.secondary} onclick={cancelTemplateEdit}>Cancel</button>
					<button type="button" class={btn.primary} disabled={!data.settingsReady || tplBusy || !tplDirty} aria-busy={tplBusy} onclick={saveTemplate}>{tplBusy ? 'Saving…' : 'Save template'}</button>
				</div>
			</Dialog.Footer>
		{:else}
			<div class="flex items-end gap-2">
				<SelectField id="email-template" label="Template" size="sm" options={templateOptions} value={chosen.id} onchange={(v) => (chosenId = v)} class="min-w-0 flex-1 sm:max-w-sm" />
				<button type="button" id="tpl-edit" class={cn(btn.secondary, 'size-10 shrink-0 px-0')} aria-label="Edit template" title="Edit template" onclick={startTemplateEdit}>
					<Pencil class="size-4" aria-hidden="true" />
				</button>
				<button type="button" id="tpl-new" class={cn(btn.secondary, 'size-10 shrink-0 px-0')} aria-label="New template" title="New template" onclick={startNewTemplate}>
					<Plus class="size-4" aria-hidden="true" />
				</button>
			</div>
			<!-- From 640px: label, value, action, with the action column as wide as the "Copied" chip so
			     nothing shifts when it appears. Narrower, each label sits above its value. -->
			<dl class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-[0.9375rem] sm:grid-cols-[auto_minmax(0,1fr)_5.5rem]">
				<dt class="col-span-full font-semibold text-slate sm:col-span-1">To</dt>
				{#if requestEmail.to}
					<dd class="min-w-0 break-all text-charcoal">{requestEmail.to}</dd>
					<dd class="flex justify-end">{@render copyAction('to', requestEmail.to, 'Copy email address', 'Email address copied')}</dd>
				{:else}
					<dd class="col-span-2 py-1.5 text-slate">No email saved. Send it another way.</dd>
				{/if}
				<dt class="col-span-full mt-1 font-semibold text-slate sm:col-span-1 sm:mt-0">Subject</dt>
				<dd class="min-w-0 text-charcoal">{requestEmail.subject}</dd>
				<dd class="flex justify-end">{@render copyAction('subject', requestEmail.subject, 'Copy subject', 'Subject copied')}</dd>
			</dl>
			<!-- The copy button sits outside the scrolling text, so it stays at the top right. -->
			<div class="relative grid min-h-0">
				<div
					bind:this={requestBody}
					role="region"
					aria-label="Email text"
					tabindex="0"
					class="min-h-0 overflow-y-auto rounded-lg border border-border bg-cloud p-4 pr-16 text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-charcoal focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
				>{requestEmail.body}</div>
				<div class="absolute top-2 right-3">
					{@render copyAction('body', requestEmail.body, 'Copy message', 'Message copied', 'border border-border bg-white shadow-[0_1px_2px_rgb(27_42_65/0.06)] hover:bg-white')}
				</div>
			</div>
			<p class="sr-only" aria-live="polite">{copiedNote}</p>
			<Dialog.Footer class="gap-2 sm:justify-end">
				<Dialog.Close class={btn.secondary}>Close</Dialog.Close>
			</Dialog.Footer>
		{/if}
	</Dialog.Content>
</Dialog.Root>
