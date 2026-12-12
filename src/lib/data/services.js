import AppWindow from '@lucide/svelte/icons/app-window';
import Building2 from '@lucide/svelte/icons/building-2';
import Droplets from '@lucide/svelte/icons/droplets';
import HardHat from '@lucide/svelte/icons/hard-hat';
import House from '@lucide/svelte/icons/house';
import KeyRound from '@lucide/svelte/icons/key-round';
import Layers2 from '@lucide/svelte/icons/layers-2';
import Sofa from '@lucide/svelte/icons/sofa';
import Sparkles from '@lucide/svelte/icons/sparkles';

/**
 * Cleaning services offered in search and browse.
 *
 * `types` are the keywords matched (case-insensitive, partial) against the
 * `fpc_listings.types` column. Services without a dedicated keyword in the
 * data fall back to the closest category so a search never dead-ends.
 * `path` is the URL segment of the service's pages: /cleaners/{place}/{path}.
 */
export const services = [
	{ slug: 'house', path: 'house-cleaning', intro: "Regular house cleaning covers kitchens, bathrooms, floors and dusting, weekly, fortnightly or as a one-off.", label: 'House cleaning', icon: House, types: ['house'], popularIn: 'Auckland' },
	{ slug: 'end-of-tenancy', path: 'end-of-tenancy-cleaning', intro: "End-of-tenancy cleaners get a rental ready for the final inspection, so it's easier to get your bond back.", label: 'End-of-tenancy cleaning', icon: KeyRound, types: ['house'], popularIn: 'Auckland' },
	{ slug: 'commercial', path: 'commercial-cleaning', intro: "Commercial cleaners look after offices, shops and other workplaces, often before or after business hours.", label: 'Commercial and office', heading: 'Commercial and office cleaning', icon: Building2, types: ['establishment', 'commercial', 'office'], popularIn: 'Wellington' },
	{ slug: 'carpet', path: 'carpet-cleaning', intro: "Carpet cleaners lift ground-in dirt, stains and allergens that a vacuum leaves behind.", label: 'Carpet cleaning', icon: Layers2, types: ['carpet'], popularIn: 'Christchurch' },
	{ slug: 'window', path: 'window-cleaning', intro: "Window cleaners handle glass inside and out, including frames, sills and hard-to-reach panes.", label: 'Window cleaning', icon: AppWindow, types: ['window'], popularIn: 'Tauranga' },
	{ slug: 'deep-clean', path: 'deep-cleaning', intro: "A deep clean goes past the usual routine: inside the oven and cupboards, behind appliances, grout and skirting boards.", label: 'Deep cleaning', icon: Sparkles, types: ['house'], popularIn: 'Hamilton' },
	{ slug: 'upholstery', path: 'upholstery-cleaning', intro: "Upholstery cleaners freshen sofas, armchairs, mattresses and other fabric furniture.", label: 'Upholstery cleaning', icon: Sofa, types: ['upholstery'], popularIn: 'Dunedin' },
	{ slug: 'pressure', path: 'pressure-washing', intro: "Pressure washing cleans driveways, decks, paths, fences and house exteriors.", label: 'Pressure washing', icon: Droplets, types: ['pressure'], popularIn: 'Tauranga' },
	{ slug: 'post-construction', path: 'post-construction-cleaning', intro: "Post-construction cleaners clear dust and debris after a build or renovation so the space is ready to use.", label: 'Post-construction cleaning', icon: HardHat, types: ['establishment', 'commercial'], popularIn: 'Christchurch' }
];

/** Filter options for the results page (one per distinct data keyword). */
export const filterTypes = [
	{ id: 'house', label: 'House' },
	{ id: 'establishment', label: 'Commercial and office' },
	{ id: 'carpet', label: 'Carpet' },
	{ id: 'window', label: 'Windows' },
	{ id: 'upholstery', label: 'Upholstery' },
	{ id: 'pressure', label: 'Pressure washing' },
	{ id: 'car wash', label: 'Car valet' },
	{ id: 'boat', label: 'Boat cleaning' }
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
