<script>
	import Mail from '@lucide/svelte/icons/mail';
	import CircleHelp from '@lucide/svelte/icons/circle-help';
	import { page } from '$app/state';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import { EMAIL_TEMPLATES, STAFF } from '$lib/admin/sample-data.js';
	import { surface } from '$lib/admin/ui.js';
	import { cn } from '$lib/utils.js';

	const selectedId = $derived(page.url.searchParams.get('template') ?? EMAIL_TEMPLATES[0].id);
	const template = $derived(EMAIL_TEMPLATES.find((t) => t.id === selectedId) ?? EMAIL_TEMPLATES[0]);

	// The preview fills the placeholders with a sample lead.
	const SAMPLE = {
		listing_name: 'Kōwhai Home Cleaning',
		customer_name: 'Aroha',
		customer_email: 'aroha.thompson@mail.example',
		customer_phone: '022 555 0142',
		job_title: 'Fortnightly clean for a 3-bedroom house',
		service: 'House cleaning',
		town: 'Hamilton',
		frequency: 'Regularly (weekly or fortnightly)',
		description: 'Looking for someone to do kitchen, two bathrooms, vacuuming and mopping every second week.',
		review_link: 'https://findprocleaners.co.nz/review/…'
	};
	const fill = (text) => text.replace(/\{(\w+)\}/g, (_, k) => SAMPLE[k] ?? `{${k}}`);
	let showFields = $state(false);
	const team = STAFF.filter((s) => s.id !== 'system');
</script>

<svelte:head><title>Settings | FindProCleaners CRM</title></svelte:head>

<div class="mx-auto grid max-w-6xl gap-8 px-4 py-6 sm:px-6 lg:py-8">
	<PageHead title="Settings">Emails, team and data rules. Editing arrives with the real build.</PageHead>

	<section aria-labelledby="emails-heading">
		<h2 id="emails-heading" class="text-base font-bold text-navy">Emails</h2>
		<p class="mt-0.5 text-[0.9375rem] text-slate">Plain text, NZ English. Every email to a customer says their details went to one cleaner only.</p>
		<div class="mt-3 grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
			<nav aria-label="Email templates">
				<ul class={cn(surface, 'divide-y divide-border overflow-hidden')}>
					{#each EMAIL_TEMPLATES as t (t.id)}
						{@const on = t.id === template.id}
						<li>
							<a
								href="?template={t.id}"
								data-sveltekit-noscroll
								data-sveltekit-replacestate
								aria-current={on ? 'page' : undefined}
								class={cn('block px-4 py-3 transition-colors focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none focus-visible:ring-inset', on ? 'bg-mist' : 'hover:bg-cloud')}
							>
								<span class={cn('block text-[0.95rem]', on ? 'font-bold text-navy' : 'font-semibold text-navy')}>{t.name}</span>
								<span class="mt-0.5 block text-[0.8125rem] text-slate">{t.when}</span>
							</a>
						</li>
					{/each}
				</ul>
			</nav>

			<article aria-labelledby="tpl-name" class={cn(surface, 'min-w-0')}>
				<header class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3">
					<div class="min-w-0">
						<h3 id="tpl-name" class="font-bold text-navy">{template.name}</h3>
						<p class="text-[0.8125rem] text-slate">{template.when}</p>
					</div>
					<label class="flex items-center gap-2 text-sm text-charcoal">
						<input type="checkbox" bind:checked={showFields} class="size-4 accent-teal" />
						Show placeholders
					</label>
				</header>
				<div class="px-5 py-4">
					<p class="flex items-center gap-2 text-[0.9375rem]">
						<Mail class="size-4 shrink-0 text-slate" aria-hidden="true" />
						<span class="text-slate">Subject:</span>
						<span class="font-semibold text-navy">{showFields ? template.subject : fill(template.subject)}</span>
					</p>
					<pre class="mt-4 max-w-[70ch] font-sans text-[0.9375rem] leading-relaxed whitespace-pre-wrap text-charcoal">{showFields ? template.body : fill(template.body)}</pre>
				</div>
			</article>
		</div>
	</section>

	<section aria-labelledby="team-heading">
		<h2 id="team-heading" class="text-base font-bold text-navy">Team</h2>
		<p class="mt-0.5 text-[0.9375rem] text-slate">Admins do everything. Editors handle leads, listings and reviews. Viewers can read but never see customer contact details.</p>
		<ul class={cn(surface, 'mt-3 divide-y divide-border')}>
			{#each team as m (m.id)}
				<li class="flex items-center gap-3 px-5 py-3">
					<span class="flex size-8 items-center justify-center rounded-full bg-navy text-xs font-bold text-white" aria-hidden="true">{m.name[0]}</span>
					<span class="flex-1 font-semibold text-navy">{m.name}</span>
					<span class="text-sm text-slate">{m.role}</span>
				</li>
			{/each}
		</ul>
	</section>

	<section aria-labelledby="data-heading">
		<h2 id="data-heading" class="text-base font-bold text-navy">Data and spam</h2>
		<dl class={cn(surface, 'mt-3 divide-y divide-border')}>
			<div class="grid gap-1 px-5 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
				<dt class="font-semibold text-navy">Customer contact details</dt>
				<dd class="flex gap-2 text-[0.9375rem] text-charcoal">
					<CircleHelp class="mt-0.5 size-4 shrink-0 text-[#854d0e]" aria-hidden="true" />
					<span><span class="font-semibold text-[#854d0e]">Not decided yet.</span> How long to keep names, emails and phone numbers after a lead closes, under the Privacy Act 2020. Listed in CRM-BRIEF.md, open decisions.</span>
				</dd>
			</div>
			<div class="grid gap-1 px-5 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
				<dt class="font-semibold text-navy">Overdue after</dt>
				<dd class="text-[0.9375rem] text-charcoal">48 hours still New. The cleaner gets one reminder email.</dd>
			</div>
			<div class="grid gap-1 px-5 py-4 sm:grid-cols-[16rem_1fr] sm:gap-6">
				<dt class="font-semibold text-navy">Spam checks</dt>
				<dd class="text-[0.9375rem] text-charcoal">Hidden form field, rate limits by email and IP address (limits still to be set), and blocked senders from leads marked as spam.</dd>
			</div>
		</dl>
	</section>
</div>
