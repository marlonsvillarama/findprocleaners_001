<script>
	import { regions } from '$lib/data/regions.js';
	import { placeHref } from '$lib/data/places.js';
</script>

<section aria-labelledby="regions-heading" id="regions" class="bg-cloud py-12 sm:py-14">
	<div class="container-page">
		<div class="mb-8 grid gap-2">
			<h2 id="regions-heading" class="text-3xl sm:text-4xl">Browse by region</h2>
			<p class="text-lg text-slate">From Kaitaia to Bluff, find cleaners where you are.</p>
		</div>

		<!-- Plain links, no cards: one per region, north to south. -->
		<ul class="grid grid-cols-2 gap-x-8 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
			{#each regions as region (region.slug)}
				<li>
					<a
						href={placeHref(region.slug)}
						class="inline-flex min-h-11 items-center text-base font-semibold text-navy underline-offset-3 hover:text-teal hover:underline sm:text-lg"
					>
						{region.name}
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>
