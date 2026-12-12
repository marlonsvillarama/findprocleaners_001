<script>
	import Inbox from '@lucide/svelte/icons/inbox';
	import ClockAlert from '@lucide/svelte/icons/clock-alert';
	import MessageSquareText from '@lucide/svelte/icons/message-square-text';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import { crm } from '$lib/admin/store.svelte.js';
	import { NOW, STAFF } from '$lib/admin/sample-data.js';
	import { ago } from '$lib/admin/format.js';
	import { surface } from '$lib/admin/ui.js';
	import { plural } from '$lib/utils.js';
	import { cn } from '$lib/utils.js';

	const WEEK = 7 * 24 * 3_600_000;
	const c = $derived(crm.counts);

	// Ranked: what costs the most if it waits comes first.
	const actions = $derived(
		[
			{
				n: c.overdue,
				text: `${plural(c.overdue, 'lead')} waiting over 48 hours`,
				detail: 'Still New. The cleaner has had a reminder; call them or reassign.',
				href: '/admin/leads?status=overdue',
				icon: ClockAlert,
				tone: 'amber'
			},
			{
				n: c.newLeads,
				text: `${plural(c.newLeads, 'new lead')} in the last 24 hours`,
				detail: 'Check for spam before the cleaner replies.',
				href: '/admin/leads?status=new',
				icon: Inbox,
				tone: 'teal'
			},
			{
				n: c.pendingReviews,
				text: `${plural(c.pendingReviews, 'review')} to check`,
				detail: 'Publish or reject with a reason. Same rules for free and paid listings.',
				href: '/admin/reviews?status=pending',
				icon: MessageSquareText,
				tone: 'teal'
			},
			{
				n: c.reports,
				text: `${plural(c.reports, 'listing report')} or change ${c.reports === 1 ? 'request' : 'requests'}`,
				detail: 'Closures, contact changes and possible duplicates.',
				href: '/admin/listings?view=reports',
				icon: TriangleAlert,
				tone: 'teal'
			},
			{
				n: c.plansEnding,
				text: `${plural(c.plansEnding, 'plan')} ending in the next 14 days`,
				detail: 'Renew, or let the listing return to Free.',
				href: '/admin/plans?view=ending',
				icon: CalendarClock,
				tone: 'teal'
			}
		].filter((a) => a.n > 0)
	);

	const week = $derived.by(() => {
		const since = NOW - WEEK;
		const recent = (v) => Date.parse(v) >= since;
		return [
			{ label: 'Leads', value: crm.leads.filter((l) => recent(l.createdAt) && l.status !== 'spam').length },
			{ label: 'Won', value: crm.leads.filter((l) => l.status === 'won' && l.events.some((e) => e.to === 'won' && recent(e.at))).length },
			{ label: 'Reviews published', value: crm.reviews.filter((r) => r.status === 'published' && recent(r.decidedAt)).length },
			{ label: 'Open leads', value: c.open }
		];
	});

	const recentChanges = $derived(crm.audit.slice(0, 8));
	const who = (id) => STAFF.find((s) => s.id === id)?.name ?? id;
</script>

<svelte:head><title>Today | FindProCleaners CRM</title></svelte:head>

<div class="mx-auto grid max-w-6xl gap-8 px-4 py-6 sm:px-6 lg:py-8">
	<PageHead title="Today">What needs someone now, most urgent first.</PageHead>

	<div class="grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
		<section aria-labelledby="todo-heading" class="min-w-0">
			<h2 id="todo-heading" class="sr-only">To do</h2>
			{#if actions.length}
				<ol class={cn(surface, 'divide-y divide-border overflow-hidden')}>
					{#each actions as action (action.href)}
						<li>
							<a
								href={action.href}
								class="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-cloud focus-visible:bg-cloud focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none focus-visible:ring-inset"
							>
								<span
									class={cn(
										'flex size-10 shrink-0 items-center justify-center rounded-lg',
										action.tone === 'amber' ? 'bg-premium-tint text-[#854d0e]' : 'bg-mist text-teal-dark'
									)}
									aria-hidden="true"
								>
									<action.icon class="size-5" strokeWidth={2} />
								</span>
								<span class="min-w-0 flex-1">
									<span class="block text-[1.0625rem] font-bold text-navy">{action.text}</span>
									<span class="mt-0.5 block text-[0.9375rem] text-slate">{action.detail}</span>
								</span>
								<ChevronRight class="size-5 shrink-0 text-slate transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
							</a>
						</li>
					{/each}
				</ol>
			{:else}
				<div class={cn(surface, 'flex items-center gap-4 px-5 py-6')}>
					<span class="flex size-10 items-center justify-center rounded-lg bg-[#e8f5ec] text-verified" aria-hidden="true">
						<CircleCheck class="size-5" />
					</span>
					<div>
						<p class="font-bold text-navy">Nothing waiting</p>
						<p class="text-[0.95rem] text-slate">New leads and reviews will show here as they arrive.</p>
					</div>
				</div>
			{/if}

			<section aria-labelledby="week-heading" class="mt-8">
				<h2 id="week-heading" class="text-base font-bold text-navy">Last 7 days</h2>
				<dl class={cn(surface, 'mt-3 grid grid-cols-2 divide-border sm:grid-cols-4 sm:divide-x')}>
					{#each week as stat (stat.label)}
						<div class="px-5 py-4">
							<dt class="text-sm text-slate">{stat.label}</dt>
							<dd class="mt-0.5 text-2xl font-bold text-navy tabular-nums">{stat.value}</dd>
						</div>
					{/each}
				</dl>
			</section>
		</section>

		<section aria-labelledby="recent-heading" class="min-w-0">
			<h2 id="recent-heading" class="text-base font-bold text-navy">Recently changed</h2>
			<ol class="mt-3 grid gap-px">
				{#each recentChanges as entry (entry.id)}
					<li>
						<a
							href={entry.href || undefined}
							class="block rounded-lg px-3 py-2.5 hover:bg-white focus-visible:bg-white focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
						>
							<span class="block text-[0.9375rem] text-charcoal">{entry.text}</span>
							<span class="mt-0.5 block text-[0.8125rem] text-slate">{who(entry.by)}, {ago(entry.at)}</span>
						</a>
					</li>
				{/each}
			</ol>
		</section>
	</div>
</div>
