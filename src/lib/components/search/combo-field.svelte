<script>
	/**
	 * Accessible autocomplete text field (WAI-ARIA combobox, list autocomplete).
	 * Accepts free text; suggestions are optional.
	 *
	 * Variants:
	 *  - boxed:   label above a bordered input (light backgrounds)
	 *  - segment: label inside a borderless segment of the hero search pill
	 *  - compact: visually hidden label, short bordered input (sticky results bar)
	 *
	 * Options may carry `action` (e.g. a shortcut row): choosing one calls
	 * onselect without filling the field.
	 */
	import Check from '@lucide/svelte/icons/check';
	import { tick } from 'svelte';
	import { fieldClass, fitToViewport, listClass, pop, rowClass } from '$lib/components/search/listbox.js';
	import { placeKey } from '$lib/data/regions.js';
	import { cn } from '$lib/utils.js';

	let {
		id,
		label,
		placeholder = '',
		icon: Icon = null,
		value = $bindable(''),
		options = [],
		/** Options always shown first while the field is empty, e.g. actions. */
		leadingOptions = [],
		/** Full list shown (uncapped) while the field is empty, e.g. every region. */
		emptyOptions = null,
		/** Key of the option this page is showing; marked with a check. */
		current = '',
		onselect = () => {},
		oninput = () => {},
		error = '',
		/** id of an error rendered outside this component (segment variant). */
		describedBy = undefined,
		variant = 'boxed',
		/** Boxed only: 'sm' matches the denser admin inputs (40px, smaller label). */
		size = 'md',
		/** Greyed out and closed, e.g. a district before a region is chosen. */
		disabled = false,
		limit = 8,
		/** Passed to the input, e.g. 'numeric' and 'postal-code' for a postcode box. */
		inputmode = undefined,
		autocomplete = 'off',
		maxlength = undefined,
		class: className = ''
	} = $props();

	let open = $state(false);
	let active = $state(-1);
	/**
	 * True until the person types: a filled field (a page's current service or
	 * place, or a just-chosen option) opens the full list, not just itself.
	 */
	let browsing = $state(true);

	/**
	 * Keep the highlighted option visible, for keyboard moves and on open only.
	 * Hover must never scroll the list: a partly hidden row under the pointer
	 * would scroll, bring the next row under it, and run the list to the top.
	 */
	async function reveal() {
		await tick();
		if (open && active >= 0) {
			document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
		}
	}

	const listId = `${id}-list`;
	const errorId = `${id}-error`;
	const segment = $derived(variant === 'segment');
	const compact = $derived(variant === 'compact');
	const small = $derived(variant === 'boxed' && size === 'sm');

	const filtered = $derived.by(() => {
		const q = placeKey(value);
		if (!q || browsing) {
			const list = emptyOptions
				? [...leadingOptions, ...emptyOptions]
				: [...leadingOptions, ...options].slice(0, limit);
			// The current option leads when it isn't in the browse list (e.g. a town).
			if (current && !list.some((o) => o.key === current)) {
				const cur = options.find((o) => o.key === current);
				if (cur) return [...leadingOptions, cur, ...list.slice(leadingOptions.length)];
			}
			return list;
		}
		const starts = [];
		const contains = [];
		for (const o of options) {
			const k = placeKey(o.label);
			if (k.startsWith(q)) starts.push(o);
			// `also`: other names the option answers to ("Manukau" finds South Auckland).
			else if (k.includes(q) || o.also?.some((a) => placeKey(a).startsWith(q))) contains.push(o);
		}
		return [...starts, ...contains].slice(0, limit);
	});

	const describedIds = $derived(
		[error && !segment ? errorId : null, describedBy].filter(Boolean).join(' ') || undefined
	);

	function choose(option) {
		if (!option.action) value = option.label;
		browsing = true;
		open = false;
		active = -1;
		onselect(option);
	}

	function onkeydown(e) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			open = true;
			active = filtered.length ? (active + 1) % filtered.length : -1;
			reveal();
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			open = true;
			active = filtered.length ? (active - 1 + filtered.length) % filtered.length : -1;
			reveal();
		} else if (e.key === 'Enter') {
			if (open && active >= 0 && filtered[active]) {
				e.preventDefault();
				choose(filtered[active]);
			}
		} else if (e.key === 'Escape') {
			if (open) {
				e.preventDefault();
				open = false;
				active = -1;
			}
		}
	}
</script>

<div
	class={cn(
		'relative',
		segment &&
			'flex min-h-14 items-center gap-3 px-4 transition-colors focus-within:border-teal focus-within:bg-mist md:min-h-16 md:px-5',
		disabled && 'cursor-not-allowed opacity-60',
		className
	)}
>
	{#if segment && Icon}
		<Icon class="size-5 shrink-0 text-slate" aria-hidden="true" strokeWidth={2} />
	{/if}

	<div class={cn(segment && 'grid min-w-0 flex-1 py-2.5')}>
		<label
			for={id}
			class={cn(
				'block font-semibold text-navy',
				compact && 'sr-only',
				segment && 'text-sm leading-tight',
				variant === 'boxed' && (small ? 'mb-1 text-sm' : 'mb-1.5 text-sm sm:text-base')
			)}>{label}</label
		>
		<div class="relative">
			{#if Icon && !segment}
				<Icon
					class="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-slate"
					aria-hidden="true"
					strokeWidth={2}
				/>
			{/if}
			<input
				{id}
				type="text"
				role="combobox"
				{autocomplete}
				{inputmode}
				{maxlength}
				spellcheck="false"
				aria-autocomplete="list"
				aria-expanded={open && !disabled && filtered.length > 0}
				{disabled}
				aria-controls={listId}
				aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
				aria-invalid={error ? 'true' : undefined}
				aria-describedby={describedIds}
				{placeholder}
				bind:value
				oninput={() => {
					browsing = false;
					open = true;
					active = -1;
					oninput(value);
				}}
				onfocus={() => {
					browsing = true;
					open = true;
					// Start on the current option, so the list opens scrolled to it.
					active = current ? filtered.findIndex((o) => o.key === current) : -1;
					reveal();
				}}
				onblur={() => setTimeout(() => (open = false), 120)}
				{onkeydown}
				class={cn(
					'w-full bg-transparent text-base text-charcoal disabled:cursor-not-allowed',
					segment
						? 'h-7 border-0 p-0 focus:outline-none'
						: fieldClass,
					compact && 'h-11 pr-3',
					variant === 'boxed' && (small ? 'h-10 pr-3 text-[0.95rem]' : 'h-13 pr-4'),
					!segment && (Icon ? 'pl-11' : small ? 'pl-3' : 'pl-4')
				)}
			/>
		</div>
	</div>

	{#if open && !disabled && filtered.length > 0}
		<ul
			id={listId}
			role="listbox"
			aria-label={label}
			tabindex="-1"
			use:fitToViewport
			in:pop
			out:pop={{ out: true }}
			class={cn(
				listClass,
				segment ? '-inset-x-px md:inset-x-0' : 'inset-x-0'
			)}
		>
			{#each filtered as option, i (option.key ?? option.label)}
				<li
					id="{id}-opt-{i}"
					role="option"
					aria-selected={i === active}
					class={rowClass(i === active, !!current && option.key === current, !!option.action)}
					onmousedown={(e) => {
						e.preventDefault();
						choose(option);
					}}
					onmouseenter={() => (active = i)}
				>
					<span class="flex items-center gap-3">
						{#if option.icon}
							<option.icon
								class={cn('size-5', option.action ? 'text-teal' : 'text-slate')}
								aria-hidden="true"
								strokeWidth={2}
							/>
						{/if}
						{option.label}
					</span>
					<span class="flex items-center gap-2">
						{#if option.hint}
							<span class="text-sm text-slate">{option.hint}</span>
						{/if}
						{#if current && option.key === current}
							<Check class="size-4 text-teal" aria-hidden="true" strokeWidth={2.5} />
							<span class="sr-only">(current)</span>
						{/if}
					</span>
				</li>
			{/each}
		</ul>
	{/if}

	{#if error && !segment}
		<p id={errorId} class="mt-1.5 text-sm font-medium text-destructive">{error}</p>
	{/if}
</div>
