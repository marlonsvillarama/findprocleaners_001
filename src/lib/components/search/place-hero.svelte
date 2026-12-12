<script>
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { placePhotoCredits } from '$lib/content/place-photos.js';

	/**
	 * Full-width hero for place and place+service pages: the place's photo under
	 * the same navy overlay as the homepage hero, breadcrumb, h1 and a short blurb.
	 * Photos live in src/lib/assets/places/{slug}.jpg; a town without its own photo
	 * uses its region's, and a place with neither gets the plain navy band.
	 */
	let {
		heading,
		blurb = '',
		/** Breadcrumb trail: [{ name, href }]; the last item is the current page. */
		crumbs = [],
		/** Slugs to look for a photo under, most specific first (town, then region). */
		photoSlugs = []
	} = $props();

	const photos = import.meta.glob('/src/lib/assets/places/*.jpg', {
		eager: true,
		import: 'default',
		query: { enhanced: true }
	});

	const photo = $derived.by(() => {
		for (const slug of photoSlugs) {
			const src = photos[`/src/lib/assets/places/${slug}.jpg`];
			if (src) return { src, credit: placePhotoCredits[slug] ?? null };
		}
		return null;
	});
</script>

<!-- z-10 keeps the hero above the content that follows, as on the homepage. -->
<section aria-labelledby="place-heading" class="relative isolate z-10 bg-navy">
	{#if photo}
		<div class="absolute inset-0 -z-10 overflow-hidden">
			<enhanced:img
				src={photo.src}
				alt=""
				sizes="100vw"
				fetchpriority="high"
				class="size-full object-cover saturate-[0.55]"
			/>
			<div class="absolute inset-0 bg-navy/75"></div>
			<div class="absolute inset-0 bg-gradient-to-b from-navy/40 to-navy/80"></div>
		</div>
	{/if}

	<div class="container-page grid gap-3 py-10 sm:py-14">
		{#if crumbs.length}
			<nav aria-label="Breadcrumb">
				<ol class="flex flex-wrap items-center gap-1 text-[0.95rem] text-white/80">
					{#each crumbs as crumb, i (crumb.href)}
						{#if i > 0}<li aria-hidden="true"><ChevronRight class="size-4" /></li>{/if}
						{#if i === crumbs.length - 1}
							<li aria-current="page" class="font-semibold text-white">{crumb.name}</li>
						{:else}
							<li>
								<a
									href={crumb.href}
									class="underline-offset-3 hover:text-white hover:underline focus-visible:text-white"
									>{crumb.name}</a
								>
							</li>
						{/if}
					{/each}
				</ol>
			</nav>
		{/if}

		<h1 id="place-heading" class="max-w-4xl text-3xl text-balance text-white sm:text-4xl lg:text-[2.75rem]">
			{heading}
		</h1>

		{#if blurb}
			<p class="max-w-2xl text-lg text-pretty text-white/85">{blurb}</p>
		{/if}
	</div>

	{#if photo?.credit}
		<p class="absolute inset-x-3 bottom-2 text-right text-xs text-white/60 sm:right-5 sm:left-auto">
			Photo:
			<a
				href={photo.credit.source}
				class="underline-offset-2 hover:text-white hover:underline"
				rel="noopener"
				target="_blank">{photo.credit.author}</a
			>, {photo.credit.licence}
		</p>
	{/if}
</section>
