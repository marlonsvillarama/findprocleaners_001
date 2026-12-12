<script>
	import Inbox from '@lucide/svelte/icons/inbox';
	import Mail from '@lucide/svelte/icons/mail';
	import Phone from '@lucide/svelte/icons/phone';
	import Eye from '@lucide/svelte/icons/eye';
	import Send from '@lucide/svelte/icons/send';
	import Ban from '@lucide/svelte/icons/ban';
	import Undo2 from '@lucide/svelte/icons/undo-2';
	import ArrowRightLeft from '@lucide/svelte/icons/arrow-right-left';
	import StickyNote from '@lucide/svelte/icons/sticky-note';
	import Star from '@lucide/svelte/icons/star';
	import Merge from '@lucide/svelte/icons/merge';
	import SidePanel from './side-panel.svelte';
	import StatusBadge from './status-badge.svelte';
	import Kbd from './kbd.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { LEAD_STATUSES, REASSIGN_REASONS, STAFF, statusLabel } from '$lib/admin/sample-data.js';
	import { FREQUENCY_LABELS, ago, dateTime, regionName, serviceLabel } from '$lib/admin/format.js';
	import { btn, label as labelClass, textarea } from '$lib/admin/ui.js';
	import { cn } from '$lib/utils.js';

	/** @type {{ lead: any, onclose: () => void, onstatus: (status: string) => void }} */
	let { lead, onclose, onstatus } = $props();

	const listing = $derived(crm.listing(lead.listingId));
	const overdue = $derived(crm.isOverdue(lead));
	const pipeline = LEAD_STATUSES.filter((s) => s.key);
	const timeline = $derived([...lead.events].reverse());

	let revealed = $state(false);
	let note = $state('');
	let reassigning = $state(false);
	let reassignTo = $state('');
	let reassignWhy = $state('');
	let reassignError = $state('');
	let merging = $state(false);
	let mergeInto = $state('');
	let mergeError = $state('');

	/** The one primary action: the next pipeline step for an open lead. */
	const NEXT = { new: ['contacted', 'Mark as contacted'], contacted: ['quoted', 'Mark as quoted'], quoted: ['won', 'Mark as won'] };
	const next = $derived(NEXT[lead.status]);

	// Likely duplicates first: same customer email, then the same listing.
	const mergeOptions = $derived(
		crm.leads
			.filter((l) => l.id !== lead.id && l.status !== 'spam' && (l.email === lead.email || l.listingId === lead.listingId))
			.sort((a, b) => Number(b.email === lead.email) - Number(a.email === lead.email))
			.slice(0, 20)
			.map((l) => ({ value: l.id, label: `${l.id} ${l.name}`, hint: l.email === lead.email ? 'Same email' : l.title }))
	);

	function confirmMerge() {
		if (!mergeInto) {
			mergeError = 'Choose the lead to keep.';
			return;
		}
		crm.mergeLeads(mergeInto, lead.id);
		merging = false;
		mergeInto = mergeError = '';
	}

	const listingOptions = $derived(
		crm.listings
			.filter((l) => l.active && l.id !== lead.listingId)
			.sort((a, b) => a.name.localeCompare(b.name))
			.map((l) => ({ value: String(l.id), label: l.name, hint: l.city }))
	);
	const reasonOptions = REASSIGN_REASONS.map((r) => ({ value: r, label: r }));

	const ICONS = { created: Inbox, emailed: Mail, status: ArrowRightLeft, note: StickyNote, reveal: Eye, invite: Star, reassign: ArrowRightLeft };
	const who = (id) => STAFF.find((s) => s.id === id)?.name ?? id;

	function eventText(e) {
		if (e.type === 'status') return e.text === 'Undone' ? `Undone: back to ${statusLabel(e.to)}` : `Changed from ${statusLabel(e.from)} to ${statusLabel(e.to)}`;
		return e.text;
	}

	function reveal() {
		revealed = true;
		crm.revealContact(lead.id);
	}

	function saveNote(e) {
		e.preventDefault();
		if (!note.trim()) return;
		crm.addNote(lead.id, note);
		note = '';
	}

	function confirmReassign() {
		if (!reassignTo || !reassignWhy) {
			reassignError = !reassignTo ? 'Choose the listing to move this lead to.' : 'Choose a reason. It is kept on the timeline.';
			return;
		}
		crm.reassign(lead.id, Number(reassignTo), reassignWhy);
		reassigning = false;
		reassignTo = reassignWhy = reassignError = '';
	}
</script>

<SidePanel title={lead.title} label="Lead {lead.id}" {onclose}>
	{#snippet header()}
		<div class="mb-1.5 flex flex-wrap items-center gap-2 text-sm text-slate">
			<StatusBadge status={lead.status} />
			{#if overdue}<StatusBadge status="overdue" label="Overdue" />{/if}
			<span class="tabular-nums">{lead.id}, sent {ago(lead.createdAt)}</span>
		</div>
	{/snippet}

	<div class="grid gap-6 px-5 py-5">
		<p class="-mt-2 text-[0.95rem] text-slate">
			For <a href="/admin/listings/{listing?.id}" class="font-semibold text-teal underline-offset-3 hover:underline">{listing?.name}</a>
			in {listing?.city}
		</p>

		<!-- Status: one click, or a number key while the panel is open. -->
		{#if lead.status === 'spam'}
			<div class="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#fdecec] px-4 py-3 text-[0.95rem] text-destructive">
				<p class="font-semibold">Marked as spam. The cleaner won't see it.</p>
				<button type="button" class={btn.secondary} onclick={() => onstatus('new')}>
					<Undo2 class="size-4" aria-hidden="true" /> Not spam
				</button>
			</div>
		{:else}
			<fieldset>
				<legend class={labelClass}>Status</legend>
				<div class="flex flex-wrap gap-1.5">
					{#each pipeline as s (s.id)}
						{@const on = lead.status === s.id}
						<button
							type="button"
							aria-pressed={on}
							onclick={() => onstatus(s.id)}
							aria-keyshortcuts={s.key}
							class={cn(
								'inline-flex h-9 items-center gap-2 rounded-lg border pr-2 pl-3 text-sm font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none',
								on ? 'border-navy bg-navy text-white' : 'border-input bg-white text-navy hover:bg-cloud'
							)}
						>
							{s.label}
							<Kbd class={on ? 'border-white/30 bg-white/10 text-white shadow-none' : ''}>{s.key}</Kbd>
						</button>
					{/each}
				</div>
				<p class="mt-2 text-[0.8125rem] text-slate">
					Number keys change the status and open the next lead. Won emails the customer a review invitation.
				</p>
			</fieldset>
		{/if}

		<section aria-labelledby="lp-job">
			<h3 id="lp-job" class="text-[0.95rem] font-bold text-navy">The job</h3>
			<dl class="mt-2 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1.5 text-[0.9375rem]">
				<dt class="text-slate">Service</dt><dd class="text-charcoal">{serviceLabel(lead.service)}</dd>
				<dt class="text-slate">Where</dt><dd class="text-charcoal">{lead.town}, {regionName(lead.region)}</dd>
				<dt class="text-slate">How often</dt><dd class="text-charcoal">{FREQUENCY_LABELS[lead.frequency]}</dd>
				<dt class="text-slate">Sent</dt><dd class="text-charcoal">{dateTime(lead.createdAt)}</dd>
			</dl>
			<div class="mt-3 rounded-lg bg-cloud px-4 py-3 text-[0.9375rem] leading-relaxed text-charcoal">
				{#if lead.intro}<p class="mb-1.5">{lead.intro}</p>{/if}
				<p>{lead.description}</p>
			</div>
			{#if lead.photos.length}
				<ul class="mt-3 grid grid-cols-3 gap-2" aria-label="Photos from the customer">
					{#each lead.photos as src, i (src + i)}
						<li><img {src} alt="Customer photo {i + 1}" class="aspect-square w-full rounded-lg object-cover" loading="lazy" /></li>
					{/each}
				</ul>
			{/if}
		</section>

		<section aria-labelledby="lp-customer">
			<h3 id="lp-customer" class="text-[0.95rem] font-bold text-navy">Customer</h3>
			<p class="mt-2 text-[0.9375rem] font-semibold text-charcoal">{lead.name}</p>
			{#if revealed}
				<ul class="mt-1.5 grid gap-1 text-[0.9375rem]">
					<li class="flex items-center gap-2">
						<Mail class="size-4 text-slate" aria-hidden="true" />
						<a href="mailto:{lead.email}" class="text-teal underline-offset-3 hover:underline">{lead.email}</a>
					</li>
					<li class="flex items-center gap-2">
						<Phone class="size-4 text-slate" aria-hidden="true" />
						{#if lead.phone}
							<a href="tel:{lead.phone.replace(/\s/g, '')}" class="text-teal underline-offset-3 hover:underline">{lead.phone}</a>
						{:else}
							<span class="text-slate">No phone given</span>
						{/if}
					</li>
				</ul>
			{:else}
				<button type="button" class={cn(btn.secondary, 'mt-2 h-9 text-sm')} onclick={reveal}>
					<Eye class="size-4" aria-hidden="true" /> Show contact details
				</button>
				<p class="mt-1.5 text-[0.8125rem] text-slate">Opening these is logged on the timeline.</p>
			{/if}
		</section>

		<section aria-labelledby="lp-notes">
			<h3 id="lp-notes" class="text-[0.95rem] font-bold text-navy">Add a note</h3>
			<form class="mt-2 grid gap-2" onsubmit={saveNote}>
				<label for="lp-note" class="sr-only">Note</label>
				<textarea id="lp-note" rows="2" bind:value={note} class={textarea} placeholder="Only the team sees notes"></textarea>
				<div><button type="submit" class={cn(btn.secondary, 'h-9 text-sm')} disabled={!note.trim()}>Add note</button></div>
			</form>
		</section>

		<section aria-labelledby="lp-timeline">
			<h3 id="lp-timeline" class="text-[0.95rem] font-bold text-navy">Timeline</h3>
			<ol class="mt-3 grid gap-3">
				{#each timeline as e (e.id)}
					{@const Icon = ICONS[e.type] ?? Inbox}
					<li class="flex gap-3">
						<span class="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-cloud text-slate ring-1 ring-border" aria-hidden="true">
							<Icon class="size-3.5" strokeWidth={2.25} />
						</span>
						<div class="min-w-0">
							<p class="text-[0.9375rem] text-charcoal">
								{#if e.type === 'note'}<span class="font-semibold">Note:</span>{/if}
								{eventText(e)}
							</p>
							<p class="text-[0.8125rem] text-slate">{who(e.by)}, {dateTime(e.at)}</p>
						</div>
					</li>
				{/each}
			</ol>
		</section>

		{#if merging}
			<section aria-labelledby="lp-merge" class="rounded-lg border border-border p-4">
				<h3 id="lp-merge" class="text-[0.95rem] font-bold text-navy">Merge this duplicate into another lead</h3>
				<p class="mt-1 text-[0.8125rem] text-slate">This lead closes; both timelines record the merge.</p>
				<div class="mt-3 grid gap-3">
					{#if mergeOptions.length}
						<SelectField id="lp-merge-into" label="Lead to keep" size="sm" options={mergeOptions} bind:value={mergeInto} placeholder="Choose a lead" error={mergeError} />
						<div class="flex gap-2">
							<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} onclick={confirmMerge}>Merge leads</button>
							<button type="button" class={cn(btn.ghost, 'h-9 text-sm')} onclick={() => ((merging = false), (mergeError = ''))}>Cancel</button>
						</div>
					{:else}
						<p class="text-[0.95rem] text-slate">No other leads from this customer or for this listing.</p>
					{/if}
				</div>
			</section>
		{/if}

		{#if reassigning}
			<section aria-labelledby="lp-reassign" class="rounded-lg border border-border p-4">
				<h3 id="lp-reassign" class="text-[0.95rem] font-bold text-navy">Move to another listing</h3>
				<div class="mt-3 grid gap-3">
					<SelectField id="lp-to" label="Listing" size="sm" options={listingOptions} bind:value={reassignTo} placeholder="Choose a listing" />
					<SelectField id="lp-why" label="Reason" size="sm" options={reasonOptions} bind:value={reassignWhy} placeholder="Choose a reason" />
					{#if reassignError}<p class="text-sm font-medium text-destructive" role="alert">{reassignError}</p>{/if}
					<div class="flex gap-2">
						<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} onclick={confirmReassign}>Move lead</button>
						<button type="button" class={cn(btn.ghost, 'h-9 text-sm')} onclick={() => ((reassigning = false), (reassignError = ''))}>Cancel</button>
					</div>
				</div>
			</section>
		{/if}
	</div>

	{#snippet footer()}
		<div class="flex flex-wrap gap-2">
			{#if next}
				<button type="button" class={cn(btn.primary, 'h-9 w-full text-sm sm:w-auto')} onclick={() => onstatus(next[0])}>
					{next[1]}
				</button>
			{/if}
			<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} onclick={() => crm.resend(lead.id)}>
				<Send class="size-4" aria-hidden="true" /> Resend lead
			</button>
			<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} onclick={() => (reassigning = true)} aria-expanded={reassigning}>
				<ArrowRightLeft class="size-4" aria-hidden="true" /> Reassign
			</button>
			<button type="button" class={cn(btn.secondary, 'h-9 text-sm')} onclick={() => (merging = true)} aria-expanded={merging}>
				<Merge class="size-4" aria-hidden="true" /> Merge
			</button>
			{#if lead.status !== 'spam'}
				<button type="button" class={cn(btn.danger, 'h-9 text-sm')} onclick={() => crm.markSpam(lead.id)}>
					<Ban class="size-4" aria-hidden="true" /> Mark as spam
				</button>
			{/if}
		</div>
	{/snippet}
</SidePanel>
