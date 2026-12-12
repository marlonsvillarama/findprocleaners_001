<script module>
	/**
	 * Stars for a score, from the one-decimal value shown beside them:
	 * .0–.2 rounds down, .3–.8 adds a half star, .9 rounds up.
	 * @returns {{ full: number, half: boolean, empty: number }}
	 */
	export function starsFor(value) {
		const shown = Math.min(5, Math.max(0, Math.round(Number(value || 0) * 10) / 10));
		let full = Math.floor(shown);
		const tenths = Math.round((shown - full) * 10);
		const half = tenths >= 3 && tenths <= 8;
		if (tenths === 9) full += 1;
		return { full, half, empty: 5 - full - (half ? 1 : 0) };
	}
</script>

<script>
	import Star from '@lucide/svelte/icons/star';
	import { cn } from '$lib/utils.js';

	/** Decorative five-star row; pair it with the score as text. */
	let { value = 0, class: className = '' } = $props();

	const stars = $derived(starsFor(value));
	const filled = 'size-4 fill-[#B45309] text-[#B45309]';
	const dim = 'size-4 fill-slate/30 text-slate/30';
</script>

<span class={cn('inline-flex shrink-0 gap-0.5', className)} aria-hidden="true">
	{#each { length: stars.full } as _, i (i)}
		<Star class={filled} />
	{/each}
	{#if stars.half}
		<span class="relative inline-flex">
			<Star class={dim} />
			<Star class="{filled} absolute inset-0 [clip-path:inset(0_50%_0_0)]" />
		</span>
	{/if}
	{#each { length: stars.empty } as _, i (i)}
		<Star class={dim} />
	{/each}
</span>
