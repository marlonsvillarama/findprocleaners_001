<script>
	import LegalPage from '$lib/components/root/legal-page.svelte';
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import { site } from '$lib/content/nz.js';
</script>

<Seo
	title="Advertising disclosure"
	description="How {site.name} makes money, and how we label sponsored listings, ads and affiliate links."
/>

<PageIntro
	title="Advertising disclosure"
	lead="{site.name} is free to search. Here's how we pay for it, and how we keep paid content clearly labelled."
/>

<LegalPage>
	<h2>How we make money</h2>
	<ul>
		<li>
			<strong>Sponsored and premium listings.</strong> Cleaning businesses can pay for extra visibility
			on our site.
		</li>
		<li><strong>Display ads</strong> from Google AdSense on some pages.</li>
		<li>
			<strong>Affiliate links.</strong> As an Amazon Associate we earn from qualifying purchases when you
			buy through some product links.
		</li>
	</ul>

	<h2>Sponsored listings</h2>
	<p>
		Businesses marked <strong>Sponsored</strong> have paid to appear in a highlighted place, such as
		the Featured cleaners row on our homepage or the top of search results. We rotate
		sponsored businesses so each one gets a fair share of views.
	</p>
	<p>
		Paying doesn't change a business's reviews or ratings, and it doesn't mean we've checked or
		endorse it. Sponsored is a different label from our green verified badges, which only appear when
		something has actually been verified.
	</p>
	<p>Free listings stay in search results. Every business can be found, whether it pays or not.</p>

	<h2>Ads</h2>
	<p>
		Ads are labelled <strong>Advertisement</strong> and kept apart from cleaner listings. We never
		place ads in our homepage search or between you and a cleaner's contact details.
	</p>

	<h2>Affiliate links</h2>
	<p>
		Where an article recommends a product, we say so next to the link. We only recommend products
		we think are genuinely useful, and the price you pay is the same.
	</p>

	<h2>Questions</h2>
	<p>
		If something looks like an ad but isn't labelled, or you'd like to advertise with us, <a
			href="/contact"
			class="link-teal">get in touch</a
		>. Cleaning businesses can also see our plans on
		<a href="/list-your-business" class="link-teal">List your business</a>.
	</p>
</LegalPage>
