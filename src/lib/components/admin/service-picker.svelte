<script>
	/**
	 * Services as the business page and the Add form both show them: one row per
	 * service (checkbox, icon, name, one-line intro). Ticking House cleaning opens
	 * "Which parts?", starting on Interior; unticking clears its choices.
	 */
	import { DEFAULT_HOUSE_SCOPES, HOUSE_SCOPES } from '$lib/admin/intake-rules.js';
	import { services as serviceList } from '$lib/data/services.js';

	let {
		services = $bindable([]),
		houseScopes = $bindable([]),
		/** Give the checkboxes form names (`services`, `house_scopes`) for a native post. */
		named = false,
		disabled = false,
		/** Prefix for element ids, so two pickers never clash. */
		id = 'services'
	} = $props();

	function houseTicked(on) {
		if (!on) houseScopes = [];
		else if (!houseScopes.length) houseScopes = [...DEFAULT_HOUSE_SCOPES];
	}
</script>

<ul class="grid grid-cols-1 gap-2">
	{#each serviceList as s (s.slug)}
		{@const Icon = s.icon}
		<li>
			<label class="flex min-h-[3.25rem] cursor-pointer items-center gap-3 rounded-xl border border-border bg-white px-4 py-2.5 transition-colors select-none hover:border-slate/40 has-checked:border-teal has-checked:bg-mist has-focus-visible:ring-3 has-focus-visible:ring-teal/30 has-disabled:cursor-not-allowed has-disabled:opacity-60">
				<input
					type="checkbox"
					name={named ? 'services' : undefined}
					value={s.slug}
					bind:group={services}
					{disabled}
					onchange={s.slug === 'house' ? (e) => houseTicked(e.currentTarget.checked) : undefined}
					aria-controls={s.slug === 'house' ? `${id}-house-scopes` : undefined}
					class="size-4 shrink-0 accent-teal"
				/>
				<span class="grid size-9 shrink-0 place-items-center rounded-lg bg-mist text-teal"><Icon class="size-5" aria-hidden="true" /></span>
				<span class="min-w-0">
					<span class="block font-semibold text-navy">{s.label}</span>
					<span class="block truncate text-sm text-slate">{s.intro}</span>
				</span>
			</label>
			{#if s.slug === 'house' && services.includes('house')}
				<fieldset id="{id}-house-scopes" class="mt-2 ml-6 min-w-0 border-l border-teal/40 pt-1 pb-1 pl-4 sm:ml-[5.75rem]" {disabled}>
					<legend class="float-left mb-2 w-full text-sm font-semibold text-navy">Which parts?</legend>
					<div class="clear-left flex flex-wrap gap-2">
						{#each HOUSE_SCOPES as h (h.slug)}
							<label class="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border bg-white px-3.5 text-[0.95rem] font-medium text-navy transition-colors select-none hover:border-slate/40 has-checked:border-teal has-checked:bg-mist has-focus-visible:ring-3 has-focus-visible:ring-teal/30">
								<input type="checkbox" name={named ? 'house_scopes' : undefined} value={h.slug} bind:group={houseScopes} class="size-4 shrink-0 accent-teal" />
								{h.label}
							</label>
						{/each}
					</div>
					{#if !houseScopes.length}
						<p class="mt-2 text-sm text-slate">Choose at least one, or untick House cleaning. Saving with none chosen keeps Interior.</p>
					{/if}
				</fieldset>
			{/if}
		</li>
	{/each}
</ul>
