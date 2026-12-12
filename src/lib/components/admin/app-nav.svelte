<script>
	import ListTodo from '@lucide/svelte/icons/list-todo';
	import Inbox from '@lucide/svelte/icons/inbox';
	import Store from '@lucide/svelte/icons/store';
	import MessageSquareText from '@lucide/svelte/icons/message-square-text';
	import Megaphone from '@lucide/svelte/icons/megaphone';
	import Settings from '@lucide/svelte/icons/settings';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import { page } from '$app/state';
	import { crm } from '$lib/admin/store.svelte.js';
	import { cn } from '$lib/utils.js';

	let { onnavigate = () => {} } = $props();

	// Counts are the work waiting in each area, not totals.
	const items = $derived([
		{ href: '/admin', label: 'Today', icon: ListTodo },
		{ href: '/admin/leads', label: 'Leads', icon: Inbox, count: crm.counts.unhandled, hint: 'new leads' },
		{ href: '/admin/listings', label: 'Listings', icon: Store, count: crm.counts.reports, hint: 'reports to check' },
		{ href: '/admin/reviews', label: 'Reviews', icon: MessageSquareText, count: crm.counts.pendingReviews, hint: 'reviews to check' },
		{ href: '/admin/plans', label: 'Plans', icon: Megaphone, count: crm.counts.plansEnding, hint: 'plans ending soon' },
		{ href: '/admin/settings', label: 'Settings', icon: Settings }
	]);

	function isCurrent(href) {
		const path = page.url.pathname;
		return href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`);
	}
</script>

<nav aria-label="CRM" class="flex h-full flex-col">
	<ul class="grid gap-0.5 p-3">
		{#each items as item (item.href)}
			{@const current = isCurrent(item.href)}
			<li>
				<a
					href={item.href}
					onclick={onnavigate}
					aria-current={current ? 'page' : undefined}
					class={cn(
						'flex h-10 items-center gap-3 rounded-lg px-3 text-[0.95rem] transition-colors focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none',
						current ? 'bg-mist font-semibold text-navy' : 'font-medium text-slate hover:bg-cloud hover:text-navy'
					)}
				>
					<item.icon class={cn('size-[1.125rem] shrink-0', current ? 'text-teal-dark' : 'text-slate')} aria-hidden="true" strokeWidth={2} />
					<span class="flex-1">{item.label}</span>
					{#if item.count}
						<span class="min-w-6 rounded-md bg-navy px-1.5 text-center text-xs leading-5 font-bold text-white tabular-nums">
							{item.count}<span class="sr-only"> {item.hint}</span>
						</span>
					{/if}
				</a>
			</li>
		{/each}
	</ul>
	<div class="mt-auto border-t border-border p-3">
		<a
			href="/"
			class="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate hover:bg-cloud hover:text-navy focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
		>
			<ExternalLink class="size-4 shrink-0" aria-hidden="true" />
			Open the public site
		</a>
	</div>
</nav>
