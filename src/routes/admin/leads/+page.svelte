<script>
	import Search from '@lucide/svelte/icons/search';
	import Inbox from '@lucide/svelte/icons/inbox';
	import SearchX from '@lucide/svelte/icons/search-x';
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import StatusBadge from '$lib/components/admin/status-badge.svelte';
	import EmptyState from '$lib/components/admin/empty-state.svelte';
	import LeadPanel from '$lib/components/admin/lead-panel.svelte';
	import Kbd from '$lib/components/admin/kbd.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { LEAD_STATUSES, NOW, OPEN_STATUSES } from '$lib/admin/sample-data.js';
	import { age, serviceLabel } from '$lib/admin/format.js';
	import { isTyping, withParams } from '$lib/admin/url.js';
	import { btn, countClass, input, surface, table, tabClass } from '$lib/admin/ui.js';
	import { regions } from '$lib/data/regions.js';
	import { services } from '$lib/data/services.js';
	import { cn, plural } from '$lib/utils.js';

	const HOUR = 3_600_000;
	const MONTH_START = Date.UTC(new Date(NOW).getUTCFullYear(), new Date(NOW).getUTCMonth(), 1);
	const params = $derived(page.url.searchParams);
	const status = $derived(params.get('status') ?? 'open');
	const region = $derived(params.get('region') ?? '');
	const service = $derived(params.get('service') ?? '');
	const town = $derived(params.get('town') ?? '');
	const listingId = $derived(params.get('listing') ?? '');
	const since = $derived(params.get('since') ?? '');
	const openId = $derived(params.get('lead') ?? '');

	// Search is typed locally and written to the URL after a pause.
	let q = $state(page.url.searchParams.get('q') ?? '');
	let qTimer;
	function onsearch() {
		clearTimeout(qTimer);
		qTimer = setTimeout(() => set({ q: q.trim() }), 300);
	}

	const TABS = [
		{ id: 'open', label: 'Open', test: (l) => OPEN_STATUSES.includes(l.status) },
		{ id: 'overdue', label: 'Overdue', test: (l) => crm.isOverdue(l) },
		{ id: 'won-month', label: 'Won this month', test: (l) => l.status === 'won' && l.events.some((e) => e.to === 'won' && Date.parse(e.at) >= MONTH_START) },
		...LEAD_STATUSES.map((s) => ({ id: s.id, label: s.label, test: (l) => l.status === s.id })),
		{ id: 'all', label: 'All', test: (l) => l.status !== 'spam' }
	];

	const SINCE = { day: 24, week: 7 * 24, month: 30 * 24 };
	const sinceOptions = [
		{ value: '', label: 'Any time' },
		{ value: 'day', label: 'Last 24 hours' },
		{ value: 'week', label: 'Last 7 days' },
		{ value: 'month', label: 'Last 30 days' }
	];
	const regionOptions = [{ value: '', label: 'All regions' }, ...regions.map((r) => ({ value: r.slug, label: r.name }))];
	const serviceOptions = [{ value: '', label: 'All services' }, ...services.map((s) => ({ value: s.slug, label: s.label, icon: s.icon }))];
	const townOptions = $derived.by(() => {
		const names = region
			? (regions.find((r) => r.slug === region)?.towns.map((t) => t.name) ?? [])
			: [...new Set(crm.leads.map((l) => l.town))].sort((a, b) => a.localeCompare(b));
		return [{ value: '', label: region ? 'All towns in the region' : 'All towns' }, ...names.map((n) => ({ value: n, label: n }))];
	});
	const listingOptions = $derived([
		{ value: '', label: 'All listings' },
		...[...crm.listings].sort((a, b) => a.name.localeCompare(b.name)).map((l) => ({ value: String(l.id), label: l.name, hint: l.city }))
	]);

	/** Every filter except status: the tabs count against these. */
	const scoped = $derived.by(() => {
		const term = (params.get('q') ?? '').toLowerCase();
		return crm.leads.filter((l) => {
			if (region && l.region !== region) return false;
			if (service && l.service !== service) return false;
			if (town && l.town !== town) return false;
			if (listingId && String(l.listingId) !== listingId) return false;
			if (since && NOW - Date.parse(l.createdAt) > SINCE[since] * HOUR) return false;
			if (term) {
				const listing = crm.listing(l.listingId);
				const hay = `${l.id} ${l.name} ${l.email} ${l.title} ${l.town} ${listing?.name ?? ''}`.toLowerCase();
				if (!hay.includes(term)) return false;
			}
			return true;
		});
	});
	const tab = $derived(TABS.find((t) => t.id === status) ?? TABS[0]);
	const rows = $derived(scoped.filter(tab.test));
	const counts = $derived(Object.fromEntries(TABS.map((t) => [t.id, scoped.filter(t.test).length])));
	const filtered = $derived(Boolean(region || service || town || listingId || since || params.get('q')));
	const activeFilters = $derived([region, service, town, listingId, since].filter(Boolean).length);
	let filtersOpen = $state(false);
	const lead = $derived(openId ? crm.lead(openId) : null);

	function set(patch, opts = {}) {
		return goto(withParams(page.url, patch), { replaceState: true, noScroll: true, keepFocus: true, ...opts });
	}

	function clearFilters() {
		q = '';
		set({ q: null, region: null, town: null, service: null, listing: null, since: null });
	}

	async function closePanel() {
		const id = openId;
		await set({ lead: null });
		await tick();
		document.getElementById(`lead-row-${id}`)?.focus();
	}

	/** Change status, then open the next lead in this view (the triage loop). */
	function changeStatus(next) {
		if (!lead) return;
		const index = rows.findIndex((l) => l.id === lead.id);
		if (!crm.setLeadStatus(lead.id, next)) return;
		const after = rows; // recomputed: the lead may have left this view
		const stays = after.some((l) => l.id === lead.id);
		const target = after[stays ? index + 1 : index] ?? null;
		set({ lead: target?.id ?? null }, { keepFocus: false });
		if (!target) tick().then(() => document.getElementById('leads-heading')?.focus());
	}

	// Arrow keys move between rows; Enter follows the row's link.
	function onrowkey(e, i) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		const next = rows[i + (e.key === 'ArrowDown' ? 1 : -1)];
		if (next) document.getElementById(`lead-row-${next.id}`)?.focus();
	}

	function onkeydown(e) {
		if (!lead || isTyping(e)) return;
		const s = LEAD_STATUSES.find((x) => x.key === e.key);
		if (s && lead.status !== 'spam') {
			e.preventDefault();
			changeStatus(s.id);
		} else if (e.key === 'Escape' && !e.defaultPrevented) {
			e.preventDefault();
			closePanel();
		}
	}
</script>

<svelte:head><title>Leads | FindProCleaners CRM</title></svelte:head>
<svelte:window {onkeydown} />

<div class={cn('min-h-[calc(100dvh-4rem)]', lead && 'xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(24rem,30rem)]')}>
	<div class="@container min-w-0 px-4 py-6 sm:px-6 lg:py-8">
		<PageHead title="Leads">
			{plural(rows.length, 'lead')} in this view.
			<span class="hidden lg:inline">
				Use <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move, <Kbd>Enter</Kbd> to open.
			</span>
		</PageHead>

		<nav aria-label="Lead views" class="-mx-1 mt-5 flex gap-1 overflow-x-auto px-1 pb-1">
			{#each TABS as t (t.id)}
				{@const on = t.id === tab.id}
				<a
					href={withParams(page.url, { status: t.id === 'open' ? null : t.id, lead: null })}
					data-sveltekit-replacestate
					data-sveltekit-noscroll
					aria-current={on ? 'page' : undefined}
					class={tabClass(on)}
				>
					{t.label}
					<span class={countClass(on)}>{counts[t.id]}</span>
				</a>
			{/each}
		</nav>

		<!-- Filters sit inline on a wide list. On a narrow list, or while a lead is
		     open beside it, they fold behind a button so the table starts sooner. -->
		<div class={cn('mt-4 grid gap-3', lead ? '@xl:grid-cols-[minmax(0,1fr)_auto] @xl:items-end' : '@2xl:grid-cols-3 @6xl:grid-cols-[minmax(14rem,1.4fr)_repeat(5,minmax(0,1fr))]')}>
			<div class={lead ? '' : '@2xl:col-span-3 @6xl:col-span-1'}>
				<label for="leads-q" class="mb-1 block text-sm font-semibold text-navy">Search</label>
				<div class="relative">
					<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate" aria-hidden="true" />
					<input id="leads-q" type="search" bind:value={q} oninput={onsearch} placeholder="Customer, lead number or listing" class={cn(input, 'pl-9')} />
				</div>
			</div>
			<button type="button" class={cn(btn.secondary, 'justify-between', !lead && '@2xl:hidden')} aria-expanded={filtersOpen} aria-controls="leads-filters" onclick={() => (filtersOpen = !filtersOpen)}>
				<span class="flex items-center gap-2"><SlidersHorizontal class="size-4" aria-hidden="true" />Filters{#if activeFilters} ({activeFilters} on){/if}</span>
				<ChevronDown class={cn('size-4 transition-transform', filtersOpen && 'rotate-180')} aria-hidden="true" />
			</button>
			<div id="leads-filters" class={cn(filtersOpen ? 'grid' : 'hidden', 'gap-3', lead ? '@xl:col-span-2 @xl:grid-cols-2' : '@2xl:contents')}>
			<SelectField id="leads-listing" label="Listing" size="sm" options={listingOptions} value={listingId} onchange={(v) => set({ listing: v, lead: null })} />
			<SelectField id="leads-region" label="Region" size="sm" options={regionOptions} value={region} onchange={(v) => set({ region: v, town: null, lead: null })} />
			<SelectField id="leads-town" label="Town" size="sm" options={townOptions} value={town} onchange={(v) => set({ town: v, lead: null })} />
			<SelectField id="leads-service" label="Service" size="sm" options={serviceOptions} value={service} onchange={(v) => set({ service: v, lead: null })} />
			<SelectField id="leads-since" label="Sent" size="sm" options={sinceOptions} value={since} onchange={(v) => set({ since: v, lead: null })} />
			</div>
		</div>
		{#if filtered}
			<button type="button" class={cn(btn.ghost, 'mt-2 -ml-3 h-9 text-sm')} onclick={clearFilters}>Clear filters</button>
		{/if}

		<h2 id="leads-heading" tabindex="-1" class="sr-only">{tab.label} leads</h2>
		<div class={cn(surface, 'mt-4 overflow-hidden')}>
			{#if rows.length}
				<div class={table.wrap}>
					<table class={table.table}>
						<thead>
							<tr>
								<th scope="col" class={cn(table.th, 'w-px')}>Status</th>
								<th scope="col" class={cn(table.th, 'w-full')}>Job</th>
								<th scope="col" class={cn(table.th, 'hidden @xl:table-cell')}>Listing</th>
								<th scope="col" class={cn(table.th, 'hidden @4xl:table-cell')}>Town</th>
								<th scope="col" class={cn(table.th, 'hidden @5xl:table-cell')}>Service</th>
								<th scope="col" class={cn(table.th, 'text-right')}>Age</th>
								<th scope="col" class={cn(table.th, 'hidden text-right @3xl:table-cell')}>Last activity</th>
							</tr>
						</thead>
						<tbody>
							{#each rows as l, i (l.id)}
								{@const listing = crm.listing(l.listingId)}
								{@const overdue = crm.isOverdue(l)}
								{@const selected = l.id === openId}
								<!-- Pointer convenience only: the row's link is the keyboard and screen reader target. -->
								<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
								<tr class={cn(table.row, selected && table.selected)} onclick={(e) => e.target.closest('a') || document.getElementById(`lead-row-${l.id}`)?.click()}>
									<td class={table.td}>
										<div class="flex flex-col items-start gap-1">
											<StatusBadge status={l.status} />
										</div>
									</td>
									<td class={cn(table.td, 'max-w-0 py-2.5')}>
										<a
											id="lead-row-{l.id}"
											href={withParams(page.url, { lead: l.id })}
											data-sveltekit-noscroll
											data-sveltekit-keepfocus
											aria-current={selected ? 'true' : undefined}
											onkeydown={(e) => onrowkey(e, i)}
											class="block truncate rounded font-semibold text-navy underline-offset-3 group-hover:underline focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
										>
											{l.title}
										</a>
										<span class="block truncate text-sm text-slate">{l.name}<span class="@xl:hidden">, {listing?.name}</span></span>
									</td>
									<td class={cn(table.td, 'hidden @xl:table-cell')}>
										<span class="block max-w-[11rem] truncate @5xl:max-w-[15rem]">{listing?.name}</span>
									</td>
									<td class={cn(table.td, 'hidden whitespace-nowrap @4xl:table-cell')}>{l.town}</td>
									<td class={cn(table.td, 'hidden whitespace-nowrap @5xl:table-cell')}>{serviceLabel(l.service)}</td>
									<td class={cn(table.td, 'text-right whitespace-nowrap')}>
										{#if overdue}
											<span class="inline-flex flex-col items-end leading-tight">
												<span class="font-semibold text-[#854d0e]">{age(l.createdAt)}</span>
												<span class="text-xs font-semibold text-[#854d0e]">Overdue</span>
											</span>
										{:else}
											{age(l.createdAt)}
										{/if}
									</td>
									<td class={cn(table.td, 'hidden text-right whitespace-nowrap text-slate @3xl:table-cell')}>{age(l.updatedAt)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else if filtered}
				<EmptyState icon={SearchX} title="No leads match these filters">
					Try another region or service, or clear the filters to see every {tab.label.toLowerCase()} lead.
					{#snippet action()}<button type="button" class={btn.secondary} onclick={clearFilters}>Clear filters</button>{/snippet}
				</EmptyState>
			{:else if tab.id === 'new' || tab.id === 'open'}
				<EmptyState icon={Inbox} title="No new leads">Overdue leads will show here after 48 hours.</EmptyState>
			{:else if tab.id === 'overdue'}
				<EmptyState icon={Inbox} title="Nothing overdue">Every lead has been picked up within 48 hours.</EmptyState>
			{:else}
				<EmptyState icon={Inbox} title="No {tab.label.toLowerCase()} leads yet">Leads move here when their status changes.</EmptyState>
			{/if}
		</div>
	</div>

	{#if lead}
		{#key lead.id}
			<LeadPanel {lead} onclose={closePanel} onstatus={changeStatus} />
		{/key}
	{/if}
</div>
