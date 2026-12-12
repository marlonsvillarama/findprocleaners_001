<script>
	import { tick } from 'svelte';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import CircleCheck from '@lucide/svelte/icons/circle-check';

	import ListingSummary from '$lib/components/provider/listing-summary.svelte';
	import StarInput from '$lib/components/provider/star-input.svelte';
	import Seo from '$lib/components/root/seo.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { site } from '$lib/content/nz.js';
	import { REVIEW_QUESTIONS, overallRating } from '$lib/data/reviews.js';
	import { services } from '$lib/data/services.js';
	import { cn, formatPlace, listingHref } from '$lib/utils.js';

	let { data } = $props();

	const serviceOptions = services.map((s) => ({ value: s.slug, label: s.label, icon: s.icon }));

	const l = $derived(data.listing);
	const profileHref = $derived(listingHref(l));
	const place = $derived(formatPlace(l.city));
	const today = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time

	let form = $state({
		quality: 0,
		cost: 0,
		schedule: 0,
		communication: 0,
		service: '',
		suburb: '',
		job: '',
		date: '',
		text: '',
		name: '',
		email: ''
	});
	let errors = $state({});
	let status = $state('idle'); // idle | done

	// Published overall rating: the plain average of the four answers.
	const overall = $derived(overallRating(REVIEW_QUESTIONS.map((q) => form[q.key])));

	const MIN = 20;
	const MAX = 1000;
	const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
	const FIELDS = ['service', 'date', ...REVIEW_QUESTIONS.map((q) => q.key), 'text', 'name', 'email'];

	function validate(field) {
		const v = String(form[field] ?? '').trim();
		let msg = '';
		if (REVIEW_QUESTIONS.some((q) => q.key === field) && !form[field]) msg = 'Choose from 1 to 5 stars.';
		if (field === 'service' && !v) msg = 'Choose the service they did.';
		if (field === 'date') {
			if (!v) msg = 'Enter the date the job was done.';
			else if (v > today) msg = 'The date can’t be in the future.';
		}
		if (field === 'text' && v.length < MIN)
			msg = v ? `Tell us a little more: at least ${MIN} characters.` : 'Tell us about your experience.';
		if (field === 'name' && !v) msg = 'Enter the name to show with your review, e.g. Sarah M.';
		if (field === 'email' && !EMAIL.test(v)) msg = 'Enter a valid email address, e.g. name@example.co.nz.';
		errors[field] = msg;
		return !msg;
	}

	async function submit(e) {
		e.preventDefault();
		const ok = FIELDS.map(validate).every(Boolean);
		if (!ok) {
			const first = FIELDS.find((f) => errors[f]);
			const radio = document.querySelector(`input[type=radio][name="${first}"]`);
			(radio ?? document.getElementById(`rv-${first}`))?.focus();
			return;
		}
		// Saving isn't wired up yet: reviews will come from customers invited
		// after a job. Store `overall` in fpc_reviews.rating and the four answers
		// in rating_quality, rating_cost, rating_schedule and rating_communication.
		status = 'done';
		await tick();
		document.getElementById('review-done')?.focus();
	}

	// Clear a question's error as soon as it's answered.
	$effect(() => {
		for (const q of REVIEW_QUESTIONS) if (form[q.key] && errors[q.key]) errors[q.key] = '';
	});

	const input =
		'w-full rounded-lg border border-input bg-white px-3.5 text-base text-charcoal focus:border-teal focus:ring-3 focus:ring-teal/20 focus:outline-none aria-invalid:border-destructive';
	const labelClass = 'mb-1.5 block font-semibold text-navy';
	const optional = 'font-normal text-slate';
	const required = 'ml-0.5 text-destructive';
	const errorClass = 'mt-1.5 text-sm font-medium text-destructive';
	const sectionClass = 'grid gap-5 border-t border-border pt-8';
</script>

<Seo
	title="Review {l.name}"
	description="Share your experience of {l.name}{place ? ` in ${place}` : ''}."
	noindex
	canonical="{profileHref}/review"
/>

<div class="container-page py-8 sm:py-10">
	<nav aria-label="Breadcrumb" class="mb-6">
		<ol class="flex flex-wrap items-center gap-1 text-[0.95rem] text-slate">
			<li><a href="/" class="link-teal">Home</a></li>
			<li aria-hidden="true"><ChevronRight class="size-4" /></li>
			<li><a href={profileHref} class="link-teal">{l.name}</a></li>
			<li aria-hidden="true"><ChevronRight class="size-4" /></li>
			<li aria-current="page" class="font-semibold text-navy">Write a review</li>
		</ol>
	</nav>

	<div class="mx-auto max-w-3xl">
		<h1 class="text-3xl sm:text-4xl">Write a review</h1>

		<ListingSummary listing={l} label="Business being reviewed" class="mt-6" />

		{#if status === 'done'}
			<div
				id="review-done"
				tabindex="-1"
				role="status"
				class="mt-8 grid justify-items-start gap-3 rounded-xl border border-border bg-white p-6 focus:outline-none sm:p-8"
			>
				<CircleCheck class="size-10 text-verified" aria-hidden="true" />
				<h2 class="text-2xl">Thanks for your review</h2>
				<p class="text-charcoal">
					Your overall rating would be <strong class="text-navy">{overall?.toFixed(1)}</strong>, the
					average of your four answers.
				</p>
				<p class="text-charcoal">
					Reviews open to customers soon, so this one wasn't saved yet. Once they do, we'll invite you
					to review the cleaners you contact through {site.name}.
				</p>
				<a href={profileHref} class="link-teal mt-1">Back to {l.name}</a>
			</div>
		{:else}
			<form onsubmit={submit} novalidate class="mt-8 grid gap-10">
				<section aria-labelledby="job-heading" class="grid gap-5">
					<div>
						<h2 id="job-heading" class="text-2xl">Job details</h2>
						<p class="mt-1.5 text-charcoal">
							Anyone who hired {l.name} can review them, even if you booked them directly.
						</p>
					</div>
					<div class="grid gap-5 sm:grid-cols-2">
						<div>
							<SelectField
								id="rv-service"
								label="Service"
								options={serviceOptions}
								placeholder="Choose a service"
								bind:value={form.service}
								error={errors.service}
								required
								onchange={() => errors.service && validate('service')}
							/>
						</div>
						<div>
							<label for="rv-date" class={labelClass}>When was the job done?<span class={required} aria-hidden="true">*</span></label>
							<input
								id="rv-date"
								type="date"
								max={today}
								bind:value={form.date}
								onchange={() => errors.date && validate('date')}
								aria-invalid={errors.date ? 'true' : undefined}
								aria-describedby={errors.date ? 'rv-date-error' : undefined}
								required
								class={cn(input, 'h-12')}
							/>
							{#if errors.date}<p id="rv-date-error" class={errorClass}>{errors.date}</p>{/if}
						</div>
						<div>
							<label for="rv-suburb" class={labelClass}>Suburb or town <span class={optional}>(optional)</span></label>
							<input id="rv-suburb" autocomplete="address-level3" bind:value={form.suburb} class={cn(input, 'h-12')} />
						</div>
						<div>
							<label for="rv-job" class={labelClass}>What was the job? <span class={optional}>(optional)</span></label>
							<input
								id="rv-job"
								maxlength="80"
								placeholder="e.g. End-of-tenancy clean, 3-bedroom house"
								bind:value={form.job}
								class={cn(input, 'h-12 placeholder:text-slate/70')}
							/>
						</div>
					</div>
				</section>

				<section aria-labelledby="review-heading" class={sectionClass}>
					<div>
						<h2 id="review-heading" class="text-2xl">Review details</h2>
						<p class="mt-1.5 text-charcoal">
							Honest reviews help good cleaners and other Kiwis. If something went wrong, give the
							cleaner a chance to put it right before you post.
						</p>
					</div>

					<div class="grid divide-y divide-border rounded-xl border border-border px-5">
						{#each REVIEW_QUESTIONS as q (q.key)}
							<StarInput name={q.key} legend={q.question} bind:value={form[q.key]} error={errors[q.key]} class="py-4" />
						{/each}
					</div>
					<p class="text-charcoal" aria-live="polite">
						{#if overall}
							Overall rating <strong class="text-navy">{overall.toFixed(1)}</strong>
							<span class="text-slate"> – the average of your four answers</span>
						{:else}
							<span class="text-slate">Your overall rating is the average of your four answers.</span>
						{/if}
					</p>

					<div>
						<label for="rv-text" class={labelClass}>Tell us about your experience<span class={required} aria-hidden="true">*</span></label>
						<textarea
							id="rv-text"
							rows="6"
							maxlength={MAX}
							bind:value={form.text}
							onblur={() => errors.text !== undefined && validate('text')}
							aria-invalid={errors.text ? 'true' : undefined}
							aria-describedby="rv-text-count{errors.text ? ' rv-text-error' : ''}"
							required
							class={cn(input, 'resize-y py-3')}
						></textarea>
						<div class="mt-1 flex justify-between gap-4">
							{#if errors.text}<p id="rv-text-error" class="text-sm font-medium text-destructive">{errors.text}</p>{:else}<span></span>{/if}
							<p id="rv-text-count" class="shrink-0 text-sm text-slate tabular-nums">{form.text.length} / {MAX}</p>
						</div>
					</div>
				</section>

				<section aria-labelledby="you-heading" class={sectionClass}>
					<h2 id="you-heading" class="text-2xl">Your details</h2>
					<div class="grid gap-5 sm:grid-cols-2">
						<div>
							<label for="rv-name" class={labelClass}>Name to show<span class={required} aria-hidden="true">*</span></label>
							<input
								id="rv-name"
								autocomplete="name"
								placeholder="e.g. Sarah M."
								bind:value={form.name}
								onblur={() => errors.name !== undefined && validate('name')}
								aria-invalid={errors.name ? 'true' : undefined}
								aria-describedby={errors.name ? 'rv-name-error' : undefined}
								required
								class={cn(input, 'h-12 placeholder:text-slate/70')}
							/>
							{#if errors.name}<p id="rv-name-error" class={errorClass}>{errors.name}</p>{/if}
						</div>
						<div>
							<label for="rv-email" class={labelClass}>Your email<span class={required} aria-hidden="true">*</span></label>
							<input
								id="rv-email"
								type="email"
								autocomplete="email"
								bind:value={form.email}
								onblur={() => errors.email !== undefined && validate('email')}
								aria-invalid={errors.email ? 'true' : undefined}
								aria-describedby="rv-email-note{errors.email ? ' rv-email-error' : ''}"
								required
								class={cn(input, 'h-12')}
							/>
							<p id="rv-email-note" class="mt-1 text-sm text-slate">Never shown. Used to confirm the review is yours.</p>
							{#if errors.email}<p id="rv-email-error" class="mt-1 text-sm font-medium text-destructive">{errors.email}</p>{/if}
						</div>
					</div>

					<!-- NZ Privacy Act 2020: why we collect these details. -->
					<p class="text-sm text-slate">
						Your review, ratings and the name you choose are shown on {l.name}'s profile. Reviews are
						published whether they're positive or negative, and moderated the same way for every
						business. See our <a href="/privacy" class="link-teal">privacy policy</a>.
					</p>
				</section>

				<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
					<button
						type="submit"
						class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal px-6 text-lg font-semibold text-white transition-[background-color,transform] hover:bg-teal-dark active:scale-[0.98]"
					>
						Submit review
					</button>
					<p class="text-sm text-slate"><span class="text-destructive" aria-hidden="true">*</span> Required</p>
				</div>
			</form>
		{/if}
	</div>
</div>
