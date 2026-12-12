<script>
	import Globe from '@lucide/svelte/icons/globe';
	import Logo from '$lib/components/brand/logo.svelte';
	import { site } from '$lib/content/nz.js';
	import { regions } from '$lib/data/regions.js';
	import { services } from '$lib/data/services.js';
	import { placeHref } from '$lib/data/places.js';
	import { NATIONWIDE } from '$lib/data/regions.js';

	const year = new Date().getFullYear();

	const company = [
		{ text: 'About', href: '/about' },
		{ text: 'How it works', href: '/how-it-works' },
		{ text: 'List your business', href: '/list-your-business' },
		{ text: 'Contact', href: '/contact' }
	];

	const legal = [
		{ text: 'Privacy policy', href: '/privacy' },
		{ text: 'Terms of use', href: '/terms' },
		{ text: 'Advertising disclosure', href: '/advertising' }
	];

	const linkClass =
		'inline-flex min-h-8 items-center text-[0.95rem] text-[#D5DEE8] underline-offset-3 hover:text-white hover:underline';
</script>

<footer class="bg-navy text-white">
	<div class="container-page grid gap-10 py-14 lg:grid-cols-[1.1fr_2fr_1fr_1fr]">
		<div class="grid content-start gap-4">
			<a href="/" aria-label="FindProCleaners home" class="w-fit rounded-md">
				<Logo tone="dark" />
			</a>
			<p class="max-w-xs text-[0.95rem] text-[#D5DEE8]">{site.mission}</p>
		</div>

		<nav aria-labelledby="footer-regions">
			<h2 id="footer-regions" class="mb-3 text-base font-bold text-white">Cleaners by region</h2>
			<ul class="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
				{#each regions as region (region.slug)}
					<li><a href={placeHref(region.slug)} class={linkClass}>{region.name}</a></li>
				{/each}
			</ul>
		</nav>

		<nav aria-labelledby="footer-services">
			<h2 id="footer-services" class="mb-3 text-base font-bold text-white">Services</h2>
			<ul class="grid">
				{#each services.slice(0, 7) as service (service.slug)}
					<li>
						<a href={placeHref(NATIONWIDE, service)} class={linkClass}>{service.label}</a>
					</li>
				{/each}
			</ul>
		</nav>

		<div class="grid content-start gap-8">
			<nav aria-labelledby="footer-company">
				<h2 id="footer-company" class="mb-3 text-base font-bold text-white">Company</h2>
				<ul class="grid">
					{#each company as link (link.href)}
						<li><a href={link.href} class={linkClass}>{link.text}</a></li>
					{/each}
				</ul>
			</nav>
		</div>
	</div>

	<div class="border-t border-white/15">
		<div
			class="container-page flex flex-col gap-4 py-6 text-sm text-[#D5DEE8] md:flex-row md:items-center md:justify-between"
		>
			<p>&copy; {year} {site.domain}</p>
			<ul class="flex flex-wrap items-center gap-x-6 gap-y-2">
				{#each legal as link (link.href)}
					<li><a href={link.href} class={linkClass}>{link.text}</a></li>
				{/each}
				<!-- Reserved for a future country switcher (BRIEF.md §11). -->
				<li class="inline-flex items-center gap-1.5" aria-label="Country: {site.country}">
					<Globe class="size-4" aria-hidden="true" />
					{site.country}
				</li>
			</ul>
		</div>
	</div>
</footer>
