<script>
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import Plus from '@lucide/svelte/icons/plus';
	import Check from '@lucide/svelte/icons/check';
	import CircleDashed from '@lucide/svelte/icons/circle-dashed';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import { beforeNavigate } from '$app/navigation';
	import StatusBadge from '$lib/components/admin/status-badge.svelte';
	import ProviderCard from '$lib/components/provider/provider-card.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { COMPLETENESS_CHECKS, PLANS, TYPE_WORDS, completeness } from '$lib/admin/sample-data.js';
	import { age, ago, serviceLabel } from '$lib/admin/format.js';
	import { btn, input, label, surface, textarea } from '$lib/admin/ui.js';
	import { findRegionForTown, regions } from '$lib/data/regions.js';
	import { services } from '$lib/data/services.js';
	import { cn, plural } from '$lib/utils.js';

	let { data } = $props();

	const EDITABLE = ['name', 'description', 'phone', 'email', 'website', 'city', 'region', 'regionName', 'services', 'areas', 'area_service', 'photos', 'plan', 'active', 'claimed', 'verified', 'free_quotes', 'hasLogo'];
	const SAMPLE_PHOTOS = ['kitchen', 'bathroom', 'living-room', 'lounge', 'dining-room', 'carpet', 'office', 'driveway'];

	const listing = $derived(crm.listing(data.id));
	const pick = (l) => Object.fromEntries(EDITABLE.map((k) => [k, structuredClone($state.snapshot(l[k]))]));

	let draft = $state(pick(crm.listing(data.id)));
	// A new listing id (search jump between listings) starts a fresh draft.
	let draftFor = $state(data.id);
	$effect.pre(() => {
		if (data.id !== draftFor) {
			draft = pick(crm.listing(data.id));
			draftFor = data.id;
		}
	});

	const dirty = $derived(JSON.stringify(draft) !== JSON.stringify(pick(listing)));
	const preview = $derived({ ...listing, ...draft, types: draft.services.map((s) => TYPE_WORDS[s]).join(', '), is_featured: draft.plan === 'sponsored' });
	const score = $derived(completeness(preview));
	const region = $derived(regions.find((r) => r.slug === draft.region));
	const history = $derived(crm.leads.filter((l) => l.listingId === data.id));
	const tally = $derived({
		won: history.filter((l) => l.status === 'won').length,
		lost: history.filter((l) => l.status === 'lost').length,
		open: history.filter((l) => ['new', 'contacted', 'quoted'].includes(l.status)).length
	});

	const townOptions = regions.flatMap((r) => r.towns.map((t) => ({ value: t.name, label: t.name, hint: r.name })));
	const planOptions = PLANS.map((p) => ({ value: p.id, label: p.label, hint: p.price ? `$${p.price} a month` : 'No charge' }));
	const DESC_MAX = 600;

	function setTown(name) {
		const r = findRegionForTown(name);
		draft.city = name;
		if (r && r.slug !== draft.region) {
			draft.region = r.slug;
			draft.regionName = r.name;
			draft.areas = [];
		}
	}

	function toggle(list, value) {
		const i = list.indexOf(value);
		if (i >= 0) list.splice(i, 1);
		else list.push(value);
	}

	function movePhoto(i, by) {
		const [p] = draft.photos.splice(i, 1);
		draft.photos.splice(i + by, 0, p);
	}

	function addPhoto() {
		const file = SAMPLE_PHOTOS[draft.photos.length % SAMPLE_PHOTOS.length];
		draft.photos.push({ id: `${data.id}-n${Date.now()}`, src: `/sample/${file}.jpg`, caption: '' });
	}

	function save(e) {
		e?.preventDefault();
		crm.saveListing(data.id, draft);
	}

	function discard() {
		draft = pick(listing);
	}

	beforeNavigate((nav) => {
		if (dirty && nav.type !== 'leave' && !confirm('Leave without saving your changes?')) nav.cancel();
	});
</script>

<svelte:head><title>{listing.name} | Listings | FindProCleaners CRM</title></svelte:head>

<form class="mx-auto max-w-[90rem] px-4 pt-6 pb-28 sm:px-6 lg:pt-8" onsubmit={save} novalidate>
	<a href="/admin/listings" class="inline-flex items-center gap-1.5 rounded text-sm font-semibold text-teal underline-offset-3 hover:underline">
		<ArrowLeft class="size-4" aria-hidden="true" /> All listings
	</a>
	<div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
		<h1 class="min-w-0 text-2xl font-bold tracking-tight text-balance text-navy">{listing.name}</h1>
		<div class="flex flex-wrap gap-2">
			<StatusBadge status={listing.plan} />
			{#if !listing.active}<StatusBadge status="spam" label="Inactive" />{/if}
		</div>
	</div>
	<p class="mt-1 text-[0.95rem] text-slate">Listing {listing.id}, updated {ago(listing.updatedAt)}.</p>

	<div class="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
		<div class="grid min-w-0 gap-6">
			<!-- Details -->
			<section aria-labelledby="ed-details" class={cn(surface, 'p-5 sm:p-6')}>
				<h2 id="ed-details" class="text-base font-bold text-navy">Details</h2>
				<div class="mt-4 grid gap-4 md:grid-cols-2">
					<div class="md:col-span-2">
						<label for="ed-name" class={label}>Business name</label>
						<input id="ed-name" class={input} bind:value={draft.name} required aria-invalid={!draft.name.trim() ? 'true' : undefined} aria-describedby={!draft.name.trim() ? 'ed-name-error' : undefined} />
						{#if !draft.name.trim()}<p id="ed-name-error" class="mt-1 text-sm font-medium text-destructive">Enter the business name.</p>{/if}
					</div>
					<div class="md:col-span-2">
						<label for="ed-desc" class={label}>Description</label>
						<textarea id="ed-desc" rows="4" maxlength={DESC_MAX} class={textarea} bind:value={draft.description} aria-describedby="ed-desc-count" placeholder="What they clean, where, and what makes them worth calling"></textarea>
						<p id="ed-desc-count" class="mt-1 text-[0.8125rem] text-slate tabular-nums">
							{draft.description.length} of {DESC_MAX} characters{#if draft.description.trim().length < 80}. 80 or more counts towards completeness{/if}
						</p>
					</div>
					<div>
						<label for="ed-phone" class={label}>Phone</label>
						<input id="ed-phone" type="tel" class={input} bind:value={draft.phone} />
					</div>
					<div>
						<label for="ed-email" class={label}>Email for leads</label>
						<input id="ed-email" type="email" class={input} bind:value={draft.email} />
					</div>
					<div>
						<label for="ed-web" class={label}>Website</label>
						<input id="ed-web" type="url" class={input} bind:value={draft.website} placeholder="https://" />
					</div>
					<SelectField id="ed-town" label="Town or city" size="sm" options={townOptions} value={draft.city} onchange={setTown} />
					<label class="flex items-center gap-2.5 text-[0.95rem] text-charcoal md:col-span-2">
						<input type="checkbox" bind:checked={draft.hasLogo} class="size-4 accent-teal" />
						Logo uploaded <span class="text-slate">(uploads arrive with the real build)</span>
					</label>
					<label class="flex items-center gap-2.5 text-[0.95rem] text-charcoal md:col-span-2">
						<input type="checkbox" bind:checked={draft.free_quotes} class="size-4 accent-teal" />
						Offers free quotes
					</label>
				</div>
			</section>

			<!-- Services and areas -->
			<section aria-labelledby="ed-services" class={cn(surface, 'p-5 sm:p-6')}>
				<h2 id="ed-services" class="text-base font-bold text-navy">Services and areas</h2>
				<fieldset class="mt-4">
					<legend class={label}>Services</legend>
					<div class="flex flex-wrap gap-2">
						{#each services as s (s.slug)}
							{@const on = draft.services.includes(s.slug)}
							<label class={cn('inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 text-[0.9375rem] transition-colors has-focus-visible:ring-3 has-focus-visible:ring-teal/30', on ? 'border-teal bg-mist font-semibold text-navy' : 'border-input bg-white text-charcoal hover:bg-cloud')}>
								<input type="checkbox" class="sr-only" checked={on} onchange={() => toggle(draft.services, s.slug)} />
								<s.icon class="size-4 text-slate" aria-hidden="true" />
								{s.label}
								{#if on}<Check class="size-4 text-teal" aria-hidden="true" strokeWidth={2.5} />{/if}
							</label>
						{/each}
					</div>
					{#if !draft.services.length}<p class="mt-2 text-sm font-medium text-destructive">Choose at least one service, or the listing won't show in search.</p>{/if}
				</fieldset>

				<fieldset class="mt-6">
					<legend class={label}>Areas served in {region?.name}</legend>
					<label class="mb-3 flex items-center gap-2.5 text-[0.95rem] text-charcoal">
						<input type="checkbox" checked={draft.area_service === false} onchange={(e) => (draft.area_service = !e.currentTarget.checked)} class="size-4 accent-teal" />
						Works nationwide
					</label>
					{#if draft.area_service !== false}
						<div class="flex flex-wrap gap-2">
							{#each region?.towns ?? [] as t (t.name)}
								{@const home = t.name === draft.city}
								{@const on = home || draft.areas.includes(t.name)}
								<label class={cn('inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm transition-colors has-focus-visible:ring-3 has-focus-visible:ring-teal/30', home ? 'cursor-default border-border bg-cloud font-semibold text-slate' : on ? 'cursor-pointer border-teal bg-mist font-semibold text-navy' : 'cursor-pointer border-input bg-white text-charcoal hover:bg-cloud')}>
									<input type="checkbox" class="sr-only" checked={on} disabled={home} onchange={() => toggle(draft.areas, t.name)} />
									{t.name}{#if home}<span class="font-normal">, home town</span>{:else if on}<Check class="size-3.5 text-teal" aria-hidden="true" strokeWidth={2.5} />{/if}
								</label>
							{/each}
						</div>
					{/if}
				</fieldset>
			</section>

			<!-- Photos -->
			<section aria-labelledby="ed-photos" class={cn(surface, 'p-5 sm:p-6')}>
				<div class="flex flex-wrap items-center justify-between gap-3">
					<h2 id="ed-photos" class="text-base font-bold text-navy">Photos <span class="font-normal text-slate">({draft.photos.length} of 20)</span></h2>
					<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} onclick={addPhoto} disabled={draft.photos.length >= 20}>
						<Plus class="size-4" aria-hidden="true" /> Add a sample photo
					</button>
				</div>
				{#if draft.photos.length}
					<ol class="mt-4 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
						{#each draft.photos as photo, i (photo.id)}
							<li class="flex gap-3 rounded-lg border border-border p-2.5">
								<img src={photo.src} alt="" class="size-20 shrink-0 rounded-md object-cover" loading="lazy" />
								<div class="flex min-w-0 flex-1 flex-col gap-2">
									<label for="ed-cap-{photo.id}" class="sr-only">Caption for photo {i + 1}</label>
									<input id="ed-cap-{photo.id}" class={cn(input, 'h-9 text-sm')} bind:value={photo.caption} placeholder="Caption (optional)" />
									<div class="flex items-center gap-1">
										<span class="mr-auto text-[0.8125rem] text-slate tabular-nums">{i === 0 ? 'Cover photo' : `Photo ${i + 1}`}</span>
										<button type="button" class="flex size-8 items-center justify-center rounded-md text-slate hover:bg-cloud hover:text-navy disabled:opacity-40" onclick={() => movePhoto(i, -1)} disabled={i === 0} aria-label="Move photo {i + 1} earlier"><ArrowUp class="size-4" aria-hidden="true" /></button>
										<button type="button" class="flex size-8 items-center justify-center rounded-md text-slate hover:bg-cloud hover:text-navy disabled:opacity-40" onclick={() => movePhoto(i, 1)} disabled={i === draft.photos.length - 1} aria-label="Move photo {i + 1} later"><ArrowDown class="size-4" aria-hidden="true" /></button>
										<button type="button" class="flex size-8 items-center justify-center rounded-md text-slate hover:bg-[#fdecec] hover:text-destructive" onclick={() => draft.photos.splice(i, 1)} aria-label="Remove photo {i + 1}"><Trash2 class="size-4" aria-hidden="true" /></button>
									</div>
								</div>
							</li>
						{/each}
					</ol>
				{:else}
					<p class="mt-3 text-[0.95rem] text-slate">No photos yet. Listings with three or more photos get more enquiries; ask the cleaner for some.</p>
				{/if}
			</section>

			<!-- Plan and status -->
			<section aria-labelledby="ed-status" class={cn(surface, 'p-5 sm:p-6')}>
				<h2 id="ed-status" class="text-base font-bold text-navy">Plan and status</h2>
				<div class="mt-4 grid gap-5 md:grid-cols-2">
					<div>
						<SelectField id="ed-plan" label="Plan" size="sm" options={planOptions} bind:value={draft.plan} />
						<p class="mt-1.5 text-[0.8125rem] text-slate">Sponsored spots are booked on the Plans screen.</p>
					</div>
					<div class="grid gap-3">
						{#each [{ key: 'active', label: 'Active', help: 'Shown on the public site. Inactive listings stay here.' }, { key: 'claimed', label: 'Claimed', help: 'The business has confirmed this listing is theirs.' }, { key: 'verified', label: 'Verified business', help: 'Checked against the NZ Companies Register or a trade body.' }] as f (f.key)}
							<label class="flex gap-2.5">
								<input type="checkbox" bind:checked={draft[f.key]} class="mt-1 size-4 shrink-0 accent-teal" aria-describedby="ed-{f.key}-help" />
								<span>
									<span class="block text-[0.95rem] font-semibold text-navy">{f.label}</span>
									<span id="ed-{f.key}-help" class="block text-[0.8125rem] text-slate">{f.help}</span>
								</span>
							</label>
						{/each}
					</div>
				</div>
			</section>
		</div>

		<!-- Preview, completeness and lead history -->
		<div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 xl:sticky xl:top-22">
			<section aria-labelledby="ed-preview" class={cn(surface, 'p-5')}>
				<h2 id="ed-preview" class="text-base font-bold text-navy">Public card preview</h2>
				<p class="mt-0.5 text-[0.8125rem] text-slate">Updates as you type. Not live until you save.</p>
				<div class="mt-4" inert>
					<ProviderCard listing={preview} layout="tile" />
				</div>
			</section>

			<section aria-labelledby="ed-complete" class={cn(surface, 'p-5')}>
				<div class="flex items-baseline justify-between gap-3">
					<h2 id="ed-complete" class="text-base font-bold text-navy">Completeness</h2>
					<span class="text-lg font-bold text-navy tabular-nums">{score.score}%</span>
				</div>
				<ul class="mt-3 grid gap-1.5 text-[0.9375rem]">
					{#each COMPLETENESS_CHECKS as check (check.key)}
						{@const done = check.test(preview)}
						<li class={cn('flex items-center gap-2', done ? 'text-charcoal' : 'text-slate')}>
							{#if done}
								<CircleCheck class="size-4 shrink-0 text-verified" aria-hidden="true" />
							{:else}
								<CircleDashed class="size-4 shrink-0 text-[#b45309]" aria-hidden="true" />
							{/if}
							<span>{check.label}<span class="sr-only">{done ? ': done' : ': missing'}</span></span>
						</li>
					{/each}
				</ul>
			</section>

			<section aria-labelledby="ed-leads" class={cn(surface, 'p-5')}>
				<h2 id="ed-leads" class="text-base font-bold text-navy">Leads</h2>
				<p class="mt-0.5 text-[0.9375rem] text-slate">
					{plural(history.length, 'lead')}: {tally.open} open, {tally.won} won, {tally.lost} lost.
				</p>
				{#if history.length}
					<ul class="mt-3 divide-y divide-border">
						{#each history.slice(0, 6) as l (l.id)}
							<li class="flex items-center gap-3 py-2">
								<StatusBadge status={l.status} />
								<a href="/admin/leads?status=all&lead={l.id}" class="min-w-0 flex-1 truncate text-[0.9375rem] text-navy underline-offset-3 hover:underline">{l.title}</a>
								<span class="shrink-0 text-[0.8125rem] text-slate">{age(l.createdAt)}</span>
							</li>
						{/each}
					</ul>
					{#if history.length > 6}
						<a href="/admin/leads?status=all&listing={data.id}" class="mt-2 inline-block text-sm font-semibold text-teal underline-offset-3 hover:underline">See all {history.length} leads</a>
					{/if}
				{/if}
			</section>
		</div>
	</div>

	<!-- Save bar: only when something changed. -->
	{#if dirty}
		<div class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 backdrop-blur lg:left-60">
			<div class="mx-auto flex max-w-[90rem] items-center justify-end gap-3 px-4 py-3 sm:px-6">
				<p class="mr-auto text-[0.95rem] font-semibold text-navy">You have unsaved changes</p>
				<button type="button" class={btn.ghost} onclick={discard}>Discard</button>
				<button type="submit" class={btn.primary} disabled={!draft.name.trim()}>Save changes</button>
			</div>
		</div>
	{/if}
</form>
