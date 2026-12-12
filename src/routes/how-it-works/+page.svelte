<script>
	import HowItWorks from '$lib/components/root/how-it-works.svelte';
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import SearchBar from '$lib/components/search/search-bar.svelte';

	const faqs = [
		{
			q: 'Does it cost anything to use?',
			a: "No. Searching and contacting cleaners is free. You agree the price and the job directly with the cleaner."
		},
		{
			q: 'Do you book the cleaner for me?',
			a: "No. We help you find and compare local professionals. You contact them directly by phone, email or their website."
		},
		{
			q: 'How do you choose which cleaners are listed?',
			a: "We list active cleaning businesses with a website and public customer reviews. Ratings come from public review sites."
		},
		{
			q: "What if there's no cleaner in my town?",
			a: "We'll show professionals who service nearby areas. You can also tell us where you need a cleaner and we'll work on adding listings."
		}
	];
</script>

<Seo
	title="How it works"
	description="Search, compare and contact professional cleaners anywhere in New Zealand. Free to use, no booking fees."
/>

<PageIntro
	title="Finding a good cleaner shouldn't take all day"
	lead="Search by what you need cleaned and where. Compare local professionals. Then contact them directly. It's free."
/>

<HowItWorks showHeading={false} />

<section aria-labelledby="faq-heading" class="py-16 sm:py-20">
	<div class="container-page max-w-4xl">
		<h2 id="faq-heading" class="mb-8 text-3xl">Common questions</h2>
		<dl class="grid gap-6">
			{#each faqs as faq (faq.q)}
				<div class="border-b border-border pb-6">
					<dt class="text-lg font-bold text-navy">{faq.q}</dt>
					<dd class="mt-2 text-charcoal">{faq.a}</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>

<section aria-labelledby="start-heading" class="bg-cloud py-16">
	<div class="container-page max-w-5xl">
		<h2 id="start-heading" class="mb-6 text-3xl">Start your search</h2>
		<SearchBar />
	</div>
</section>
