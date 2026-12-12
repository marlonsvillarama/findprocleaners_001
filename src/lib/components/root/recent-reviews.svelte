<script>
	import Rating from '$lib/components/provider/rating.svelte';
	import { formatPlace, listingHref } from '$lib/utils.js';

	/** @type {{ reviews?: { id: any, text: string, author: string, date: string, listing: { id: any, name: string, city: string, rating?: number, reviewCount?: number } }[] }} */
	let { reviews = [] } = $props();

	function month(ts) {
		if (!ts) return '';
		const d = new Date(ts);
		return Number.isNaN(d.getTime())
			? ''
			: d.toLocaleDateString('en-NZ', { month: 'long', year: 'numeric' });
	}
</script>

{#if reviews.length}
	<section aria-labelledby="reviews-heading" class="py-16 sm:py-20">
		<div class="container-page">
			<div class="mb-8 grid gap-2 sm:mb-10">
				<h2 id="reviews-heading" class="text-3xl sm:text-4xl">What Kiwis are saying</h2>
				<p class="text-lg text-slate">Recent reviews of cleaners listed here, from public review sites.</p>
			</div>

			<!-- Swipeable row on phones, three columns on desktop. -->
			<ul
				class="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
			>
				{#each reviews as review (review.id)}
					<li class="w-[85%] min-w-0 shrink-0 snap-start md:w-auto">
						<figure class="grid h-full grid-cols-[minmax(0,1fr)] content-between gap-5 rounded-xl bg-cloud p-6">
							<blockquote>
								<p class="line-clamp-4 min-h-[4lh] text-charcoal">“{review.text}”</p>
							</blockquote>
							<figcaption class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1 text-[0.95rem]">
								<span class="truncate font-semibold text-navy">{review.author || 'Customer'}</span>
								<!-- Full card width for the business name; it truncates only when it must. -->
								<a
									href={listingHref(review.listing)}
									title={review.listing.name}
									class="link-teal truncate font-semibold">{review.listing.name}</a
								>
								<Rating value={review.listing.rating} count={review.listing.reviewCount} />
								<span class="text-sm text-slate">
									{[formatPlace(review.listing.city), month(review.date)].filter(Boolean).join(', ')}
								</span>
							</figcaption>
						</figure>
					</li>
				{/each}
			</ul>
		</div>
	</section>
{/if}
