<script>
	import { cn, parseTypes } from '$lib/utils.js';

	let { types, limit = 4, class: className = '' } = $props();

	const tags = $derived(parseTypes(types, limit));
</script>

{#if tags.length}
	<ul class={cn('flex flex-wrap gap-1.5', className)} aria-label="Services">
		{#each tags as tag (tag)}
			<li class="rounded-md bg-mist px-2.5 py-1 text-sm font-medium text-navy">{tag}</li>
		{/each}
	</ul>
{/if}
