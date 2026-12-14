<script>
	import { onDestroy, tick } from 'svelte';
	import { page } from '$app/state';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import CirclePlus from '@lucide/svelte/icons/circle-plus';
	import X from '@lucide/svelte/icons/x';

	import ChoiceGroup from '$lib/components/provider/choice-group.svelte';
	import ListingSummary from '$lib/components/provider/listing-summary.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { ENQUIRY_LIMITS as LIMITS, FREQUENCY_QUESTION } from '$lib/data/enquiries.js';
	import { placeHref } from '$lib/data/places.js';
	import { findRegionForTown, findTown, placeKey, regions } from '$lib/data/regions.js';
	import { listingOffers, services } from '$lib/data/services.js';
	import { cn, listingHref } from '$lib/utils.js';
	import { track } from '$lib/track.js';

	let { data } = $props();

	const serviceOptions = services.map((s) => ({ value: s.slug, label: s.label, icon: s.icon }));

	const l = $derived(data.listing);
	const profileHref = $derived(listingHref(l));

	// Start on the service the visitor came from (?service=), or on the
	// cleaner's only service.
	function startService() {
		const asked = page.url.searchParams.get('service');
		if (asked && services.some((s) => s.slug === asked)) return asked;
		const offered = services.filter((s) => listingOffers(data.listing.types, s));
		return offered.length === 1 ? offered[0].slug : '';
	}

	// Towns in the cleaner's region, with their own town first. A town outside
	// our list falls back to every town in the country, with its region shown.
	function townChoices(city) {
		const region = findRegionForTown(city);
		if (!region) {
			return regions
				.flatMap((r) => r.towns.map((t) => ({ value: t.name, label: t.name, hint: r.name })))
				.sort((a, b) => a.label.localeCompare(b.label, 'en-NZ'));
		}
		return region.towns.map((t) => ({ value: t.name, label: t.name }));
	}
	const townOptions = townChoices(data.listing.city);
	const ownTown = findTown(data.listing.city);

	let form = $state({
		title: '',
		intro: '',
		service: startService(),
		suburb: ownTown && townOptions.some((o) => placeKey(o.value) === placeKey(ownTown.name)) ? ownTown.name : '',
		description: '',
		frequency: '',
		name: '',
		email: '',
		phone: ''
	});
	let errors = $state({});
	let status = $state('idle'); // idle | done

	/** @type {{ file: File, url: string }[]} */
	let photos = $state([]);
	let photoNote = $state('');
	let fileInput;
	let addButton;

	const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
	const FIELDS = ['title', 'service', 'suburb', 'description', 'frequency', 'name', 'email', 'phone'];

	function validate(field) {
		const v = String(form[field] ?? '').trim();
		let msg = '';
		if (field === 'frequency' && !v) msg = 'Choose how often you need cleaning.';
		if (field === 'title' && !v) msg = 'Give your job a short title, e.g. Weekly clean, 3-bedroom house.';
		if (field === 'service' && !v) msg = 'Choose the service you need.';
		if (field === 'suburb' && !v) msg = 'Choose the town or city where the job is.';
		if (field === 'description' && v.length < LIMITS.descriptionMin)
			msg = v
				? `Add a little more detail: at least ${LIMITS.descriptionMin} characters.`
				: 'Describe the job so the cleaner can quote.';
		if (field === 'name' && !v) msg = 'Enter your name.';
		if (field === 'email' && !EMAIL.test(v)) msg = 'Enter a valid email address, e.g. name@example.co.nz.';
		if (field === 'phone' && v) {
			const digits = v.replace(/\D/g, '').length;
			if (!/^[\d\s()+-]+$/.test(v) || digits < 7 || digits > 15)
				msg = 'Enter a phone number with 7 to 15 digits, or leave it blank.';
		}
		errors[field] = msg;
		return !msg;
	}

	function addPhotos(e) {
		const files = [...(e.currentTarget.files ?? [])];
		e.currentTarget.value = '';
		const notes = [];
		const images = files.filter((f) => f.type.startsWith('image/'));
		if (images.length < files.length) notes.push('Only image files can be added.');
		const small = images.filter((f) => f.size <= LIMITS.photoBytes);
		if (small.length < images.length) notes.push('Photos must be 10 MB or smaller.');
		const room = LIMITS.photos - photos.length;
		if (small.length > room) notes.push(`You can add up to ${LIMITS.photos} photos.`);
		photos = [...photos, ...small.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) }))];
		photoNote = notes.join(' ');
	}

	async function removePhoto(i) {
		URL.revokeObjectURL(photos[i].url);
		photos = photos.filter((_, n) => n !== i);
		photoNote = '';
		await tick(); // the button is re-enabled once the list updates
		addButton?.focus();
	}

	onDestroy(() => photos.forEach((p) => URL.revokeObjectURL(p.url)));

	async function submit(e) {
		e.preventDefault();
		const ok = FIELDS.map(validate).every(Boolean);
		if (!ok) {
			const first = FIELDS.find((f) => errors[f]);
			const radio = document.querySelector(`input[type=radio][name="${first}"]`);
			(radio ?? document.getElementById(`eq-${first}`))?.focus();
			return;
		}
		// Sending isn't wired up yet. When it is, save `form` to an
		// fpc_enquiries table, upload `photos` to storage, and notify the
		// cleaner. The contact details go to this cleaner only.
		status = 'done';
		// Activity: which cleaner got a request, and for what (never the visitor's details).
		track('request_sent', { listing_id: l.id, service: form.service || undefined });
		await tick();
		document.getElementById('enquiry-done')?.focus();
	}

	// Clear the frequency error as soon as it's answered.
	$effect(() => {
		if (form.frequency && errors.frequency) errors.frequency = '';
	});

	const serviceLabel = $derived(services.find((s) => s.slug === form.service)?.label);
	const frequencyLabel = $derived(FREQUENCY_QUESTION.options.find((o) => o.value === form.frequency)?.label);

	const input =
		'w-full rounded-lg border border-input bg-white px-3.5 text-base text-charcoal placeholder:text-slate/70 focus:border-teal focus:ring-3 focus:ring-teal/20 focus:outline-none aria-invalid:border-destructive';
	const labelClass = 'mb-1.5 block font-semibold text-navy';
	const optional = 'font-normal text-slate';
	const required = 'ml-0.5 text-destructive';
	const errorClass = 'mt-1.5 text-sm font-medium text-destructive';
	const hintClass = 'mt-1 text-sm text-slate';
	const sectionClass = 'grid gap-5 border-t border-border pt-8';
	const invalid = (f) => (errors[f] ? 'true' : undefined);
</script>

<Seo title="Contact {l.name}" description="Send an enquiry to {l.name}." noindex canonical="{profileHref}/enquire" />

<div class="container-page py-8 sm:py-10">
	<nav aria-label="Breadcrumb" class="mb-6">
		<ol class="flex flex-wrap items-center gap-1 text-[0.95rem] text-slate">
			<li><a href="/" class="link-teal">Home</a></li>
			<li aria-hidden="true"><ChevronRight class="size-4" /></li>
			<li><a href={profileHref} class="link-teal">{l.name}</a></li>
			<li aria-hidden="true"><ChevronRight class="size-4" /></li>
			<li aria-current="page" class="font-semibold text-navy">Contact</li>
		</ol>
	</nav>

	<div class="mx-auto max-w-3xl">
		<h1 class="text-3xl sm:text-4xl">Contact this cleaner</h1>

		<ListingSummary listing={l} label="Business you're contacting" class="mt-6" />

		{#if status === 'done'}
			<div
				id="enquiry-done"
				tabindex="-1"
				role="status"
				class="mt-8 grid justify-items-start gap-3 rounded-xl border border-border bg-white p-6 focus:outline-none sm:p-8"
			>
				<CircleCheck class="size-10 text-verified" aria-hidden="true" />
				<h2 class="text-2xl">Your enquiry is ready</h2>
				<dl class="grid gap-x-6 gap-y-1 text-charcoal sm:grid-cols-[auto_1fr]">
					<dt class="font-semibold text-navy">Job</dt>
					<dd>{form.title}</dd>
					<dt class="font-semibold text-navy">Service</dt>
					<dd>{serviceLabel}</dd>
					<dt class="font-semibold text-navy">Where</dt>
					<dd>{form.suburb}</dd>
					<dt class="font-semibold text-navy">How often</dt>
					<dd>{frequencyLabel}</dd>
				</dl>
				<p class="text-charcoal">
					Online enquiries open soon, so this wasn't sent to {l.name} yet.
				</p>
				<div class="flex flex-wrap gap-x-6 gap-y-1">
					<a href={profileHref} class="link-teal inline-flex min-h-11 items-center">Back to {l.name}</a>
					{#if data.place}
						<a href={placeHref(data.place)} class="link-teal inline-flex min-h-11 items-center"
							>Other cleaners in {data.place.name}</a
						>
					{/if}
				</div>
			</div>
		{:else}
			<form onsubmit={submit} novalidate class="mt-8 grid gap-10">
				<section aria-labelledby="job-heading" class="grid gap-5">
					<div>
						<h2 id="job-heading" class="text-2xl">Tell us about your job</h2>
						<p class="mt-1.5 text-charcoal">Give your job a short title, then add as much detail as you can.</p>
					</div>

					<div>
						<label for="eq-title" class={labelClass}>Job title<span class={required} aria-hidden="true">*</span></label>
						<input
							id="eq-title"
							maxlength={LIMITS.title}
							placeholder="e.g. Weekly clean, 3-bedroom house"
							bind:value={form.title}
							onblur={() => errors.title !== undefined && validate('title')}
							aria-invalid={invalid('title')}
							aria-describedby={errors.title ? 'eq-title-error' : undefined}
							required
							class={cn(input, 'h-12')}
						/>
						{#if errors.title}<p id="eq-title-error" class={errorClass}>{errors.title}</p>{/if}
					</div>

					<div>
						<label for="eq-intro" class={labelClass}>Introduction <span class={optional}>(optional)</span></label>
						<textarea
							id="eq-intro"
							rows="2"
							maxlength={LIMITS.intro}
							placeholder="Hi, I saw your profile and I'd like a quote."
							bind:value={form.intro}
							aria-describedby="eq-intro-note"
							class={cn(input, 'resize-y py-3')}
						></textarea>
						<p id="eq-intro-note" class={hintClass}>{l.name} sees this first, in their notification about your job.</p>
					</div>

					<div class="grid gap-5 sm:grid-cols-2">
						<div>
							<SelectField
								id="eq-service"
								label="What do you need help with?"
								options={serviceOptions}
								placeholder="Choose a service"
								bind:value={form.service}
								error={errors.service}
								required
								onchange={() => errors.service && validate('service')}
							/>
						</div>
						<div>
							<SelectField
								id="eq-suburb"
								label="Town or city"
								options={townOptions}
								placeholder="Choose a town"
								bind:value={form.suburb}
								error={errors.suburb}
								required
								onchange={() => errors.suburb && validate('suburb')}
							/>
						</div>
					</div>

					<div>
						<label for="eq-description" class={labelClass}
							>Job description<span class={required} aria-hidden="true">*</span></label
						>
						<textarea
							id="eq-description"
							rows="5"
							maxlength={LIMITS.descriptionMax}
							bind:value={form.description}
							onblur={() => errors.description !== undefined && validate('description')}
							aria-invalid={invalid('description')}
							aria-describedby="eq-description-hint eq-description-count{errors.description
								? ' eq-description-error'
								: ''}"
							required
							class={cn(input, 'resize-y py-3')}
						></textarea>
						<div class="mt-1 flex justify-between gap-4">
							<p id="eq-description-hint" class="text-sm text-slate">
								Rooms, size, pets, access and anything that needs extra care.
							</p>
							<p id="eq-description-count" class="shrink-0 text-sm text-slate tabular-nums">
								{form.description.length} / {LIMITS.descriptionMax}
							</p>
						</div>
						{#if errors.description}<p id="eq-description-error" class={errorClass}>{errors.description}</p>{/if}
					</div>

					<ChoiceGroup
						name={FREQUENCY_QUESTION.key}
						question={FREQUENCY_QUESTION.question}
						options={FREQUENCY_QUESTION.options}
						bind:value={form.frequency}
						error={errors.frequency}
					/>

					<div class="grid gap-3">
						<p id="eq-photos-note" class="text-charcoal">
							Photos help cleaners quote accurately. To protect your privacy, don't put your name, phone
							number or address in the title or description.
						</p>
						<input
							bind:this={fileInput}
							id="eq-photos"
							type="file"
							accept="image/*"
							multiple
							onchange={addPhotos}
							class="sr-only"
							tabindex="-1"
						/>
						{#if photos.length}
							<ul class="flex flex-wrap gap-3" aria-label="Photos added">
								{#each photos as p, i (p.url)}
									<li class="relative">
										<img src={p.url} alt="Photo {i + 1}: {p.file.name}" class="size-24 rounded-lg border border-border object-cover" />
										<button
											type="button"
											onclick={() => removePhoto(i)}
											class="absolute -top-2 -right-2 grid size-8 place-items-center rounded-full border border-border bg-white text-navy shadow-sm hover:bg-cloud"
										>
											<X class="size-4" aria-hidden="true" />
											<span class="sr-only">Remove photo {i + 1}</span>
										</button>
									</li>
								{/each}
							</ul>
						{/if}
						<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
							<button
								bind:this={addButton}
								type="button"
								onclick={() => fileInput?.click()}
								disabled={photos.length >= LIMITS.photos}
								aria-describedby="eq-photos-note eq-photos-count"
								class="inline-flex min-h-12 items-center gap-2 rounded-lg bg-mist px-5 font-semibold text-teal-dark transition-[background-color,transform] hover:bg-teal/15 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
							>
								<CirclePlus class="size-5" aria-hidden="true" />
								Add photos
							</button>
							<p id="eq-photos-count" class="text-sm text-slate" aria-live="polite">
								{photos.length
									? `${photos.length} of ${LIMITS.photos} photos`
									: `Optional, up to ${LIMITS.photos} photos`}
							</p>
						</div>
						{#if photoNote}<p class="text-sm font-medium text-destructive" role="alert">{photoNote}</p>{/if}
					</div>
				</section>

				<section aria-labelledby="you-heading" class={sectionClass}>
					<h2 id="you-heading" class="text-2xl">Your details</h2>
					<div class="grid gap-5 sm:grid-cols-2">
						<div class="sm:col-span-2">
							<label for="eq-name" class={labelClass}>Your name<span class={required} aria-hidden="true">*</span></label>
							<input
								id="eq-name"
								autocomplete="name"
								bind:value={form.name}
								onblur={() => errors.name !== undefined && validate('name')}
								aria-invalid={invalid('name')}
								aria-describedby={errors.name ? 'eq-name-error' : undefined}
								required
								class={cn(input, 'h-12 sm:max-w-[calc(50%-0.625rem)]')}
							/>
							{#if errors.name}<p id="eq-name-error" class={errorClass}>{errors.name}</p>{/if}
						</div>
						<div>
							<label for="eq-email" class={labelClass}>Email<span class={required} aria-hidden="true">*</span></label>
							<input
								id="eq-email"
								type="email"
								autocomplete="email"
								bind:value={form.email}
								onblur={() => errors.email !== undefined && validate('email')}
								aria-invalid={invalid('email')}
								aria-describedby={errors.email ? 'eq-email-error' : undefined}
								required
								class={cn(input, 'h-12')}
							/>
							{#if errors.email}<p id="eq-email-error" class={errorClass}>{errors.email}</p>{/if}
						</div>
						<div>
							<label for="eq-phone" class={labelClass}>Phone <span class={optional}>(optional)</span></label>
							<input
								id="eq-phone"
								type="tel"
								autocomplete="tel"
								bind:value={form.phone}
								onblur={() => errors.phone !== undefined && validate('phone')}
								aria-invalid={invalid('phone')}
								aria-describedby={errors.phone ? 'eq-phone-error' : undefined}
								class={cn(input, 'h-12')}
							/>
							{#if errors.phone}<p id="eq-phone-error" class={errorClass}>{errors.phone}</p>{/if}
						</div>
					</div>

					<!-- NZ Privacy Act 2020: why we collect these details and who sees them. -->
					<p class="text-sm text-slate">
						Your details go only to {l.name} so they can reply. We never show them on the site. See our
						<a href="/privacy" class="link-teal">privacy policy</a>.
					</p>
				</section>

				<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
					<button
						type="submit"
						class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal px-6 text-lg font-semibold text-white transition-[background-color,transform] hover:bg-teal-dark active:scale-[0.98]"
					>
						Send enquiry
					</button>
					<p class="text-sm text-slate"><span class="text-destructive" aria-hidden="true">*</span> Required</p>
				</div>
			</form>
		{/if}
	</div>
</div>
