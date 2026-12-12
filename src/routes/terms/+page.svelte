<script>
	import LegalPage from '$lib/components/root/legal-page.svelte';
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import { site } from '$lib/content/nz.js';
</script>

<Seo title="Terms of use" description="The terms for using {site.domain}." />

<PageIntro title="Terms of use" lead="The terms for using {site.domain}." />

<LegalPage>
	<h2>What we do</h2>
	<p>
		{site.name} is a directory that helps you find cleaning professionals. We don't provide cleaning
		services, take bookings or handle payments. Any agreement is between you and the cleaner.
	</p>

	<h2>Listings and reviews</h2>
	<p>
		We work to keep listings accurate, but we can't guarantee every detail is current. Ratings and
		reviews come from public review sites and reflect the views of their authors. Check a cleaner's
		credentials, insurance and pricing before you hire them.
	</p>

	<h2>Using the site</h2>
	<ul>
		<li>Don't misuse the site, copy listings in bulk or submit false information.</li>
		<li>Businesses are responsible for the accuracy of information they send us.</li>
	</ul>

	<h2>Liability</h2>
	<p>
		Nothing in these terms limits your rights under the Consumer Guarantees Act 1993 or the Fair
		Trading Act 1986 where they apply.
	</p>

	<h2>Contact</h2>
	<p>Questions about these terms? <a href="/contact" class="link-teal">Contact us</a>.</p>
</LegalPage>
