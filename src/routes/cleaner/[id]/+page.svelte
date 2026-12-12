<script>
	import { tick } from 'svelte';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Share2 from '@lucide/svelte/icons/share-2';
	import SquarePen from '@lucide/svelte/icons/square-pen';

	import PhotoStrip from '$lib/components/provider/photo-strip.svelte';
	import ProviderCard from '$lib/components/provider/provider-card.svelte';
	import ProviderLogo from '$lib/components/provider/provider-logo.svelte';
	import Rating from '$lib/components/provider/rating.svelte';
	import ServiceTags from '$lib/components/provider/service-tags.svelte';
	import SponsoredBadge from '$lib/components/provider/sponsored-badge.svelte';
	import Stars from '$lib/components/provider/stars.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import { cta, site } from '$lib/content/nz.js';
	import { findService, listingOffers, services } from '$lib/data/services.js';
	import { formatPlace, listingHref } from '$lib/utils.js';

	let { data } = $props();

	const l = $derived(data.listing);
	const place = $derived(formatPlace(l.city));
	const allRegions = $derived(l.area_service === false || !place);
	const address = $derived([l.address_1, l.address_2, place, l.zip].filter(Boolean).join(', '));
	// Contact details aren't shown; enquiries will go through a form (enquire page for now).
	const enquireHref = $derived(`${listingHref(l)}/enquire`);
	const reviewHref = $derived(`${listingHref(l)}/review`);
	const mainService = $derived(services.find((s) => listingOffers(l.types, s)));
	const reviews = $derived(l.fpc_reviews ?? []);
	const score = $derived((Math.round(Number(l.rating_ave || 0) * 10) / 10).toFixed(1));

	const profileUrl = $derived(`${site.url}${listingHref(l)}`);

	// Ratings come from third-party review sites, so they're shown on the page but
	// not marked up as aggregateRating (Google requires ratings collected first-hand).
	// No telephone or website either: the markup only describes what the page shows.
	const jsonLd = $derived([
		{
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ name: 'Home', href: '/' },
				...data.crumbs,
				{ name: l.name, href: listingHref(l) }
			].map((c, i) => ({
				'@type': 'ListItem',
				position: i + 1,
				name: c.name,
				item: `${site.url}${c.href}`
			}))
		},
		{
			'@type': 'LocalBusiness',
			name: l.name,
			url: profileUrl,
			...(l.description && { description: l.description }),
			...(l.image_url && { image: l.image_url }),
			...(place && {
				address: {
					'@type': 'PostalAddress',
					streetAddress: [l.address_1, l.address_2].filter(Boolean).join(', ') || undefined,
					addressLocality: place,
					postalCode: l.zip || undefined,
					addressCountry: 'NZ'
				}
			})
		}
	]);

	function formatDate(ts) {
		if (!ts) return '';
		const d = new Date(ts);
		return Number.isNaN(d.getTime())
			? ''
			: d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric' });
	}

	// Share: the system share sheet where there is one, otherwise copy the link.
	let shareNote = $state('');
	async function share() {
		if (navigator.share) {
			try {
				await navigator.share({ title: l.name, url: profileUrl });
			} catch {
				// Closing the share sheet isn't an error worth showing.
			}
			return;
		}
		try {
			await navigator.clipboard.writeText(profileUrl);
			shareNote = 'Link copied';
		} catch {
			shareNote = 'Couldn’t copy the link';
		}
		setTimeout(() => (shareNote = ''), 3000);
	}

	// Reviews: six at a time, newest first.
	const PAGE = 6;
	let shown = $state(PAGE);
	let reviewList = $state();
	// Back to the first six when moving to another profile (e.g. a similar cleaner).
	$effect(() => {
		l.id;
		shown = PAGE;
	});
	async function showMore() {
		const first = shown;
		shown = Math.min(shown + PAGE, reviews.length);
		await tick();
		reviewList?.querySelectorAll('article')[first]?.focus();
	}

	const button =
		'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 font-semibold transition-[background-color,color,transform] active:scale-[0.98]';
</script>

<Seo
	title="{l.name}{place ? `, cleaner in ${place}` : ''}"
	description={l.description ||
		`${l.name}: professional cleaning${place ? ` in ${place}` : ' in New Zealand'}. See services, reviews and contact details.`}
	image={l.image_url || undefined}
	card={l.image_url ? 'summary' : 'summary_large_image'}
	{jsonLd}
/>

<div class="pb-24 lg:pb-0">
	<div class="container-page pt-6 pb-4 sm:pt-8">
		<nav aria-label="Breadcrumb" class="mb-6 sm:mb-8">
			<ol class="flex flex-wrap items-center gap-1 text-[0.95rem] text-slate">
				<li><a href="/" class="link-teal">Home</a></li>
				{#each data.crumbs as crumb (crumb.href)}
					<li aria-hidden="true"><ChevronRight class="size-4" /></li>
					<li><a href={crumb.href} class="link-teal">{crumb.name}</a></li>
				{/each}
				<li aria-hidden="true"><ChevronRight class="size-4" /></li>
				<li aria-current="page" class="font-semibold text-navy">{l.name}</li>
			</ol>
		</nav>

		<!-- Who they are, how they rate, and how to reach them. -->
		<header class="grid gap-5 sm:grid-cols-[auto_1fr] sm:gap-6 lg:grid-cols-[auto_1fr_15rem]">
			<ProviderLogo
				src={l.image_url}
				name={l.name}
				class="size-24 rounded-2xl sm:size-32"
				eager
			/>

			<div class="grid content-center gap-3">
				<div class="flex flex-wrap items-center gap-x-3 gap-y-2">
					<h1 class="text-3xl text-balance sm:text-4xl lg:text-[2.75rem]">{l.name}</h1>
					{#if l.is_featured}<SponsoredBadge />{/if}
				</div>
				<p class="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-lg text-charcoal">
					{#if mainService}
						<span class="inline-flex items-center gap-2">
							<mainService.icon class="size-5 text-slate" aria-hidden="true" />
							{mainService.label}
						</span>
					{/if}
					<span class="inline-flex items-center gap-2">
						<MapPin class="size-5 text-slate" aria-hidden="true" />
						{#if place && allRegions}{place}, works nationwide
						{:else if place}{place}
						{:else}Works nationwide{/if}
					</span>
				</p>
				<div class="flex flex-wrap items-center gap-x-4 gap-y-1.5">
					<Rating value={l.rating_ave} count={l.review_count} class="text-base" />
					{#if l.jobs_completed}
						<span class="border-l border-border pl-4 text-slate">
							{l.jobs_completed} jobs completed
						</span>
					{/if}
				</div>
			</div>

			<div class="grid content-start gap-3 sm:col-span-2 sm:grid-cols-3 lg:col-span-1 lg:grid-cols-1">
				<a href={enquireHref} class="{button} bg-teal text-white hover:bg-teal-dark">{cta.contact}</a>
				<a href={reviewHref} class="{button} border-2 border-teal text-teal hover:bg-mist">
					<SquarePen class="size-5" aria-hidden="true" />
					Write a review
				</a>
				<button type="button" onclick={share} class="{button} text-teal hover:bg-mist">
					<Share2 class="size-5" aria-hidden="true" />
					Share
				</button>
				<p class="text-center text-sm font-medium text-teal empty:hidden sm:col-span-3 lg:col-span-1" aria-live="polite">{shareNote}</p>
			</div>
		</header>
	</div>

	<section aria-label="Photos" class="container-page pt-6 pb-2">
		<PhotoStrip photos={data.photos} name={l.name} />
	</section>

	<div class="container-page">
		<section aria-labelledby="about-heading" class="mt-10 border-t border-border pt-10">
			<h2 id="about-heading" class="text-2xl">About</h2>
			{#if l.description}
				<p class="mt-4 max-w-[70ch] text-lg text-charcoal">{l.description}</p>
			{/if}
			<dl class="mt-6 grid max-w-4xl gap-x-12 gap-y-6 sm:grid-cols-2">
				<div class="sm:col-span-2">
					<dt class="font-semibold text-navy">Services</dt>
					<dd class="mt-2">
						{#if l.types}
							<ServiceTags types={l.types} limit={20} />
						{:else}
							<span class="text-slate">Not listed yet. Contact them to ask.</span>
						{/if}
					</dd>
				</div>
				<div>
					<dt class="font-semibold text-navy">Areas served</dt>
					<dd class="mt-1 text-charcoal">
						{#if l.areas_served}
							{l.areas_served}
						{:else if allRegions}
							Across New Zealand{#if place}, based in {place}{/if}
						{:else}
							{place}{#if data.region}, {data.region.name}{/if}. Ask if they cover your suburb.
						{/if}
					</dd>
				</div>
				{#if l.business_type}
					<div>
						<dt class="font-semibold text-navy">Business type</dt>
						<dd class="mt-1 text-charcoal">{l.business_type}</dd>
					</div>
				{/if}
				{#if l.free_quotes != null}
					<div>
						<dt class="font-semibold text-navy">Free quotes</dt>
						<dd class="mt-1 text-charcoal">{l.free_quotes ? 'Yes' : 'No'}</dd>
					</div>
				{/if}
				{#if address}
					<div>
						<dt class="font-semibold text-navy">Address</dt>
						<dd class="mt-1 text-charcoal">{address}</dd>
					</div>
				{/if}
			</dl>
		</section>

		{#if reviews.length}
			<section aria-labelledby="reviews-heading" class="mt-10 border-t border-border pt-10">
				<h2 id="reviews-heading" class="text-2xl">Customer reviews</h2>
				<p class="mt-1 text-[0.95rem] text-slate">Reviews are collected from public review sites.</p>

				<div class="mt-8 grid gap-8 lg:grid-cols-[13rem_1fr] lg:items-center lg:gap-12">
					<div class="grid justify-items-start gap-2 lg:justify-items-center lg:text-center">
						<p class="text-6xl leading-none font-bold text-navy tabular-nums" aria-hidden="true">{score}</p>
						<Stars value={l.rating_ave} class="[&_svg]:size-6" />
						<p class="text-slate">
							<span class="sr-only">Rated {score} out of 5 </span>from {l.review_count}
							{l.review_count === 1 ? 'review' : 'reviews'}
						</p>
					</div>

					{#if data.categories.length}
						<table class="w-full max-w-3xl text-left">
							<caption class="sr-only">Average rating by category</caption>
							<tbody>
								{#each data.categories as c (c.label)}
									<tr class="border-b border-border last:border-0">
										<th scope="row" class="py-3 pr-4 font-semibold text-navy">{c.label}</th>
										<td class="py-3 pr-3 font-bold text-navy tabular-nums">{c.value.toFixed(1)}</td>
										<td class="py-3 pr-6"><Stars value={c.value} /></td>
										<td class="hidden py-3 text-slate md:table-cell">{c.hint}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					{/if}
				</div>

				<ul bind:this={reviewList} class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					{#each reviews.slice(0, shown) as review (review.id)}
						{@const service = findService(review.service ?? '')}
						<li class="grid">
							<article
								tabindex="-1"
								aria-label="Review by {review.author_title || 'a customer'}"
								class="grid content-start gap-2.5 rounded-xl bg-cloud p-5 focus:outline-2 focus:outline-teal"
							>
								{#if formatDate(review.review_timestamp)}
									<time datetime={review.review_timestamp} class="text-sm text-slate">
										{formatDate(review.review_timestamp)}
									</time>
								{/if}
								{#if review.job_title}
									<h3 class="truncate text-lg font-bold text-navy" title={review.job_title}>
										{review.job_title}
									</h3>
								{/if}
								{#if service || review.suburb}
									<p class="flex min-w-0 gap-x-4 text-sm text-slate">
										{#if service}
											<span class="inline-flex min-w-0 items-center gap-1.5">
												<service.icon class="size-4 shrink-0" aria-hidden="true" />
												<span class="truncate">{service.label}</span>
											</span>
										{/if}
										{#if review.suburb}
											<span class="inline-flex min-w-0 items-center gap-1.5">
												<MapPin class="size-4 shrink-0" aria-hidden="true" />
												<span class="truncate">{review.suburb}</span>
											</span>
										{/if}
									</p>
								{/if}
								{#if review.rating}
									<p class="flex items-center gap-1.5">
										<Stars value={review.rating} />
										<span class="font-bold text-navy" aria-hidden="true">{Number(review.rating).toFixed(1)}</span>
										<span class="sr-only">Rated {review.rating} out of 5</span>
									</p>
								{/if}
								<blockquote class="text-charcoal">
									<p>“{review.review_text.trim()}”</p>
								</blockquote>
								<p class="text-sm font-medium text-navy">{review.author_title || 'Customer'}</p>
							</article>
						</li>
					{/each}
				</ul>

				{#if reviews.length > PAGE}
					<div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
						{#if shown < reviews.length}
							<button
								type="button"
								onclick={showMore}
								class="{button} border-2 border-teal text-teal hover:bg-mist"
							>
								Show more reviews
							</button>
						{/if}
						<p class="text-slate" aria-live="polite">
							Showing {Math.min(shown, reviews.length)} of {reviews.length} reviews
						</p>
					</div>
				{/if}
			</section>
		{/if}

		<p class="mt-10 border-t border-border py-8 text-[0.95rem] text-slate">
			Is this your business? <a href="/list-your-business" class="link-teal">Update your listing</a> to
			show customers your services and areas.
		</p>
	</div>

	{#if data.similar.length}
		<section aria-labelledby="similar-heading" class="bg-cloud py-12 sm:py-16">
			<div class="container-page">
				<h2 id="similar-heading" class="mb-6 text-2xl sm:text-3xl">Similar cleaners nearby</h2>
				<div class="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
					{#each data.similar as listing (listing.id)}
						<ProviderCard {listing} layout="tile" />
					{/each}
				</div>
			</div>
		</section>
	{/if}
</div>

<!-- Sticky contact button on phones (BRIEF.md §9). -->
<div class="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 p-3 backdrop-blur lg:hidden">
	<a
		href={enquireHref}
		class="flex min-h-12 w-full items-center justify-center rounded-lg bg-teal text-lg font-semibold text-white"
		>{cta.contact}</a
	>
</div>
