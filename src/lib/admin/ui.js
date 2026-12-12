/**
 * Shared class strings for the CRM screens: the public site's tokens in a
 * denser register. Teal stays for actions only.
 */

const ring = 'focus-visible:ring-3 focus-visible:ring-teal/30 focus-visible:outline-none';
const press = 'transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50';

export const btn = {
	primary: `inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal px-4 text-[0.95rem] font-semibold text-white hover:bg-teal-dark ${press} ${ring}`,
	secondary: `inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-input bg-white px-4 text-[0.95rem] font-semibold text-navy hover:border-slate/50 hover:bg-cloud ${press} ${ring}`,
	ghost: `inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-[0.95rem] font-semibold text-teal hover:bg-mist ${press} ${ring}`,
	danger: `inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-white px-4 text-[0.95rem] font-semibold text-destructive hover:bg-[#fdecec] ${press} ${ring}`
};

export const input =
	'h-10 w-full rounded-lg border border-input bg-white px-3 text-[0.95rem] text-charcoal placeholder:text-slate/80 transition-shadow focus:border-teal focus:ring-3 focus:ring-teal/20 focus:outline-none aria-invalid:border-destructive';

export const textarea =
	'w-full rounded-lg border border-input bg-white px-3 py-2 text-[0.95rem] text-charcoal placeholder:text-slate/80 transition-shadow focus:border-teal focus:ring-3 focus:ring-teal/20 focus:outline-none';

export const label = 'mb-1 block text-sm font-semibold text-navy';

/** White work surface on the cloud ground. */
export const surface = 'rounded-xl border border-border bg-white';

export const table = {
	wrap: 'overflow-x-auto',
	table: 'w-full border-collapse text-left text-[0.9375rem] tabular-nums',
	th: 'sticky top-0 z-10 h-10 border-b border-border bg-white px-3 text-[0.8125rem] font-semibold whitespace-nowrap text-slate first:pl-5 last:pr-5',
	td: 'h-14 border-b border-border px-3 align-middle first:pl-5 last:pr-5',
	row: 'group cursor-pointer transition-colors hover:bg-cloud',
	selected: 'bg-mist hover:bg-mist'
};

/** Segmented status links above a list (URL state, so views can be shared). */
export function tabClass(active) {
	return `inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-[0.9375rem] font-semibold whitespace-nowrap ${ring} ${
		active ? 'bg-navy text-white' : 'text-slate hover:bg-white hover:text-navy'
	}`;
}

export function countClass(active) {
	return `rounded-md px-1.5 text-xs font-bold tabular-nums leading-5 ${active ? 'bg-white/15 text-white' : 'bg-white text-slate ring-1 ring-inset ring-border'}`;
}
