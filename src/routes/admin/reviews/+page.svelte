<script>
	import MessageSquareText from '@lucide/svelte/icons/message-square-text';
	import Scale from '@lucide/svelte/icons/scale';
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import StatusBadge from '$lib/components/admin/status-badge.svelte';
	import EmptyState from '$lib/components/admin/empty-state.svelte';
	import SidePanel from '$lib/components/admin/side-panel.svelte';
	import Stars from '$lib/components/provider/stars.svelte';
	import SelectField from '$lib/components/search/select-field.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { REJECT_REASONS, REVIEW_STATUSES, STAFF } from '$lib/admin/sample-data.js';
	import { ago, shortDate } from '$lib/admin/format.js';
	import { withParams, isTyping } from '$lib/admin/url.js';
	import { btn, countClass, surface, table, tabClass } from '$lib/admin/ui.js';
	import { RATING_WORDS, REVIEW_QUESTIONS } from '$lib/data/reviews.js';
	import { cn, plural } from '$lib/utils.js';

	const params = $derived(page.url.searchParams);
	const status = $derived(params.get('status') ?? 'pending');
	const openId = $derived(params.get('review') ?? '');
	const rows = $derived(
		crm.reviews
			.filter((r) => r.status === status)
			.sort((a, b) => (status === 'pending' ? a.review_timestamp.localeCompare(b.review_timestamp) : b.decidedAt.localeCompare(a.decidedAt)))
	);
	const counts = $derived(Object.fromEntries(REVIEW_STATUSES.map((s) => [s.id, crm.reviews.filter((r) => r.status === s.id).length])));
	const review = $derived(openId ? crm.review(openId) : null);
	const listing = $derived(review ? crm.listing(review.listingId) : null);
	const lead = $derived(review ? crm.lead(review.leadId) : null);
	const reasonOptions = REJECT_REASONS.map((r) => ({ value: r, label: r }));
	const who = (id) => STAFF.find((s) => s.id === id)?.name ?? id;

	let reason = $state('');
	let reasonError = $state('');

	function set(patch, opts = {}) {
		return goto(withParams(page.url, patch), { replaceState: true, noScroll: true, keepFocus: true, ...opts });
	}

	async function closePanel() {
		const id = openId;
		await set({ review: null });
		await tick();
		document.getElementById(`review-row-${id}`)?.focus();
	}

	/** After a decision, the next review in the queue opens. */
	function decide(fn) {
		const index = rows.findIndex((r) => r.id === review.id);
		fn();
		reason = reasonError = '';
		const next = rows[index] ?? null;
		set({ review: next?.id ?? null }, { keepFocus: false });
	}

	function publish() {
		decide(() => crm.publishReview(review.id));
	}

	function reject() {
		if (!reason) {
			reasonError = 'Choose a reason. It is kept with the review.';
			return;
		}
		const why = reason;
		decide(() => crm.rejectReview(review.id, why));
	}

	function onrowkey(e, i) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		const next = rows[i + (e.key === 'ArrowDown' ? 1 : -1)];
		if (next) document.getElementById(`review-row-${next.id}`)?.focus();
	}

	function onkeydown(e) {
		if (review && e.key === 'Escape' && !e.defaultPrevented && !isTyping(e)) {
			e.preventDefault();
			closePanel();
		}
	}
</script>

<svelte:head><title>Reviews | FindProCleaners CRM</title></svelte:head>
<svelte:window {onkeydown} />

<div class={cn('min-h-[calc(100dvh-4rem)]', review && 'xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(24rem,30rem)]')}>
	<div class="@container min-w-0 px-4 py-6 sm:px-6 lg:py-8">
		<PageHead title="Reviews">
			{#if status === 'pending'}Oldest first.{' '}{/if}Publish or reject each review by the same rules, whatever the rating or plan.
		</PageHead>

		<nav aria-label="Review status" class="-mx-1 mt-5 flex gap-1 overflow-x-auto px-1 pb-1">
			{#each REVIEW_STATUSES as s (s.id)}
				{@const on = s.id === status}
				<a href={withParams(page.url, { status: s.id === 'pending' ? null : s.id, review: null })} data-sveltekit-replacestate data-sveltekit-noscroll aria-current={on ? 'page' : undefined} class={tabClass(on)}>
					{s.label}
					<span class={countClass(on)}>{counts[s.id]}</span>
				</a>
			{/each}
		</nav>

		<div class={cn(surface, 'mt-4 overflow-hidden')}>
			{#if rows.length}
				<div class={table.wrap}>
					<table class={table.table}>
						<thead>
							<tr>
								<th scope="col" class={table.th}>Rating</th>
								<th scope="col" class={cn(table.th, 'w-full')}>Review</th>
								<th scope="col" class={cn(table.th, 'hidden @3xl:table-cell')}>Listing</th>
								<th scope="col" class={cn(table.th, 'text-right')}>{status === 'pending' ? 'Sent' : 'Decided'}</th>
							</tr>
						</thead>
						<tbody>
							{#each rows as r, i (r.id)}
								{@const l = crm.listing(r.listingId)}
								<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
								<tr class={cn(table.row, r.id === openId && table.selected)} onclick={(e) => e.target.closest('a') || document.getElementById(`review-row-${r.id}`)?.click()}>
									<td class={cn(table.td, 'whitespace-nowrap')}>
										<span class="flex items-center gap-2">
											<Stars value={r.rating} />
											<span class="font-bold text-navy">{r.rating.toFixed(1)}</span>
										</span>
									</td>
									<td class={cn(table.td, 'max-w-0 py-2.5')}>
										<a
											id="review-row-{r.id}"
											href={withParams(page.url, { review: r.id })}
											data-sveltekit-noscroll
											data-sveltekit-keepfocus
											onkeydown={(e) => onrowkey(e, i)}
											class="block truncate rounded text-charcoal underline-offset-3 group-hover:underline focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
										>
											“{r.review_text}”
										</a>
										<span class="block truncate text-sm text-slate">
											{r.author_title}{#if r.status === 'rejected'}, rejected: {r.rejectReason}{/if}<span class="@3xl:hidden">, {l?.name}</span>
										</span>
									</td>
									<td class={cn(table.td, 'hidden @3xl:table-cell')}><span class="block max-w-[14rem] truncate">{l?.name}</span></td>
									<td class={cn(table.td, 'text-right whitespace-nowrap text-slate')}>{ago(status === 'pending' ? r.review_timestamp : r.decidedAt)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{:else if status === 'pending'}
				<EmptyState icon={MessageSquareText} title="No reviews to check">New reviews arrive after customers with a won lead accept their invitation.</EmptyState>
			{:else}
				<EmptyState icon={MessageSquareText} title="No {status} reviews">Reviews move here once someone decides on them.</EmptyState>
			{/if}
		</div>
	</div>

	{#if review}
		{#key review.id}
			<SidePanel title="Review {review.id}" subtitle="By {review.author_title}, submitted {ago(review.review_timestamp)}" label="Review {review.id}" onclose={closePanel}>
				{#snippet header()}
					<div class="mb-1.5"><StatusBadge status={review.status} /></div>
				{/snippet}

				<div class="grid gap-6 px-5 py-5">
					<div>
						<p class="flex items-center gap-2">
							<Stars value={review.rating} class="[&_svg]:size-5" />
							<span class="text-lg font-bold text-navy">{review.rating.toFixed(1)}</span>
							<span class="text-[0.95rem] text-slate">overall, the average of four answers</span>
						</p>
						<blockquote class="mt-3 rounded-lg bg-cloud px-4 py-3 text-[0.98rem] leading-relaxed text-charcoal">“{review.review_text}”</blockquote>
					</div>

					<dl class="grid gap-2.5">
						{#each REVIEW_QUESTIONS as q (q.key)}
							{@const v = review.ratings[q.key]}
							<div class="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4">
								<dt class="text-[0.9375rem] text-charcoal">{q.question}</dt>
								<dd class="flex items-center gap-2 text-[0.9375rem] whitespace-nowrap">
									<Stars value={v} />
									<span class="w-20 font-semibold text-navy">{RATING_WORDS[v]}</span>
								</dd>
							</div>
						{/each}
					</dl>

					<dl class="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1.5 text-[0.9375rem]">
						<dt class="text-slate">Listing</dt>
						<dd><a href="/admin/listings/{listing?.id}" class="font-semibold text-teal underline-offset-3 hover:underline">{listing?.name}</a> <span class="text-slate">({listing?.plan === 'free' ? 'Free' : listing?.plan === 'premium' ? 'Premium' : 'Sponsored'})</span></dd>
						<dt class="text-slate">From lead</dt>
						<dd>{#if lead}<a href="/admin/leads?status=all&lead={lead.id}" class="font-semibold text-teal underline-offset-3 hover:underline">{lead.id}</a> <span class="text-slate">{lead.title}</span>{:else}Not linked{/if}</dd>
						<dt class="text-slate">Job date</dt>
						<dd>{shortDate(review.job_date)}</dd>
						{#if review.decidedAt}
							<dt class="text-slate">Decided</dt>
							<dd>{review.status === 'published' ? 'Published' : 'Rejected'} by {who(review.decidedBy)}, {ago(review.decidedAt)}{#if review.rejectReason}. Reason: {review.rejectReason}{/if}</dd>
						{/if}
					</dl>

					<p class="flex gap-2.5 rounded-lg border border-border px-4 py-3 text-[0.875rem] text-slate">
						<Scale class="mt-0.5 size-4 shrink-0" aria-hidden="true" />
						Reject only for one of the listed reasons. Low ratings are published like high ones, and paid listings are checked the same way as free ones.
					</p>
				</div>

				{#snippet footer()}
					<div class="grid gap-3">
						{#if review.status !== 'published'}
							<button type="button" class={cn(btn.primary, 'w-full sm:w-auto sm:justify-self-start')} onclick={publish}>Publish review</button>
						{/if}
						{#if review.status !== 'rejected'}
							<div class="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
								<SelectField id="rv-reason" label={review.status === 'published' ? 'Remove with reason' : 'Or reject with reason'} size="sm" options={reasonOptions} bind:value={reason} placeholder="Choose a reason" error={reasonError} />
								<button type="button" class={cn(btn.danger, reasonError && 'sm:mb-7')} onclick={reject}>{review.status === 'published' ? 'Remove' : 'Reject'}</button>
							</div>
						{/if}
					</div>
				{/snippet}
			</SidePanel>
		{/key}
	{/if}
</div>
