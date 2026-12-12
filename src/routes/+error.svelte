<script>
	import { page } from '$app/state';
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import RegionList from '$lib/components/root/region-list.svelte';
	import SearchBar from '$lib/components/search/search-bar.svelte';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{notFound ? 'Page not found' : 'Something went wrong'} | FindProCleaners</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PageIntro
	title={notFound ? "We couldn't find that page" : 'Something went wrong'}
	lead={page.error?.message && notFound && page.error.message !== 'Not Found'
		? page.error.message
		: notFound
			? 'It may have moved. Try a search instead.'
			: 'Please try again in a moment, or start a new search.'}
/>

<section class="py-12">
	<div class="container-page max-w-5xl">
		<h2 class="mb-4 text-2xl">Find a cleaner</h2>
		<SearchBar />
	</div>
</section>

<RegionList />
