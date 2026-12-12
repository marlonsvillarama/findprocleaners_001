<script>
	import { page } from '$app/state';
	import ContactForm from '$lib/components/root/contact-form.svelte';
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import Seo from '$lib/components/root/seo.svelte';

	const allowed = ['advertise', 'request', 'feedback'];
	const preset = allowed.includes(page.url.searchParams.get('type') ?? '')
		? page.url.searchParams.get('type')
		: 'feedback';
</script>

<Seo title="Contact us" description="Get in touch with the FindProCleaners team." />

<PageIntro
	title="Get in touch"
	lead="Questions, feedback or a cleaner you'd like to see listed? We'd like to hear from you."
/>

<section class="py-12 sm:py-16">
	<div class="container-page max-w-3xl">
		<ContactForm presetType={preset} />
	</div>
</section>
