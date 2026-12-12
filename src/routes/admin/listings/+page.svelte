<script>
	import Search from '@lucide/svelte/icons/search';
	import SearchX from '@lucide/svelte/icons/search-x';
	import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import StatusBadge from '$lib/components/admin/status-badge.svelte';
	import EmptyState from '$lib/components/admin/empty-state.svelte';
	import ProviderLogo from '$lib/components/provider/provider-logo.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { NOW, PLANS, completeness } from '$lib/admin/sample-data.js';
	import { ago, serviceLabel } from '$lib/admin/format.js';
	import { withParams } from '$lib/admin/url.js';
	import { btn, input, surface, table } from '$lib/admin/ui.js';
	import { regions } from '$lib/data/regions.js';
	import { services } from '$lib/data/services.js';
	import { cn, plural } from '$lib/utils.js';

	const DAY = 24 * 3_600_000;
	const params = $derived(page.url.searchParams);
	const region = $derived(params.get('region') ?? '');
	const service = $derived(params.get('service') ?? '');
	const plan = $derived(params.get('plan') ?? '');
	const show = $derived(params.get('state') ?? '');
	const sort = $derived(params.get('sort') ?? 'name');
	
	let q = $state(page.url.searchParams.get('q') ?? '');
	let qTimer;
	function onsearch() {
		clearTimeout(qTimer);
		qTimer = setTimeout(() => set({ q: q.trim() }), 300);
	}

	function set(patch) {
		return goto(withParams(page.url, patch), { replaceState: true, noScroll: true, keepFocus: true });
	}

	const regionOptions = [{ value: '', label: 'All regions' }, ...regions.map((r) => ({ value: r.slug, label: r.name }))];
	const serviceOptions = [{ value: '', label: 'All services' }, ...services.map((s) => ({ value: s.slug, label: s.label, icon: s.icon }))];
	const planOptions = [{ value: '', label: 'Any plan' }, ...PLANS.map((p) => ({ value: p.id, label: p.label }))];
	const stateOptions = [
		{ value: '', label: 'Active' },
		{ value: 'inactive', label: 'Inactive' },
		{ value: 'unclaimed', label: 'Unclaimed' },
		{ value: 'incomplete', label: 'Missing details' },
		{ value: 'all', label: 'All listings' }
	];
	const sortOptions = [
		{ value: 'name', label: 'Name' },
		{ value: 'leads', label: 'Most leads' },
		{ value: 'rating', label: 'Highest rated' },
		{ value: 'complete', label: 'Least complete' },
		{ value: 'updated', label: 'Last updated' }
	];

	const leads30 = $derived.by(() => {
		const map = new Map();
		for (const l of crm.leads) {
			if (l.status === 'spam' || NOW - Date.parse(l.createdAt) > 30 * DAY) continue;
			map.set(l.listingId, (map.get(l.listingId) ?? 0) + 1);
		}
		return map;
	});

	const rows = $derived.by(() => {
		const term = (params.get('q') ?? '').toLowerCase();
		const list = crm.listings
			.map((l) => ({ l, c: completeness(l), leads: leads30.get(l.id) ?? 0 }))
			.filter(({ l, c }) => {
				if (show === '' && !l.active) return false;
				if (show === 'inactive' && l.active) return false;
				if (show === 'unclaimed' && l.claimed) return false;
				if (show === 'incomplete' && c.score === 100) return false;
				if (region && l.region !== region) return false;
				if (service && !l.services.includes(service)) return false;
				if (plan && l.plan !== plan) return false;
				if (term && !`${l.name} ${l.city} ${l.email} ${l.phone}`.toLowerCase().includes(term)) return false;
				return true;
			});
		const by = {
			name: (a, b) => a.l.name.localeCompare(b.l.name),
			leads: (a, b) => b.leads - a.leads || a.l.name.localeCompare(b.l.name),
			rating: (a, b) => b.l.rating_ave - a.l.rating_ave || b.l.review_count - a.l.review_count,
			complete: (a, b) => a.c.score - b.c.score,
			updated: (a, b) => b.l.updatedAt.localeCompare(a.l.updatedAt)
		};
		return list.sort(by[sort] ?? by.name);
	});
	const filtered = $derived(Boolean(region || service || plan || show || params.get('q')));
	const activeFilters = $derived([region, service, plan, show].filter(Boolean).length);
	let filtersOpen = $state(false);

	let comparing = $state('');
	let keep = $state(0);

	function openCompare(r) {
		comparing = comparing === r.id ? '' : r.id;
		// Default to the more complete record.
		const [a, b] = [crm.listing(r.listingId), crm.listing(r.otherId)];
		keep = completeness(a).score >= completeness(b).score ? a.id : b.id;
	}

	function mergeCounts(id) {
		return { leads: crm.leads.filter((l) => l.listingId === id).length };
	}

	function merge(r, pair) {
		const drop = pair.find((x) => x.id !== keep);
		crm.mergeListings(keep, drop.id, r.id);
		comparing = '';
	}

	function clearFilters() {
		q = '';
		set({ q: null, region: null, service: null, plan: null, state: null });
	}
</script>

<svelte:head><title>Listings | FindProCleaners CRM</title></svelte:head>

<div class="@container mx-auto max-w-[90rem] px-4 py-6 sm:px-6 lg:py-8">
	<PageHead title="Listings">{plural(rows.length, 'listing')} shown out of {crm.listings.length}.</PageHead>

	{#if crm.reports.length}
		<section aria-labelledby="reports-heading" class={cn(surface, 'mt-5')}>
			<div class="flex items-center gap-2 border-b border-border px-5 py-3">
				<TriangleAlert class="size-4 text-[#854d0e]" aria-hidden="true" />
				<h2 id="reports-heading" class="text-[0.95rem] font-bold text-navy">
					{plural(crm.reports.length, 'report')} and change requests to check
				</h2>
			</div>
			<ul class="divide-y divide-border">
				{#each crm.reports as r (r.id)}
					{@const l = crm.listing(r.listingId)}
					<li class="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
						<div class="min-w-0 flex-1">
							<p class="text-[0.9375rem] text-charcoal">
								<span class="font-semibold text-navy">{r.kind}:</span>
								<a href="/admin/listings/{l?.id}" class="font-semibold text-teal underline-offset-3 hover:underline">{l?.name}</a>
							</p>
							<p class="text-sm text-slate">{r.text} Sent {ago(r.createdAt)}.</p>
						</div>
						<div class="flex flex-wrap gap-2">
							{#if r.otherId}
								<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} aria-expanded={comparing === r.id} aria-controls="merge-{r.id}" onclick={() => openCompare(r)}>Compare and merge</button>
							{/if}
							<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} onclick={() => crm.resolveReport(r.id)}>{r.otherId ? 'Not a duplicate' : 'Mark as checked'}</button>
						</div>
						{#if comparing === r.id}
							{@const pair = [crm.listing(r.listingId), crm.listing(r.otherId)]}
							<fieldset id="merge-{r.id}" class="w-full rounded-lg border border-border bg-cloud p-4">
								<legend class="sr-only">Choose the listing to keep</legend>
								<div class="grid gap-3 md:grid-cols-2">
									{#each pair as x (x.id)}
										{@const counts = mergeCounts(x.id)}
										<label class={cn('flex cursor-pointer gap-3 rounded-lg border bg-white p-4 has-focus-visible:ring-3 has-focus-visible:ring-teal/30', keep === x.id ? 'border-teal' : 'border-border')}>
											<input type="radio" name="keep-{r.id}" value={x.id} checked={keep === x.id} onchange={() => (keep = x.id)} class="mt-1 size-4 shrink-0 accent-teal" />
											<span class="grid min-w-0 gap-0.5 text-[0.9375rem]">
												<span class="font-bold text-navy">Keep {x.name}</span>
												<span class="text-slate">{x.city}, listing {x.id}, {x.plan === 'free' ? 'Free' : x.plan === 'premium' ? 'Premium' : 'Sponsored'}</span>
												<span class="truncate text-charcoal">{x.phone || 'No phone'}, {x.email || 'no email'}</span>
												<span class="text-charcoal">{plural(counts.leads, 'lead')}, {plural(x.review_count, 'review')}, {completeness(x).score}% complete</span>
											</span>
										</label>
									{/each}
								</div>
								<p class="mt-3 text-[0.875rem] text-slate">Leads, reviews and sponsored spots move to the listing you keep. The other is hidden from the site and kept here as merged.</p>
								<div class="mt-3 flex gap-2">
									<button type="button" class={btn.primary} onclick={() => merge(r, pair)}>Merge listings</button>
									<button type="button" class={btn.ghost} onclick={() => (comparing = '')}>Cancel</button>
								</div>
							</fieldset>
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<div class="mt-5 grid gap-3 @2xl:grid-cols-3 @6xl:grid-cols-[minmax(14rem,1.5fr)_repeat(5,minmax(0,1fr))]">
		<div class="@2xl:col-span-3 @6xl:col-span-1">
			<label for="listings-q" class="mb-1 block text-sm font-semibold text-navy">Search</label>
			<div class="relative">
				<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate" aria-hidden="true" />
				<input id="listings-q" type="search" bind:value={q} oninput={onsearch} placeholder="Name, town, phone or email" class={cn(input, 'pl-9')} />
			</div>
		</div>
		<button type="button" class={cn(btn.secondary, 'justify-between @2xl:hidden')} aria-expanded={filtersOpen} aria-controls="ls-filters" onclick={() => (filtersOpen = !filtersOpen)}>
			<span class="flex items-center gap-2"><SlidersHorizontal class="size-4" aria-hidden="true" />Filters and sort{#if activeFilters} ({activeFilters} on){/if}</span>
			<ChevronDown class={cn('size-4 transition-transform', filtersOpen && 'rotate-180')} aria-hidden="true" />
		</button>
		<div id="ls-filters" class={cn(filtersOpen ? 'grid' : 'hidden', 'gap-3 @2xl:contents')}>
		<SelectField id="ls-state" label="Show" size="sm" options={stateOptions} value={show} onchange={(v) => set({ state: v })} />
		<SelectField id="ls-region" label="Region" size="sm" options={regionOptions} value={region} onchange={(v) => set({ region: v })} />
		<SelectField id="ls-service" label="Service" size="sm" options={serviceOptions} value={service} onchange={(v) => set({ service: v })} />
		<SelectField id="ls-plan" label="Plan" size="sm" options={planOptions} value={plan} onchange={(v) => set({ plan: v })} />
		<SelectField id="ls-sort" label="Sort by" size="sm" options={sortOptions} value={sort} onchange={(v) => set({ sort: v === 'name' ? null : v })} />
		</div>
	</div>
	{#if filtered}
		<button type="button" class={cn(btn.ghost, 'mt-2 -ml-3 h-9 text-sm')} onclick={clearFilters}>Clear filters</button>
	{/if}

	<div class={cn(surface, 'mt-4 overflow-hidden')}>
		{#if rows.length}
			<div class={table.wrap}>
				<table class={table.table}>
					<thead>
						<tr>
							<th scope="col" class={cn(table.th, 'w-full')}>Listing</th>
							<th scope="col" class={cn(table.th, 'hidden @3xl:table-cell')}>Services</th>
							<th scope="col" class={cn(table.th, 'hidden @2xl:table-cell')}>Plan</th>
							<th scope="col" class={table.th}>Complete</th>
							<th scope="col" class={cn(table.th, 'hidden text-right @xl:table-cell')}>Leads, 30 days</th>
							<th scope="col" class={cn(table.th, 'hidden text-right @4xl:table-cell')}>Rating</th>
							<th scope="col" class={cn(table.th, 'hidden text-right @5xl:table-cell')}>Updated</th>
						</tr>
					</thead>
					<tbody>
						{#each rows as { l, c, leads } (l.id)}
							<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
							<tr class={cn(table.row, !l.active && 'text-slate')} onclick={(e) => e.target.closest('a') || goto(`/admin/listings/${l.id}`)}>
								<td class={cn(table.td, 'max-w-0 py-2.5')}>
									<div class="flex items-center gap-3">
										<ProviderLogo src="" name={l.name} class="size-9 shrink-0 rounded-lg border-0 bg-cloud text-xs" />
										<div class="min-w-0">
											<a href="/admin/listings/{l.id}" class="block truncate rounded font-semibold text-navy underline-offset-3 group-hover:underline focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none">
												{l.name}
											</a>
											<p class="flex items-center gap-1.5 text-sm text-slate">
												<span class="truncate">{[l.city, !l.claimed && 'unclaimed'].filter(Boolean).join(', ')}{#if !l.active}, <span class="font-semibold text-destructive">inactive</span>{/if}</span>
												{#if l.verified}<BadgeCheck class="size-3.5 shrink-0 text-verified" aria-label="Verified" />{/if}
											</p>
										</div>
									</div>
								</td>
								<td class={cn(table.td, 'hidden @3xl:table-cell')}>
									<span class="block max-w-[13rem] truncate">{l.services.map(serviceLabel).join(', ')}</span>
								</td>
								<td class={cn(table.td, 'hidden @2xl:table-cell')}><StatusBadge status={l.plan} /></td>
								<td class={table.td}>
									<span class="flex items-center gap-2">
										<span class="h-1.5 w-14 overflow-hidden rounded-full bg-border" aria-hidden="true">
											<span class={cn('block h-full rounded-full', c.score === 100 ? 'bg-verified' : c.score >= 60 ? 'bg-slate' : 'bg-[#b45309]')} style:width="{c.score}%"></span>
										</span>
										<span class="w-10 text-sm tabular-nums">{c.score}%</span>
									</span>
								</td>
								<td class={cn(table.td, 'hidden text-right @xl:table-cell')}>{leads}</td>
								<td class={cn(table.td, 'hidden text-right whitespace-nowrap @4xl:table-cell')}>
									{#if l.review_count}{l.rating_ave.toFixed(1)} <span class="text-slate">({l.review_count})</span>{:else}<span class="text-slate">No reviews</span>{/if}
								</td>
								<td class={cn(table.td, 'hidden text-right whitespace-nowrap text-slate @5xl:table-cell')}>{ago(l.updatedAt)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<EmptyState icon={SearchX} title="No listings match these filters">
				Check the spelling, or clear the filters to see every active listing.
				{#snippet action()}<button type="button" class={btn.secondary} onclick={clearFilters}>Clear filters</button>{/snippet}
			</EmptyState>
		{/if}
	</div>
</div>
