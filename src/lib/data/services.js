import AppWindow from '@lucide/svelte/icons/app-window';
import Building2 from '@lucide/svelte/icons/building-2';
import Bug from '@lucide/svelte/icons/bug';
import Car from '@lucide/svelte/icons/car';
import Droplets from '@lucide/svelte/icons/droplets';
import HardHat from '@lucide/svelte/icons/hard-hat';
import House from '@lucide/svelte/icons/house';
import KeyRound from '@lucide/svelte/icons/key-round';
import Layers2 from '@lucide/svelte/icons/layers-2';
import Sofa from '@lucide/svelte/icons/sofa';
import Sparkles from '@lucide/svelte/icons/sparkles';
import Sprout from '@lucide/svelte/icons/sprout';

import { listingServiceItems, serviceData } from './services-data.js';

const ICONS = {
	'house': House,
	'end-of-tenancy': KeyRound,
	'commercial': Building2,
	'carpet': Layers2,
	'window': AppWindow,
	'deep-clean': Sparkles,
	'upholstery': Sofa,
	'pressure': Droplets,
	'post-construction': HardHat,
	'vehicle': Car,
	'pest-control': Bug,
	'garden': Sprout
};

/**
 * Cleaning services offered in search and browse.
 *
 * `types` are the keywords matched (case-insensitive, partial) against the
 * `fpc_listings.types` column. Services without a dedicated keyword in the
 * data fall back to the closest category so a search never dead-ends.
 * `path` is the URL segment of the service's pages: /cleaners/{place}/{path}.
 */
export const services = serviceData.map((s) => ({ ...s, icon: ICONS[s.slug] }));

/** A listing's services for its profile, each with its icon (Sparkles for an unrecognised one). */
export function listingServices(types) {
	return listingServiceItems(types).map((s) => ({ ...s, icon: (s.slug && ICONS[s.slug]) || Sparkles }));
}

/** Filter options for the results page (one per distinct data keyword). */
export const filterTypes = [
	{ id: 'house', label: 'House' },
	{ id: 'establishment', label: 'Commercial and office' },
	{ id: 'carpet', label: 'Carpet' },
	{ id: 'window', label: 'Windows' },
	{ id: 'upholstery', label: 'Upholstery' },
	{ id: 'pressure', label: 'Pressure washing' },
	{ id: 'car wash', label: 'Car valet' },
	{ id: 'boat', label: 'Boat cleaning' },
	{ id: 'detailing', label: 'Vehicle detailing' },
	{ id: 'pest', label: 'Pest control' },
	{ id: 'garden', label: 'Garden and lawn' }
];

export function findService(value = '') {
	const v = value.trim().toLowerCase();
	if (!v) return null;
	return (
		services.find((s) => s.slug === v) ??
		services.find((s) => s.label.toLowerCase() === v) ??
		null
	);
}

/** Service for a URL path segment, e.g. "carpet-cleaning". */
export function findServiceByPath(path = '') {
	return services.find((s) => s.path === path.toLowerCase()) ?? null;
}

/** Whether a listing's free-form `types` value matches a service (same partial match as the database filter). */
export function listingOffers(types, service) {
	const t = String(types ?? '').toLowerCase();
	return service.types.some((k) => t.includes(k));
}

/**
 * Resolve the `service` query param to type keywords for the database query.
 * Known services map to their keywords; free text is used as-is.
 */
export function serviceToTypes(value = '') {
	const service = findService(value);
	if (service) return service.types;
	const text = value.trim().toLowerCase().replace(/[%,()]/g, '');
	return text ? [text] : [];
}
