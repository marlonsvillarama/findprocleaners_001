<script>
	/**
	 * Every business in one table, filtered by outreach Status (To contact,
	 * Contacted, Details in, Not listing) and, separately, whether the listing
	 * is On the site (the Live switch). Click a row to open its page
	 * (/admin/listings/[id], carrying the filters). Tick rows to change their
	 * status together, or to put them live or take them off the site. Listings
	 * added before Intake (no outreach entry) show under All statuses and keep
	 * their own Show and Hide buttons.
	 */
	import Inbox from '@lucide/svelte/icons/inbox';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';
	import SearchX from '@lucide/svelte/icons/search-x';
	import KeyRound from '@lucide/svelte/icons/key-round';
	import DatabaseZap from '@lucide/svelte/icons/database-zap';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import { SvelteSet } from 'svelte/reactivity';
	import { deserialize, enhance } from '$app/forms';
	import { afterNavigate, goto, invalidateAll, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import EmptyState from '$lib/components/admin/empty-state.svelte';
	import StatusBadge from '$lib/components/admin/status-badge.svelte';
	import Kbd from '$lib/components/admin/kbd.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { SITE_FILTERS, STATUSES, TABS, isLive, tabOf } from '$lib/admin/intake-rules.js';
	import { withParams } from '$lib/admin/url.js';
	import { byName, draftText, listingRegionOf, listQuery, regionKeyOf, regionsOf, siteKeyOf, statusKeyOf } from '$lib/admin/listing-filter.js';
	import { regions } from '$lib/data/regions.js';
	import { btn, input, surface, table } from '$lib/admin/ui.js';
	import { formatPhone } from '$lib/data/nz-phone.js';
	import { cn, listingHref, plural } from '$lib/utils.js';

	let { data } = $props();

	const BADGE = { new: 'new', reviewing: 'new', contacted: 'contacted', details_in: 'quoted', approved: 'quoted', rejected: 'closed', opted_out: 'rejected' };
	const EMPTY = {
		new: ['Nobody waiting to be contacted', 'Businesses you add in Intake land here.'],
		contacted: ['Nobody contacted yet', 'Businesses move here when you mark them as contacted.'],
		details_in: ['No details in yet', 'When a business sends its details, mark them received and they wait here.'],
		closed: ['Nobody here', 'Businesses that aren’t listing, or asked not to be, are kept here so they aren’t added twice.']
	};
	/** Statuses a bulk change can set (Not listing also takes live ones off the site). Opting out stays on the business page. */
	const BULK = [
		{ value: 'new', label: 'To contact' },
		{ value: 'contacted', label: 'Contacted' },
		{ value: 'details_in', label: 'Details in' },
		{ value: 'rejected', label: 'Not listing' }
	];

	const params = $derived(page.url.searchParams);
	/** The Status filter: a tab key, or 'all'. Older ?tab= links still filter. */
	const statusKey = $derived(statusKeyOf(params));
	const statusName = $derived(TABS.find((t) => t.key === statusKey)?.label ?? 'All statuses');
	const inFilter = (tab) => statusKey === 'all' || tab === statusKey;
	/** The On the site filter: 'any', 'live' or 'off'. */
	const siteKey = $derived(siteKeyOf(params));
	const inSite = (live) => siteKey === 'any' || (siteKey === 'live') === live;
	/** The Region filter: 'all' or a region slug. A business in several regions shows under each. */
	const regionKey = $derived(regionKeyOf(params));
	const inRegion = (slugs) => regionKey === 'all' || slugs.includes(regionKey);
	const regionName = $derived(regions.find((r) => r.slug === regionKey)?.name ?? '');
	const drafts = $derived(data.drafts ?? []);
	const activeById = $derived(new Map((data.listings ?? []).map((l) => [l.id, l.is_active])));
	/** Listings with no intake entry (added before Intake). */
	const legacy = $derived((data.listings ?? []).filter((l) => !l.draft));
	const tabFor = (d) => tabOf(d);
	const liveOf = (d) => isLive(d, activeById.get(d.listing_id));

	let q = $state(page.url.searchParams.get('q') ?? '');
	let qTimer;
	function onsearch() {
		clearTimeout(qTimer);
		qTimer = setTimeout(() => set({ q: q.trim() || null }), 250);
	}
	const term = $derived((params.get('q') ?? '').toLowerCase());
	const matches = (text) => !term || text.toLowerCase().includes(term);
	/** The filter, carried to each business page so Previous and Next walk this list. */
	const query = $derived(listQuery(params));

	const counts = $derived(Object.fromEntries(TABS.map((t) => [t.key, drafts.filter((d) => tabFor(d) === t.key).length])));
	const total = $derived(drafts.length + legacy.length);
	const liveCount = $derived(drafts.filter(liveOf).length + legacy.filter((l) => l.is_active).length);
	// Sorted by name, A to Z (case and macrons ignored, numbers in order): byName.
	const rows = $derived(drafts.filter((d) => inFilter(tabFor(d)) && inRegion(regionsOf(d)) && inSite(liveOf(d)) && matches(draftText(d))).sort(byName));
	// Older listings have no outreach status: they show under All statuses only.
	const legacyRows = $derived(
		legacy.filter((l) => statusKey === 'all' && inRegion([listingRegionOf(l)].filter(Boolean)) && inSite(l.is_active) && matches(`${l.name} ${l.city ?? ''} ${l.phone_1 ?? ''} ${l.email_1 ?? ''}`)).sort(byName)
	);
	/** One table: businesses and older listings together, by name. */
	const allRows = $derived([...rows.map((d) => ({ d, name: d.name })), ...legacyRows.map((l) => ({ l, name: l.name }))].sort(byName));
	const filterOptions = $derived([
		{ value: 'all', label: 'All statuses', hint: String(total) },
		...TABS.map((t) => ({ value: t.key, label: t.label, hint: String(counts[t.key]) }))
	]);
	const siteOptions = $derived([
		{ value: 'any', label: 'Live or not', hint: String(total) },
		...SITE_FILTERS.map((f) => ({ value: f.key, label: f.label, hint: String(f.key === 'live' ? liveCount : total - liveCount) }))
	]);
	// Counts per region, over every business (as the Status counts are).
	const regionCounts = $derived.by(() => {
		const n = new Map();
		const add = (slug) => n.set(slug, (n.get(slug) ?? 0) + 1);
		for (const d of drafts) for (const slug of new Set(regionsOf(d))) add(slug);
		for (const l of legacy) {
			const slug = listingRegionOf(l);
			if (slug) add(slug);
		}
		return n;
	});
	const regionOptions = $derived([
		{ value: 'all', label: 'All regions', hint: String(total) },
		...regions.map((r) => ({ value: r.slug, label: r.name, hint: String(regionCounts.get(r.slug) ?? 0) }))
	]);
	const siteName = $derived(SITE_FILTERS.find((f) => f.key === siteKey)?.label ?? '');

	/** The outreach status as shown in the table; the Live pill sits beside it. */
	const statusLabel = (d) => STATUSES[d.status]?.label ?? 'To contact';
	const statusTone = (d) => BADGE[d.status] ?? 'new';

	// Bulk changes: every business except opted-out and older listings.
	const selectable = (d) => ['new', 'reviewing', 'contacted', 'details_in', 'approved', 'rejected'].includes(d.status);
	const picked = new SvelteSet();
	const eligible = $derived(rows.filter(selectable));
	const allPicked = $derived(eligible.length > 0 && eligible.every((d) => picked.has(d.id)));
	const somePicked = $derived(!allPicked && eligible.some((d) => picked.has(d.id)));
	let headBox = $state();
	$effect(() => {
		if (headBox) headBox.indeterminate = somePicked;
	});
	// Keep the selection to rows on screen (the filter or search changed).
	$effect(() => {
		const visible = new Set(eligible.map((d) => d.id));
		for (const id of [...picked]) if (!visible.has(id)) picked.delete(id);
	});
	// Back from a business page: put focus on its row, then drop ?from=.
	afterNavigate(() => {
		const from = page.url.searchParams.get('from');
		if (!from) return;
		const row = document.getElementById(`draft-row-${from}`);
		row?.focus({ preventScroll: true });
		row?.scrollIntoView({ block: 'nearest' });
		replaceState(withParams(page.url, { from: null }), {});
	});
	function toggleAll() {
		if (allPicked) picked.clear();
		else for (const d of eligible) picked.add(d.id);
	}
	let bulkStatus = $state('contacted');
	let bulkBusy = $state(false);

	async function postMany(ids, status) {
		const fd = new FormData();
		for (const id of ids) fd.append('ids', String(id));
		fd.set('status', status);
		const res = await fetch('?/statusMany', { method: 'POST', body: fd, headers: { 'x-sveltekit-action': 'true' } });
		const result = deserialize(await res.text());
		return result.type === 'success' ? result.data : { updated: [], offline: [], failed: ids.map((id) => ({ id, name: '', reason: '' })) };
	}

	/** The Live switch for many: { updated, changed, failed }. */
	async function postLive(ids, on) {
		const fd = new FormData();
		for (const id of ids) fd.append('ids', String(id));
		fd.set('on', on ? '1' : '0');
		const res = await fetch('?/liveMany', { method: 'POST', body: fd, headers: { 'x-sveltekit-action': 'true' } });
		const result = deserialize(await res.text());
		return result.type === 'success' ? result.data : { updated: [], changed: [], failed: ids.map((id) => ({ id, name: '', reason: '' })) };
	}

	/** "1 still needs details: Golf (at least one service)" for one or two; a count beyond that. */
	function notReady(failed) {
		const why = (f) => f.reason.replace(/^Still needed:\s*/i, '').replace(/\.$/, '');
		if (failed.length > 2) return `${failed.length} still need details; open them to finish`;
		return `${failed.length} still ${failed.length === 1 ? 'needs' : 'need'} details: ${failed.map((f) => `${f.name} (${why(f)})`).join(', ')}`;
	}

	async function applyBulk() {
		const chosen = drafts.filter((d) => picked.has(d.id));
		if (!chosen.length || bulkBusy) return;
		bulkBusy = 'status';
		// What each one was, for Undo ("reviewing" goes back to To contact, as the number keys do).
		const before = new Map(chosen.map((d) => [d.id, d.status === 'reviewing' ? 'new' : d.status]));
		const status = bulkStatus;
		const { updated, offline = [], failed } = await postMany([...before.keys()], status);
		bulkBusy = false;
		await invalidateAll();
		picked.clear();
		const label = STATUSES[status].label;
		if (!updated.length) return crm.notify('Could not change the status. Try again.');
		const head = `${plural(updated.length, 'business', 'businesses')}: ${label}${offline.length ? `. ${offline.length} taken off the site` : ''}`;
		const message = !failed.length ? head : `${updated.length} updated, ${failed.length} could not be changed`;
		crm.notify(message, {
			undo: async () => {
				const groups = new Map();
				for (const id of updated) {
					const prev = before.get(id);
					if (prev === status) continue;
					groups.set(prev, [...(groups.get(prev) ?? []), id]);
				}
				for (const [prev, ids] of groups) await postMany(ids, prev);
				// Not listing took some off the site: put those back on.
				if (offline.length) await postLive(offline, true);
				await invalidateAll();
				crm.notify(`Status change undone for ${plural(updated.length, 'business', 'businesses')}`);
			}
		});
	}

	/** Put the ticked businesses live, or take them off the site. Status doesn't change. */
	async function applyLive(on) {
		const ids = drafts.filter((d) => picked.has(d.id)).map((d) => d.id);
		if (!ids.length || bulkBusy) return;
		bulkBusy = on ? 'live' : 'off';
		const { updated, changed = [], failed } = await postLive(ids, on);
		bulkBusy = false;
		await invalidateAll();
		picked.clear();
		if (!updated.length) return crm.notify(on && failed.length ? `Nothing put live. ${notReady(failed)}.` : 'Could not change that. Try again.');
		const head = on ? `${plural(updated.length, 'business', 'businesses')} live` : `${plural(updated.length, 'business', 'businesses')} taken off the site`;
		crm.notify(failed.length ? (on ? `${updated.length} live. ${notReady(failed)}.` : `${head}, ${failed.length} could not be changed`) : head, {
			undo: changed.length
				? async () => {
						await postLive(changed, !on);
						await invalidateAll();
						crm.notify(on ? `Taken off the site again: ${plural(changed.length, 'business', 'businesses')}` : `Live again: ${plural(changed.length, 'business', 'businesses')}`);
					}
				: null
		});
	}

	function set(patch, opts = {}) {
		return goto(withParams(page.url, patch), { replaceState: true, noScroll: true, keepFocus: true, ...opts });
	}

	function clearSearch() {
		q = '';
		set({ q: null });
		document.getElementById('listings-q')?.focus();
	}

	function onrowkey(e, i) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		const next = rows[i + (e.key === 'ArrowDown' ? 1 : -1)];
		if (next) document.getElementById(`draft-row-${next.id}`)?.focus();
	}

	function onkeydown(e) {
		if (e.key === 'Escape' && picked.size && !e.defaultPrevented) picked.clear();
	}

	const check = 'size-4 cursor-pointer rounded border-input accent-teal align-middle disabled:cursor-not-allowed disabled:opacity-35';

	// Show or hide a listing that has no intake entry.
	let busy = $state(null);
	function toggleLegacy(l) {
		return () => {
			busy = l.id;
			return async ({ result, update }) => {
				busy = null;
				await update({ reset: false });
				if (result.type === 'success') crm.notify(l.is_active ? `${l.name} is off the site` : `${l.name} is live on the site`);
				else if (result.type === 'failure') crm.notify(`${l.name}: ${result.data?.errors?.form ?? 'That didn’t work. Try again.'}`);
			};
		};
	}
</script>

<!-- Phone on the first line (plus how many town numbers), email on the second. -->
{#snippet contact(phone, more, email)}
	{@const link = 'rounded underline-offset-3 hover:underline focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none'}
	<div class="grid w-max max-w-[10rem] text-sm leading-snug @lg:max-w-[18rem]">
		<span class="truncate whitespace-nowrap">
			{#if phone}
				<a href="tel:{phone.replace(/[^\d+]/g, '')}" class={cn(link, 'text-[0.9375rem] text-navy')}>{phone}</a>
				{#if more > 0}<span class="text-slate">+{more}<span class="sr-only"> more {more === 1 ? 'number' : 'numbers'}</span></span>{/if}
			{:else}
				<span class="text-slate">No phone</span>
			{/if}
		</span>
		<span class="truncate">
			{#if email}<a href="mailto:{email}" class={cn(link, 'text-slate hover:text-navy')}>{email}</a>{:else}<span class="text-slate">No email</span>{/if}
		</span>
	</div>
{/snippet}

<!-- Show / Hide for a listing added before Intake. -->
{#snippet legacyActions(l, align = '')}
	<div class={cn('flex items-center gap-1', align)}>
		{#if l.is_active}
			<a href={listingHref(l)} target="_blank" rel="noopener" class={cn(btn.ghost, 'h-8 px-2.5 text-sm')}>
				<ExternalLink class="size-4" aria-hidden="true" /><span class="sr-only @lg:not-sr-only">View</span><span class="sr-only"> {l.name} on the site (opens in a new tab)</span>
			</a>
		{/if}
		<form method="POST" action={l.is_active ? '?/listingHide' : '?/listingShow'} use:enhance={toggleLegacy(l)}>
			<input type="hidden" name="id" value={l.id} />
			<button type="submit" class={cn(btn.secondary, 'h-8 px-3 text-sm')} disabled={busy === l.id}>
				{l.is_active ? 'Hide' : 'Show on site'}<span class="sr-only">: {l.name}</span>
			</button>
		</form>
	</div>
{/snippet}

<svelte:head><title>Listings | FindProCleaners CRM</title></svelte:head>
<svelte:window {onkeydown} />

<div class="min-h-[calc(100dvh-4rem)]">
	<div class="@container min-w-0 px-4 py-6 sm:px-6 lg:py-8">
		<PageHead title="Listings">
			Every business you’ve added, from first contact to live.
			{#snippet actions()}
				<a href="/admin/intake" class={btn.primary}><Plus class="size-4" aria-hidden="true" strokeWidth={2.5} />Add a business</a>
			{/snippet}
		</PageHead>

		{#if data.setup === 'key'}
			<div class={cn(surface, 'mt-5')}>
				<EmptyState icon={KeyRound} title="Add the database key to start">
					Put your Supabase service-role key on the <code class="rounded bg-cloud px-1 text-[0.9em]">SUPABASE_SERVICE_ROLE_KEY=</code> line in
					<code class="rounded bg-cloud px-1 text-[0.9em]">.env</code>, then restart <code class="rounded bg-cloud px-1 text-[0.9em]">npm run dev</code>.
				</EmptyState>
			</div>
		{:else if data.setup === 'migration'}
			<div class={cn(surface, 'mt-5')}>
				<EmptyState icon={DatabaseZap} title="One database update to run first">{data.message}</EmptyState>
			</div>
		{:else}
			<div class="mt-5 flex min-h-11 flex-wrap items-center justify-between gap-3">
				{#if picked.size}
					<div class="flex flex-wrap items-center gap-3" role="group" aria-label="Change the selected businesses">
						<p class="text-[0.95rem] font-semibold text-navy" aria-live="polite">{picked.size} selected</p>
						<SelectField id="bulk-status" label="Change status to" variant="inline" size="sm" options={BULK} bind:value={bulkStatus} />
						<button type="button" class={btn.primary} onclick={applyBulk} disabled={!!bulkBusy}>{bulkBusy === 'status' ? 'Updating…' : 'Update status'}</button>
						<span class="hidden h-6 w-px bg-border sm:block" aria-hidden="true"></span>
						<button type="button" class={btn.secondary} onclick={() => applyLive(true)} disabled={!!bulkBusy}>{bulkBusy === 'live' ? 'Putting live…' : 'Put live'}</button>
						<button type="button" class={btn.secondary} onclick={() => applyLive(false)} disabled={!!bulkBusy}>{bulkBusy === 'off' ? 'Taking off…' : 'Take off the site'}</button>
						<button type="button" class={btn.ghost} onclick={() => picked.clear()}>Clear selection</button>
					</div>
				{:else}
					<p class="text-[0.95rem] text-slate" aria-live="polite">{plural(allRows.length, 'business', 'businesses')}</p>
				{/if}
				<div class="flex w-full flex-wrap items-center gap-3 @3xl:w-auto">
					<SelectField
						id="listings-status"
						label="Status"
						variant="inline"
						size="sm"
						options={filterOptions}
						value={statusKey}
						onchange={(v) => set({ status: v === 'all' ? null : v, tab: null, id: null })}
					/>
					<SelectField id="listings-region" label="Region" variant="inline" size="sm" options={regionOptions} value={regionKey} onchange={(v) => set({ region: v === 'all' ? null : v, id: null })} />
					<SelectField id="listings-site" label="On the site" variant="inline" size="sm" options={siteOptions} value={siteKey} onchange={(v) => set({ site: v === 'any' ? null : v, id: null })} />
					<div class="min-w-0 flex-1 @3xl:w-72 @3xl:flex-none">
						<label for="listings-q" class="sr-only">Search businesses</label>
						<div class="relative">
							<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate" aria-hidden="true" />
							<input id="listings-q" type="search" bind:value={q} oninput={onsearch} placeholder="Name, phone, town or email" class={cn(input, 'pl-9')} />
						</div>
					</div>
				</div>
			</div>

			<div class={cn(surface, 'mt-3 overflow-hidden')}>
				{#if allRows.length}
					<div class="@container">
						<table class={table.table}>
							<caption class="sr-only">
								{plural(allRows.length, 'business', 'businesses')}, {statusName}{regionName ? `, ${regionName}` : ''}{siteName ? `, ${siteName}` : ''}. Use the arrow keys to move between rows.
							</caption>
							<thead>
								<tr>
									<th scope="col" class={cn(table.th, 'w-0 px-0 first:pl-2')}>
										<span class="flex size-11 items-center justify-center">
										<input
											bind:this={headBox}
											type="checkbox"
											class={check}
											checked={allPicked}
											disabled={!eligible.length}
											onchange={toggleAll}
											aria-label={allPicked ? 'Clear the selection' : 'Select every business that can change status'}
										/>
										</span>
									</th>
									<th scope="col" class={cn(table.th, 'w-full')}>Business</th>
									<th scope="col" class={cn(table.th, 'hidden @xl:table-cell')}>Status</th>
									<th scope="col" class={table.th}>Contact details</th>
									{#if legacyRows.length}<th scope="col" class={cn(table.th, 'hidden @xl:table-cell')}><span class="sr-only">Actions</span></th>{/if}
								</tr>
							</thead>
							<tbody>
								{#each allRows as item (item.d ? item.d.id : `listing-${item.l.id}`)}
									{#if item.d}
										{@const d = item.d}
										{@const i = rows.indexOf(d)}
										{@const can = selectable(d)}
										{@const townPhones = Object.values(d.area_phones ?? {})}
										<!-- Pointer convenience only: the row's link is the keyboard and screen reader target. -->
										<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
										<tr class={cn(table.row, picked.has(d.id) && 'bg-cloud/70')} onclick={(e) => e.target.closest('a, input, label') || document.getElementById(`draft-row-${d.id}`)?.click()}>
											<td class={cn(table.td, 'p-0 first:pl-2')}>
												<!-- The whole cell toggles the box, so a near miss doesn't open the business. -->
												<label class={cn('flex size-11 items-center justify-center', can ? 'cursor-pointer' : 'cursor-not-allowed')} title={can ? undefined : `${statusLabel(d)}: change it in the business`}>
													<input
														type="checkbox"
														class={check}
														checked={picked.has(d.id)}
														disabled={!can}
														onchange={(e) => (e.currentTarget.checked ? picked.add(d.id) : picked.delete(d.id))}
														aria-label={can ? `Select ${d.name}` : `${d.name}: ${statusLabel(d)}, change it in the business`}
													/>
												</label>
											</td>
											<td class={cn(table.td, 'max-w-0 py-2.5')}>
												<a
													id="draft-row-{d.id}"
													href="/admin/listings/{d.id}{query}"
													onkeydown={(e) => onrowkey(e, i)}
													class="block truncate rounded font-semibold text-navy underline-offset-3 group-hover:underline focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
												>
													{d.name}
												</a>
												<!-- Narrow tables: the status sits under the name instead of its own column. -->
												<span class="mt-1 flex min-w-0 flex-wrap gap-1.5 @xl:hidden">
													<StatusBadge status={statusTone(d)} label={statusLabel(d)} class="h-5 max-w-full truncate text-xs" />
													{#if liveOf(d)}<StatusBadge status="published" label="Live" class="h-5 text-xs" />{/if}
												</span>
											</td>
											<td class={cn(table.td, 'hidden whitespace-nowrap @xl:table-cell')}>
												<span class="inline-flex items-center gap-1.5">
													<StatusBadge status={statusTone(d)} label={statusLabel(d)} class="text-xs" />
													{#if liveOf(d)}<StatusBadge status="published" label="Live" class="text-xs" />{/if}
												</span>
											</td>
											<td class={cn(table.td, 'py-2.5')}>
												{@render contact(d.phone || townPhones[0] || '', townPhones.length - (d.phone ? 0 : townPhones.length ? 1 : 0), d.email)}
											</td>
											{#if legacyRows.length}<td class={cn(table.td, 'hidden @xl:table-cell')}></td>{/if}
										</tr>
									{:else}
										{@const l = item.l}
										<tr>
											<td class={cn(table.td, 'p-0 first:pl-2')}>
												<span class="flex size-11 cursor-not-allowed items-center justify-center" title="Added before Intake: use Show or Hide">
													<input type="checkbox" class={check} disabled aria-label="{l.name}: added before Intake, show or hide it with its buttons" />
												</span>
											</td>
											<td class={cn(table.td, 'max-w-0 py-2.5')}>
												<p class="truncate font-semibold text-navy">{l.name}</p>
												<StatusBadge status={l.is_active ? 'published' : 'closed'} label={l.is_active ? 'Live' : 'Not live'} class="mt-1 h-5 max-w-full truncate text-xs @xl:hidden" />
												<div class="mt-1.5 @xl:hidden">{@render legacyActions(l)}</div>
											</td>
											<td class={cn(table.td, 'hidden whitespace-nowrap @xl:table-cell')}>
												<StatusBadge status={l.is_active ? 'published' : 'closed'} label={l.is_active ? 'Live' : 'Not live'} class="text-xs" />
											</td>
											<td class={cn(table.td, 'py-2.5')}>
												{@render contact(l.phone_1 ? formatPhone(l.phone_1) || l.phone_1 : '', 0, l.email_1)}
											</td>
											<td class={cn(table.td, 'hidden whitespace-nowrap @xl:table-cell')}>
												{@render legacyActions(l, 'justify-end')}
											</td>
										</tr>
									{/if}
								{/each}
							</tbody>
						</table>
					</div>
				{:else if term}
					<EmptyState icon={SearchX} title={statusKey === 'all' ? `Nothing matches “${params.get('q')}”` : `Nothing in ${statusName} matches “${params.get('q')}”`}>
						{statusKey === 'all' ? 'Check the spelling, or search by phone, town or email.' : 'Check the spelling, or choose All statuses.'}
						{#snippet action()}<button type="button" class={btn.secondary} onclick={clearSearch}>Clear search</button>{/snippet}
					</EmptyState>
				{:else if !total}
					<EmptyState icon={Inbox} title="No businesses yet">
						Add the first one in Intake, then work through them here.
						{#snippet action()}<a href="/admin/intake" class={btn.secondary}>Go to Intake</a>{/snippet}
					</EmptyState>
				{:else if regionKey !== 'all' && !regionCounts.get(regionKey)}
					<EmptyState icon={Inbox} title="No businesses in {regionName} yet">
						Add one in Intake, or choose another region.
						{#snippet action()}<button type="button" class={btn.secondary} onclick={() => set({ region: null, id: null })}>Show all regions</button>{/snippet}
					</EmptyState>
				{:else}
					{#if siteKey !== 'any' && (statusKey === 'all' || counts[statusKey])}
						<EmptyState icon={Inbox} title={siteKey === 'live' ? (statusKey === 'all' ? 'Nothing on the site yet' : `Nothing in ${statusName} is on the site`) : `Everything${statusKey === 'all' ? '' : ` in ${statusName}`} is on the site`}>
							{siteKey === 'live' ? 'Switch a listing on from its business page, or tick rows and choose Put live.' : 'Listings you take off the site show here.'}
						</EmptyState>
					{:else}
						<EmptyState icon={Inbox} title={EMPTY[statusKey]?.[0] ?? 'No businesses with this status'}>{EMPTY[statusKey]?.[1] ?? ''}</EmptyState>
					{/if}
				{/if}
			</div>
			{#if rows.length}
				<p class="mt-2 hidden text-sm text-slate lg:block">Use <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move and <Kbd>Enter</Kbd> to open a business.</p>
			{/if}
		{/if}
	</div>

</div>
