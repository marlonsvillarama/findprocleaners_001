<script>
	import Check from '@lucide/svelte/icons/check';
	import { cn } from '$lib/utils.js';

	/** A required one-choice question, answered with native radios shown as pills. */
	let { name, question, hint = '', options, value = $bindable(''), error = '', class: className = '' } = $props();

	const labelId = $derived(`${name}-label`);
	const hintId = $derived(`${name}-hint`);
	const errorId = $derived(`${name}-error`);
	const describedBy = $derived([hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined);
</script>

<div
	role="radiogroup"
	aria-labelledby={labelId}
	aria-describedby={describedBy}
	aria-required="true"
	class={cn('grid gap-3', className)}
>
	<div>
		<p id={labelId} class="font-semibold text-navy">
			{question}<span class="ml-0.5 text-destructive" aria-hidden="true">*</span>
		</p>
		{#if hint}<p id={hintId} class="mt-0.5 text-sm text-slate">{hint}</p>{/if}
	</div>
	<div class="grid gap-2 sm:grid-cols-3">
		{#each options as o (o.value)}
			<label
				class={cn(
					'flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2 text-charcoal transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-teal/30',
					value === o.value
						? 'border-teal bg-mist font-semibold text-navy'
						: 'border-input bg-white hover:border-slate/60',
					error && value !== o.value && 'border-destructive/60'
				)}
			>
				<input type="radio" {name} value={o.value} bind:group={value} class="sr-only" />
				<span class="leading-snug">{o.label}</span>
				{#if value === o.value}
					<Check class="size-5 shrink-0 text-teal" aria-hidden="true" strokeWidth={2.5} />
				{/if}
			</label>
		{/each}
	</div>
	{#if error}<p id={errorId} class="text-sm font-medium text-destructive">{error}</p>{/if}
</div>
