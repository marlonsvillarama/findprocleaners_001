<script>
	let { updated = '', children } = $props();
</script>

<section class="py-12 sm:py-16">
	<div
		class="container-page grid max-w-3xl gap-4 text-charcoal [&_h2]:mt-6 [&_h2]:text-2xl [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-1.5"
	>
		<!-- DRAFT: review with a legal adviser before publishing. -->
		<p class="rounded-lg bg-mist p-4 text-[0.95rem] text-navy">
			<strong>Draft:</strong> this page is a plain-English draft and needs legal review before launch.
			{#if updated}Last updated {updated}.{/if}
		</p>
		{@render children()}
	</div>
</section>
