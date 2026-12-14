<script>
	import { cn } from '$lib/utils.js';
	import { listingServices } from '$lib/data/services.js';

	/** A listing's services as icon and text rows, two columns from sm (the profile's About section). */
	let { types, class: className = '' } = $props();

	const items = $derived(listingServices(types));
</script>

{#if items.length}
	<ul class={cn('grid gap-x-12 gap-y-5 sm:grid-cols-2', className)} aria-label="Services">
		{#each items as item (item.slug ?? item.label)}
			<li class="flex items-center gap-3 text-lg text-charcoal">
				<item.icon class="size-6 shrink-0 text-slate" strokeWidth={1.5} aria-hidden="true" />
				{item.label}
			</li>
		{/each}
	</ul>
{/if}
