<script>
	import { cta, providerCta } from '$lib/content/nz.js';
</script>

<section aria-labelledby="provider-cta-heading" class="py-16 sm:py-20">
	<div class="container-page">
		<div
			class="grid gap-6 rounded-xl bg-navy px-6 py-10 text-white sm:px-10 md:grid-cols-[1fr_auto] md:items-center md:py-12"
		>
			<div class="grid max-w-2xl gap-3">
				<h2 id="provider-cta-heading" class="text-3xl text-white sm:text-4xl">
					{providerCta.headline}
				</h2>
				<p class="text-lg text-[#D5DEE8]">{providerCta.body}</p>
				<p class="text-[#D5DEE8]">
					<a
						href="/list-your-business"
						class="font-semibold text-white underline underline-offset-3 hover:decoration-2"
						>{providerCta.premium}</a
					>
				</p>
			</div>
			<a
				href="/list-your-business"
				class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal px-6 text-lg font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-teal-dark"
			>
				{cta.listBusiness}
			</a>
		</div>
	</div>
</section>
