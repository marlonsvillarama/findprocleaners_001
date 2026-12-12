<script>
	import { cn } from '$lib/utils.js';

	let { src = '', name = '', class: className = '', eager = false } = $props();

	let failed = $state(false);

	const initials = $derived(
		name
			.replace(/[^\p{L}\p{N}\s]/gu, '')
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0].toUpperCase())
			.join('')
	);
</script>

<div
	class={cn(
		'flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white',
		className
	)}
>
	{#if src && !failed}
		<img
			{src}
			alt="{name} logo"
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			class="size-full object-contain p-1.5"
			onerror={() => (failed = true)}
		/>
	{:else}
		<span class="text-xl font-extrabold text-slate" aria-hidden="true">{initials}</span>
	{/if}
</div>
