/**
 * Drawer motion for the CRM's right-hand drawers (side-panel.svelte with
 * `drawer`): the panel slides in by its own width on the iOS drawer curve,
 * cubic-bezier(0.32, 0.72, 0, 1), over 280ms; transform only. Used with
 * `transition:` (not in:/out:) so a quick close-then-open reverses from
 * where it is instead of restarting. Svelte runs this through the Web
 * Animations API, which the global reduced-motion CSS rule can't reach, so
 * reduced motion is handled here: a short fade, no movement.
 */

/** A cubic-bezier easing function (x1, y1, x2, y2), like CSS's. */
export function bezier(x1, y1, x2, y2) {
	const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
	const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
	const x = (s) => ((ax * s + bx) * s + cx) * s;
	const y = (s) => ((ay * s + by) * s + cy) * s;
	const dx = (s) => (3 * ax * s + 2 * bx) * s + cx;
	return (t) => {
		if (t <= 0 || t >= 1) return t <= 0 ? 0 : 1;
		// Newton's method on x(s) = t, then bisection if it stalls.
		let s = t;
		for (let i = 0; i < 8; i++) {
			const err = x(s) - t;
			if (Math.abs(err) < 1e-6) return y(s);
			const d = dx(s);
			if (Math.abs(d) < 1e-6) break;
			s -= err / d;
		}
		let lo = 0, hi = 1;
		s = t;
		for (let i = 0; i < 30; i++) {
			const v = x(s);
			if (Math.abs(v - t) < 1e-6) break;
			if (v < t) lo = s;
			else hi = s;
			s = (lo + hi) / 2;
		}
		return y(s);
	};
}

export const easeDrawer = bezier(0.32, 0.72, 0, 1);
export const DRAWER_MS = 280;

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The drawer itself: in from the right edge by its own width. `enabled: false` makes it instant. */
export function slide(node, { enabled = true } = {}) {
	if (!enabled) return { duration: 0 };
	if (reduced()) return { duration: 150, css: (t) => `opacity: ${t}` };
	return { duration: DRAWER_MS, easing: easeDrawer, css: (t) => `transform: translateX(${(1 - t) * 100}%)` };
}

/** The scrim behind it: opacity only, in step with the drawer. */
export function scrim() {
	if (reduced()) return { duration: 150, css: (t) => `opacity: ${t}` };
	return { duration: DRAWER_MS, easing: easeDrawer, css: (t) => `opacity: ${t}` };
}
