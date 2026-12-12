<script>
	import Featured from '$lib/components/root/featured.svelte';
	import Hero from '$lib/components/root/hero.svelte';
	import HowItWorks from '$lib/components/root/how-it-works.svelte';
	import ProviderCta from '$lib/components/root/provider-cta.svelte';
	import RecentReviews from '$lib/components/root/recent-reviews.svelte';
	import RegionList from '$lib/components/root/region-list.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import ServiceTiles from '$lib/components/root/service-tiles.svelte';

	let { data } = $props();
</script>

<Seo />

<Hero />
<Featured listings={data.featured} />
<ServiceTiles />
<HowItWorks />
<RecentReviews reviews={data.reviews} />
<RegionList />
<ProviderCta />
