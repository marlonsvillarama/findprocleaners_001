<script>
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import StatusBadge from '$lib/components/admin/status-badge.svelte';
	import EmptyState from '$lib/components/admin/empty-state.svelte';
	import SidePanel from '$lib/components/admin/side-panel.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { SLOTS_PER_CELL } from '$lib/admin/sample-data.js';
	import { daysUntil, shortDate, serviceLabel, regionName } from '$lib/admin/format.js';
	import { withParams, isTyping } from '$lib/admin/url.js';
	import { btn, countClass, surface, table, tabClass } from '$lib/admin/ui.js';
	import { regions } from '$lib/data/regions.js';
	import { services } from '$lib/data/services.js';
	import { cn, plural } from '$lib/utils.js';

	const params = $derived(page.url.searchParams);
	const view = $derived(params.get('view') ?? 'all');
	const cellKey = $derived(params.get('cell') ?? '');
	const [cellRegion, cellService] = $derived(cellKey.split('|'));
	const cellOpen = $derived(Boolean(cellKey && regions.some((r) => r.slug === cellRegion) && services.some((s) => s.slug === cellService)));

	const ending = (p) => {
		const d = daysUntil(p.end);
		return d >= 0 && d <= 14;
	};
	const VIEWS = [
		{ id: 'all', label: 'All paid plans', test: () => true },
		{ id: 'ending', label: 'Ending in 14 days', test: ending },
		{ id: 'unpaid', label: 'Not paid', test: (p) => !p.paidAt }
	];
	const current = $derived(VIEWS.find((v) => v.id === view) ?? VIEWS[0]);
	const plans = $derived(crm.plans.filter(current.test).sort((a, b) => a.end.localeCompare(b.end)));

	// Cell state for the grid: booked count and whether a booking ends soon.
	function cellState(region, service) {
		const booked = crm.cellSlots(region, service);
		return { booked: booked.length, endingSoon: booked.some((s) => ending(s)) };
	}

	const panelSlots = $derived(cellOpen ? crm.cellSlots(cellRegion, cellService) : []);
	const freePositions = $derived([1, 2, 3].filter((p) => !panelSlots.some((s) => s.position === p)));
	const candidateOptions = $derived(
		crm.listings
			.filter((l) => l.active && l.services.includes(cellService) && !panelSlots.some((s) => s.listingId === l.id))
			.sort((a, b) => Number(b.region === cellRegion) - Number(a.region === cellRegion) || a.name.localeCompare(b.name))
			.map((l) => ({ value: String(l.id), label: l.name, hint: l.region === cellRegion ? l.city : `${l.city}, outside region` }))
	);
	const weekOptions = [
		{ value: '4', label: '4 weeks' },
		{ value: '12', label: '12 weeks' },
		{ value: '26', label: '26 weeks' },
		{ value: '52', label: '52 weeks' }
	];
	let gridEl = $state();
	let more = $state(false);
	function measure() {
		if (gridEl) more = gridEl.scrollLeft + gridEl.clientWidth < gridEl.scrollWidth - 4;
	}
	$effect(() => {
		cellOpen;
		if (!gridEl) return;
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(gridEl);
		return () => ro.disconnect();
	});
	let assignTo = $state('');
	let weeks = $state('12');
	let assignError = $state('');

	function set(patch, opts = {}) {
		return goto(withParams(page.url, patch), { replaceState: true, noScroll: true, keepFocus: true, ...opts });
	}

	async function closePanel() {
		const id = `cell-${cellRegion}-${cellService}`;
		await set({ cell: null });
		await tick();
		document.getElementById(id)?.focus();
	}

	function assign() {
		if (!assignTo) {
			assignError = 'Choose a listing for this spot.';
			return;
		}
		crm.assignSlot(cellRegion, cellService, Number(assignTo), Number(weeks));
		assignTo = assignError = '';
	}

	function onkeydown(e) {
		if (cellOpen && e.key === 'Escape' && !e.defaultPrevented && !isTyping(e)) {
			e.preventDefault();
			closePanel();
		}
	}
</script>

<svelte:head><title>Plans | FindProCleaners CRM</title></svelte:head>
<svelte:window {onkeydown} />

<div class={cn('min-h-[calc(100dvh-4rem)]', cellOpen && 'xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(22rem,26rem)]')}>
	<div class="@container min-w-0 px-4 py-6 sm:px-6 lg:py-8">
		<PageHead title="Plans">Paid plans and sponsored spots. Billing is manual: record the invoice and the date it was paid.</PageHead>

		<!-- Sponsored spots -->
		<section aria-labelledby="slots-heading" class="mt-6">
			<h2 id="slots-heading" class="text-base font-bold text-navy">Sponsored spots</h2>
			<p class="mt-0.5 text-[0.9375rem] text-slate">Up to {SLOTS_PER_CELL} per region and service. Choose a cell to book or release a spot.</p>
			<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.8125rem] text-slate" aria-label="Key">
				<li class="flex items-center gap-1.5"><span class="size-3 rounded-sm border border-border bg-white" aria-hidden="true"></span>All free</li>
				<li class="flex items-center gap-1.5"><span class="size-3 rounded-sm bg-mist ring-1 ring-teal/30" aria-hidden="true"></span>Some booked</li>
				<li class="flex items-center gap-1.5"><span class="size-3 rounded-sm bg-navy" aria-hidden="true"></span>Full</li>
				<li class="flex items-center gap-1.5"><span class="size-2 rounded-full bg-[#b45309]" aria-hidden="true"></span>A booking ends within 14 days</li>
			</ul>
			<!-- The right edge fades while more columns are off to the side. -->
			<div class="relative mt-3">
			<div class={cn(surface, 'overflow-x-auto')} bind:this={gridEl} onscroll={measure}>
				<table class="w-full border-collapse text-left text-[0.875rem]">
					<caption class="sr-only">Sponsored spots booked, by region and service</caption>
					<thead>
						<tr>
							<th scope="col" class="sticky left-0 z-10 min-w-36 border-b border-border bg-white px-4 py-2.5 text-[0.8125rem] font-semibold text-slate">Region</th>
							{#each services as s (s.slug)}
								<th scope="col" class="min-w-16 border-b border-border px-1.5 py-2.5 text-center align-bottom text-[0.8125rem] leading-tight font-semibold text-slate">{s.label}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						{#each regions as r (r.slug)}
							<tr>
								<th scope="row" class="sticky left-0 z-10 border-b border-border bg-white px-4 py-1.5 font-semibold whitespace-nowrap text-navy">{r.name}</th>
								{#each services as s (s.slug)}
									{@const c = cellState(r.slug, s.slug)}
									{@const on = cellKey === `${r.slug}|${s.slug}`}
									<td class="border-b border-border px-1.5 py-1.5">
										<a
											id="cell-{r.slug}-{s.slug}"
											href={withParams(page.url, { cell: `${r.slug}|${s.slug}` })}
											data-sveltekit-noscroll
											data-sveltekit-keepfocus
											data-sveltekit-replacestate
											aria-current={on ? 'true' : undefined}
											aria-label="{s.label} in {r.name}: {c.booked} of {SLOTS_PER_CELL} booked{c.endingSoon ? ', one ends soon' : ''}"
											class={cn(
												'relative flex h-10 items-center justify-center rounded-md font-semibold tabular-nums transition-colors focus-visible:ring-3 focus-visible:ring-teal/40 focus-visible:outline-none',
												c.booked === 0 && 'border border-border bg-white text-slate hover:border-slate/40',
												c.booked > 0 && c.booked < SLOTS_PER_CELL && 'bg-mist text-teal-dark ring-1 ring-teal/30 hover:bg-[#d6ebe7]',
												c.booked >= SLOTS_PER_CELL && 'bg-navy text-white hover:bg-navy-900',
												on && 'ring-3 ring-teal'
											)}
										>
											{c.booked}/{SLOTS_PER_CELL}
											{#if c.endingSoon}<span class="absolute top-1 right-1 size-2 rounded-full bg-[#b45309] ring-2 ring-white" aria-hidden="true"></span>{/if}
										</a>
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{#if more}
				<div class="pointer-events-none absolute inset-y-px right-px w-12 rounded-r-xl bg-gradient-to-l from-white to-transparent" aria-hidden="true"></div>
				<p class="mt-2 text-[0.8125rem] text-slate">Scroll sideways for more services.</p>
			{/if}
			</div>
		</section>

		<!-- Paid plans -->
		<section aria-labelledby="plans-heading" class="mt-10">
			<h2 id="plans-heading" class="text-base font-bold text-navy">Paid plans</h2>
			<nav aria-label="Plan views" class="-mx-1 mt-3 flex gap-1 overflow-x-auto px-1 pb-1">
				{#each VIEWS as v (v.id)}
					{@const on = v.id === current.id}
					<a href={withParams(page.url, { view: v.id === 'all' ? null : v.id })} data-sveltekit-replacestate data-sveltekit-noscroll aria-current={on ? 'page' : undefined} class={tabClass(on)}>
						{v.label}
						<span class={countClass(on)}>{crm.plans.filter(v.test).length}</span>
					</a>
				{/each}
			</nav>
			<div class={cn(surface, 'mt-3 overflow-hidden')}>
				{#if plans.length}
					<div class={table.wrap}>
						<table class={table.table}>
							<thead>
								<tr>
									<th scope="col" class={cn(table.th, 'w-full')}>Listing</th>
									<th scope="col" class={table.th}>Plan</th>
									<th scope="col" class={cn(table.th, 'hidden @2xl:table-cell')}>Started</th>
									<th scope="col" class={table.th}>Ends</th>
									<th scope="col" class={cn(table.th, 'hidden @xl:table-cell')}>Invoice</th>
									<th scope="col" class={cn(table.th, 'hidden @lg:table-cell')}>Paid</th>
								</tr>
							</thead>
							<tbody>
								{#each plans as p (p.id)}
									{@const l = crm.listing(p.listingId)}
									{@const d = daysUntil(p.end)}
									<tr>
										<td class={cn(table.td, 'max-w-0')}>
											<a href="/admin/listings/{l?.id}" class="block truncate font-semibold text-navy underline-offset-3 hover:underline">{l?.name}</a>
											<span class="block truncate text-sm text-slate">{l?.city}</span>
										</td>
										<td class={table.td}><StatusBadge status={p.plan} /></td>
										<td class={cn(table.td, 'hidden whitespace-nowrap @2xl:table-cell')}>{shortDate(p.start)}</td>
										<td class={cn(table.td, 'whitespace-nowrap')}>
											{shortDate(p.end)}
											{#if d >= 0 && d <= 14}<span class="block text-xs font-semibold text-[#854d0e]">In {plural(d, 'day')}</span>{/if}
										</td>
										<td class={cn(table.td, 'hidden whitespace-nowrap @xl:table-cell')}>{p.invoice}</td>
										<td class={cn(table.td, 'hidden whitespace-nowrap @lg:table-cell')}>
											{#if p.paidAt}{shortDate(p.paidAt)}{:else}<StatusBadge status="pending" label="Not paid" />{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				{:else}
					<EmptyState icon={CalendarClock} title="Nothing here">No paid plans match this view.</EmptyState>
				{/if}
			</div>
		</section>
	</div>

	{#if cellOpen}
		{#key cellKey}
			<SidePanel title="{serviceLabel(cellService)} in {regionName(cellRegion)}" subtitle="{panelSlots.length} of {SLOTS_PER_CELL} spots booked" label="Sponsored spots" onclose={closePanel}>
				<div class="grid gap-5 px-5 py-5">
					<ol class="grid gap-2">
						{#each [1, 2, 3] as position (position)}
							{@const slot = panelSlots.find((s) => s.position === position)}
							{@const l = slot ? crm.listing(slot.listingId) : null}
							<li class={cn('flex items-center gap-3 rounded-lg border px-4 py-3', slot ? 'border-border bg-white' : 'border-dashed border-input bg-cloud')}>
								<span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-cloud text-sm font-bold text-navy ring-1 ring-border tabular-nums" aria-hidden="true">{position}</span>
								<div class="min-w-0 flex-1">
									<p class="sr-only">Spot {position}:</p>
									{#if slot}
										<a href="/admin/listings/{l?.id}" class="block truncate font-semibold text-navy underline-offset-3 hover:underline">{l?.name}</a>
										<p class={cn('text-[0.8125rem]', ending(slot) ? 'font-semibold text-[#854d0e]' : 'text-slate')}>
											Until {shortDate(slot.end)}{#if ending(slot)}, ends in {plural(daysUntil(slot.end), 'day')}{/if}
										</p>
									{:else}
										<p class="font-semibold text-slate">Free</p>
									{/if}
								</div>
								{#if slot}
									<button type="button" class={cn(btn.ghost, 'h-9 text-sm text-destructive hover:bg-[#fdecec]')} onclick={() => crm.releaseSlot(slot.id)}>Release</button>
								{/if}
							</li>
						{/each}
					</ol>

					{#if freePositions.length}
						<section aria-labelledby="assign-heading" class="grid gap-3 border-t border-border pt-5">
							<h3 id="assign-heading" class="text-[0.95rem] font-bold text-navy">Book spot {freePositions[0]}</h3>
							{#if candidateOptions.length}
								<SelectField id="slot-listing" label="Listing" size="sm" options={candidateOptions} bind:value={assignTo} placeholder="Choose a listing" error={assignError} />
								<SelectField id="slot-weeks" label="For" size="sm" options={weekOptions} bind:value={weeks} />
								<div><button type="button" class={btn.primary} onclick={assign}>Book spot</button></div>
								<p class="text-[0.8125rem] text-slate">Shown on the site with the Sponsored label. Listings in this region are listed first.</p>
							{:else}
								<p class="text-[0.95rem] text-slate">No active listing offers {serviceLabel(cellService).toLowerCase()} yet.</p>
							{/if}
						</section>
					{:else}
						<p class="border-t border-border pt-5 text-[0.95rem] text-slate">All {SLOTS_PER_CELL} spots are booked. Release one to book another listing.</p>
					{/if}
				</div>
			</SidePanel>
		{/key}
	{/if}
</div>
