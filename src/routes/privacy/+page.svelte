<script>
	import LegalPage from '$lib/components/root/legal-page.svelte';
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import { site } from '$lib/content/nz.js';
</script>

<Seo title="Privacy policy" description="How {site.name} collects, uses and protects your personal information." />

<PageIntro title="Privacy policy" lead="How we collect, use and protect your personal information under the Privacy Act 2020." />

<LegalPage>
	<h2>What we collect</h2>
	<ul>
		<li>Details you give us through our contact forms: your name, email, town and message.</li>
		<li>Anonymous usage data from Google Analytics, such as pages viewed and searches made.</li>
		<li>
			An anonymous record of how the site is used on each visit: pages viewed, searches and filters
			chosen, which cleaners' profiles are opened and when a request is sent. It's linked to a random
			visit ID that lasts until you close the tab, never to your name, email, phone number or IP address.
		</li>
	</ul>

	<h2>Why we collect it</h2>
	<p>We use your details only to reply to your enquiry, manage business listings and improve the site.</p>

	<h2>Who we share it with</h2>
	<p>
		We don't sell your information. We use trusted service providers to host the site, store
		enquiries and measure site use. Some of these may store data outside New Zealand.
	</p>

	<h2>Advertising and cookies</h2>
	<p>
		We use cookies for analytics and may show ads from Google. You can control cookies in your
		browser settings.
	</p>

	<h2>Your rights</h2>
	<p>
		You can ask to see or correct the personal information we hold about you. <a
			href="/contact"
			class="link-teal">Contact us</a
		> and we'll respond within 20 working days. If you're not happy with our response, you can complain to
		the Office of the Privacy Commissioner.
	</p>

	<h2>Business listings</h2>
	<p>
		Listings show business information that is publicly available or provided by the business.
		If you own a listed business and want to change or remove your listing, <a
			href="/contact"
			class="link-teal">let us know</a
		>.
	</p>
</LegalPage>
