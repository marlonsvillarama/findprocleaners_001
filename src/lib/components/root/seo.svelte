<script>
	import { page } from '$app/state';
	import { site } from '$lib/content/nz.js';

	let {
		title = 'Find cleaners in NZ – compare local cleaning services',
		description = 'Search professional cleaners in your town, compare them and get in touch in minutes. House, office, end-of-tenancy and specialist cleaning across New Zealand.',
		image = `${site.url}/og-default.jpg`,
		/** 'summary_large_image' for the 1200×630 share card, 'summary' for square images such as logos. */
		card = 'summary_large_image',
		/** Extra structured data for this page: one schema.org object or an array of them. */
		jsonLd = null,
		/** Path (and query) to use as the canonical URL; defaults to the current path without its query. */
		canonical = null,
		noindex = false,
		/** Use the full title as given, without the " | FindProCleaners" suffix. */
		bare = false
	} = $props();

	const url = $derived(`${site.url}${canonical ?? page.url.pathname}`);
	const fullTitle = $derived(bare ? title : `${title} | ${site.name}`);

	const organization = {
		'@type': 'Organization',
		'@id': `${site.url}/#organization`,
		name: site.name,
		url: site.url,
		logo: `${site.url}/favicon.svg`
	};
	const website = {
		'@type': 'WebSite',
		'@id': `${site.url}/#website`,
		name: site.name,
		url: site.url,
		inLanguage: 'en-NZ',
		publisher: { '@id': `${site.url}/#organization` }
	};

	const graph = $derived([
		website,
		organization,
		...(jsonLd ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]) : [])
	]);

	// Escape "<" so data can never close the script tag.
	const ldJson = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@graph': graph.map(({ '@context': _, ...node }) => node)
		}).replace(/</g, '\\u003c')
	);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	{#if noindex}<meta name="robots" content="noindex, follow" />{/if}

	<meta property="og:site_name" content={site.name} />
	<meta property="og:locale" content="en_NZ" />
	<meta property="og:url" content={url} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={fullTitle} />
	<meta property="og:description" content={description} />
	<meta property="og:image" content={image} />
	{#if card === 'summary_large_image'}
		<meta property="og:image:width" content="1200" />
		<meta property="og:image:height" content="630" />
	{/if}

	<meta name="twitter:card" content={card} />
	<meta name="twitter:title" content={fullTitle} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={image} />

	{@html `<script type="application/ld+json">${ldJson}</script>`}
</svelte:head>
