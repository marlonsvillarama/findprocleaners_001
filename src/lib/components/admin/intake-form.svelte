<script>
	/**
	 * Quick add, for logging businesses while browsing a map in the next
	 * window: type, Tab, Enter, next. The whole form clears after each add,
	 * services and regions included; a business is taken to cover every
	 * town in a region unless towns are picked. Regions use the same picker
	 * as the business page (region number, towns with their own number).
	 */
	import Plus from '@lucide/svelte/icons/plus';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import { tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import MarkdownField from '$lib/components/admin/markdown-field.svelte';
	import RegionPicker from '$lib/components/admin/region-picker.svelte';
	import ServicePicker from '$lib/components/admin/service-picker.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { STATUSES, checkContact, isFacebookUrl, tidyPhone, tidyWebsite } from '$lib/admin/intake-rules.js';
	import { btn, input, label } from '$lib/admin/ui.js';
	import { phoneFormat } from '$lib/admin/phone-format.js';
	import { cn } from '$lib/utils.js';

	let { disabled = false, onopen = () => {}, onadded = () => {}, onremoved = () => {} } = $props();

	let name = $state('');
	let phone = $state('');
	let mobile = $state('');
	let website = $state('');
	let facebook = $state('');
	let email = $state('');
	let description = $state('');
	let regionSlugs = $state([]);
	let areas = $state([]);
	let areaPhones = $state({});
	let services = $state([]);
	let houseScopes = $state([]);
	let note = $state('');
	let errors = $state({});
	let busy = $state(false);
	let dupes = $state({ exact: [], near: [] });
	let nameInput;

	// Live duplicate check, after a pause in typing.
	let timer;
	let seq = 0;
	function checkDupes() {
		clearTimeout(timer);
		timer = setTimeout(async () => {
			const mine = ++seq;
			const q = new URLSearchParams({ name, phone, mobile, website });
			try {
				const res = await fetch(`/admin/intake/check?${q}`);
				if (mine === seq && res.ok) dupes = await res.json();
			} catch {
				// A failed check only hides the warning; the server checks again on save.
			}
		}, 350);
	}

	const hitFor = (field) => dupes.exact.find((d) => d.field === field);
	const statusWord = (d) => (d.where === 'listing' ? 'already in the directory' : STATUSES[d.status]?.label.toLowerCase());

	function clearError(field) {
		if (errors[field]) errors = { ...errors, [field]: undefined };
	}

	function reset() {
		name = phone = mobile = website = facebook = email = description = note = '';
		regionSlugs = [];
		areas = [];
		areaPhones = {};
		services = [];
		houseScopes = [];
		errors = {};
		dupes = { exact: [], near: [] };
	}

	async function focusFirstError() {
		await tick();
		const first = ['name', 'phone', 'mobile', 'email', 'website', 'facebook_url'].find((f) => errors[f]);
		if (first) return document.getElementById(`intake-${first}`)?.focus();
		if (errors.regions) return document.getElementById('intake-regions-all')?.focus();
		// A region or town number: its own field when it has one, else the town's chip.
		const phoneKey = Object.keys(errors).find((k) => k.startsWith('area_phone::') && errors[k]);
		const regionSlug = phoneKey?.startsWith('area_phone::region:') ? phoneKey.slice('area_phone::region:'.length) : null;
		if (regionSlug) return document.getElementById(`intake-regions-${regionSlug}-main-phone`)?.focus();
		document.querySelector('form[action="?/add"] [aria-invalid="true"]')?.focus();
	}

	/** Same checks as the server, so most mistakes show before a round trip. */
	function submit({ cancel }) {
		const local = checkContact({ name, phone, mobile, website, facebook_url: facebook, email, regions: regionSlugs, areas, area_phones: areaPhones, services });
		if (Object.keys(local.errors).length) {
			errors = local.errors;
			cancel();
			focusFirstError();
			return;
		}
		busy = true;
		return async ({ result, update }) => {
			busy = false;
			if (result.type === 'success' && result.data?.draft) {
				const added = result.data.draft;
				await update({ reset: false });
				reset();
				onadded(added);
				crm.notify(`Added ${added.name}`, {
					undo: async () => {
						const fd = new FormData();
						fd.set('id', String(added.id));
						await fetch('?/remove', { method: 'POST', body: fd, headers: { 'x-sveltekit-action': 'true' } });
						await invalidateAll();
						onremoved(added);
						crm.notify(`Removed ${added.name}`);
					}
				});
				nameInput?.focus();
			} else if (result.type === 'failure') {
				errors = result.data?.errors ?? {};
				if (errors.form) crm.notify(errors.form);
				focusFirstError();
			} else {
				await update({ reset: false });
			}
		};
	}

	const fieldError = (f) => (errors[f] ? `intake-${f}-error` : undefined);
</script>

{#snippet message(field)}
	{#if errors[field]}
		<p id="intake-{field}-error" class="mt-1 text-sm font-medium text-destructive">{errors[field]}</p>
	{/if}
{/snippet}

{#snippet dupe(field)}
	{@const hit = hitFor(field)}
	{#if hit && !errors[field]}
		<p class="mt-1 flex items-start gap-1.5 text-sm font-medium text-destructive">
			<TriangleAlert class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
			<span>
				Already added: {hit.name}, {statusWord(hit)}.
				{#if hit.where === 'draft'}
					<button type="button" class="font-semibold underline underline-offset-3 hover:text-navy" onclick={() => onopen(hit.id, hit.status)}>Open it</button>
				{/if}
			</span>
		</p>
	{/if}
{/snippet}

<form method="POST" action="?/add" use:enhance={submit} novalidate aria-labelledby="intake-form-heading" class="@container grid gap-6">
	<!-- Wide: Name (two columns) and Phone; Mobile, Email, Website; Facebook page; About; Note.
	     Map link is hidden for now (the business page still has it). -->
	<div class="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
	<div class="@4xl:col-span-2">
		<label for="intake-name" class={label}>Business name</label>
		<!-- svelte-ignore a11y_autofocus -->
		<input
			id="intake-name"
			name="name"
			bind:this={nameInput}
			bind:value={name}
			oninput={() => (clearError('name'), checkDupes())}
			autocomplete="off"
			autofocus
			{disabled}
			aria-invalid={errors.name ? 'true' : undefined}
			aria-describedby={fieldError('name')}
			class={input}
		/>
		{@render message('name')}
		{#if dupes.near.length && !errors.name && !dupes.exact.length}
			<p class="mt-1 text-sm text-[#854d0e]">
				Similar name: {dupes.near.map((d) => d.name).join(', ')}. Check it isn't the same business.
			</p>
		{/if}
	</div>

	<div class="contents">
		<div>
			<label for="intake-phone" class={label}>Phone</label>
			<input
				id="intake-phone"
				name="phone"
				type="tel"
				inputmode="tel"
				bind:value={phone}
				use:phoneFormat
				oninput={() => (clearError('phone'), checkDupes())}
				onblur={() => (phone = tidyPhone(phone))}
				autocomplete="off"
				{disabled}
				aria-invalid={errors.phone ? 'true' : undefined}
				aria-describedby={fieldError('phone')}
				class={cn(input, 'tabular-nums')}
			/>
			{@render message('phone')}
			{@render dupe('phone')}
		</div>
		<div>
			<label for="intake-mobile" class={label}>Mobile</label>
			<input
				id="intake-mobile"
				name="mobile"
				type="tel"
				inputmode="tel"
				bind:value={mobile}
				use:phoneFormat
				oninput={() => (clearError('mobile'), checkDupes())}
				onblur={() => (mobile = tidyPhone(mobile))}
				autocomplete="off"
				{disabled}
				aria-invalid={errors.mobile ? 'true' : undefined}
				aria-describedby={fieldError('mobile')}
				class={cn(input, 'tabular-nums')}
			/>
			{@render message('mobile')}
			{@render dupe('mobile')}
		</div>
		<div>
			<label for="intake-email" class={label}>Email <span class="font-normal text-slate">(if shown)</span></label>
			<input
				id="intake-email"
				name="email"
				type="email"
				bind:value={email}
				oninput={() => clearError('email')}
				autocomplete="off"
				spellcheck="false"
				{disabled}
				aria-invalid={errors.email ? 'true' : undefined}
				aria-describedby={fieldError('email')}
				class={input}
			/>
			{@render message('email')}
		</div>
		<div>
			<label for="intake-website" class={label}>Website</label>
			<input
				id="intake-website"
				name="website"
				inputmode="url"
				bind:value={website}
				oninput={() => (clearError('website'), checkDupes())}
				onblur={() => (website = tidyWebsite(website))}
				autocomplete="off"
				spellcheck="false"
				{disabled}
				aria-invalid={errors.website ? 'true' : undefined}
				aria-describedby={fieldError('website')}
				class={input}
			/>
			{@render message('website')}
			{@render dupe('website')}
		</div>
		<div>
			<label for="intake-facebook_url" class={label}>Facebook page</label>
			<input
				id="intake-facebook_url"
				name="facebook_url"
				inputmode="url"
				bind:value={facebook}
				oninput={() => clearError('facebook_url')}
				onblur={() => (facebook = isFacebookUrl(facebook) ? tidyWebsite(facebook) : facebook.trim())}
				autocomplete="off"
				spellcheck="false"
				{disabled}
				aria-invalid={errors.facebook_url ? 'true' : undefined}
				aria-describedby={fieldError('facebook_url')}
				class={input}
			/>
			{@render message('facebook_url')}
		</div>
	</div>

	<div class="@xl:col-span-2 @4xl:col-span-3">
		<MarkdownField id="intake-description" name="description" rows={5} bind:value={description} {disabled} />
	</div>

	<div class="@xl:col-span-2 @4xl:col-span-3">
		<label for="intake-note" class={label}>Note</label>
		<input id="intake-note" name="note" bind:value={note} autocomplete="off" {disabled} class={input} />
	</div>
	</div>

	<fieldset {disabled} class="max-w-2xl min-w-0">
		<legend class={label}>Services <span class="font-normal text-slate">(any you can see)</span></legend>
		<ServicePicker id="intake-services" named bind:services bind:houseScopes {disabled} />
	</fieldset>

	<RegionPicker
		id="intake-regions"
		bind:regions={regionSlugs}
		bind:areas
		bind:phones={areaPhones}
		{errors}
		{disabled}
		onchange={() => (errors = Object.fromEntries(Object.entries(errors).filter(([k]) => k !== 'regions' && !k.startsWith('area_phone::'))))}
	/>

	<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
		<button type="submit" class={btn.primary} disabled={disabled || busy} aria-busy={busy}>
			<Plus class="size-4" aria-hidden="true" strokeWidth={2.5} />
			{busy ? 'Adding…' : 'Add business'}
		</button>
		<p class="text-sm text-slate">Press Enter in any field to add (in About, Enter starts a new line).</p>
	</div>
</form>
