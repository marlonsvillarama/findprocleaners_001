<script>
	import ProviderLogo from './provider-logo.svelte';
	import Rating from './rating.svelte';
	import ServiceTags from './service-tags.svelte';
	import SponsoredBadge from './sponsored-badge.svelte';
	import Images from '@lucide/svelte/icons/images';
	import Play from '@lucide/svelte/icons/play';
	import MessageSquare from '@lucide/svelte/icons/message-square';
	import { markdownText } from '$lib/data/markdown-text.js';
	import { formatPlace, listingHref } from '$lib/utils.js';
	import { trackCleaner } from '$lib/track.js';

	/**
	 * tile: image-led card for grids (homepage featured, similar cleaners);
	 *       the whole card is the link.
	 * row:  card for search results: the main image square on the left, flush to
	 *       the edge, then the name, photo and video thumbnails, About and the
	 *       latest review. Fixed height from sm up; the whole card is the link.
	 */
	/**
	 * source and position say where the card was listed, for the activity log
	 * (results, nearby, featured, similar; 1-based).
	 * @type {{ listing: any, layout?: 'row' | 'tile', headingLevel?: 2 | 3, source?: string, position?: number }}
	 */
	let { listing, layout = 'row', headingLevel = 3, source = '', position = undefined } = $props();
	const clicked = $derived({ listing_id: listing.id, position, source: source || undefined });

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
	// The business's own words ("About the business"), two lines on a row.
	const about = $derived(markdownText(listing.description));
	// Media strip: the video first, then work photos (5 from sm up, 3 on phones).
	const photoCount = $derived(listing.photo_sources?.length ?? 0);
	const video = $derived(listing.video ?? null);
	const thumbs = $derived((listing.photo_sources ?? []).slice(0, video ? 4 : 5));
</script>

{#snippet title(sizeClass, stacked = false)}
	<!-- stacked (tiles): the name gets the full width and the rating sits underneath. -->
	<div class={stacked ? 'grid gap-1' : 'min-w-0'}>
		<svelte:element this={tag} id={headingId} class="{sizeClass} leading-snug font-bold">
			{#if stacked}
				<!-- Stretched link: the whole tile is clickable; the heading is the accessible name. -->
				<a
					{href}
					use:trackCleaner={clicked}
					class="underline-offset-3 group-hover:underline after:absolute after:inset-0 after:rounded-xl"
				>
					{listing.name}
				</a>
			{:else}
				<!-- Stretched link: the whole card is clickable; the card shows the focus ring. -->
				<a
					{href}
					use:trackCleaner={clicked}
					class="underline-offset-3 group-hover:underline focus-visible:outline-none after:absolute after:inset-0 after:rounded-xl"
				>
					{listing.name}
				</a>
			{/if}
		</svelte:element>
		{#if stacked}<Rating value={listing.rating_ave} count={listing.review_count} />{/if}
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
				sources={listing.image_sources}
				sizes="112px"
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
		class="group relative grid grid-cols-[7rem_minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-white transition-[border-color,box-shadow] duration-150 hover:border-slate/40 hover:shadow-[0_2px_12px_rgb(27_42_65/0.08)] has-focus-visible:ring-3 has-focus-visible:ring-teal/30 sm:h-64 sm:grid-cols-[16rem_minmax(0,1fr)] {listing.is_featured
			? 'bg-premium-tint/40'
			: ''}"
	>
		<!-- Main image: a square flush to the card's left edge, full height from sm up; a non-square image shows whole. -->
		<ProviderLogo
			fit="contain"
			src={listing.image_url}
			sources={listing.image_sources}
			sizes="(min-width: 640px) 256px, 112px"
			name={listing.name}
			initialsClass="text-3xl sm:text-5xl"
			class="size-28 self-start rounded-none border-0 bg-cloud sm:size-64"
		/>

		<div class="grid min-w-0 content-start gap-2 overflow-hidden p-4 sm:gap-2.5 sm:p-5">
			{#if listing.is_featured}
				<SponsoredBadge class="w-fit" />
			{/if}
			{@render title('text-lg')}

			{#if video || photoCount}
				<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
					<ul class="flex gap-1.5" aria-hidden="true">
						{#if video}
							<li class="relative size-12 shrink-0 overflow-hidden rounded-md bg-navy sm:size-14">
								{#if video.thumb}
									<img src={video.thumb} alt="" loading="lazy" decoding="async" class="size-full object-cover" />
								{/if}
								<span class="absolute inset-0 grid place-items-center bg-navy/25">
									<span class="grid size-6 place-items-center rounded-full bg-white/90 text-navy">
										<Play class="size-3 translate-x-px fill-current" />
									</span>
								</span>
							</li>
						{/if}
						{#each thumbs as photo, i (i)}
							<li class={['size-12 shrink-0 overflow-hidden rounded-md bg-cloud sm:size-14', i >= (video ? 2 : 3) && 'hidden sm:block']}>
								{#if photo.avif}
									<picture class="contents">
										<source type="image/avif" srcset={photo.avif} sizes="56px" />
										<source type="image/webp" srcset={photo.webp} sizes="56px" />
										<img src={photo.src} srcset={photo.fallback} sizes="56px" width={photo.width} height={photo.height} alt="" loading="lazy" decoding="async" class="size-full object-cover" />
									</picture>
								{:else}
									<img src={photo.src} width={photo.width} height={photo.height} alt="" loading="lazy" decoding="async" class="size-full object-cover" />
								{/if}
							</li>
						{/each}
					</ul>
					<p class="flex items-center gap-4 text-sm font-medium text-navy">
						{#if photoCount}
							<span class="inline-flex items-center gap-1.5"><Images class="size-4 text-slate" aria-hidden="true" />{photoCount} {photoCount === 1 ? 'Image' : 'Images'}</span>
						{/if}
						{#if video}
							<span class="inline-flex items-center gap-1.5"><Play class="size-3.5 fill-current text-slate" aria-hidden="true" />Video</span>
						{/if}
					</p>
				</div>
			{/if}

			{#if about}
				<p class="line-clamp-2 max-w-[65ch] text-[0.95rem] text-slate">{about}</p>
			{/if}
			{#if review}
				<blockquote class="flex max-w-[65ch] items-start gap-2 text-[0.95rem] text-charcoal">
					<MessageSquare class="mt-1 size-4 shrink-0 text-slate" aria-hidden="true" />
					<p class="line-clamp-1">“{review.review_text.trim()}”{#if review.author_title}<span class="sr-only">, {review.author_title}</span>{/if}</p>
				</blockquote>
			{/if}
		</div>
	</article>
{/if}
