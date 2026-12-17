<script>
	import { goto } from '$app/navigation';
	import LayoutGrid from '@lucide/svelte/icons/layout-grid';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Search from '@lucide/svelte/icons/search';

	import ComboField from './combo-field.svelte';
	import { empty, cta } from '$lib/content/nz.js';
	import { regions, placeKey } from '$lib/data/regions.js';
	import { country, placeForCity, placeHref } from '$lib/data/places.js';
	import { cleanPostcode, postcodeDestination, postcodeDigits, regionSlugForPostcode } from '$lib/data/nz-postcodes.js';
	import { services, findService } from '$lib/data/services.js';
	import { cn } from '$lib/utils.js';

	/**
	 * Two shapes:
	 *  - pill (home page and other "start a search" spots): one field, a
	 *    postcode. An NZ postcode lands on its region (?postcode=); anything
	 *    else on the nationwide results, which explain the postcode wasn't found.
	 *  - compact (sticky bar on results): Region -> Service. Browsing is by
	 *    region; a town typed into Region goes to its region's page.
	 */
	let {
		/** 'pill' (hero and light pages) or 'compact' (sticky results bar). */
		variant = 'pill',
		initialRegion = '',
		initialService = '',
		/** Slugs of the page being shown (compact bar): marked in the lists. */
		currentRegion = '',
		currentService = '',
		class: className = ''
	} = $props();

	const compact = $derived(variant === 'compact');
	// svelte-ignore state_referenced_locally
	const idPrefix = variant === 'compact' ? 'sticky' : 'main';
	const regionErrorId = `${idPrefix}-region-error`;

	// svelte-ignore state_referenced_locally
	let regionText = $state(initialRegion ?? '');
	// svelte-ignore state_referenced_locally
	let serviceText = $state(findService(initialService)?.label ?? initialService ?? '');
	let regionError = $state('');
	let serviceError = $state('');

	const allOf = (name) => `All of ${name}`;

	// Same regions, same order as the "Browse by region" list.
	const regionOptions = regions.map((r) => ({ label: r.name, slug: r.slug, key: r.slug, region: r }));
	// The results bar can also switch to the nationwide page.
	const countryOption = { label: allOf(country.name), slug: country.slug, key: country.slug };

	/** A region's towns that have their own page (a region-named town is the region page). */
	function townsOf(region) {
		return region.towns
			.map((t) => ({ town: t, place: placeForCity(t.name) }))
			.filter(({ place }) => place && place.kind === 'town');
	}

	// Towns aren't offered, but one typed into Region still finds its region.
	const townSuggestions = regions.flatMap((r) =>
		townsOf(r).map(({ town, place }) => ({
			label: town.name,
			also: town.aliases,
			hint: r.name,
			key: `town-${place.slug}`,
			slug: place.slug,
			region: r
		}))
	);

	const regionBrowse = $derived(compact ? [countryOption, ...regionOptions] : regionOptions);

	/** A typed postcode as one option: "6011", Wellington region. */
	const postcodeOption = $derived.by(() => {
		if (compact) return null;
		const code = cleanPostcode(regionText);
		const region = regions.find((r) => r.slug === regionSlugForPostcode(code));
		return code && region ? { label: code, hint: `${region.name} region`, key: `postcode-${code}`, postcode: code, region } : null;
	});
	const regionChoices = $derived(
		compact ? regionBrowse : postcodeOption ? [postcodeOption] : []
	);

	// On a service page, a shortcut back to every cleaner in the place.
	const allServices = {
		label: 'All cleaning services',
		key: 'all-services',
		icon: LayoutGrid,
		action: true
	};

	const serviceOptions = services.map((s) => ({
		label: s.label,
		slug: s.slug,
		key: s.slug,
		icon: s.icon
	}));

	/** Exact match first (an older name counts, e.g. "Manukau"), then the first that starts with the text. */
	function match(list, text) {
		const k = placeKey(text);
		if (!k) return null;
		return (
			list.find((o) => placeKey(o.label) === k) ??
			list.find((o) => o.also?.some((a) => placeKey(a) === k)) ??
			list.find((o) => placeKey(o.label).startsWith(k)) ??
			null
		);
	}

	/** Pill: where the postcode points, as { href } or { error } (nothing typed). */
	function whereTo() {
		const to = postcodeDestination(regionText);
		return to.empty ? { error: empty.missingWhere } : { href: to.href };
	}

	/** Where the fields point: a page slug, or an error to show. */
	function destination() {
		if (!regionText.trim()) return { field: 'region', error: empty.missingPlace };
		const regionHit = match(compact ? [countryOption, ...regionOptions] : regionOptions, regionText);
		if (regionHit) return { slug: regionHit.slug };
		// A town typed into Region goes to its region's page.
		const town = match(townSuggestions, regionText);
		return town ? { slug: town.region.slug } : { field: 'region', error: empty.unknownPlace(regionText.trim()) };
	}

	function submit(e) {
		e?.preventDefault();
		regionError = '';
		serviceError = '';

		if (!compact) {
			const to = whereTo();
			if (to.error) {
				regionError = to.error;
				document.getElementById(`${idPrefix}-region`)?.focus();
				return;
			}
			return goto(to.href);
		}

		const service = serviceText.trim() ? findService(serviceText) : null;
		if (serviceText.trim() && !service) serviceError = empty.unknownService;

		const to = destination();
		if (to.field === 'region') regionError = to.error;
		if (to.error || serviceError) {
			const first = regionError ? 'region' : 'service';
			document.getElementById(`${idPrefix}-${first}`)?.focus();
			return;
		}
		goto(placeHref(to.slug, service));
	}

	/** A pick from the Region list goes straight to its results. */
	function pickedRegion() {
		submit();
	}

	// In the results bar a pick from a list goes straight to that page.
	function picked(option) {
		if (!compact) return;
		if (option.key === allServices.key) serviceText = '';
		submit();
	}

	const segmentClass = 'rounded-xl border border-input sm:min-w-0 sm:flex-1 sm:rounded-full sm:border-0';
</script>

<div class={className}>
	<form
		role="search"
		aria-label="Search cleaners"
		onsubmit={submit}
		novalidate
		class={cn(
			compact
				? 'grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start'
				: 'grid gap-3 rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgb(27_42_65/0.12)] ring-1 ring-navy/10 sm:flex sm:items-center sm:gap-0 sm:rounded-full sm:py-2 sm:pr-2 sm:pl-2'
		)}
	>
		<ComboField
			id="{idPrefix}-region"
			label={compact ? 'Region' : 'Your postcode'}
			placeholder={compact ? 'Choose a region' : 'e.g. 6011'}
			inputmode={compact ? undefined : 'numeric'}
			autocomplete={compact ? 'off' : 'postal-code'}
			maxlength={compact ? undefined : 8}
			icon={MapPin}
			bind:value={regionText}
			options={regionChoices}
			emptyOptions={compact ? regionBrowse : []}
			current={currentRegion}
			onselect={pickedRegion}
			oninput={() => {
				// Pill: a postcode box, so digits only.
				if (!compact) regionText = postcodeDigits(regionText);
				regionError = '';
			}}
			error={regionError}
			describedBy={!compact && regionError ? regionErrorId : undefined}
			variant={compact ? 'compact' : 'segment'}
			class={compact ? '' : segmentClass}
		/>

		<!-- Service: only in the results bar. The hero and other pill bars ask for
		     one thing, a postcode (see whereTo). -->
		{#if compact}
			<ComboField
				id="{idPrefix}-service"
				label="What needs cleaning?"
				placeholder="e.g. house, office, carpet"
				icon={Search}
				bind:value={serviceText}
				options={serviceOptions}
				leadingOptions={currentService ? [allServices] : []}
				current={currentService}
				onselect={picked}
				oninput={() => (serviceError = '')}
				error={serviceError}
				emptyOptions={serviceOptions}
				variant="compact"
			/>
		{/if}

		<button
			type="submit"
			class={cn(
				'inline-flex items-center justify-center gap-2 bg-teal font-semibold text-white transition-colors hover:bg-teal-dark',
				compact
					? 'h-11 rounded-lg px-6'
					: 'h-13 w-full rounded-full px-7 text-lg sm:ml-2 sm:h-auto sm:min-h-14 sm:w-auto sm:shrink-0 sm:self-stretch sm:px-9'
			)}
		>
			<Search class="size-5" aria-hidden="true" />
			<span>{cta.search}</span>
		</button>
	</form>

	{#if regionError && !compact}
		<div
			role="alert"
			class="mx-auto mt-3 grid w-fit max-w-full gap-1 rounded-lg bg-white px-4 py-2 text-[0.95rem] font-medium text-destructive shadow-card"
		>
			<p id={regionErrorId}>{regionError}</p>
		</div>
	{/if}
</div>
