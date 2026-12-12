<script>
	import Stars from './stars.svelte';
	import { cn } from '$lib/utils.js';

	let { value = 0, count = 0, class: className = '' } = $props();

	const rating = $derived((Math.round(Number(value || 0) * 10) / 10).toFixed(1));
</script>

{#if count > 0}
	<p class={cn('inline-flex shrink-0 items-center gap-1.5 text-[0.95rem] whitespace-nowrap', className)}>
		<!-- Decorative: the number and the sr-only sentence carry the rating. -->
		<Stars {value} />
		<span class="font-bold text-navy" aria-hidden="true">{rating}</span>
		<span class="-ml-0.5 text-slate" aria-hidden="true">({count})</span>
		<span class="sr-only">Rated {rating} out of 5 from {count} {count === 1 ? 'review' : 'reviews'}</span>
	</p>
{:else}
	<p class={cn('shrink-0 text-[0.95rem] whitespace-nowrap text-slate', className)}>No reviews yet</p>
{/if}
