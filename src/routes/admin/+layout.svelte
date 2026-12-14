<script>
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import { afterNavigate } from '$app/navigation';
	import Logo from '$lib/components/brand/logo.svelte';
	import AppNav from '$lib/components/admin/app-nav.svelte';
	import Toaster from '$lib/components/admin/toaster.svelte';
	import { HOME } from '$lib/admin/screens.js';

	let { data, children } = $props();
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
		<a href={HOME} class="flex h-16 shrink-0 items-center gap-2 border-b border-border px-5" aria-label="FindProCleaners CRM, Listings">
			<Logo class="[&_svg]:size-7 [&>span>span]:text-[1.05rem]" />
		</a>
		<div class="min-h-0 flex-1 overflow-y-auto">
			<AppNav intake={data.intake} />
		</div>
	</div>

	<div class="flex min-w-0 flex-col">
		<!-- Narrow screens only: the menu button and logo (wide screens have the sidebar). -->
		<header class="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 lg:hidden">
			<div class="flex h-16 items-center gap-3 px-4 sm:px-6">
				<button
					type="button"
					class="-ml-1 flex size-10 shrink-0 items-center justify-center rounded-lg text-navy hover:bg-cloud focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
					aria-expanded={menuOpen}
					aria-controls="crm-menu"
					onclick={() => (menuOpen = !menuOpen)}
				>
					{#if menuOpen}<X class="size-5" aria-hidden="true" />{:else}<Menu class="size-5" aria-hidden="true" />{/if}
					<span class="sr-only">Menu</span>
				</button>
				<a href={HOME} class="shrink-0" aria-label="FindProCleaners CRM, Listings">
					<Logo class="[&_svg]:size-7 [&>span>span]:text-[1.05rem]" />
				</a>
			</div>
			{#if menuOpen}
				<div id="crm-menu" class="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-white shadow-card">
					<AppNav intake={data.intake} onnavigate={() => (menuOpen = false)} />
				</div>
			{/if}
		</header>

		<main id="main" tabindex="-1" class="min-w-0 flex-1 focus:outline-none">
			{@render children()}
		</main>
	</div>
</div>

<Toaster />
