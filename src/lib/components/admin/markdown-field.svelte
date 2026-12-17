<script>
	/**
	 * "About the business": a textarea that takes Markdown, with Write and
	 * Preview tabs. The preview is what the public profile shows (same renderer,
	 * same .md-body styles). In Preview the textarea is only hidden, so it still
	 * posts with the form.
	 */
	import { renderMarkdown } from '$lib/data/markdown.js';
	import { label as labelClass, textarea } from '$lib/admin/ui.js';
	import { cn } from '$lib/utils.js';

	let {
		id,
		/** Form field name, when the form posts natively (the Add form). */
		name = undefined,
		value = $bindable(''),
		rows = 6,
		disabled = false,
		/** The label's main words; `note` follows in normal weight. */
		label = 'About the business',
		note = '(in their own words)'
	} = $props();

	let tab = $state('write');
	const html = $derived(tab === 'preview' ? renderMarkdown(value) : '');
	// The preview box keeps the textarea's height, so switching doesn't jump.
	const minHeight = $derived(`calc(${rows} * 1.5rem + 1rem + 2px)`);

	const tabClass = (on) =>
		cn(
			'inline-flex h-7 items-center rounded-md px-2.5 text-[0.8125rem] font-semibold transition-colors focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none',
			on ? 'bg-white text-navy shadow-[0_1px_2px_rgb(27_42_65/0.12)]' : 'text-slate hover:text-navy'
		);

	/** Arrow keys move between the two tabs, as in any tab list. */
	function onkeydown(e) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		tab = tab === 'write' ? 'preview' : 'write';
		document.getElementById(`${id}-tab-${tab}`)?.focus();
	}
</script>

<div>
	<div class="mb-1 flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
		<label for={id} class={cn(labelClass, 'mb-0')}>{label} {#if note}<span class="font-normal text-slate">{note}</span>{/if}</label>
		<div role="tablist" aria-label="{label}: write or preview" class="inline-flex gap-0.5 rounded-lg bg-cloud p-0.5">
			<button
				id="{id}-tab-write"
				type="button"
				role="tab"
				aria-selected={tab === 'write'}
				aria-controls={id}
				tabindex={tab === 'write' ? 0 : -1}
				onclick={() => (tab = 'write')}
				{onkeydown}
				class={tabClass(tab === 'write')}>Write</button
			>
			<button
				id="{id}-tab-preview"
				type="button"
				role="tab"
				aria-selected={tab === 'preview'}
				aria-controls="{id}-preview"
				tabindex={tab === 'preview' ? 0 : -1}
				onclick={() => (tab = 'preview')}
				{onkeydown}
				class={tabClass(tab === 'preview')}>Preview</button
			>
		</div>
	</div>

	<textarea
		{id}
		{name}
		{rows}
		{disabled}
		bind:value
		hidden={tab === 'preview'}
		aria-describedby="{id}-hint"
		class={textarea}
	></textarea>

	{#if tab === 'preview'}
		<div
			id="{id}-preview"
			role="tabpanel"
			aria-labelledby="{id}-tab-preview"
			tabindex="0"
			style:min-height={minHeight}
			class="rounded-lg border border-border bg-cloud/50 px-3 py-2 focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none"
		>
			{#if html}
				<div class="md-body max-w-[70ch] text-[0.95rem] text-charcoal">{@html html}</div>
			{:else}
				<p class="text-[0.95rem] text-slate">Nothing to preview yet.</p>
			{/if}
		</div>
	{/if}

	<p id="{id}-hint" class="mt-1 text-sm text-slate">
		Markdown works: <code class="font-mono text-[0.8125rem] text-navy">**bold**</code>,
		<code class="font-mono text-[0.8125rem] text-navy">*italic*</code>,
		<code class="font-mono text-[0.8125rem] text-navy">- list</code>,
		<code class="font-mono text-[0.8125rem] text-navy">[link](https://…)</code>,
		<code class="font-mono text-[0.8125rem] text-navy">## heading</code>.
	</p>
</div>
