<script>
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import ImageIcon from '@lucide/svelte/icons/image';
	import Play from '@lucide/svelte/icons/play';
	import { tick } from 'svelte';
	import Lightbox from './lightbox.svelte';

	/**
	 * A row of work photos that scrolls sideways: swipe on touch, arrow buttons
	 * on larger screens. Each photo carries its caption on a bar along the bottom.
	 * With no photos it shows neutral placeholder tiles that scroll the same way.
	 * The video, when there is one, comes first. Any tile opens the lightbox there.
	 */
	/** @type {{ photos: { id: any, url: string, caption: string, sources?: any }[], name: string, video?: { provider: string, id: string, thumb?: string } | null }} */
	let { photos, name, video = null } = $props();

	/** The lightbox's items, in strip order: the video, then the photos. */
	const items = $derived([...(video ? [{ kind: 'video', video, caption: '' }] : []), ...photos.map((p) => ({ kind: 'photo', ...p }))]);
	let openAt = $state(-1);
	/** Back on the tile last viewed, scrolled into view. */
	async function closed(last) {
		await tick();
		const el = strip?.querySelector(`[data-item="${last}"]`);
		el?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'auto' });
		el?.focus({ preventScroll: true });
	}

	let strip = $state();
	let atStart = $state(true);
	let atEnd = $state(false);
	const empty = $derived(photos.length === 0 && !video);
	const tile = 'relative aspect-[4/3] h-56 shrink-0 snap-start overflow-hidden rounded-xl sm:h-72';
	const open = 'group block size-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-teal/50 focus-visible:ring-inset';
	const zoom = 'transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:scale-[1.02]';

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
		{#if video}
			<li class="{tile} bg-navy">
				<button type="button" class="{open} cursor-pointer" data-item="0" aria-label="Play video" onclick={() => (openAt = 0)}>
					{#if video.thumb}<img src={video.thumb} alt="" loading="lazy" decoding="async" class="size-full object-cover {zoom}" />{/if}
					<span class="absolute inset-0 grid place-content-center justify-items-center gap-2 bg-navy/25 text-white">
						<span class="grid size-14 place-items-center rounded-full bg-white/95 text-navy shadow-[0_2px_10px_rgb(27_42_65/0.25)] transition-transform group-hover:scale-105"><Play class="size-6 translate-x-0.5 fill-current" aria-hidden="true" /></span>
					</span>
					<span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 via-navy/55 to-transparent px-4 pt-10 pb-3 text-left text-[0.95rem] font-medium text-white" aria-hidden="true">{video.provider === 'sample' ? 'Sample video' : 'Video'}</span>
				</button>
			</li>
		{/if}
		{#each photos as photo, i (photo.id)}
			{@const at = i + (video ? 1 : 0)}
			<li class="{tile} bg-cloud">
				<button type="button" class={open} data-item={at} aria-label="Open photo {i + 1} of {photos.length}{photo.caption ? `: ${photo.caption}` : ''}" onclick={() => (openAt = at)}>
				{#if photo.sources?.avif}
					<!-- Converted in the CRM: AVIF and WebP with a JPEG or PNG fallback, as enhanced-img serves them. -->
					<picture class="contents">
						<source type="image/avif" srcset={photo.sources.avif} sizes="(min-width: 640px) 384px, 299px" />
						<source type="image/webp" srcset={photo.sources.webp} sizes="(min-width: 640px) 384px, 299px" />
						<img
							src={photo.sources.src}
							srcset={photo.sources.fallback}
							sizes="(min-width: 640px) 384px, 299px"
							alt={photo.caption || `Work by ${name}`}
							width={photo.sources.width}
							height={photo.sources.height}
							loading="lazy"
							decoding="async"
							class="size-full object-cover {zoom}"
						/>
					</picture>
				{:else}
					<img
						src={photo.url}
						alt={photo.caption || `Work by ${name}`}
						width="1200"
						height="900"
						loading="lazy"
						decoding="async"
						class="size-full object-cover {zoom}"
					/>
				{/if}
				{#if photo.caption}
					<span
						class="absolute inset-x-0 bottom-0 block truncate bg-gradient-to-t from-navy/85 via-navy/55 to-transparent px-4 pt-10 pb-3 text-left text-[0.95rem] font-medium text-white"
						aria-hidden="true"
					>
						{photo.caption}
					</span>
				{/if}
				</button>
			</li>
		{/each}
	</ul>

	{#if empty}
		<p class="sr-only">No photos yet.</p>
	{/if}

	{#if !atStart}
		<button type="button" class="{arrow} left-3" aria-label={empty ? 'Scroll left' : 'Scroll to earlier photos'} tabindex={empty ? -1 : undefined} onclick={() => step(-1)}>
			<ChevronLeft class="size-6" aria-hidden="true" />
		</button>
	{/if}
	{#if !atEnd}
		<button type="button" class="{arrow} right-3" aria-label={empty ? 'Scroll right' : 'Scroll to more photos'} tabindex={empty ? -1 : undefined} onclick={() => step(1)}>
			<ChevronRight class="size-6" aria-hidden="true" />
		</button>
	{/if}
</div>

{#if empty}
	<p class="mt-3 text-[0.95rem] text-slate">
		Is this your business? <a href="/list-your-business" class="link-teal">Add photos of your work</a>
	</p>
{/if}

{#if items.length}
	<Lightbox {items} {name} bind:index={openAt} onclose={closed} />
{/if}
