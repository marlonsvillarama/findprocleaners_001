import { quintOut } from 'svelte/easing';
import { cn } from '$lib/utils.js';

/**
 * Shared look and motion for every dropdown list on the site: the search
 * combo fields (combo-field.svelte) and pick-only dropdowns (select-field.svelte).
 */

/**
 * Listbox motion: enters from its trigger (fade, 4px drop, 0.97 -> 1 scale,
 * 180ms strong ease-out); exits as a quicker 120ms fade. Svelte runs this
 * through the Web Animations API, which the global reduced-motion CSS rule
 * can't reach, so reduced motion is handled here: fade only.
 */
export function pop(node, { out = false } = {}) {
	const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	return {
		duration: out ? 120 : 180,
		easing: quintOut,
		css: (t) => {
			if (reduce || out) return `opacity: ${t}`;
			// A list placed above its field (see fitToViewport) rises instead of dropping.
			const dir = node.dataset.placement === 'above' ? 4 : -4;
			return `opacity: ${t}; transform: translateY(${(1 - t) * dir}px) scale(${0.97 + 0.03 * t})`;
		}
	};
}

const MAX_LIST = 320; // matches max-h-80
const MIN_LIST = 132; // three rows
const GAP = 16; // the 8px gap to the field plus 8px from the viewport edge

/**
 * Svelte action for a dropdown list: keep it inside the viewport. It opens
 * below its field, shortened to the room left, or flips above the field when
 * there's clearly more room there (never under the sticky site header).
 */
export function fitToViewport(node) {
	let frame = 0;

	function fit() {
		frame = 0;
		const anchor = node.offsetParent;
		if (!anchor) return;
		const rect = anchor.getBoundingClientRect();
		const header = document.querySelector('header');
		const headerBottom = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
		const below = innerHeight - rect.bottom - GAP;
		const above = rect.top - headerBottom - GAP;
		const wanted = Math.min(node.scrollHeight, MAX_LIST);
		const down = below >= wanted || below >= 200 || below >= above;
		const room = down ? below : above;

		node.dataset.placement = down ? 'below' : 'above';
		node.style.maxHeight = `${Math.max(MIN_LIST, Math.min(MAX_LIST, room))}px`;
		node.style.top = down ? '' : 'auto';
		node.style.bottom = down ? '' : '100%';
		node.style.marginTop = down ? '' : '0';
		node.style.marginBottom = down ? '' : '0.5rem';
		node.style.transformOrigin = down ? '' : 'bottom';
	}

	function schedule() {
		if (!frame) frame = requestAnimationFrame(fit);
	}

	fit();
	addEventListener('resize', schedule, { passive: true });
	addEventListener('scroll', schedule, { passive: true, capture: true });
	return {
		destroy() {
			cancelAnimationFrame(frame);
			removeEventListener('resize', schedule);
			removeEventListener('scroll', schedule, { capture: true });
		}
	};
}

/** The floating list. Position it with an extra inset class. */
export const listClass =
	'absolute top-full z-40 mt-2 max-h-80 origin-top overflow-auto rounded-xl border border-border bg-white py-1.5 text-left shadow-card-hover';

/**
 * One option row.
 * @param {boolean} active  highlighted by keyboard or pointer
 * @param {boolean} selected  the chosen or current option
 * @param {boolean} [action]  a shortcut row (teal), not a value
 */
export function rowClass(active, selected, action = false) {
	return cn(
		'flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2 text-base',
		action ? 'font-semibold text-teal' : selected ? 'font-semibold text-navy' : 'text-charcoal',
		active ? 'bg-mist' : 'hover:bg-cloud'
	);
}

/** The bordered field the lists drop from. */
export const fieldClass =
	'w-full rounded-lg border border-input bg-white text-base text-charcoal transition-shadow focus:border-teal focus:ring-3 focus:ring-teal/20 focus:outline-none aria-invalid:border-destructive';
