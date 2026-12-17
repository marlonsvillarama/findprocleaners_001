<script>
	import MapPin from '@lucide/svelte/icons/map-pin';

	import ProviderLogo from '$lib/components/provider/provider-logo.svelte';
	import Rating from '$lib/components/provider/rating.svelte';
	import { listingOffers, services } from '$lib/data/services.js';
	import { markdownText } from '$lib/data/markdown-text.js';
	import { cn, formatPlace, listingHref } from '$lib/utils.js';

	/** The business a form is about: shown under the h1 of the review and contact pages. */
	let { listing: l, label = 'Business', class: className = '' } = $props();

	const place = $derived(formatPlace(l.city));
	const mainService = $derived(services.find((s) => listingOffers(l.types, s)));
</script>

<section
	aria-label={label}
	class={cn('grid gap-5 rounded-xl bg-cloud p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:p-6', className)}
>
	<ProviderLogo src={l.image_url} sources={l.image_sources} sizes="(min-width: 640px) 96px, 80px" name={l.name} class="size-20 rounded-xl bg-white sm:size-24" />
	<div class="grid min-w-0 gap-1.5">
		<a href={listingHref(l)} class="text-xl font-bold text-navy underline-offset-3 hover:underline">{l.name}</a>
		<div class="flex flex-wrap items-center gap-x-5 gap-y-1 text-charcoal">
			{#if mainService}
				<span class="inline-flex items-center gap-1.5">
					<mainService.icon class="size-4 text-slate" aria-hidden="true" />
					{mainService.label}
				</span>
			{/if}
			{#if place}
				<span class="inline-flex items-center gap-1.5">
					<MapPin class="size-4 text-slate" aria-hidden="true" />
					{place}
				</span>
			{/if}
			<Rating value={l.rating_ave} count={l.review_count} />
		</div>
		{#if l.description}
			<p class="line-clamp-2 text-[0.95rem] text-slate">{markdownText(l.description)}</p>
		{/if}
	</div>
</section>
