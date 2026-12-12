<script>
	import { regions } from '$lib/data/regions.js';
	import { placeForCity, placeHref } from '$lib/data/places.js';
</script>

<section aria-labelledby="regions-heading" id="regions" class="bg-cloud py-12 sm:py-14">
	<div class="container-page">
		<div class="mb-8 grid gap-2">
			<h2 id="regions-heading" class="text-3xl sm:text-4xl">Browse by region</h2>
			<p class="text-lg text-slate">From Kaitaia to Bluff, find cleaners where you are.</p>
		</div>

		<!-- Plain lists, no cards: region heading, then its towns stacked underneath. -->
		<ul class="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
			{#each regions as region (region.slug)}
				<li>
					<h3 class="text-base sm:text-lg">
						<a
							href={placeHref(region.slug)}
							class="inline-flex min-h-8 items-center text-navy underline-offset-3 hover:text-teal hover:underline"
						>
							{region.name}
						</a>
					</h3>
					<ul class="mt-1 grid gap-0.5">
						{#each region.towns as town (town.name)}
							<li>
								<a
									href={placeHref(placeForCity(town.name) ?? region.slug)}
									class="inline-flex min-h-8 items-center text-charcoal underline-offset-3 hover:text-teal hover:underline"
									>{town.name}</a
								>
							</li>
						{/each}
					</ul>
				</li>
			{/each}
		</ul>

	</div>
</section>
