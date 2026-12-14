<script>
	/**
	 * The add form, full width, for logging businesses while browsing a map.
	 * What you add is worked through in Listings (To contact onwards).
	 */
	import KeyRound from '@lucide/svelte/icons/key-round';
	import DatabaseZap from '@lucide/svelte/icons/database-zap';
	import { goto } from '$app/navigation';
	import PageHead from '$lib/components/admin/page-head.svelte';
	import EmptyState from '$lib/components/admin/empty-state.svelte';
	import IntakeForm from '$lib/components/admin/intake-form.svelte';
	import { surface } from '$lib/admin/ui.js';
	import { cn, plural } from '$lib/utils.js';

	let { data } = $props();

	/** Added on this visit (Undo takes one back off). */
	let added = $state([]);

	/** "Open it" on a duplicate warning: that business in Listings. */
	function openDraft(id) {
		goto(`/admin/listings?id=${id}`);
	}
</script>

<svelte:head><title>Add a business | FindProCleaners CRM</title></svelte:head>

<div class="@container px-4 py-6 sm:px-6 lg:py-8">
	<PageHead title="Add a business">
		Log cleaning businesses as you find them: how to reach them, what they do and where they work. The rest comes from the business later.
	</PageHead>

	{#if data.setup === 'key'}
		<div class={cn(surface, 'mt-5')}>
			<EmptyState icon={KeyRound} title="Add the database key to start">
				Put your Supabase service-role key on the <code class="rounded bg-cloud px-1 text-[0.9em]">SUPABASE_SERVICE_ROLE_KEY=</code> line in
				<code class="rounded bg-cloud px-1 text-[0.9em]">.env</code>, then restart <code class="rounded bg-cloud px-1 text-[0.9em]">npm run dev</code>.
			</EmptyState>
		</div>
	{:else if data.setup === 'migration'}
		<div class={cn(surface, 'mt-5')}>
			<EmptyState icon={DatabaseZap} title="One database update to run first">{data.message}</EmptyState>
		</div>
	{:else}
		<section aria-labelledby="intake-form-heading" class={cn(surface, 'mt-5 p-5 sm:p-6')}>
			<h2 id="intake-form-heading" class="sr-only">Business details</h2>
			<IntakeForm
				onopen={openDraft}
				onadded={(d) => (added = [...added, d])}
				onremoved={(d) => (added = added.filter((x) => x.id !== d.id))}
			/>
		</section>
		<p class="mt-3 text-sm text-slate" aria-live="polite">
			{#if added.length}
				Added on this visit: {plural(added.length, 'business', 'businesses')}.
			{/if}
			They wait in <a href="/admin/listings" class="font-semibold text-teal underline-offset-3 hover:underline">Listings, To contact</a>.
		</p>
	{/if}
</div>
