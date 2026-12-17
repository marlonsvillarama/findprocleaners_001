<script>
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import Search from '@lucide/svelte/icons/search';

	import ProviderCard from '$lib/components/provider/provider-card.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import PlaceHero from '$lib/components/search/place-hero.svelte';
	import SearchBar from '$lib/components/search/search-bar.svelte';
	import SearchPaginator from '$lib/components/search/search-paginator.svelte';
	import SearchSort from '$lib/components/search/search-sort.svelte';
	import { empty, localIntro, site } from '$lib/content/nz.js';
	import { placeBlurb } from '$lib/content/places.js';
	import { placeHref } from '$lib/data/places.js';
	import { regions } from '$lib/data/regions.js';
	import { services } from '$lib/data/services.js';
	import { listingHref } from '$lib/utils.js';
	import { afterNavigate } from '$app/navigation';
	import { track } from '$lib/track.js';

	let { data } = $props();

	let searchOpen = $state(false);

	// Activity: the search as the visitor set it (place, service, filters, sort, page).
	afterNavigate(() =>
		track('search', {
			place: data.place.slug,
			service: data.service?.slug,
			filters: {
				types: data.activeTypes ?? [],
				sort: data.sort,
				page: data.page,
				results: data.total,
				...(data.near ? { near: data.near.slug } : {}),
				...(data.postcode ? { postcode: data.postcode } : {})
			}
		})
	);

	const placeLabel = $derived(data.place.name);
	const serviceLabel = $derived(data.service?.label ?? '');
	const heading = $derived(
		data.service ? `${data.service.heading} in ${placeLabel}` : `Cleaners in ${placeLabel}`
	);
	const near = $derived(data.place.kind === 'town' ? 'near' : 'in');
	const countText = $derived(
		`${data.total} ${data.total === 1 ? 'cleaner' : 'cleaners'} ${near} ${placeLabel}`
	);
	const filtered = $derived(data.filtered);
	// Where the visitor said they are (from the home search): a town in this region, or a postcode.
	const whereText = $derived(
		data.near ? `Nearest to ${data.near.name} first` : data.postcode ? `For postcode ${data.postcode}` : ''
	);
	const rangeText = $derived.by(() => {
		if (data.pageCount <= 1) return '';
		const first = (data.page - 1) * data.pageSize + 1;
		const last = Math.min(data.page * data.pageSize, data.total);
		return `Showing ${first}–${last}`;
	});

	const placeUrl = $derived(placeHref(data.place.slug));
	const pageUrl = $derived(placeHref(data.place.slug, data.service));

	// The hero describes the place; the service's description sits above the results.
	const blurb = $derived(placeBlurb(data.place.slug) || localIntro(placeLabel));
	const serviceIcon = $derived(services.find((s) => s.slug === data.service?.slug)?.icon);

	const crumbs = $derived([
		{ name: 'Home', href: '/' },
		...(data.region ? [{ name: data.region.name, href: placeHref(data.region.slug) }] : []),
		{ name: placeLabel, href: placeUrl },
		...(data.service ? [{ name: data.service.label, href: pageUrl }] : [])
	]);

	// Search-engine copy: the count only when there's something to count.
	const seoTitle = $derived(
		data.total > 0
			? `${heading} – ${data.service ? '' : 'compare '}${data.total} local ${data.total === 1 ? 'cleaner' : 'cleaners'}`
			: heading
	);
	const seoDescription = $derived(
		`${data.total > 0 ? `Compare ${data.total} ` : 'Find '}${
			data.service ? `${serviceLabel.toLowerCase()} professionals` : 'professional cleaners'
		} ${data.place.kind === 'country' ? 'across' : 'in'} ${placeLabel}. See services, areas covered and reviews, then contact them directly.`
	);

	// Only the unfiltered first page of a place with results is indexed (not "near" or postcode views).
	const noindex = $derived(
		data.total === 0 || filtered || data.page > 1 || Boolean(data.near || data.postcode || data.badPostcode)
	);
	const canonical = $derived(data.page > 1 ? `${pageUrl}?page=${data.page}` : pageUrl);

	const jsonLd = $derived([
		{
			'@type': 'BreadcrumbList',
			itemListElement: crumbs.map((c, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: c.name,
				item: `${site.url}${c.href}`
			}))
		},
		...(data.results.length
			? [
					{
						'@type': 'ItemList',
						name: heading,
						numberOfItems: data.total,
						itemListElement: data.results.map((l, i) => ({
							'@type': 'ListItem',
							position: (data.page - 1) * data.pageSize + i + 1,
							url: `${site.url}${listingHref(l)}`,
							name: l.name
						}))
					}
				]
			: [])
	]);

	/** Service links on a "near" view keep the town, so the order holds. */
	const withNear = (href) => (data.near ? `${href}?near=${data.near.slug}` : href);
	const otherServices = $derived(data.serviceCounts.filter((s) => s.path !== data.service?.path));
	const linkClass =
		'inline-flex min-h-9 items-center text-charcoal underline-offset-3 hover:text-teal hover:underline';
</script>

<Seo title={seoTitle} description={seoDescription} {noindex} {canonical} {jsonLd} />

<PlaceHero
	{heading}
	{blurb}
	{crumbs}
	photoSlugs={[data.place.slug, data.region?.slug].filter(Boolean)}
/>

<!-- Sticky search: refine without scrolling back up (BRIEF.md §7). -->
<div class="sticky top-16 z-30 border-b border-border bg-white md:top-18">
	<div class="container-page py-3">
		<button
			type="button"
			class="flex min-h-11 w-full items-center gap-3 rounded-lg border border-input bg-white px-3 text-left sm:hidden"
			aria-expanded={searchOpen}
			aria-controls="refine-search"
			onclick={() => (searchOpen = !searchOpen)}
		>
			<Search class="size-5 shrink-0 text-slate" aria-hidden="true" />
			<span class="min-w-0 flex-1 truncate">
				<span class="font-semibold text-navy">{serviceLabel || 'Cleaners'}</span>
				<span class="text-slate"> in {placeLabel}</span>
			</span>
			<span class="font-semibold text-teal">{searchOpen ? 'Close' : 'Change'}</span>
		</button>
		<div id="refine-search" class={searchOpen ? 'mt-3 sm:mt-0' : 'hidden sm:block'}>
			{#key data.place.slug + (data.service?.slug ?? '')}
				<SearchBar
					variant="compact"
					initialRegion={data.place.kind === 'country' ? `All of ${placeLabel}` : placeLabel}
					initialService={data.service?.slug ?? ''}
					currentRegion={data.place.slug}
					currentService={data.service?.slug ?? ''}
				/>
			{/key}
		</div>
	</div>
</div>

<div class="bg-cloud">
	<div class="container-page py-8 sm:py-10">
		<section aria-labelledby="results-count">
			{#if data.badPostcode}
				<div
					role="alert"
					class="mb-6 flex items-start gap-3 rounded-xl border border-destructive/25 bg-white p-4 text-charcoal sm:p-5"
				>
					<CircleAlert class="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
					<p class="max-w-[70ch] font-medium">{empty.badPostcode(data.badPostcode.code)}</p>
				</div>
			{/if}
			{#if data.service?.intro}
				<aside
					aria-label="About {data.service.heading.toLowerCase()}"
					class="mb-6 flex items-start gap-4 rounded-xl bg-mist p-4 sm:p-5"
				>
					{#if serviceIcon}
						{@const Icon = serviceIcon}
						<span class="grid size-11 shrink-0 place-items-center rounded-lg bg-white text-teal">
							<Icon class="size-6" aria-hidden="true" strokeWidth={2} />
						</span>
					{/if}
					<p class="max-w-[70ch] text-charcoal">
						<strong class="block font-semibold text-navy">{data.service.heading}</strong>
						{data.service.intro}
					</p>
				</aside>
			{/if}
			<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
				<p id="results-count" class="text-lg font-bold text-navy" aria-live="polite">
					{countText}
					{#if whereText}<span class="block text-[0.95rem] font-normal text-slate">{whereText}</span>{/if}
					{#if rangeText}<span class="block text-[0.95rem] font-normal text-slate">{rangeText}</span>{/if}
				</p>
				<SearchSort {data} action={pageUrl} />
			</div>

			{#if data.results.length}
				<ul class="grid gap-4">
					{#each data.results as listing, i (listing.id)}
						<li><ProviderCard {listing} headingLevel={2} source="results" position={(data.page - 1) * data.pageSize + i + 1} /></li>
					{/each}
				</ul>
				<SearchPaginator {data} />
			{:else}
				<!-- Never a dead end (BRIEF.md §7). -->
				<div class="grid gap-6">
					<div class="rounded-xl border border-border bg-white p-6">
						<h2 class="text-xl">
							{#if filtered}
								{empty.noFilterResults}
							{:else if data.nearby.listings.length}
								{empty.noResults(placeLabel)}
							{:else}
								{empty.noResultsNoNearby(placeLabel)}
							{/if}
						</h2>
						<div class="mt-3 flex flex-wrap gap-x-5 gap-y-1">
							{#if filtered || data.service}
								<a href={placeUrl} class="link-teal inline-flex min-h-11 items-center"
									>Show all cleaners in {placeLabel}</a
								>
							{/if}
							{#if data.region}
								<a
									href={placeHref(data.region.slug, data.service)}
									class="link-teal inline-flex min-h-11 items-center"
									>Search all of {data.region.name}</a
								>
							{/if}
							<a href="/contact?type=request" class="link-teal inline-flex min-h-11 items-center"
								>{empty.referCleaner}</a
							>
						</div>
					</div>

					{#if data.nearby.listings.length}
						<section aria-labelledby="nearby-heading" class="grid gap-4">
							<h2 id="nearby-heading" class="text-2xl">Cleaners nearby</h2>
							<ul class="grid gap-4">
								{#each data.nearby.listings as listing, i (listing.id)}
									<li><ProviderCard {listing} source="nearby" position={i + 1} /></li>
								{/each}
							</ul>
						</section>
					{/if}

				</div>
			{/if}
		</section>
	</div>
</div>

<!-- Where to go next: this place's other services, then nearby regions. Plain link lists, as in Browse by region. -->
<section aria-label="More ways to browse" class="bg-white py-10 sm:py-12">
	<div class="container-page grid gap-10 md:grid-cols-2">
		{#if otherServices.length}
			<div>
				<h2 class="mb-3 text-xl">
					{data.service ? `Other cleaning services in ${placeLabel}` : `Cleaning services in ${placeLabel}`}
				</h2>
				<ul class="grid gap-x-8 sm:grid-cols-2">
					{#each otherServices as s (s.path)}
						<li>
							<a href={withNear(placeHref(data.place.slug, s))} class={linkClass}>
								{s.label}<span class="ml-1.5 text-slate">({s.count})</span>
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		<div>
			{#if data.place.kind === 'country'}
				<h2 class="mb-3 text-xl">{serviceLabel ? `${serviceLabel} by region` : 'Cleaners by region'}</h2>
				<ul class="grid gap-x-8 sm:grid-cols-2">
					{#each regions as region (region.slug)}
						<li><a href={placeHref(region.slug, data.service)} class={linkClass}>{region.name}</a></li>
					{/each}
				</ul>
			{:else if data.nearby.regions.length}
				<h2 class="mb-3 text-xl">{serviceLabel ? `${serviceLabel} in nearby regions` : 'Nearby regions'}</h2>
				<ul class="grid gap-x-8 sm:grid-cols-2">
					{#each data.nearby.regions as region (region.slug)}
						<li><a href={placeHref(region.slug, data.service)} class={linkClass}>{region.name}</a></li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</section>
