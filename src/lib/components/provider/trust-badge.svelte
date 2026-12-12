<script>
	/**
	 * Verified-attribute badge (BRIEF.md §8.5). Only render when the attribute
	 * has actually been verified.
	 */
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import Leaf from '@lucide/svelte/icons/leaf';
	import ShieldCheck from '@lucide/svelte/icons/shield-check';

	/** @type {{ kind: 'verified' | 'insured' | 'eco' | 'vetted' }} */
	let { kind } = $props();

	const badges = {
		verified: { icon: BadgeCheck, label: 'Verified business' },
		insured: { icon: ShieldCheck, label: 'Insured' },
		vetted: { icon: ShieldCheck, label: 'Police-vetted' },
		eco: { icon: Leaf, label: 'Eco-friendly products' }
	};

	const badge = $derived(badges[kind]);
</script>

{#if badge}
	<span
		class="inline-flex items-center gap-1 rounded-md bg-[#F0F9F3] px-2 py-1 text-sm font-semibold text-verified"
	>
		<badge.icon class="size-4" aria-hidden="true" />
		{badge.label}
	</span>
{/if}
