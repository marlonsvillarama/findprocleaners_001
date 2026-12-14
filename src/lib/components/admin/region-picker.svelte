<script>
	/**
	 * Where a business works, region by region (the business page's Regions
	 * section). Each covered region is a card: with no towns it covers the
	 * whole region; adding towns narrows it to them. A town can take its own
	 * phone number ("Own number"), shown on its chip as "Lower Hutt | 04 555 0101".
 * Each region can also take a main number, kept under "region:<slug>"; a town
 * without its own number uses it (shown on its chip in grey).
	 *
	 * Used on the business page and Add a business. Data: `regions` (slugs), `areas` (chosen towns)
	 * and `phones` ({ town: number }); the form posts them as hidden fields.
	 */
	import X from '@lucide/svelte/icons/x';
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import ComboField from '$lib/components/search/combo-field.svelte';
	import { phoneFormat } from '$lib/admin/phone-format.js';
	import { tidyPhone } from '$lib/admin/intake-rules.js';
	import { btn, input as inputClass, label as labelClass } from '$lib/admin/ui.js';
	import { regions as ALL } from '$lib/data/regions.js';
	import { ALL_REGION_SLUGS, areaPhoneField, isAllRegions, phoneForTown, regionPhoneKey } from '$lib/data/service-areas.js';
	import { cn } from '$lib/utils.js';

	let {
		/** Prefix for element ids, so the picker can sit on more than one page. */
		id = 'rp',
		regions = $bindable([]),
		areas = $bindable([]),
		phones = $bindable({}),
		errors = {},
		disabled = false,
		onchange = () => {}
	} = $props();

	const allOn = $derived(isAllRegions(regions, areas));
	const covered = $derived(ALL.filter((r) => regions.includes(r.slug)));
	const regionOptions = $derived(ALL.filter((r) => !regions.includes(r.slug)).map((r) => ({ key: r.slug, label: r.name })));

	/** The add row of each region: town being typed, Own number, its phone, and which chip is being edited. */
	const blankRow = () => ({ town: '', own: false, phone: '', editing: '', error: '' });
	// Made up front (never while rendering): one per region, including regions added later or by a reset.
	let rows = $state(Object.fromEntries(regions.map((s) => [s, blankRow()])));
	$effect.pre(() => {
		for (const s of regions) if (!rows[s]) rows[s] = blankRow();
	});
	const rowOf = (slug) => rows[slug] ?? blankRow();
	let addRegion = $state('');

	const townsIn = (r) => r.towns.map((t) => t.name).filter((t) => areas.includes(t));
	const townOptions = (r) => r.towns.filter((t) => !areas.includes(t.name) || rowOf(r.slug).editing === t.name).map((t) => ({ key: `${r.slug}-${t.name}`, label: t.name, also: t.aliases }));
	const slugId = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

	function changed() {
		onchange({ regions, areas, phones });
	}

	function toggleAll() {
		regions = allOn ? [] : [...ALL_REGION_SLUGS];
		areas = [];
		phones = {};
		changed();
	}

	function addRegionSlug(option) {
		if (!option?.key || regions.includes(option.key)) return;
		regions = [...regions, option.key];
		addRegion = '';
		changed();
	}

	function removeRegion(r) {
		const own = r.towns.map((t) => t.name);
		regions = regions.filter((s) => s !== r.slug);
		areas = areas.filter((a) => !own.includes(a));
		phones = Object.fromEntries(Object.entries(phones).filter(([t]) => !own.includes(t) && t !== regionPhoneKey(r.slug)));
		delete rows[r.slug];
		changed();
	}

	/** Add (or update) the typed town, with its own number when ticked. */
	function addTown(r) {
		const row = rowOf(r.slug);
		const typed = row.town.trim().toLowerCase();
		const town = r.towns.find((t) => [t.name, ...(t.aliases ?? [])].some((n) => n.toLowerCase() === typed));
		if (!town) {
			row.error = row.town.trim() ? `Choose a town in ${r.name} from the list.` : 'Type a town, then choose it from the list.';
			return;
		}
		const typedPhone = row.own ? tidyPhone(row.phone) : '';
		// The same number as the region's isn't stored: the town uses the region's by default.
		const phone = typedPhone === phones[regionPhoneKey(r.slug)] ? '' : typedPhone;
		if (row.own && !typedPhone) {
			row.error = 'Enter the town’s phone number, or untick Own number.';
			return;
		}
		if (row.editing && row.editing !== town.name) {
			areas = areas.filter((a) => a !== row.editing);
			const { [row.editing]: _, ...rest } = phones;
			phones = rest;
		}
		if (!areas.includes(town.name)) areas = [...areas, town.name];
		const { [town.name]: _old, ...others } = phones;
		phones = phone ? { ...others, [town.name]: phone } : others;
		rows[r.slug] = blankRow();
		changed();
	}

	function removeTown(r, town) {
		areas = areas.filter((a) => a !== town);
		const { [town]: _, ...rest } = phones;
		phones = rest;
		if (rowOf(r.slug).editing === town) rows[r.slug] = blankRow();
		changed();
	}

	/** Load a chip back into the add row to change it. */
	function editTown(r, town) {
		rows[r.slug] = { town, own: Boolean(phones[town]), phone: phones[town] ?? phones[regionPhoneKey(r.slug)] ?? '', editing: town, error: '' };
		document.getElementById(`${id}-${r.slug}-town`)?.focus();
	}

	/** The region's main number: set as typed (the field formats itself), dropped when cleared. */
	function setRegionPhone(r, value) {
		const key = regionPhoneKey(r.slug);
		const { [key]: _, ...rest } = phones;
		phones = value.trim() ? { ...rest, [key]: value } : rest;
		changed();
	}

	/** Ticking Own number starts from the region's number, to change. */
	function toggleOwn(r, checked) {
		const row = rowOf(r.slug);
		row.own = checked;
		if (checked && !row.phone) row.phone = phones[regionPhoneKey(r.slug)] ?? '';
	}

	function onRowKey(e, r) {
		if (e.key === 'Enter' && !e.defaultPrevented) {
			e.preventDefault();
			addTown(r);
		}
	}
</script>

<!-- What the form posts (the same fields as the regions table). -->
{#each regions as slug (slug)}<input type="hidden" name="regions" value={slug} />{/each}
{#each areas as town (town)}<input type="hidden" name="areas" value={town} />{/each}
{#each Object.entries(phones) as [town, phone] (town)}<input type="hidden" name={areaPhoneField(town)} value={phone} />{/each}

<!-- A disabled fieldset turns off every control inside at once. -->
<fieldset {disabled} class="m-0 grid min-w-0 gap-4 border-0 p-0">
	<div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-4 py-3">
		<label class="flex cursor-pointer items-start gap-3 text-[0.95rem] font-semibold text-navy">
			<input id="{id}-all" type="checkbox" class="mt-1 size-4 shrink-0 accent-teal" checked={allOn} onchange={toggleAll} />
			<span>All regions <span class="block font-normal text-slate sm:inline">(they work across New Zealand)</span></span>
		</label>
		<p class="text-sm text-slate tabular-nums" aria-live="polite">
			{allOn ? 'All 16 regions' : `${covered.length} ${covered.length === 1 ? 'region' : 'regions'}`}, {areas.length} {areas.length === 1 ? 'town' : 'towns'} chosen
		</p>
	</div>

	{#if regionOptions.length}
		<div class="max-w-sm">
			<ComboField id="{id}-add-region" label={covered.length ? 'Add another region' : 'Add a region'} placeholder="Start typing a region" size="sm" bind:value={addRegion} options={regionOptions} emptyOptions={regionOptions} onselect={addRegionSlug} />
		</div>
	{/if}

	{#if errors.regions}<p id="{id}-regions-error" class="text-sm font-medium text-destructive">{errors.regions}</p>{/if}

	{#each covered as r (r.slug)}
		{@const row = rowOf(r.slug)}
		{@const chosen = townsIn(r)}
		{@const regionKey = regionPhoneKey(r.slug)}
		{@const regionErr = errors[areaPhoneField(regionKey)]}
		<section aria-labelledby="{id}-{r.slug}-name" class="rounded-xl border border-border bg-white">
			<header class="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
				<h3 id="{id}-{r.slug}-name" class="text-[0.95rem] font-bold text-navy">
					{r.name}
					<span class="ml-1 text-sm font-normal text-slate">{chosen.length ? `${chosen.length} of ${r.towns.length} towns` : 'Whole region'}</span>
				</h3>
				<button type="button" class={cn(btn.ghost, 'h-8 px-2 text-sm text-slate hover:text-destructive')} onclick={() => removeRegion(r)}>
					<X class="size-4" aria-hidden="true" />Remove<span class="sr-only"> {r.name}</span>
				</button>
			</header>

			<div class="grid gap-3 p-4">
				<div class="max-w-md">
					<label for="{id}-{r.slug}-main-phone" class={labelClass}>Phone for {r.name} <span class="font-normal text-slate">(optional; towns use it unless they have their own)</span></label>
					<input
						id="{id}-{r.slug}-main-phone"
						type="tel"
						inputmode="tel"
						autocomplete="off"
						value={phones[regionKey] ?? ''}
						use:phoneFormat
						oninput={(e) => setRegionPhone(r, e.currentTarget.value)}
						onblur={(e) => setRegionPhone(r, tidyPhone(e.currentTarget.value))}
						aria-invalid={regionErr ? 'true' : undefined}
						aria-describedby={regionErr ? `${id}-${r.slug}-main-phone-error` : undefined}
						class={cn(inputClass, 'tabular-nums')}
					/>
					{#if regionErr}<p id="{id}-{r.slug}-main-phone-error" class="mt-1 text-sm font-medium text-destructive">{regionErr}</p>{/if}
				</div>
				{#if chosen.length}
					<ul class="flex flex-wrap gap-2" aria-label="Towns in {r.name}">
						{#each chosen as town (town)}
							{@const err = errors[areaPhoneField(town)]}
							{@const number = phoneForTown(phones, town, r.slug)}
							<li class={cn('inline-flex h-9 items-center rounded-lg border bg-mist text-sm text-navy', err ? 'border-destructive' : 'border-teal/30', row.editing === town && 'ring-3 ring-teal/30')}>
								<button type="button" class="inline-flex h-full items-center gap-1.5 rounded-l-lg pr-1 pl-3 font-medium hover:bg-white/60 focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none" onclick={() => editTown(r, town)}>
									{town}{#if number.phone}<span class="text-slate" aria-hidden="true">|</span><span class={cn('tabular-nums', number.from === 'region' && 'font-normal text-slate')} title={number.from === 'region' ? `${r.name} number` : undefined}>{number.phone}</span>{/if}
									<Pencil class="size-3.5 text-slate" aria-hidden="true" /><span class="sr-only">: change{number.from === 'town' ? ` (own number ${number.phone})` : number.from === 'region' ? ` (uses the ${r.name} number ${number.phone})` : ''}</span>
								</button>
								<button type="button" class="grid h-full w-8 place-items-center rounded-r-lg text-slate hover:bg-white/60 hover:text-destructive focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none" onclick={() => removeTown(r, town)}>
									<X class="size-3.5" aria-hidden="true" /><span class="sr-only">Remove {town}</span>
								</button>
							</li>
							{#if err}<li class="basis-full text-sm font-medium text-destructive">{town}: {err}</li>{/if}
						{/each}
					</ul>
				{:else}
					<p class="text-sm text-slate">Covers every town in {r.name}. Add towns to narrow it down.</p>
				{/if}

				<!-- Add a town (or change the one being edited). Enter in any of its fields adds it. -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<!-- Sized by the card, not the screen, so it still fits when the Notes drawer narrows the page. -->
				<div class="@container">
				<div class="grid items-end gap-3 @xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,11rem)_auto]" role="group" aria-label="{row.editing ? `Change ${row.editing}` : `Add a town in ${r.name}`}" onkeydown={(e) => onRowKey(e, r)}>
					<ComboField id="{id}-{r.slug}-town" label={row.editing ? `Change ${row.editing}` : 'Town or city'} placeholder="Start typing a town" size="sm" bind:value={row.town} options={townOptions(r)} emptyOptions={townOptions(r)} oninput={() => (row.error = '')} error={row.error} />
					<label class="flex h-10 cursor-pointer items-center gap-2 text-sm font-semibold whitespace-nowrap text-navy">
						<input type="checkbox" class="size-4 accent-teal" checked={row.own} onchange={(e) => toggleOwn(r, e.currentTarget.checked)} />Own number
					</label>
					{#if row.own}
						<div>
							<label for="{id}-{r.slug}-phone" class={labelClass}>Phone</label>
							<input id="{id}-{r.slug}-phone" type="tel" inputmode="tel" autocomplete="off" bind:value={row.phone} use:phoneFormat onblur={() => (row.phone = tidyPhone(row.phone))} class={cn(inputClass, 'tabular-nums')} />
						</div>
					{:else}
						<span class="hidden @xl:block" aria-hidden="true"></span>
					{/if}
					<div class="flex gap-2">
						<button type="button" class={btn.secondary} onclick={() => addTown(r)}>
							{#if !row.editing}<Plus class="size-4" aria-hidden="true" />{/if}{row.editing ? 'Update town' : 'Add town'}
						</button>
						{#if row.editing}
							<button type="button" class={btn.ghost} onclick={() => (rows[r.slug] = blankRow())}>Cancel</button>
						{/if}
					</div>
				</div>
				</div>
			</div>
		</section>
	{/each}

</fieldset>
