<script>
	import Star from '@lucide/svelte/icons/star';
	import { RATING_WORDS } from '$lib/data/reviews.js';
	import { cn } from '$lib/utils.js';

	/**
	 * One required star question: the question on the left, five native radio
	 * buttons drawn as stars on the right, so Tab reaches the group and the arrow
	 * keys choose a score. After a pick (or while hovering) only a word shows.
	 */
	let { name, legend, value = $bindable(0), error = '', class: className = '' } = $props();

	let preview = $state(0);
	const shown = $derived(preview || value);
	const errorId = $derived(`${name}-error`);
	const labelId = $derived(`${name}-label`);
</script>

<div
	role="radiogroup"
	aria-labelledby={labelId}
	aria-describedby={error ? errorId : undefined}
	aria-required="true"
	class={cn('min-w-0', className)}
>
	<div class="grid gap-x-8 gap-y-1.5 sm:grid-cols-[1fr_auto] sm:items-center">
		<p id={labelId} class="font-semibold text-navy">
			{legend}<span class="ml-0.5 text-destructive" aria-hidden="true">*</span>
		</p>
		<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
			<div
				class="-mx-1 flex rounded-lg has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-teal/30"
				role="presentation"
				onmouseleave={() => (preview = 0)}
			>
				{#each [1, 2, 3, 4, 5] as n (n)}
					<label class="cursor-pointer p-1" onmouseenter={() => (preview = n)}>
						<input type="radio" {name} value={n} bind:group={value} class="sr-only" />
						<Star
							class={cn(
								'size-8 transition-colors',
								n <= shown ? 'fill-[#B45309] text-[#B45309]' : 'fill-slate/15 text-slate/40'
							)}
							aria-hidden="true"
							strokeWidth={1.5}
						/>
						<span class="sr-only">{n} {n === 1 ? 'star' : 'stars'}, {RATING_WORDS[n]}</span>
					</label>
				{/each}
			</div>
			<p
				class={cn('min-w-[5.5rem] text-[0.95rem]', shown ? 'font-semibold text-navy' : 'text-slate')}
				aria-hidden="true"
			>
				{shown ? RATING_WORDS[shown] : 'Not rated'}
			</p>
		</div>
	</div>
	{#if error}<p id={errorId} class="mt-1.5 text-sm font-medium text-destructive sm:text-right">{error}</p>{/if}
</div>
