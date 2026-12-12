<script>
	let { title, lead = '' } = $props();
</script>

<div class="bg-cloud">
	<div class="container-page grid max-w-4xl gap-3 py-12 sm:py-16">
		<h1 class="text-4xl sm:text-5xl">{title}</h1>
		{#if lead}<p class="text-lg text-slate sm:text-xl">{lead}</p>{/if}
	</div>
</div>
