<script>
	/**
	 * Pick-only dropdown (WAI-ARIA select-only combobox), styled like the
	 * search combo fields so every dropdown on the site looks the same.
	 *
	 * Variants:
	 *  - boxed:  label above a full-width field (forms)
	 *  - inline: label beside a field sized to its content (e.g. Sort by)
	 * Sizes: md (public site), sm (denser screens such as the admin CRM).
	 *
	 * Focus stays on the trigger; the highlighted option is announced through
	 * aria-activedescendant. A hidden input carries `name` for form submits.
	 */
	import Check from '@lucide/svelte/icons/check';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { onMount, tick } from 'svelte';
	import { fieldClass, fitToViewport, listClass, pop, rowClass } from '$lib/components/search/listbox.js';
	import { cn } from '$lib/utils.js';

	let {
		id,
		label,
		/** @type {{ value: string, label: string, icon?: any, hint?: string }[]} */
		options = [],
		value = $bindable(''),
		placeholder = 'Choose one',
		name = undefined,
		error = '',
		required = false,
		variant = 'boxed',
		size = 'md',
		onchange = () => {},
		class: className = ''
	} = $props();

	let open = $state(false);
	let active = $state(-1);
	let mounted = $state(false);
	let root;
	let typed = '';
	let typedAt = 0;

	const inline = $derived(variant === 'inline');
	const small = $derived(size === 'sm');
	const listId = $derived(`${id}-list`);
	const labelId = $derived(`${id}-label`);
	const errorId = $derived(`${id}-error`);
	const selectedIndex = $derived(options.findIndex((o) => o.value === value));
	const selected = $derived(options[selectedIndex]);

	// Name the hidden input only once scripts run, so a <noscript> fallback
	// field with the same name doesn't submit twice.
	onMount(() => (mounted = true));

	/** Keep the highlighted option visible: keyboard moves and opening only, never hover. */
	async function reveal() {
		await tick();
		if (open && active >= 0) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
	}

	function show() {
		open = true;
		active = selectedIndex >= 0 ? selectedIndex : 0;
		reveal();
	}

	function hide() {
		open = false;
		active = -1;
	}

	function pick(i) {
		const option = options[i];
		hide();
		if (!option || option.value === value) return;
		value = option.value;
		onchange(option.value);
	}

	function move(to) {
		active = Math.max(0, Math.min(options.length - 1, to));
		reveal();
	}

	// Typing letters jumps to the next option that starts with them.
	function typeahead(key) {
		const now = Date.now();
		typed = now - typedAt > 700 ? key : typed + key;
		typedAt = now;
		const q = typed.toLowerCase();
		const from = typed.length > 1 ? Math.max(active, 0) : Math.max(active, 0) + 1;
		const order = [...options.slice(from), ...options.slice(0, from)];
		const hit = order.find((o) => o.label.toLowerCase().startsWith(q));
		if (!hit) return;
		const i = options.indexOf(hit);
		if (!open) {
			open = true;
		}
		move(i);
	}

	function onkeydown(e) {
		const { key } = e;
		if (!open) {
			if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
				e.preventDefault();
				show();
			} else if (key === 'Home' || key === 'End') {
				e.preventDefault();
				show();
				move(key === 'Home' ? 0 : options.length - 1);
			} else if (key.length === 1 && /\S/.test(key)) {
				typeahead(key);
			}
			return;
		}
		if (key === 'ArrowDown') {
			e.preventDefault();
			move(active + 1);
		} else if (key === 'ArrowUp') {
			e.preventDefault();
			move(active - 1);
		} else if (key === 'Home' || key === 'PageUp') {
			e.preventDefault();
			move(0);
		} else if (key === 'End' || key === 'PageDown') {
			e.preventDefault();
			move(options.length - 1);
		} else if (key === 'Enter' || key === ' ') {
			e.preventDefault();
			pick(active);
		} else if (key === 'Escape') {
			e.preventDefault();
			hide();
		} else if (key === 'Tab') {
			pick(active);
		} else if (key.length === 1 && /\S/.test(key)) {
			typeahead(key);
		}
	}

	function onpointerdown(e) {
		if (open && root && !root.contains(e.target)) hide();
	}
</script>

<svelte:document {onpointerdown} />

<div bind:this={root} class={cn(inline ? 'flex items-center gap-2' : 'min-w-0', className)}>
	<span
		id={labelId}
		class={cn(
			'block font-semibold text-navy',
			inline ? 'text-[0.95rem] whitespace-nowrap' : 'mb-1.5',
			small && 'text-sm',
			small && !inline && 'mb-1'
		)}
	>
		{label}{#if required}<span class="ml-0.5 text-destructive" aria-hidden="true">*</span>{/if}
	</span>

	<div class="relative">
		<button
			{id}
			type="button"
			role="combobox"
			aria-haspopup="listbox"
			aria-expanded={open}
			aria-controls={listId}
			aria-labelledby="{labelId} {id}"
			aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={error ? errorId : undefined}
			aria-required={required ? 'true' : undefined}
			onclick={() => (open ? hide() : show())}
			{onkeydown}
			onblur={() => setTimeout(() => open && !root?.contains(document.activeElement) && hide(), 120)}
			class={cn(
				fieldClass,
				'flex cursor-pointer items-center gap-3 pr-3 pl-4 text-left',
				small ? 'h-10 text-[0.95rem]' : inline ? 'h-11' : 'h-12',
				inline && 'w-auto',
				open && 'border-teal ring-3 ring-teal/20'
			)}
		>
			{#if selected?.icon}
				<selected.icon class="size-5 shrink-0 text-slate" aria-hidden="true" strokeWidth={2} />
			{/if}
			<span class={cn('min-w-0 flex-1 truncate', !selected && 'text-slate')}>
				{selected ? selected.label : placeholder}
			</span>
			<ChevronDown
				class={cn('size-5 shrink-0 text-slate transition-transform duration-200', open && 'rotate-180')}
				aria-hidden="true"
				strokeWidth={2}
			/>
		</button>

		{#if name}
			<input type="hidden" name={mounted ? name : undefined} {value} />
		{/if}

		{#if open}
			<ul
				id={listId}
				role="listbox"
				aria-labelledby={labelId}
				tabindex="-1"
				use:fitToViewport
				in:pop
				out:pop={{ out: true }}
				class={cn(listClass, inline ? 'right-0 min-w-full whitespace-nowrap' : 'inset-x-0')}
			>
				{#each options as option, i (option.value)}
					<li
						id="{id}-opt-{i}"
						role="option"
						aria-selected={option.value === value}
						class={rowClass(i === active, option.value === value)}
						onmousedown={(e) => {
							e.preventDefault();
							pick(i);
						}}
						onmouseenter={() => (active = i)}
					>
						<span class="flex items-center gap-3">
							{#if option.icon}
								<option.icon class="size-5 text-slate" aria-hidden="true" strokeWidth={2} />
							{/if}
							{option.label}
						</span>
						<span class="flex items-center gap-2">
							{#if option.hint}
								<span class="text-sm font-normal text-slate">{option.hint}</span>
							{/if}
							{#if option.value === value}
								<Check class="size-4 shrink-0 text-teal" aria-hidden="true" strokeWidth={2.5} />
							{/if}
						</span>
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	{#if error}
		<p id={errorId} class="mt-1.5 text-sm font-medium text-destructive">{error}</p>
	{/if}
</div>
