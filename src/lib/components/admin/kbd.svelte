<script>
	import { cn } from '$lib/utils.js';

	/** A key hint. Decorative by default: the control it sits on carries the name. */
	let { children, class: className = '' } = $props();
</script>

<kbd
	class={cn(
		'inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-border bg-white px-1 font-sans text-xs font-semibold text-slate shadow-[0_1px_0_var(--color-border)]',
		className
	)}>{@render children?.()}</kbd
>
