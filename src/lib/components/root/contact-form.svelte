<script>
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import SelectField from '$lib/components/search/select-field.svelte';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
	import { cn } from '$lib/utils.js';

	const API_URL =
		'https://hfy2qvtl1c.execute-api.ap-southeast-2.amazonaws.com/default/fpc_inquiries';

	/** @type {{ presetType?: 'advertise' | 'request' | 'feedback', showTypeSelect?: boolean }} */
	let { presetType = 'feedback', showTypeSelect = true } = $props();

	const inquiryTypes = [
		{ value: 'advertise', text: 'List my cleaning business' },
		{ value: 'request', text: 'Request cleaners for my area' },
		{ value: 'feedback', text: 'Send feedback or a question' }
	];

	// svelte-ignore state_referenced_locally
	let form = $state({ name: '', email: '', type: presetType, cleaner: '', city: '', message: '' });
	let errors = $state({});
	let status = $state('idle'); // idle | submitting | sent | failed

	const MAX = 500;
	const charactersLeft = $derived(MAX - form.message.length);
	const needsBusiness = $derived(form.type === 'advertise');
	const needsCity = $derived(form.type === 'advertise' || form.type === 'request');

	const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

	function validate(field) {
		const v = String(form[field] ?? '').trim();
		let msg = '';
		if (field === 'name' && !v) msg = 'Please enter your name.';
		if (field === 'email' && !EMAIL.test(v)) msg = 'Please enter a valid email address, e.g. name@example.co.nz.';
		if (field === 'cleaner' && needsBusiness && !v) msg = 'Please enter your business name.';
		if (field === 'city' && needsCity && !v)
			msg = needsBusiness ? 'Please tell us where your business is based.' : 'Please enter your town or city.';
		if (field === 'message' && !v) msg = 'Please enter a message.';
		errors[field] = msg;
		return !msg;
	}

	async function submit(e) {
		e.preventDefault();
		const fields = ['name', 'email', 'cleaner', 'city', 'message'];
		const results = fields.map(validate);
		if (results.includes(false)) {
			const first = fields.find((f) => errors[f]);
			document.getElementById(`cf-${first}`)?.focus();
			return;
		}

		status = 'submitting';
		try {
			const res = await fetch(API_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: form.name.trim(),
					email: form.email.trim(),
					type: form.type,
					cleaner: needsBusiness ? form.cleaner.trim() : 'N/A',
					city: needsCity ? form.city.trim() : 'N/A',
					message: form.message.trim(),
					ts: Date.now().toString()
				})
			});
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			status = 'sent';
		} catch (err) {
			console.error('contact form', err);
			status = 'failed';
		}
	}

	const input =
		'w-full rounded-lg border border-input bg-white px-3.5 text-base text-charcoal focus:border-teal focus:ring-3 focus:ring-teal/20 focus:outline-none aria-invalid:border-destructive';
	const labelClass = 'mb-1.5 block font-semibold text-navy';
</script>

{#if status === 'sent'}
	<div class="grid justify-items-start gap-3 rounded-xl border border-border bg-white p-6" role="status">
		<CircleCheck class="size-10 text-verified" aria-hidden="true" />
		<h2 class="text-2xl">Thanks, we've got your message</h2>
		<p class="text-charcoal">We'll reply to {form.email} as soon as we can.</p>
		<a href="/" class="link-teal mt-2">Back to the homepage</a>
	</div>
{:else}
	<form onsubmit={submit} novalidate class="grid gap-5 rounded-xl border border-border bg-white p-6 sm:p-8">
		{#if showTypeSelect}
			<SelectField
				id="cf-type"
				label="What can we help with?"
				options={inquiryTypes.map((t) => ({ value: t.value, label: t.text }))}
				bind:value={form.type}
			/>
		{/if}

		<div class="grid gap-5 sm:grid-cols-2">
			<div>
				<label for="cf-name" class={labelClass}>Your name</label>
				<input
					id="cf-name"
					autocomplete="name"
					bind:value={form.name}
					onblur={() => errors.name !== undefined && validate('name')}
					aria-invalid={errors.name ? 'true' : undefined}
					aria-describedby={errors.name ? 'cf-name-error' : undefined}
					class={cn(input, 'h-12')}
				/>
				{#if errors.name}<p id="cf-name-error" class="mt-1.5 text-sm font-medium text-destructive">{errors.name}</p>{/if}
			</div>
			<div>
				<label for="cf-email" class={labelClass}>Your email</label>
				<input
					id="cf-email"
					type="email"
					autocomplete="email"
					bind:value={form.email}
					onblur={() => errors.email !== undefined && validate('email')}
					aria-invalid={errors.email ? 'true' : undefined}
					aria-describedby={errors.email ? 'cf-email-error' : undefined}
					class={cn(input, 'h-12')}
				/>
				{#if errors.email}<p id="cf-email-error" class="mt-1.5 text-sm font-medium text-destructive">{errors.email}</p>{/if}
			</div>
		</div>

		{#if needsBusiness || needsCity}
			<div class="grid gap-5 sm:grid-cols-2">
				{#if needsBusiness}
					<div>
						<label for="cf-cleaner" class={labelClass}>Business name</label>
						<input
							id="cf-cleaner"
							autocomplete="organization"
							bind:value={form.cleaner}
							aria-invalid={errors.cleaner ? 'true' : undefined}
							aria-describedby={errors.cleaner ? 'cf-cleaner-error' : undefined}
							class={cn(input, 'h-12')}
						/>
						{#if errors.cleaner}<p id="cf-cleaner-error" class="mt-1.5 text-sm font-medium text-destructive">{errors.cleaner}</p>{/if}
					</div>
				{/if}
				<div>
					<label for="cf-city" class={labelClass}>{needsBusiness ? 'Where are you based?' : 'Your town or city'}</label>
					<input
						id="cf-city"
						autocomplete="address-level2"
						bind:value={form.city}
						aria-invalid={errors.city ? 'true' : undefined}
						aria-describedby={errors.city ? 'cf-city-error' : undefined}
						class={cn(input, 'h-12')}
					/>
					{#if errors.city}<p id="cf-city-error" class="mt-1.5 text-sm font-medium text-destructive">{errors.city}</p>{/if}
				</div>
			</div>
		{/if}

		<div>
			<label for="cf-message" class={labelClass}>
				{needsBusiness ? 'Tell us about your services and the areas you cover' : 'Your message'}
			</label>
			<textarea
				id="cf-message"
				rows="5"
				maxlength={MAX}
				bind:value={form.message}
				aria-invalid={errors.message ? 'true' : undefined}
				aria-describedby="cf-message-count{errors.message ? ' cf-message-error' : ''}"
				class={cn(input, 'resize-y py-3')}
			></textarea>
			<p id="cf-message-count" class="mt-1 text-sm text-slate">{charactersLeft} characters left</p>
			{#if errors.message}<p id="cf-message-error" class="mt-1 text-sm font-medium text-destructive">{errors.message}</p>{/if}
		</div>

		<!-- NZ Privacy Act 2020: tell people why we collect their details. -->
		<p class="text-sm text-slate">
			We'll only use your details to respond to this enquiry. We won't share them or add you to a
			mailing list. See our <a href="/privacy" class="link-teal">privacy policy</a>.
		</p>

		{#if status === 'failed'}
			<p role="alert" class="rounded-lg bg-[#FEF2F2] p-3 font-medium text-destructive">
				Sorry, your message didn't send. Please check your connection and try again.
			</p>
		{/if}

		<button
			type="submit"
			disabled={status === 'submitting'}
			class="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-teal px-6 text-lg font-semibold text-white transition-colors hover:bg-teal-dark disabled:opacity-70 sm:w-fit"
		>
			{#if status === 'submitting'}
				<Spinner /> Sending…
			{:else}
				{needsBusiness ? 'Send my listing request' : 'Send message'}
			{/if}
		</button>
	</form>
{/if}
