<script>
	import Plus from '@lucide/svelte/icons/plus';
	import ProviderCard from '$lib/components/provider/provider-card.svelte';

	let { listings = [] } = $props();

	const SLOTS = 4;
	const openSlots = $derived(Math.max(0, SLOTS - listings.length));
</script>

<!-- Sponsored row (BRIEF.md §12.1): sits under the hero, below the search, never inside it. -->
{#if listings.length}
	<section aria-labelledby="sponsored-heading" class="py-12 sm:py-14">
		<div class="container-page">
			<h2 id="sponsored-heading" class="mb-6 text-2xl sm:text-3xl">Featured cleaners</h2>
			<!-- Swipeable row on phones (the next card peeks in), grid from tablet up. -->
			<ul
				class="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4"
			>
				{#each listings as listing, i (listing.id)}
					<li class="w-[78%] shrink-0 snap-start sm:w-auto">
						<ProviderCard {listing} layout="tile" source="featured" position={i + 1} />
					</li>
				{/each}
				<!-- Unsold places advertise themselves on larger screens; phones skip the filler. -->
				{#each { length: openSlots } as _, i (i)}
					<li class="hidden lg:block">
						<a
							href="/list-your-business"
							class="flex aspect-[3/2] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-coolgrey px-4 text-center text-slate transition-colors hover:border-teal hover:bg-mist hover:text-teal"
						>
							<Plus class="size-6" aria-hidden="true" />
							<span class="font-semibold">Your business here</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
	</section>
{/if}
