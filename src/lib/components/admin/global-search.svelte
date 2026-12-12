<script>
	/** Jump to any listing or lead by name, town, lead number or customer. */
	import Search from '@lucide/svelte/icons/search';
	import { goto } from '$app/navigation';
	import ComboField from '$lib/components/search/combo-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';

	let value = $state('');

	const options = $derived([
		...crm.listings.map((l) => ({ key: `listing-${l.id}`, label: l.name, hint: l.city, href: `/admin/listings/${l.id}` })),
		...crm.leads.map((l) => ({ key: l.id, label: `${l.id} ${l.name}`, hint: 'Lead', href: `/admin/leads?lead=${l.id}` }))
	]);

	function onselect(option) {
		value = '';
		goto(option.href);
	}
</script>

<ComboField
	id="crm-search"
	label="Search listings and leads"
	placeholder="Search listings and leads"
	icon={Search}
	variant="compact"
	bind:value
	{options}
	emptyOptions={[]}
	limit={8}
	{onselect}
	class="w-full max-w-md"
/>
