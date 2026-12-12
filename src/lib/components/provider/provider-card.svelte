<script>
	import ProviderLogo from './provider-logo.svelte';
	import Rating from './rating.svelte';
	import ServiceTags from './service-tags.svelte';
	import SponsoredBadge from './sponsored-badge.svelte';
	import { cta } from '$lib/content/nz.js';
	import { formatPlace, listingHref } from '$lib/utils.js';

	/**
	 * tile: image-led card for grids (homepage featured, similar cleaners).
	 * row:  list item for search results; the parent list draws the dividers.
	 */
	/** @type {{ listing: any, layout?: 'row' | 'tile', headingLevel?: 2 | 3 }} */
	let { listing, layout = 'row', headingLevel = 3 } = $props();

	const href = $derived(listingHref(listing));
	const place = $derived(formatPlace(listing.city));
	const nationwide = $derived(listing.area_service === false || !place);
	// The latest review, on every row: chronological, never picked, never a paid extra.
	const review = $derived(
		(listing.fpc_reviews ?? [])
			.filter((r) => r.review_text?.trim())
			.reduce(
				(latest, r) =>
					!latest || String(r.review_timestamp ?? '') > String(latest.review_timestamp ?? '')
						? r
						: latest,
				null
			)
	);
	const headingId = $derived(`provider-${listing.id}`);
	const tag = $derived(`h${headingLevel}`);
</script>

{#snippet title(sizeClass, stacked = false)}
	<!-- stacked (tiles): the name gets the full width and the rating sits underneath. -->
	<div class={stacked ? 'grid gap-1' : 'flex items-start justify-between gap-3'}>
		<svelte:element this={tag} id={headingId} class="{sizeClass} leading-snug font-bold">
			<!-- Stretched link: the whole card is clickable; the heading is the accessible name. -->
			<a
				{href}
				class="underline-offset-3 group-hover:underline after:absolute after:inset-0 after:rounded-xl"
			>
				{listing.name}
			</a>
		</svelte:element>
		<Rating value={listing.rating_ave} count={listing.review_count} class={stacked ? '' : 'mt-0.5'} />
	</div>
{/snippet}

{#snippet where()}
	<p class="flex flex-wrap items-center gap-2 text-[0.95rem] text-slate">
		{#if place}<span>{place}</span>{/if}
		{#if nationwide}
			<span class="rounded-md bg-mist px-2 py-0.5 text-sm font-medium text-navy">Nationwide</span>
		{/if}
	</p>
{/snippet}

{#if layout === 'tile'}
	<article aria-labelledby={headingId} class="group relative grid content-start gap-3">
		<div
			class="relative flex aspect-[3/2] items-center justify-center rounded-xl bg-cloud ring-1 ring-navy/5 transition-[filter] group-hover:brightness-[0.97]"
		>
			<ProviderLogo
				src={listing.image_url}
				name={listing.name}
				class="size-2/5 rounded-xl border-0 shadow-[0_1px_3px_rgb(27_42_65/0.08)]"
			/>
			{#if listing.is_featured}
				<SponsoredBadge variant="overlay" class="absolute top-2.5 left-2.5" />
			{/if}
		</div>
		<div class="grid gap-1">
			{@render title('text-[1.05rem]', true)}
			{@render where()}
			<ServiceTags types={listing.types} limit={2} class="mt-1.5" />
		</div>
	</article>
{:else}
	<article
		aria-labelledby={headingId}
		class="group relative grid gap-4 p-5 transition-colors sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6 sm:p-6 {listing.is_featured
			? 'bg-premium-tint/60 shadow-[inset_2px_0_0_var(--color-premium)] hover:bg-premium-tint'
			: 'hover:bg-cloud'}"
	>
		<ProviderLogo
			src={listing.image_url}
			name={listing.name}
			class="size-20 rounded-xl border-0 bg-cloud sm:size-24"
		/>

		<div class="grid min-w-0 gap-1.5">
			{#if listing.is_featured}
				<SponsoredBadge class="w-fit" />
			{/if}
			{@render title('text-lg')}
			{@render where()}
			<ServiceTags types={listing.types} limit={4} class="mt-1" />
			{#if review}
				<blockquote class="mt-1.5 max-w-[65ch] text-[0.95rem] text-charcoal">
					<p class="line-clamp-2">“{review.review_text.trim()}”</p>
					{#if review.author_title}
						<footer class="mt-0.5 text-sm text-slate">{review.author_title}</footer>
					{/if}
				</blockquote>
			{/if}
		</div>

		<span
			class="pointer-events-none inline-flex min-h-11 items-center justify-center rounded-lg border-2 border-teal px-5 font-semibold text-teal transition-colors group-hover:bg-teal group-hover:text-white"
			aria-hidden="true"
		>
			{cta.viewProfile}
		</span>
	</article>
{/if}
