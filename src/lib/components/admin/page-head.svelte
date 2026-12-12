<script>
	import { cn } from '$lib/utils.js';

	/** Screen title row: heading, one line of context, actions on the right. */
	let { title, children, actions, class: className = '' } = $props();
</script>

<div class={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-3', className)}>
	<div class="min-w-0">
		<h1 class="text-2xl font-bold tracking-tight text-navy">{title}</h1>
		{#if children}<p class="mt-1 text-[0.95rem] text-slate">{@render children()}</p>{/if}
	</div>
	{#if actions}<div class="flex flex-wrap items-center gap-2">{@render actions()}</div>{/if}
</div>
