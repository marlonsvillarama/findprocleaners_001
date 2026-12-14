<script>
	import { goto } from '$app/navigation';
	import Building2 from '@lucide/svelte/icons/building-2';
	import LayoutGrid from '@lucide/svelte/icons/layout-grid';
	import MapPin from '@lucide/svelte/icons/map-pin';
	import Search from '@lucide/svelte/icons/search';

	import ComboField from './combo-field.svelte';
	import { empty, cta } from '$lib/content/nz.js';
	import { regions, placeKey } from '$lib/data/regions.js';
	import { country, placeForCity, placeHref, regionHref } from '$lib/data/places.js';
	import { cleanPostcode, regionSlugForPostcode } from '$lib/data/nz-postcodes.js';
	import { services, findService } from '$lib/data/services.js';
	import { cn } from '$lib/utils.js';

	/**
	 * Two shapes:
	 *  - pill (home page and other "start a search" spots): one field, postcode
	 *    or town. A town lands on its region with that town's cleaners first
	 *    (?near=), a postcode on its region (?postcode=), a region on its page.
	 *  - compact (sticky bar on results): Region -> Town or city -> Service.
	 *    The town list follows the chosen region; typing a town fills in both.
	 */
	let {
		/** 'pill' (hero and light pages) or 'compact' (sticky results bar). */
		variant = 'pill',
		initialRegion = '',
		initialDistrict = '',
		initialService = '',
		/** Slugs of the page being shown (compact bar): marked in the lists. */
		currentRegion = '',
		currentDistrict = '',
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
	let districtText = $state(initialDistrict ?? '');
	// svelte-ignore state_referenced_locally
	let serviceText = $state(findService(initialService)?.label ?? initialService ?? '');
	let regionError = $state('');
	let districtError = $state('');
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

	// While typing in Region, towns match too: picking one fills Region and District.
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
	const regionChoices = $derived([...(postcodeOption ? [postcodeOption] : []), ...regionBrowse, ...townSuggestions]);

	/** The region the Region field names exactly (country counts, for the results bar). */
	const selectedRegion = $derived.by(() => {
		const k = placeKey(regionText);
		if (!k) return null;
		if (compact && k === placeKey(countryOption.label)) return { country: true };
		return regionOptions.find((o) => placeKey(o.label) === k)?.region ?? null;
	});
	const districtDisabled = $derived(!selectedRegion || !!selectedRegion.country);

	const districtOptions = $derived(
		selectedRegion && !selectedRegion.country
			? townsOf(selectedRegion).map(({ town, place }) => ({
					label: town.name,
					also: town.aliases,
					slug: place.slug,
					key: place.slug
				}))
			: []
	);
	const districtAll = $derived(
		selectedRegion && !selectedRegion.country
			? [{ label: allOf(selectedRegion.name), slug: selectedRegion.slug, key: selectedRegion.slug }]
			: []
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

	/** Pill: where "postcode or town" points, as { href } or { error }. */
	function whereTo() {
		const text = regionText.trim();
		if (!text) return { error: empty.missingWhere };
		if (/^\d+$/.test(text)) {
			const slug = regionSlugForPostcode(text);
			return slug ? { href: regionHref(slug, { postcode: cleanPostcode(text) }) } : { error: empty.unknownPostcode(text) };
		}
		const hit = match([...regionOptions, ...townSuggestions], text);
		if (!hit) return { error: empty.unknownWhere(text) };
		// A region (including Auckland or Wellington typed as a town) is its page; a town is its region, nearest first.
		return hit.key.startsWith('town-') ? { href: regionHref(hit.region.slug, { near: hit.slug }) } : { href: placeHref(hit.slug) };
	}

	/** Where the fields point: a page slug, or an error to show. */
	function destination() {
		if (!regionText.trim()) return { field: 'region', error: empty.missingPlace };

		const regionHit = match(compact ? [countryOption, ...regionOptions] : regionOptions, regionText);
		if (!regionHit) {
			// A town typed into Region goes straight to its page.
			const town = match(townSuggestions, regionText);
			return town
				? { slug: town.slug }
				: { field: 'region', error: empty.unknownPlace(regionText.trim()) };
		}
		if (!regionHit.region) return { slug: regionHit.slug }; // All of New Zealand

		const district = districtText.trim();
		if (!district || placeKey(district) === placeKey(allOf(regionHit.region.name))) {
			return { slug: regionHit.slug };
		}
		const towns = townsOf(regionHit.region).map(({ town, place }) => ({
			label: town.name,
			also: town.aliases,
			slug: place.slug
		}));
		const town = match(towns, district);
		return town
			? { slug: town.slug }
			: { field: 'district', error: empty.unknownDistrict(regionHit.region.name) };
	}

	function submit(e) {
		e?.preventDefault();
		regionError = '';
		districtError = '';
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
		if (to.field === 'district') districtError = to.error;
		if (to.error || serviceError) {
			const first = regionError ? 'region' : districtError ? 'district' : 'service';
			document.getElementById(`${idPrefix}-${first}`)?.focus();
			return;
		}
		goto(placeHref(to.slug, service));
	}

	function pickedRegion(option) {
		// Pill: a pick from the list goes straight to its results.
		if (!compact) return submit();
		if (option.key.startsWith('town-')) {
			// A town suggestion: fill in its region and the town.
			regionText = option.region.name;
			districtText = option.label;
		} else {
			districtText = '';
		}
		districtError = '';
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
				? 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-start lg:grid-cols-[1fr_1fr_1fr_auto]'
				: 'grid gap-3 rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgb(27_42_65/0.12)] ring-1 ring-navy/10 sm:flex sm:items-center sm:gap-0 sm:rounded-full sm:py-2 sm:pr-2 sm:pl-2'
		)}
	>
		<ComboField
			id="{idPrefix}-region"
			label={compact ? 'Region' : 'Postcode or town'}
			placeholder={compact ? 'Choose a region' : 'e.g. 6011 or Lower Hutt'}
			icon={MapPin}
			bind:value={regionText}
			options={regionChoices}
			emptyOptions={regionBrowse}
			current={currentRegion}
			onselect={pickedRegion}
			oninput={() => {
				regionError = '';
				districtText = '';
				districtError = '';
			}}
			error={regionError}
			describedBy={!compact && regionError ? regionErrorId : undefined}
			variant={compact ? 'compact' : 'segment'}
			class={compact ? '' : segmentClass}
		/>

		<!-- Town and service: only in the results bar. The hero and other pill bars
		     ask for one thing, a postcode or town (see whereTo). -->
		{#if compact}
			<ComboField
				id="{idPrefix}-district"
				label="Town or city"
				placeholder={districtDisabled ? 'Choose a region first' : 'All towns'}
				icon={Building2}
				bind:value={districtText}
				options={districtOptions}
				leadingOptions={districtAll}
				emptyOptions={districtOptions}
				current={currentDistrict}
				disabled={districtDisabled}
				onselect={picked}
				oninput={() => (districtError = '')}
				error={districtError}
				variant="compact"
			/>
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
