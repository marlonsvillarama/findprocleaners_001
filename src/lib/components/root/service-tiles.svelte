<script>
	import { services } from '$lib/data/services.js';
	import { NATIONWIDE } from '$lib/data/regions.js';
	import { placeHref } from '$lib/data/places.js';
</script>

<section aria-labelledby="services-heading" id="services" class="py-16 sm:py-20">
	<div class="container-page">
		<div class="mb-8 grid gap-2 sm:mb-10">
			<h2 id="services-heading" class="text-3xl sm:text-4xl">Browse by service</h2>
			<p class="text-lg text-slate">Whatever needs cleaning, there's a professional for it.</p>
		</div>

		<ul class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-6">
			{#each services as service (service.slug)}
				<!-- An odd last tile spans both columns on phones so the grid ends evenly. -->
				<li class="last:odd:col-span-2 lg:last:odd:col-span-1">
					<a
						href={placeHref(NATIONWIDE, service)}
						class="group flex h-full min-h-40 flex-col items-center justify-center gap-4 rounded-2xl bg-cloud px-4 py-8 text-center ring-1 ring-navy/5 transition-[background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-mist hover:ring-teal/30 active:scale-[0.98] active:duration-150 sm:min-h-48 lg:min-h-56"
					>
						<service.icon
							class="size-12 text-teal sm:size-16"
							strokeWidth={1.5}
							aria-hidden="true"
						/>
						<span class="text-base leading-snug font-bold text-navy sm:text-lg">
							{service.label}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</div>
</section>
