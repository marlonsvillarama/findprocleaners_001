<script>
	import { cn } from '$lib/utils.js';

	/**
	 * Status as a word on a tint: colour helps scanning, the word carries the
	 * meaning (never colour alone).
	 */
	let { status, label = '', class: className = '' } = $props();

	const TONES = {
		new: 'bg-mist text-teal-dark',
		contacted: 'bg-[#e9eff5] text-slate',
		quoted: 'bg-premium-tint text-[#854d0e]',
		won: 'bg-[#e8f5ec] text-verified',
		lost: 'bg-cloud text-slate ring-1 ring-inset ring-border',
		closed: 'bg-cloud text-slate ring-1 ring-inset ring-border',
		spam: 'bg-[#fdecec] text-destructive',
		pending: 'bg-premium-tint text-[#854d0e]',
		published: 'bg-[#e8f5ec] text-verified',
		rejected: 'bg-[#fdecec] text-destructive',
		overdue: 'bg-premium-tint text-[#854d0e]',
		free: 'bg-cloud text-slate ring-1 ring-inset ring-border',
		premium: 'bg-mist text-teal-dark',
		sponsored: 'bg-premium-tint text-[#854d0e]'
	};
	const LABELS = {
		new: 'New', contacted: 'Contacted', quoted: 'Quoted', won: 'Won', lost: 'Lost',
		closed: 'Closed', spam: 'Spam', pending: 'Pending', published: 'Published',
		rejected: 'Rejected', overdue: 'Overdue', free: 'Free', premium: 'Premium', sponsored: 'Sponsored'
	};
</script>

<span
	class={cn(
		'inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md px-2 text-[0.8125rem] font-semibold whitespace-nowrap',
		TONES[status] ?? TONES.closed,
		className
	)}
>
	<span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>
	{label || LABELS[status] || status}
</span>
