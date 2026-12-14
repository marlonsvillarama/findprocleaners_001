/**
 * Svelte action: format a NZ phone field as it's typed ("021 555 0199"),
 * keeping the caret where it was. Backspace over a space removes the digit
 * before it; a pasted number with other text around it is cleaned up.
 *
 * The new value goes back through an `input` event, so bind:value and the
 * field's own input handlers see the formatted text.
 */
import { formatPhone, formatPhoneTyping, normalisePhone } from '$lib/data/nz-phone.js';

const digits = (v) => v.replace(/\D/g, '');

export function phoneFormat(node) {
	let busy = false;
	let prev = node.value;

	function apply(value, caret) {
		node.value = value;
		prev = value;
		busy = true;
		node.dispatchEvent(new Event('input', { bubbles: true }));
		busy = false;
		if (caret !== null && document.activeElement === node) node.setSelectionRange(caret, caret);
	}

	function oninput(e) {
		if (busy) return;
		const raw = node.value;
		let value = raw;
		let caret = node.selectionStart ?? raw.length;

		if (e.inputType === 'insertFromPaste') {
			const found = normalisePhone(raw);
			if (found) return apply(formatPhone(found), formatPhone(found).length);
		}
		// Backspace took only a space: take the digit before it as well.
		if (e.inputType === 'deleteContentBackward' && digits(raw) === digits(prev) && raw.length < prev.length) {
			let k = caret - 1;
			while (k >= 0 && !/\d/.test(raw[k])) k--;
			if (k >= 0) {
				value = raw.slice(0, k) + raw.slice(k + 1);
				caret = k;
			}
		}

		const next = formatPhoneTyping(value);
		if (next === raw) {
			prev = raw;
			return;
		}
		// Put the caret after the same number of digits as before.
		const want = digits(value.slice(0, caret)).length;
		let pos = 0;
		for (let seen = 0; pos < next.length && seen < want; pos++) if (/\d/.test(next[pos])) seen++;
		apply(next, pos);
	}

	const onfocus = () => (prev = node.value);
	node.addEventListener('input', oninput);
	node.addEventListener('focus', onfocus);
	return {
		destroy() {
			node.removeEventListener('input', oninput);
			node.removeEventListener('focus', onfocus);
		}
	};
}
