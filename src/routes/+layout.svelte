<script>
	import '../app.css';
	import Footer from '$lib/components/root/footer.svelte';
	import Header from '$lib/components/root/header.svelte';
	import { page } from '$app/state';
	import { dev } from '$app/environment';
	import { afterNavigate } from '$app/navigation';
	import { track } from '$lib/track.js';
	// Preload the Latin subset so text renders in the brand face on first paint.
	import jakartaLatin from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';

	let { children, data } = $props();

	// The internal CRM at /admin draws its own app shell.
	const admin = $derived(page.url.pathname === '/admin' || page.url.pathname.startsWith('/admin/'));

	// Activity: every page a visitor lands on or moves to (the CRM is left out in track()).
	// A business's own pages (profile, request, review) also name the listing: their URLs carry its slug, not its id.
	afterNavigate(() => track('page_view', page.data?.listing?.id ? { listing_id: page.data.listing.id } : {}));
</script>

<svelte:head>
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="preload" href={jakartaLatin} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

{#if admin}
	{@render children?.()}
{:else}
	<div class="flex min-h-dvh flex-col">
		<Header />
		<main id="main" class="flex-1">
			{@render children?.()}
		</main>
		<Footer />
	</div>
	{#if dev && data?.sampleReviews}
		<!-- Dev server only: the reviews on this page are made up (src/lib/server/sample-reviews.js). -->
		<p class="pointer-events-none fixed bottom-3 left-3 z-50 rounded-full bg-navy/90 px-3 py-1.5 text-xs font-semibold text-white shadow-[0_2px_8px_rgb(27_42_65/0.25)]">
			Sample reviews (dev only)
		</p>
	{/if}
{/if}
