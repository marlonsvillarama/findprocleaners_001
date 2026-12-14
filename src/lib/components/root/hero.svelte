<script>
	import SearchBar from '$lib/components/search/search-bar.svelte';
	import { hero } from '$lib/content/nz.js';
	import heroPhoto from '$lib/assets/hero-01.jpg?enhanced';
</script>

<!-- z-10 lifts the hero (and its search dropdowns) above the cards that follow; the sticky header (z-40) still covers it. -->
<section
	aria-labelledby="hero-heading"
	class="relative isolate z-10 flex items-center bg-navy py-14 sm:py-20 lg:py-24"
>
	<!-- Full-width background photo, kept understated by a navy overlay (BRIEF.md §8.4). -->
	<div class="absolute inset-0 -z-10 overflow-hidden">
		<enhanced:img
			src={heroPhoto}
			alt=""
			sizes="100vw"
			fetchpriority="high"
			class="size-full object-cover object-[65%_40%] saturate-[0.55]"
		/>
		<div class="absolute inset-0 bg-navy/75"></div>
		<div class="absolute inset-0 bg-gradient-to-b from-navy/40 to-navy/80"></div>
	</div>

	<div class="container-page">
		<div class="mx-auto grid max-w-6xl justify-items-center gap-8 text-center sm:gap-10">
			<div class="grid justify-items-center gap-4">
				<h1
					id="hero-heading"
					class="max-w-4xl text-[2.25rem] text-balance font-extrabold text-white sm:text-5xl lg:text-[3.4rem]"
				>
					{hero.headline}
				</h1>
				<p class="max-w-2xl text-lg leading-relaxed text-balance text-white/80 sm:text-xl">{hero.subhead}</p>
			</div>
			<SearchBar class="w-full max-w-2xl text-left" />
		</div>
	</div>
</section>
