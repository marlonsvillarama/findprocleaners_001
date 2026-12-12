<script>
	import { pillars } from '$lib/content/nz.js';
	import { regions } from '$lib/data/regions.js';

	/** @type {{ stats?: { listings: number | null, cities: number | null } }} */
	let { stats = { listings: null, cities: null } } = $props();

	const fmt = (n) => n.toLocaleString('en-NZ');
	const copy = Object.fromEntries(pillars.map((p) => [p.key, p]));

	// Only real numbers are shown; a missing count falls back to a fact we know.
	const items = $derived([
		{
			...copy.local,
			figure: stats.cities ? fmt(stats.cities) : String(regions.length),
			unit: stats.cities ? 'towns and cities' : 'regions to search'
		},
		{
			...copy.trusted,
			figure: stats.listings ? fmt(stats.listings) : null,
			unit: 'cleaning businesses listed'
		},
		{ ...copy.easy, figure: 'Free', unit: 'to search and contact cleaners' }
	]);
</script>

<section aria-labelledby="trust-heading" class="py-16 sm:py-20">
	<div class="container-page">
		<h2 id="trust-heading" class="mb-10 max-w-2xl text-3xl sm:text-4xl">
			Cleaners you can count on, from Kaitaia to Bluff
		</h2>
		<dl class="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
			{#each items as item (item.key)}
				<div class="grid content-start gap-2 md:px-8 md:first:pl-0 md:last:pr-0">
					<dt class="text-lg font-bold text-slate">{item.title}</dt>
					<dd class="grid gap-2">
						{#if item.figure}
							<p class="text-[2.5rem] leading-none font-bold text-navy">
								{item.figure}
								<span class="mt-1 block text-base leading-normal font-semibold text-navy"
									>{item.unit}</span
								>
							</p>
						{/if}
						<p class="text-charcoal">{item.body}</p>
					</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>
