<script>
	import { cn } from '$lib/utils.js';

	/** @type {{ tone?: 'light' | 'dark', showDomain?: boolean, class?: string }} */
	let { tone = 'light', showDomain = false, class: className = '' } = $props();

	const dark = $derived(tone === 'dark');
</script>

<span class={cn('inline-flex items-center gap-2', className)}>
	<svg viewBox="0 0 24 24" class="size-8 shrink-0" aria-hidden="true" focusable="false">
		<path
			d="M12 1.5c-4.7 0-8.5 3.7-8.5 8.4 0 6 7.4 12.3 7.7 12.6.5.4 1.1.4 1.6 0 .3-.3 7.7-6.6 7.7-12.6 0-4.7-3.8-8.4-8.5-8.4z"
			fill={dark ? '#E6F2F0' : '#0F766E'}
		/>
		<path
			d="M12 5.2l1.35 3.15L16.5 9.7l-3.15 1.35L12 14.2l-1.35-3.15L7.5 9.7l3.15-1.35z"
			fill={dark ? '#1B2A41' : '#FFFFFF'}
		/>
	</svg>
	<span
		class={cn(
			'text-xl leading-none font-extrabold tracking-tight',
			dark ? 'text-white' : 'text-navy'
		)}
	>
		Find<span class={dark ? 'text-mist' : 'text-teal'}>Pro</span>Cleaners{#if showDomain}<span
				class={cn('font-semibold', dark ? 'text-mist' : 'text-slate')}>.co.nz</span
			>{/if}
	</span>
</span>
