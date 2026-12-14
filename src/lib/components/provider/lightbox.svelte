<script>
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Play from '@lucide/svelte/icons/play';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import X from '@lucide/svelte/icons/x';
	import { videoEmbed } from '$lib/data/video.js';
	import { fade } from 'svelte/transition';

	/**
	 * Full-screen viewer for a business's video and work photos, on a native
	 * modal <dialog> (focus stays inside, the page behind is inert, Esc closes).
	 * Items: { kind: 'video', video } or { kind: 'photo', sources?, url?, caption }.
	 * `index` opens it at that item (-1 is closed); onclose gets the last index.
	 */
	let { items = [], name = '', index = $bindable(-1), onclose = () => {} } = $props();

	let dialog = $state();
	let closing = $state(false);
	const count = $derived(items.length);
	const item = $derived(index >= 0 ? items[index] : null);
	const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	$effect(() => {
		if (index >= 0 && dialog && !dialog.open) {
			closing = false;
			dialog.showModal();
		}
	});

	const label = (it, i) => (it?.kind === 'video' ? 'Video' : `Photo ${i + 1 - (items[0]?.kind === 'video' ? 1 : 0)}`);
	const announce = $derived(item ? `${label(item, index)}, ${index + 1} of ${count}${item.caption ? `: ${item.caption}` : ''}` : '');
	const sideLabel = (dir) => {
		const it = items[index + dir];
		return `${dir < 0 ? 'Previous' : 'Next'}${it?.kind === 'photo' ? ' photo' : ''}`;
	};

	function go(i) {
		if (i >= 0 && i < count) index = i;
	}
	function close() {
		if (!dialog?.open || closing) return;
		closing = true;
		setTimeout(() => dialog?.close(), reduce() ? 0 : 150);
	}
	function closed() {
		const last = index;
		closing = false;
		index = -1;
		onclose(last);
	}
	function keys(e) {
		if (e.key === 'ArrowRight') go(index + 1);
		else if (e.key === 'ArrowLeft') go(index - 1);
		else if (e.key === 'Home') go(0);
		else if (e.key === 'End') go(count - 1);
		else return;
		e.preventDefault();
	}

	// Swipe: a horizontal drag of 50px, or a quick flick, moves one item.
	let start = null;
	function down(e) {
		if (e.pointerType === 'mouse' || !e.isPrimary) return;
		start = { x: e.clientX, y: e.clientY, t: performance.now() };
	}
	function up(e) {
		if (!start) return;
		const dx = e.clientX - start.x;
		const dy = e.clientY - start.y;
		const v = Math.abs(dx) / Math.max(1, performance.now() - start.t);
		start = null;
		if (Math.abs(dx) <= Math.abs(dy)) return;
		if (Math.abs(dx) >= 50 || (v > 0.11 && Math.abs(dx) > 10)) go(index + (dx < 0 ? 1 : -1));
	}

	/** A click anywhere but the item, its caption or a control closes. */
	function backdrop(e) {
		if (!e.target?.closest?.('[data-keep], button, a, iframe, video')) close();
	}

	// Load the photos either side so moving feels instant.
	$effect(() => {
		for (const i of [index - 1, index + 1]) {
			const it = items[i];
			if (it?.kind !== 'photo') continue;
			const img = new Image();
			img.sizes = '100vw';
			if (it.sources?.fallback) img.srcset = it.sources.fallback;
			img.src = it.sources?.src ?? it.url;
		}
	});

	const media = 'max-h-[calc(100dvh-10rem)] max-w-[calc(100vw-2rem)] sm:max-w-[calc(100vw-9rem)]';
	const side = 'absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-navy shadow-[0_2px_10px_rgb(0_0_0/0.25)] transition-transform hover:scale-105 active:scale-95 focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none';
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
<dialog
	bind:this={dialog}
	class="lightbox fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none touch-pan-y touch-pinch-zoom overflow-hidden bg-navy-900/[0.97] p-0 text-white"
	data-closing={closing ? '' : undefined}
	aria-label="Photos and video of work by {name}"
	onclose={closed}
	oncancel={(e) => {
		e.preventDefault();
		close();
	}}
	onkeydown={keys}
	onclick={backdrop}
	onpointerdown={down}
	onpointerup={up}
	onpointercancel={() => (start = null)}
>
	{#if item}
		<div class="flex h-full flex-col">
			<div class="flex items-center justify-between gap-4 px-4 pt-3 sm:px-6">
				<p class="text-sm font-medium text-white/80 tabular-nums">{index + 1} of {count}</p>
				<button type="button" class="-mr-2 grid size-11 place-items-center rounded-full text-white transition-colors hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none" aria-label="Close" onclick={close}>
					<X class="size-6" aria-hidden="true" />
				</button>
			</div>

			<div class="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-[4.5rem]" data-stage>
				{#key index}
					<figure class="lightbox-item m-0 grid justify-items-center gap-3" in:fade={{ duration: reduce() ? 0 : 150 }}>
						{#if item.kind === 'video'}
							{@const embed = videoEmbed(item.video)}
							{#if embed?.type === 'iframe'}
								<div data-keep class="relative overflow-hidden rounded-lg bg-black {embed.portrait ? 'aspect-[9/16]' : 'aspect-video'}" style="width: {embed.portrait ? 'min(calc(100vw - 2rem), calc((100dvh - 10rem) * 9 / 16))' : 'min(calc(100vw - 2rem), calc((100dvh - 10rem) * 16 / 9), 72rem)'}">
									<iframe src={embed.src} title="Video by {name}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" class="size-full border-0"></iframe>
								</div>
							{:else if embed?.type === 'file'}
								<!-- svelte-ignore a11y_media_has_caption -->
								<video data-keep src={embed.src} poster={item.video?.thumb || undefined} controls autoplay playsinline preload="metadata" title="Video by {name}" class="aspect-video rounded-lg bg-black object-contain" style="width: min(calc(100vw - 2rem), calc((100dvh - 10rem) * 16 / 9), 72rem)"></video>
							{:else}
								<div data-keep class="relative aspect-video overflow-hidden rounded-lg bg-black" style="width: min(calc(100vw - 2rem), calc((100dvh - 10rem) * 16 / 9), 72rem)">
									{#if item.video?.thumb}<img src={item.video.thumb} alt="" class="size-full object-cover opacity-60" />{/if}
									<div class="absolute inset-0 grid place-content-center justify-items-center gap-3 p-4 text-center text-white">
										{#if embed?.type === 'link'}
											<a href={embed.href} target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 font-semibold text-navy shadow-[0_2px_10px_rgb(0_0_0/0.25)] transition-transform hover:scale-[1.03] active:scale-[0.97] focus-visible:ring-3 focus-visible:ring-white/70 focus-visible:outline-none">
												<Play class="size-4 translate-x-px fill-current" aria-hidden="true" />
												Watch on {embed.host}
												<ExternalLink class="size-4" aria-hidden="true" /><span class="sr-only">(opens in a new tab)</span>
											</a>
										{:else}
											<span class="grid size-14 place-items-center rounded-full bg-white/90 text-navy"><Play class="size-6 translate-x-px fill-current" aria-hidden="true" /></span>
											<p>Sample video (dev server only)</p>
										{/if}
									</div>
								</div>
							{/if}
						{:else if item.sources?.avif}
							<picture class="contents">
								<source type="image/avif" srcset={item.sources.avif} sizes="100vw" />
								<source type="image/webp" srcset={item.sources.webp} sizes="100vw" />
								<img src={item.sources.src} srcset={item.sources.fallback} sizes="100vw" width={item.sources.width} height={item.sources.height} data-keep alt={item.caption || `Work by ${name}`} class="{media} h-auto w-auto rounded-lg bg-white/5 object-contain" />
							</picture>
						{:else}
							<img src={item.url ?? item.sources?.src} width={item.sources?.width} height={item.sources?.height} data-keep alt={item.caption || `Work by ${name}`} class="{media} h-auto w-auto rounded-lg bg-white/5 object-contain" />
						{/if}
						{#if item.caption}<figcaption data-keep class="max-w-[65ch] text-center text-[0.95rem] text-white/85">{item.caption}</figcaption>{/if}
					</figure>
				{/key}

				{#if index > 0}
					<button type="button" class="{side} left-2 sm:left-4" aria-label={sideLabel(-1)} onclick={() => go(index - 1)}>
						<ChevronLeft class="size-6" aria-hidden="true" />
					</button>
				{/if}
				{#if index < count - 1}
					<button type="button" class="{side} right-2 sm:right-4" aria-label={sideLabel(1)} onclick={() => go(index + 1)}>
						<ChevronRight class="size-6" aria-hidden="true" />
					</button>
				{/if}
			</div>
			<p class="sr-only" aria-live="polite">{announce}</p>
			<div class="h-6 shrink-0"></div>
		</div>
	{/if}
</dialog>

<style>
	/* Open: fade in with the item scaling from 0.96; close faster. Reduced motion: opacity only. */
	.lightbox {
		opacity: 1;
		transition: opacity 200ms cubic-bezier(0.23, 1, 0.32, 1), display 200ms allow-discrete, overlay 200ms allow-discrete;
	}
	.lightbox::backdrop {
		background: transparent;
	}
	.lightbox :global(.lightbox-item) {
		transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1);
	}
	@starting-style {
		.lightbox[open] {
			opacity: 0;
		}
		.lightbox[open] :global(.lightbox-item) {
			transform: scale(0.96);
		}
	}
	.lightbox[data-closing] {
		opacity: 0;
		transition-duration: 150ms;
	}
	.lightbox[data-closing] :global(.lightbox-item) {
		transform: scale(0.98);
		transition-duration: 150ms;
	}
	@media (prefers-reduced-motion: reduce) {
		.lightbox :global(.lightbox-item),
		.lightbox[data-closing] :global(.lightbox-item) {
			transform: none;
			transition: none;
		}
	}
</style>
