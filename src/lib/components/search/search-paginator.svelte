<script>
	import { page as pageState } from '$app/state';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { cn } from '$lib/utils.js';

	let { data } = $props();

	function href(n) {
		const u = new URL(pageState.url);
		u.searchParams.set('page', String(n));
		return `${u.pathname}${u.search}`;
	}

	/** Compact page list: 1 … 4 5 6 … 12 */
	const pages = $derived.by(() => {
		const { page, pageCount } = data;
		const set = new Set([1, pageCount, page - 1, page, page + 1]);
		const list = [...set].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
		const out = [];
		list.forEach((n, i) => {
			if (i > 0 && n - list[i - 1] > 1) out.push(null);
			out.push(n);
		});
		return out;
	});

	const base =
		'inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 font-semibold';
</script>

{#if data.pageCount > 1}
	<nav aria-label="Pagination" class="mt-8 flex flex-wrap items-center justify-center gap-1.5">
		{#if data.page > 1}
			<a href={href(data.page - 1)} class={cn(base, 'gap-1 text-teal hover:bg-mist')} rel="prev">
				<ChevronLeft class="size-5" aria-hidden="true" /> Previous
			</a>
		{/if}
		{#each pages as n, i (n ?? `gap-${i}`)}
			{#if n === null}
				<span class={cn(base, 'text-slate')} aria-hidden="true">…</span>
			{:else if n === data.page}
				<span class={cn(base, 'bg-navy text-white')} aria-current="page">{n}</span>
			{:else}
				<a href={href(n)} class={cn(base, 'text-teal hover:bg-mist')} aria-label="Page {n}">{n}</a>
			{/if}
		{/each}
		{#if data.page < data.pageCount}
			<a href={href(data.page + 1)} class={cn(base, 'gap-1 text-teal hover:bg-mist')} rel="next">
				Next <ChevronRight class="size-5" aria-hidden="true" />
			</a>
		{/if}
	</nav>
{/if}
