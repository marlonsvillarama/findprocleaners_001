<script>
	/**
	 * The detail panel beside a list. From 1280px it is a column beside the
	 * list, which stays usable (complementary, not modal). Narrower it covers
	 * the list (a drawer, then a full sheet), so it becomes a modal dialog:
	 * everything behind it is inert and the page stops scrolling.
	 * Escape closes it; the parent returns focus to the row that opened it.
	 *
	 * With `drawer`, it is an overlay drawer at every width instead: fixed to
	 * the right edge, modal over a scrim (click it to close), sliding in and
	 * out (drawer-motion.js). The page is released as soon as it starts to
	 * leave, and `onclosing` fires then, so focus can go back at once.
	 */
	import X from '@lucide/svelte/icons/x';
	import { onMount } from 'svelte';
	import { cn } from '$lib/utils.js';
	import { scrim, slide } from './drawer-motion.js';

	let { title, subtitle = '', onclose, onclosing, header, children, footer, label = 'Details', drawer = false, class: className = '' } = $props();

	const headingId = `panel-${Math.random().toString(36).slice(2, 8)}`;
	let heading;
	let panel;
	let modal = $state(drawer);

	onMount(() => {
		const wide = matchMedia('(min-width: 1280px)');
		const update = () => (modal = drawer || !wide.matches);
		update();
		wide.addEventListener('change', update);
		heading?.focus({ preventScroll: true });
		return () => wide.removeEventListener('change', update);
	});

	// Modal: make every element outside the panel inert (the toast region and the scrim stay live).
	let held = null;
	function hold() {
		if (held || !modal || !panel) return;
		const made = [];
		for (let node = panel; node && node !== document.body; node = node.parentElement) {
			for (const sib of node.parentElement?.children ?? []) {
				if (sib === node || sib.inert || sib.hasAttribute('data-live-region') || sib.hasAttribute('data-scrim') || sib.tagName === 'SCRIPT') continue;
				sib.inert = true;
				made.push(sib);
			}
		}
		held = { made, overflow: document.body.style.overflow };
		document.body.style.overflow = 'hidden';
	}
	function release() {
		if (!held) return;
		for (const el of held.made) el.inert = false;
		document.body.style.overflow = held.overflow;
		held = null;
	}
	$effect(() => {
		if (!modal || !panel) return;
		hold();
		return release;
	});

	/** The drawer has started to leave: give the page back now, not after the exit.
	    Reopened mid-way, it reverses and onintrostart holds the page again. */
	function leaving() {
		release();
		onclosing?.();
	}

	function onkeydown(e) {
		if (e.key === 'Escape' && !e.defaultPrevented) {
			e.preventDefault();
			onclose();
		}
	}
</script>

{#if drawer && modal}
	<!-- Scrim: a pointer target only; Escape and the close button cover keyboards. -->
	<div data-scrim transition:scrim|global class="fixed inset-0 z-40 bg-navy/30" aria-hidden="true" onclick={onclose}></div>
{/if}
<!-- Escape inside the panel closes it, wherever focus is (text fields included). -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
	bind:this={panel}
	role={modal ? 'dialog' : 'complementary'}
	aria-modal={modal ? 'true' : undefined}
	aria-label={modal ? undefined : label}
	aria-labelledby={modal ? headingId : undefined}
	data-panel
	{onkeydown}
	transition:slide|global={{ enabled: drawer }}
	onoutrostart={drawer ? leaving : undefined}
	onintrostart={drawer ? hold : undefined}
	class={cn(
		drawer
			? // Every width: an overlay drawer from the right edge, over a scrim.
				'fixed inset-y-0 right-0 z-50 flex w-[min(26rem,calc(100vw-3rem))] flex-col border-l border-border bg-white shadow-[-8px_0_28px_rgb(27_42_65/0.10)]'
			: [
					// Phones and tablets: a full-screen sheet. 1024–1279: a drawer over the list.
					// 1280 and up: a column beside the list, which stays fully usable.
					'fixed inset-0 z-50 flex flex-col bg-white',
					'lg:inset-auto lg:top-0 lg:right-0 lg:bottom-0 lg:z-30 lg:w-[30rem] lg:border-l lg:border-border lg:shadow-[-8px_0_28px_rgb(27_42_65/0.10)]',
					'xl:sticky xl:right-auto xl:bottom-auto xl:z-auto xl:h-[calc(100dvh-4rem)] xl:w-auto xl:shadow-none'
				],
		className
	)}
>
	<div class="flex items-start gap-3 border-b border-border px-5 py-4">
		<div class="min-w-0 flex-1">
			{@render header?.()}
			<h2 id={headingId} bind:this={heading} tabindex="-1" class="text-lg leading-snug font-bold text-balance text-navy focus:outline-none">
				{title}
			</h2>
			{#if subtitle}<p class="mt-0.5 text-sm text-slate">{subtitle}</p>{/if}
		</div>
		<button
			type="button"
			onclick={onclose}
			class="-mt-1 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-lg text-slate hover:bg-cloud hover:text-navy focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
			aria-label="Close panel"
		>
			<X class="size-5" aria-hidden="true" />
		</button>
	</div>
	<div class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
		{@render children()}
	</div>
	{#if footer}
		<div class="border-t border-border bg-cloud px-5 py-3">{@render footer()}</div>
	{/if}
</div>
