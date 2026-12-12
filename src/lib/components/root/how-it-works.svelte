<script>
	import MessageSquareText from '@lucide/svelte/icons/message-square-text';
	import Search from '@lucide/svelte/icons/search';
	import Users from '@lucide/svelte/icons/users';
	import { steps } from '$lib/content/nz.js';

	let { headingLevel = 2, showHeading = true } = $props();

	const icons = { search: Search, compare: Users, contact: MessageSquareText };
</script>

<section aria-labelledby={showHeading ? 'how-heading' : undefined} aria-label={showHeading ? undefined : 'How it works'} class="bg-mist py-16 sm:py-20">
	<div class="container-page">
		{#if showHeading}
			<div class="mb-10 grid gap-2">
				<svelte:element this={`h${headingLevel}`} id="how-heading" class="text-3xl sm:text-4xl">
					How it works
				</svelte:element>
				<p class="text-lg text-slate">Three steps from search to a sparkling clean.</p>
			</div>
		{/if}

		<ol class="grid gap-8 md:grid-cols-3 md:gap-6">
			{#each steps as step (step.key)}
				{@const Icon = icons[step.key]}
				<li class="grid content-start gap-3">
					<span
						class="inline-flex size-14 items-center justify-center rounded-full bg-white text-slate"
					>
						<Icon class="size-7" strokeWidth={2} aria-hidden="true" />
					</span>
					<h3 class="text-xl">{step.title}</h3>
					<p class="text-charcoal">{step.body}</p>
				</li>
			{/each}
		</ol>
	</div>
</section>
