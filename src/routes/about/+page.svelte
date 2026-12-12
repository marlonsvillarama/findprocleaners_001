<script>
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import TrustBand from '$lib/components/root/trust-band.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import { cta, site } from '$lib/content/nz.js';
</script>

<Seo title="About us" description={site.mission} />

<PageIntro title={site.mission} />

<section class="py-16 sm:py-20">
	<div class="container-page grid max-w-3xl gap-5 text-lg text-charcoal">
		<p>
			Finding a cleaner you can rely on is harder than it should be. Most people ask around, scroll
			through social media or take a punt on the first result they see. And if you live outside the
			main centres, it's harder still.
		</p>
		<p>
			{site.name} brings New Zealand's cleaning professionals together in one place. Search by what
			you need and where you are, whether that's central Auckland or a small town on the West Coast.
			Compare services, service areas and reviews, then contact the cleaner directly.
		</p>
		<p>
			We don't take bookings or add fees. We help you find the right person, and help good local
			businesses get found.
		</p>
	</div>
</section>

<TrustBand />

<section class="bg-cloud py-16">
	<div class="container-page flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<h2 class="text-2xl">Run a cleaning business?</h2>
		<a
			href="/list-your-business"
			class="inline-flex min-h-12 items-center justify-center rounded-lg bg-teal px-6 font-semibold text-white hover:bg-teal-dark"
			>{cta.listBusiness}</a
		>
	</div>
</section>
