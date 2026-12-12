<script>
	import X from '@lucide/svelte/icons/x';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import { fly, fade } from 'svelte/transition';
	import { quintOut } from 'svelte/easing';
	import { crm } from '$lib/admin/store.svelte.js';
</script>

<!-- Polite live region: confirmations never steal focus. Bottom left, clear of the
     side panel's actions on the right. -->
<div
	data-live-region
	class="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-center gap-2 sm:right-auto sm:bottom-6 sm:left-6 sm:items-start lg:left-[16.5rem]"
	role="status"
	aria-live="polite"
>
	{#each crm.toasts as toast (toast.id)}
		<div
			in:fly={{ y: 12, duration: 220, easing: quintOut }}
			out:fade={{ duration: 140 }}
			class="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl bg-navy py-2.5 pr-2 pl-4 text-[0.95rem] text-white shadow-card-hover"
		>
			<CircleCheck class="size-5 shrink-0 text-mist" aria-hidden="true" strokeWidth={2} />
			<p class="min-w-0 flex-1">{toast.text}</p>
			{#if toast.undo}
				<button
					type="button"
					onclick={() => crm.undo(toast.id)}
					class="h-9 shrink-0 rounded-lg px-3 text-sm font-bold text-mist underline-offset-3 hover:bg-white/10 hover:underline focus-visible:ring-2 focus-visible:ring-mist focus-visible:outline-none"
				>
					Undo
				</button>
			{/if}
			<button
				type="button"
				onclick={() => crm.dismiss(toast.id)}
				class="flex size-9 shrink-0 items-center justify-center rounded-lg text-mist hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-mist focus-visible:outline-none"
				aria-label="Dismiss"
			>
				<X class="size-4" aria-hidden="true" />
			</button>
		</div>
	{/each}
</div>
