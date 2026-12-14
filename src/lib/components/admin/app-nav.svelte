<script>
	import ListTodo from '@lucide/svelte/icons/list-todo';
	import Inbox from '@lucide/svelte/icons/inbox';
	import ClipboardPlus from '@lucide/svelte/icons/clipboard-plus';
	import Store from '@lucide/svelte/icons/store';
	import MessageSquareText from '@lucide/svelte/icons/message-square-text';
	import Megaphone from '@lucide/svelte/icons/megaphone';
	import Settings from '@lucide/svelte/icons/settings';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import { page } from '$app/state';
	import { crm } from '$lib/admin/store.svelte.js';
	import { isLive } from '$lib/admin/screens.js';
	import { cn } from '$lib/utils.js';

	/** intake: { toContact } for the Listings badge. */
	let { onnavigate = () => {}, intake = null } = $props();

	// Counts are the work waiting in each area, not totals. Screens still on
	// sample data are hidden until they're connected ($lib/admin/screens.js).
	const all = $derived([
		{ href: '/admin', label: 'Today', icon: ListTodo },
		{ href: '/admin/listings', label: 'Listings', icon: Store, count: intake?.toContact, hint: 'to contact' },
		{ href: '/admin/intake', label: 'Add a business', icon: ClipboardPlus },
		{ href: '/admin/leads', label: 'Leads', icon: Inbox, count: crm.counts.unhandled, hint: 'new leads' },
		{ href: '/admin/reviews', label: 'Reviews', icon: MessageSquareText, count: crm.counts.pendingReviews, hint: 'reviews to check' },
		{ href: '/admin/plans', label: 'Plans', icon: Megaphone, count: crm.counts.plansEnding, hint: 'plans ending soon' },
		{ href: '/admin/settings', label: 'Settings', icon: Settings }
	]);
	const items = $derived(all.filter((item) => isLive(item.href)));

	// The user menu at the foot of the sidebar.
	let userOpen = $state(false);
	let userRoot = $state();
	function closeOnOutside(e) {
		if (userOpen && !userRoot?.contains(e.target)) userOpen = false;
	}
	function closeOnEscape(e) {
		if (userOpen && e.key === 'Escape') {
			userOpen = false;
			userRoot?.querySelector('button')?.focus();
		}
	}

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
	<div bind:this={userRoot} class="relative mt-auto border-t border-border p-3">
		{#if userOpen}
			<div id="crm-user-menu" class="absolute right-3 bottom-full left-3 mb-1 grid gap-1 rounded-xl border border-border bg-white p-2 shadow-card">
				<p class="rounded-lg bg-mist px-3 py-2 text-[0.8125rem] leading-snug text-teal-dark">
					<span class="block font-semibold">Live data: saved to your database</span>
					Runs only on your computer (npm run dev).
				</p>
				<a
					href="/"
					onclick={() => { userOpen = false; onnavigate(); }}
					class="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-navy hover:bg-cloud focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
				>
					<ExternalLink class="size-4 shrink-0 text-slate" aria-hidden="true" />
					Open the public site
				</a>
			</div>
		{/if}
		<button
			type="button"
			aria-expanded={userOpen}
			aria-controls="crm-user-menu"
			onclick={() => (userOpen = !userOpen)}
			class="flex h-12 w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-cloud focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
		>
			<span class="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-bold text-white" aria-hidden="true">A</span>
			<span class="min-w-0 flex-1 leading-tight">
				<span class="block text-sm font-semibold text-navy">Admin</span>
				<span class="block truncate text-xs text-slate">Live data</span>
			</span>
			<ChevronsUpDown class="size-4 shrink-0 text-slate" aria-hidden="true" />
			<span class="sr-only">: account menu</span>
		</button>
	</div>
</nav>

<svelte:window onclick={closeOnOutside} onkeydown={closeOnEscape} />
