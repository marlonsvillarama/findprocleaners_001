<script>
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import ImageIcon from '@lucide/svelte/icons/image';

	/**
	 * A row of work photos that scrolls sideways: swipe on touch, arrow buttons
	 * on larger screens. Each photo carries its caption on a bar along the bottom.
	 * With no photos it shows neutral placeholder tiles that scroll the same way.
	 */
	/** @type {{ photos: { id: any, url: string, caption: string }[], name: string }} */
	let { photos, name } = $props();

	let strip = $state();
	let atStart = $state(true);
	let atEnd = $state(false);
	const empty = $derived(photos.length === 0);
	const tile = 'relative aspect-[4/3] h-56 shrink-0 snap-start overflow-hidden rounded-xl sm:h-72';

	function update() {
		if (!strip) return;
		atStart = strip.scrollLeft <= 4;
		atEnd = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4;
	}

	function step(direction) {
		const first = strip?.firstElementChild;
		if (!first) return;
		const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
		const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
		strip.scrollBy({
			left: direction * (first.getBoundingClientRect().width + gap),
			behavior: reduce ? 'auto' : 'smooth'
		});
	}

	$effect(() => {
		update();
		const ro = new ResizeObserver(update);
		ro.observe(strip);
		return () => ro.disconnect();
	});

	const arrow =
		'absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-navy shadow-[0_2px_10px_rgb(27_42_65/0.18)] transition-[opacity,transform] hover:scale-105 active:scale-95 md:flex';
</script>

<div class="relative">
	<ul
		bind:this={strip}
		onscroll={update}
		aria-label={empty ? undefined : `Photos of work by ${name}`}
		aria-hidden={empty ? 'true' : undefined}
		class="relative flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
	>
		{#each { length: empty ? 5 : 0 } as _, i (i)}
			<li class="{tile} grid place-content-center justify-items-center gap-2 bg-cloud ring-1 ring-navy/5 ring-inset">
				<ImageIcon class="size-10 text-slate/40" strokeWidth={1.5} />
				{#if i === 0}<span class="text-slate">No photos yet</span>{/if}
			</li>
		{/each}
		{#each photos as photo (photo.id)}
			<li class="{tile} bg-cloud">
				<img
					src={photo.url}
					alt={photo.caption || `Work by ${name}`}
					width="1200"
					height="900"
					loading="lazy"
					decoding="async"
					class="size-full object-cover"
				/>
				{#if photo.caption}
					<p
						class="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-navy/85 via-navy/55 to-transparent px-4 pt-10 pb-3 text-[0.95rem] font-medium text-white"
						aria-hidden="true"
					>
						{photo.caption}
					</p>
				{/if}
			</li>
		{/each}
	</ul>

	{#if empty}
		<p class="sr-only">No photos yet.</p>
	{/if}

	{#if !atStart}
		<button type="button" class="{arrow} left-3" aria-label={empty ? 'Scroll left' : 'Previous photo'} tabindex={empty ? -1 : undefined} onclick={() => step(-1)}>
			<ChevronLeft class="size-6" aria-hidden="true" />
		</button>
	{/if}
	{#if !atEnd}
		<button type="button" class="{arrow} right-3" aria-label={empty ? 'Scroll right' : 'Next photo'} tabindex={empty ? -1 : undefined} onclick={() => step(1)}>
			<ChevronRight class="size-6" aria-hidden="true" />
		</button>
	{/if}
</div>

{#if empty}
	<p class="mt-3 text-[0.95rem] text-slate">
		Is this your business? <a href="/list-your-business" class="link-teal">Add photos of your work</a>
	</p>
{/if}
