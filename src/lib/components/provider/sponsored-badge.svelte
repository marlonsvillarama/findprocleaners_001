<script>
	/**
	 * Paid-placement label (BRIEF.md §12.1). Premium Gold, deliberately unlike the
	 * green Verified badge so paid status is never mistaken for a checked credential.
	 * overlay: white pill for photo/logo covers. tint: gold-tinted pill on white.
	 */
	import { cn } from '$lib/utils.js';

	/** @type {{ variant?: 'overlay' | 'tint', class?: string }} */
	let { variant = 'tint', class: className = '' } = $props();
</script>

<span
	class={cn(
		'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold text-premium',
		variant === 'overlay'
			? 'bg-white/95 shadow-[0_1px_3px_rgb(27_42_65/0.15)]'
			: 'bg-premium-tint ring-1 ring-premium/25',
		className
	)}
>
	Sponsored
</span>
