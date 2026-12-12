<script>
	import ResultsPage from '$lib/components/search/results-page.svelte';

	let { data } = $props();
</script>

<ResultsPage {data} />
