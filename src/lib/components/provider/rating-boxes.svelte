<script>
	/**
	 * Rating on a search result row: each star in its own square, then the
	 * score and the review count ("4.2 (5 reviews)"). The squares are
	 * decorative; the score and the sr-only sentence carry the rating.
	 * Half stars fill the left half of their square (same rounding as stars.svelte).
	 */
	import Star from '@lucide/svelte/icons/star';
	import { starsFor } from './stars.svelte';
	import { cn } from '$lib/utils.js';

	let { value = 0, count = 0, class: className = '' } = $props();

	const rating = $derived((Math.round(Number(value || 0) * 10) / 10).toFixed(1));
	const stars = $derived(starsFor(value));
	const boxes = $derived([
		...Array(stars.full).fill('full'),
		...(stars.half ? ['half'] : []),
		...Array(stars.empty).fill('empty')
	]);
	const box = 'relative flex size-6 items-center justify-center overflow-hidden rounded-[5px]';
	const star = 'relative size-4 fill-white text-white';
</script>

{#if count > 0}
	<p class={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.95rem]', className)}>
		<span class="flex gap-0.5" aria-hidden="true">
			{#each boxes as kind, i (i)}
				<span class={cn(box, kind === 'full' ? 'bg-[#B45309]' : 'bg-slate/20')}>
					{#if kind === 'half'}<span class="absolute inset-y-0 left-0 w-1/2 bg-[#B45309]"></span>{/if}
					<Star class={star} strokeWidth={2} />
				</span>
			{/each}
		</span>
		<span aria-hidden="true"><span class="font-semibold text-navy">{rating}</span> <span class="text-slate">({count} {count === 1 ? 'review' : 'reviews'})</span></span>
		<span class="sr-only">Rated {rating} out of 5 from {count} {count === 1 ? 'review' : 'reviews'}</span>
	</p>
{:else}
	<p class={cn('text-[0.95rem] text-slate', className)}>No reviews yet</p>
{/if}
