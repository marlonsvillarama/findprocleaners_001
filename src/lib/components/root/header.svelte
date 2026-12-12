<script>
	import { page } from '$app/state';
	import Menu from '@lucide/svelte/icons/menu';
	import * as Dialog from '$lib/components/ui/dialog/index';
	import Logo from '$lib/components/brand/logo.svelte';
	import { cta } from '$lib/content/nz.js';
	import { cn } from '$lib/utils.js';

	let menuOpen = $state(false);
	let scrolled = $state(false);

	// Add a shadow once the page scrolls under the fixed header.
	$effect(() => {
		const onScroll = () => (scrolled = window.scrollY > 4);
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	const links = [
		{ text: 'Browse cleaners', href: '/#regions' },
		{ text: 'How it works', href: '/how-it-works' }
	];

	const isCurrent = (href) => page.url.pathname === href;
</script>

<header
	class={cn(
		'sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow',
		scrolled ? 'border-transparent shadow-[0_1px_12px_rgb(27_42_65/0.10)]' : 'border-border'
	)}
>
	<a
		href="#main"
		class="sr-only rounded-md bg-navy px-4 py-2 font-semibold text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
		>Skip to content</a
	>
	<div class="container-page flex h-16 items-center justify-between gap-6 md:h-18">
		<a href="/" aria-label="FindProCleaners home" class="rounded-md">
			<Logo />
		</a>

		<nav aria-label="Main" class="hidden items-center gap-2 md:flex">
			{#each links as link (link.href)}
				<a
					href={link.href}
					aria-current={isCurrent(link.href) ? 'page' : undefined}
					class={cn(
						'inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-navy hover:bg-cloud',
						isCurrent(link.href) && 'text-teal'
					)}>{link.text}</a
				>
			{/each}
			<a
				href="/list-your-business"
				class="ml-2 inline-flex min-h-11 items-center rounded-lg border-2 border-teal px-4 font-semibold text-teal transition-colors hover:bg-mist"
				>{cta.listBusiness}</a
			>
		</nav>

		<Dialog.Root bind:open={menuOpen}>
			<Dialog.Trigger
				class="inline-flex size-11 items-center justify-center rounded-md text-navy hover:bg-cloud md:hidden"
				aria-label="Open menu"
			>
				<Menu class="size-6" aria-hidden="true" />
			</Dialog.Trigger>
			<Dialog.Content
				class="top-0 left-0 max-w-none translate-x-0 translate-y-0 rounded-none rounded-b-xl border-0 p-0 pt-2 pb-6 sm:max-w-none"
			>
				<Dialog.Title class="sr-only">Menu</Dialog.Title>
				<div class="container-page flex h-14 items-center">
					<Logo />
				</div>
				<nav aria-label="Mobile" class="container-page grid gap-1 pt-2">
					{#each links as link (link.href)}
						<a
							href={link.href}
							onclick={() => (menuOpen = false)}
							class="flex min-h-12 items-center rounded-md px-3 text-lg font-semibold text-navy hover:bg-cloud"
							>{link.text}</a
						>
					{/each}
					<a
						href="/about"
						onclick={() => (menuOpen = false)}
						class="flex min-h-12 items-center rounded-md px-3 text-lg font-semibold text-navy hover:bg-cloud"
						>About</a
					>
					<a
						href="/list-your-business"
						onclick={() => (menuOpen = false)}
						class="mt-3 flex min-h-12 items-center justify-center rounded-lg border-2 border-teal px-4 text-lg font-semibold text-teal"
						>{cta.listBusiness}</a
					>
				</nav>
			</Dialog.Content>
		</Dialog.Root>
	</div>
</header>
