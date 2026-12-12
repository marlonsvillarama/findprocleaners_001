<script>
	import { cn } from '$lib/utils.js';

	/** What to do next when a list is empty or a filter matches nothing. */
	let { icon: Icon = null, title, children, action, class: className = '' } = $props();
</script>

<div class={cn('flex flex-col items-center px-6 py-14 text-center', className)}>
	{#if Icon}
		<span class="mb-4 flex size-11 items-center justify-center rounded-xl bg-mist text-teal-dark" aria-hidden="true">
			<Icon class="size-5" strokeWidth={2} />
		</span>
	{/if}
	<p class="text-base font-bold text-navy">{title}</p>
	{#if children}
		<p class="mt-1 max-w-[46ch] text-[0.95rem] text-slate">{@render children()}</p>
	{/if}
	{#if action}
		<div class="mt-4">{@render action()}</div>
	{/if}
</div>
