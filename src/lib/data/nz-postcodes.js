/**
 * New Zealand postcodes to regions, from the ranges postcodes are issued in
 * (the first digits follow the map, north to south). Region level only: no
 * per-postcode file, so no licence is needed. Plain data with no UI imports,
 * so tests and scripts can load it.
 *
 * A few postcodes sit across a regional boundary from their neighbours
 * (Tuakau is in Waikato, Levin in Manawatū-Whanganui, Ōtaki in Wellington);
 * those are listed in EXCEPTIONS and checked first.
 */

import { NATIONWIDE } from './regions.js';

/** [from, to, region slug]: postcodes that differ from the range they sit in. */
export const EXCEPTIONS = [
	// South of Auckland, but in Waikato.
	[2121, 2121, 'waikato'], // Tuakau
	[2400, 2499, 'waikato'], // Pōkeno, Mangatāwhiri, Mercer
	[2690, 2699, 'waikato'], // Tuakau and Onewhero rural
	// Bay of Plenty side of the Waihi range.
	[3611, 3611, 'bay-of-plenty'], // Waihī Beach
	// King Country towns in Manawatū-Whanganui.
	[3920, 3929, 'manawatu-whanganui'], // Taumarunui, Manunui
	[3989, 3999, 'manawatu-whanganui'], // Taumarunui rural
	// North Taranaki coast in Waikato (Waitomo district).
	[4376, 4376, 'waikato'], // Mōkau
	// South Taranaki towns in the Whanganui range.
	[4510, 4510, 'taranaki'], // Waverley
	[4520, 4520, 'taranaki'], // Pātea
	[4591, 4599, 'taranaki'], // Waverley and Pātea rural
	// Ruapehu towns in the Hāwera range.
	[4620, 4669, 'manawatu-whanganui'], // Ohakune, Raetihi, National Park
	[4690, 4699, 'manawatu-whanganui'], // Ohakune and Raetihi rural
	// Kāpiti Coast towns in the Levin range.
	[5512, 5512, 'wellington'], // Ōtaki
	[5580, 5589, 'wellington'], // Ōtaki rural
	// Nelson city inside the Tasman range.
	[7010, 7019, 'nelson'], // Nelson, Stoke
	[7040, 7049, 'nelson'], // Nelson PO boxes
	// Marlborough Sounds side of the Tasman range.
	[7100, 7100, 'marlborough'], // Havelock
	[7192, 7195, 'marlborough'] // Pelorus and the Sounds, rural
];

/** [from, to, region slug]: the main ranges, north to south. They don't overlap. */
export const RANGES = [
	[110, 599, 'northland'],
	[600, 2999, 'auckland'],
	[3000, 3199, 'bay-of-plenty'],
	[3200, 3999, 'waikato'],
	[4000, 4099, 'gisborne'],
	[4100, 4299, 'hawkes-bay'],
	[4300, 4399, 'taranaki'],
	[4400, 4599, 'manawatu-whanganui'],
	[4600, 4699, 'taranaki'],
	[4700, 4999, 'manawatu-whanganui'],
	[5000, 5499, 'wellington'],
	[5500, 5599, 'manawatu-whanganui'],
	[5600, 6999, 'wellington'],
	[7000, 7199, 'tasman'],
	[7200, 7299, 'marlborough'],
	[7300, 7799, 'canterbury'],
	[7800, 7899, 'west-coast'],
	[7900, 8999, 'canterbury'],
	[9000, 9599, 'otago'],
	[9600, 9999, 'southland']
];

const within = (n) => ([from, to]) => n >= from && n <= to;

/** A typed postcode as four digits ("6011"), or '' when it isn't one. */
export function cleanPostcode(value = '') {
	const s = String(value).trim();
	return /^\d{4}$/.test(s) ? s : '';
}

/** Region slug for a four-digit postcode, or null when none matches. */
export function regionSlugForPostcode(value = '') {
	const code = cleanPostcode(value);
	if (!code) return null;
	const n = Number(code);
	return (EXCEPTIONS.find(within(n)) ?? RANGES.find(within(n)))?.[2] ?? null;
}

/** What a visitor typed in the postcode box, as digits only (8 at most, so "90210" stays five digits). */
export function postcodeDigits(value = '') {
	return String(value).replace(/\D/g, '').slice(0, 8);
}

/**
 * Where the home search sends a postcode: its region's results, or the
 * nationwide results with an error when it isn't a New Zealand postcode.
 * `{ empty: true }` when nothing was typed.
 */
export function postcodeDestination(value = '') {
	const code = postcodeDigits(value);
	if (!code) return { empty: true };
	const region = regionSlugForPostcode(code);
	return { href: `/cleaners/${region ?? NATIONWIDE}?postcode=${code}`, region };
}
