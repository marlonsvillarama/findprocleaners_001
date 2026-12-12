<script>
	import '../app.css';
	import Footer from '$lib/components/root/footer.svelte';
	import Header from '$lib/components/root/header.svelte';
	import { page } from '$app/state';
	// Preload the Latin subset so text renders in the brand face on first paint.
	import jakartaLatin from '@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url';

	let { children } = $props();

	// The internal CRM at /admin draws its own app shell.
	const admin = $derived(page.url.pathname === '/admin' || page.url.pathname.startsWith('/admin/'));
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
{/if}
