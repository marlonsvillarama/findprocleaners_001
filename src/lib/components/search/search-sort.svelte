<script>
	import { tick } from 'svelte';
	import SelectField from '$lib/components/search/select-field.svelte';

	let { data, action } = $props();

	const options = $derived([
		...(data.near ? [{ value: 'nearest', label: `Nearest to ${data.near.name}` }] : []),
		{ value: 'rating', label: 'Highest rated' },
		{ value: 'reviews', label: 'Most reviews' },
		{ value: 'name', label: 'Name (A–Z)' }
	]);

	let form;
	let sort = $state(data.sort);
	$effect(() => {
		sort = data.sort;
	});
</script>

<form method="GET" {action} bind:this={form}>
	{#each data.types as type (type)}
		<input type="hidden" name="types" value={type} />
	{/each}
	{#if data.near}<input type="hidden" name="near" value={data.near.slug} />{/if}
	{#if data.postcode}<input type="hidden" name="postcode" value={data.postcode} />{/if}
	<SelectField
		id="sort"
		label="Sort by"
		variant="inline"
		name="sort"
		{options}
		bind:value={sort}
		onchange={async () => {
			await tick(); // let the hidden input take the new value
			form?.requestSubmit();
		}}
	/>
	<noscript>
		<div class="mt-2 flex items-center gap-2">
			<select
				name="sort"
				aria-label="Sort by"
				class="h-11 rounded-lg border border-input bg-white pr-8 pl-3 text-base text-charcoal"
			>
				{#each options as option (option.value)}
					<option value={option.value} selected={option.value === data.sort}>{option.label}</option>
				{/each}
			</select>
			<button type="submit" class="h-11 rounded-lg border border-teal px-3 font-semibold text-teal">Sort</button>
		</div>
	</noscript>
</form>
