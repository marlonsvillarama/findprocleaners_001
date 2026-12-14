<script>
	import { cn } from '$lib/utils.js';

	/**
	 * A listing's main image in its rounded square, or its initials when it has none.
	 * `sources` (from withImage: image_sources) is the converted set, served the way
	 * enhanced-img serves build-time images: AVIF and WebP srcsets with a JPEG or
	 * PNG fallback, filling the square. `src` alone is an older single-file logo.
	 * fit: 'cover' fills the square (cropping a non-square image); 'contain'
	 * shows the whole image, centred, on the square's background.
	 */
	let { src = '', sources = null, sizes = '96px', name = '', class: className = '', initialsClass = 'text-xl', eager = false, fit = 'cover' } = $props();

	let failed = $state(false);

	const initials = $derived(
		name
			.replace(/[^\p{L}\p{N}\s]/gu, '')
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0].toUpperCase())
			.join('')
	);
</script>

<div
	class={cn(
		'flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white',
		className
	)}
>
	{#if sources && !failed}
		<!-- The business name always sits beside the image, so it needs no alt text of its own. -->
		<picture class="contents">
			<source type="image/avif" srcset={sources.avif} {sizes} />
			<source type="image/webp" srcset={sources.webp} {sizes} />
			<img
				src={sources.src}
				srcset={sources.fallback}
				{sizes}
				width={sources.width}
				height={sources.height}
				alt=""
				loading={eager ? 'eager' : 'lazy'}
				fetchpriority={eager ? 'high' : undefined}
				decoding="async"
				class={cn('size-full', fit === 'contain' ? 'object-contain' : 'object-cover')}
				onerror={() => (failed = true)}
			/>
		</picture>
	{:else if src && !failed}
		<img
			{src}
			alt="{name} logo"
			loading={eager ? 'eager' : 'lazy'}
			decoding="async"
			class="size-full object-contain p-1.5"
			onerror={() => (failed = true)}
		/>
	{:else}
		<span class={cn(initialsClass, 'font-extrabold text-slate')} aria-hidden="true">{initials}</span>
	{/if}
</div>
