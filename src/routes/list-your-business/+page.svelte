<script>
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import ContactForm from '$lib/components/root/contact-form.svelte';
	import PageIntro from '$lib/components/root/page-intro.svelte';
	import Seo from '$lib/components/root/seo.svelte';

	const benefits = [
		'Show up when people in your area search for the services you offer',
		'A profile with your logo, services, service areas and contact details',
		'Customers contact you directly. No booking fees or commission',
		'Listed by region and town, from the big cities to small towns'
	];
</script>

<Seo
	title="List your cleaning business"
	description="Get found by Kiwis looking for a professional cleaner. List your cleaning business on FindProCleaners."
/>

<PageIntro
	title="Get found by Kiwis looking for you"
	lead="List your cleaning business and show customers exactly what you do and where you work."
/>

<section class="py-12 sm:py-16">
	<div class="container-page grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
		<div class="grid content-start gap-6">
			<h2 class="text-2xl">Why list with us</h2>
			<ul class="grid gap-4">
				{#each benefits as benefit (benefit)}
					<li class="flex gap-3 text-lg text-charcoal">
						<CircleCheck class="mt-1 size-5 shrink-0 text-verified" aria-hidden="true" />
						{benefit}
					</li>
				{/each}
			</ul>
			<div class="rounded-lg bg-mist p-5">
				<h3 class="text-lg">Already listed?</h3>
				<p class="mt-1 text-charcoal">
					Use this form to update your details. Up-to-date profiles with a clear logo and a full list
					of services get more enquiries.
				</p>
			</div>
		</div>

		<div>
			<h2 class="mb-4 text-2xl">Tell us about your business</h2>
			<ContactForm presetType="advertise" showTypeSelect={false} />
		</div>
	</div>
</section>
