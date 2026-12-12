<script>
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import { afterNavigate } from '$app/navigation';
	import Logo from '$lib/components/brand/logo.svelte';
	import AppNav from '$lib/components/admin/app-nav.svelte';
	import GlobalSearch from '$lib/components/admin/global-search.svelte';
	import Toaster from '$lib/components/admin/toaster.svelte';

	let { children } = $props();
	let menuOpen = $state(false);

	afterNavigate(() => (menuOpen = false));
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
</svelte:head>

<a
	href="#main"
	class="sr-only z-[70] rounded-lg bg-navy px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
>
	Skip to content
</a>

<div class="min-h-dvh bg-cloud text-charcoal lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
	<!-- Wide screens: the nav is a fixed column. -->
	<div class="sticky top-0 hidden h-dvh flex-col border-r border-border bg-white lg:flex">
		<a href="/admin" class="flex h-16 shrink-0 items-center gap-2 border-b border-border px-5" aria-label="FindProCleaners CRM, Today">
			<Logo class="[&_svg]:size-7 [&>span>span]:text-[1.05rem]" />
		</a>
		<div class="min-h-0 flex-1 overflow-y-auto">
			<AppNav />
		</div>
	</div>

	<div class="flex min-w-0 flex-col">
		<header class="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
			<div class="flex h-16 items-center gap-3 px-4 sm:px-6">
				<button
					type="button"
					class="-ml-1 flex size-10 shrink-0 items-center justify-center rounded-lg text-navy hover:bg-cloud focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none lg:hidden"
					aria-expanded={menuOpen}
					aria-controls="crm-menu"
					onclick={() => (menuOpen = !menuOpen)}
				>
					{#if menuOpen}<X class="size-5" aria-hidden="true" />{:else}<Menu class="size-5" aria-hidden="true" />{/if}
					<span class="sr-only">Menu</span>
				</button>
				<a href="/admin" class="mr-1 hidden shrink-0 sm:block lg:hidden" aria-label="FindProCleaners CRM, Today">
					<Logo class="[&_svg]:size-7 [&>span>span]:text-[1.05rem]" />
				</a>
				<div class="min-w-0 flex-1">
					<GlobalSearch />
				</div>
				<p
					class="hidden shrink-0 items-center rounded-md bg-premium-tint px-2.5 py-1 text-[0.8125rem] font-semibold text-[#854d0e] md:inline-flex"
					title="Changes last until you reload the page"
				>
					Prototype: sample data, nothing is saved
				</p>
				<p class="flex shrink-0 items-center gap-2 text-sm text-slate">
					<span class="flex size-8 items-center justify-center rounded-full bg-navy text-xs font-bold text-white" aria-hidden="true">A</span>
					<span class="hidden xl:inline">Signed in as <span class="font-semibold text-navy">Admin</span></span>
					<span class="sr-only xl:hidden">Signed in as Admin</span>
				</p>
			</div>
			<!-- Narrow screens: the prototype note sits under the bar instead. -->
			<p class="border-t border-border bg-premium-tint px-4 py-1.5 text-[0.8125rem] font-semibold text-[#854d0e] md:hidden">
				Prototype: sample data, nothing is saved
			</p>
			{#if menuOpen}
				<div id="crm-menu" class="border-t border-border bg-white shadow-card lg:hidden">
					<AppNav onnavigate={() => (menuOpen = false)} />
				</div>
			{/if}
		</header>

		<main id="main" tabindex="-1" class="min-w-0 flex-1 focus:outline-none">
			{@render children()}
		</main>
	</div>
</div>

<Toaster />
