/**
 * Plain service data, with no UI imports, so Node scripts (scripts/discovery)
 * can load it. services.js adds the icons for the site.
 */
/** @type {{ slug: string, path: string, intro: string, label: string, heading?: string, types: string[], popularIn: string }[]} */
export const serviceData = [
	{ slug: 'house', path: 'house-cleaning', intro: "Regular house cleaning covers kitchens, bathrooms, floors and dusting, weekly, fortnightly or as a one-off.", label: 'House cleaning', types: ['house'], popularIn: 'Auckland' },
	{ slug: 'end-of-tenancy', path: 'end-of-tenancy-cleaning', intro: "End-of-tenancy cleaners get a rental ready for the final inspection, so it's easier to get your bond back.", label: 'End-of-tenancy cleaning', types: ['house'], popularIn: 'Auckland' },
	{ slug: 'commercial', path: 'commercial-cleaning', intro: "Commercial cleaners look after offices, shops and other workplaces, often before or after business hours.", label: 'Commercial and office', heading: 'Commercial and office cleaning', types: ['establishment', 'commercial', 'office'], popularIn: 'Wellington' },
	{ slug: 'carpet', path: 'carpet-cleaning', intro: "Carpet cleaners lift ground-in dirt, stains and allergens that a vacuum leaves behind.", label: 'Carpet cleaning', types: ['carpet'], popularIn: 'Christchurch' },
	{ slug: 'window', path: 'window-cleaning', intro: "Window cleaners handle glass inside and out, including frames, sills and hard-to-reach panes.", label: 'Window cleaning', types: ['window'], popularIn: 'Tauranga' },
	{ slug: 'deep-clean', path: 'deep-cleaning', intro: "A deep clean goes past the usual routine: inside the oven and cupboards, behind appliances, grout and skirting boards.", label: 'Deep cleaning', types: ['house'], popularIn: 'Hamilton' },
	{ slug: 'upholstery', path: 'upholstery-cleaning', intro: "Upholstery cleaners freshen sofas, armchairs, mattresses and other fabric furniture.", label: 'Upholstery cleaning', types: ['upholstery'], popularIn: 'Dunedin' },
	{ slug: 'pressure', path: 'pressure-washing', intro: "Pressure washing cleans driveways, decks, paths, fences and house exteriors.", label: 'Pressure washing', types: ['pressure'], popularIn: 'Tauranga' },
	{ slug: 'post-construction', path: 'post-construction-cleaning', intro: "Post-construction cleaners clear dust and debris after a build or renovation so the space is ready to use.", label: 'Post-construction cleaning', types: ['establishment', 'commercial'], popularIn: 'Christchurch' },
	{ slug: 'vehicle', path: 'vehicle-cleaning', intro: "Vehicle cleaners and detailers clean cars, vans and boats inside and out, from a quick valet to a full detail.", label: 'Vehicle cleaning and detailing', types: ['vehicle', 'detailing', 'car wash'], popularIn: 'Auckland' },
	{ slug: 'pest-control', path: 'pest-control', intro: "Pest control treats and prevents insects and rodents in homes and workplaces, such as ants, cockroaches, wasps, fleas and rats.", label: 'Pest control', types: ['pest'], popularIn: 'Auckland' },
	{ slug: 'garden', path: 'garden-maintenance', intro: "Gardeners and lawn services mow lawns, trim hedges, weed garden beds and tidy sections, as a one-off or on a regular round.", label: 'Garden and lawn maintenance', types: ['garden', 'lawn'], popularIn: 'Christchurch' }
];

/**
 * The `types` words stored on a listing for each service. The public site
 * finds a listing's services by matching each service's `types` keywords in
 * this text (see listingOffers in services.js).
 */
export const TYPE_WORDS = {
	house: 'house cleaning service',
	'end-of-tenancy': 'house cleaning service',
	commercial: 'commercial cleaning service, establishment',
	carpet: 'carpet cleaning service',
	window: 'window cleaning service',
	'deep-clean': 'house cleaning service',
	upholstery: 'upholstery cleaning service',
	pressure: 'pressure washing service',
	'post-construction': 'commercial cleaning service',
	// Not "car": it would also match "carpet".
	vehicle: 'vehicle detailing service',
	'pest-control': 'pest control service',
	garden: 'garden and lawn maintenance service'
};

/** A listing's `types` text for a set of service slugs. */
export function typesFor(slugs = []) {
	return [...new Set(slugs.map((s) => TYPE_WORDS[s]).filter(Boolean))].join(', ');
}

/**
 * A listing's services for its profile, from its `types` text: each phrase
 * ("house cleaning service", "establishment") is the first service whose
 * keywords it contains, shown once, in the stored order. Services that only
 * share another's keywords (end-of-tenancy and deep cleaning share "house",
 * post-construction shares "commercial") are stored as the same words, so they
 * show as that service. Anything unrecognised (older rows) is kept as written,
 * tidied, with slug null.
 * @param {string | string[] | null | undefined} types
 * @returns {{ slug: string | null, label: string }[]}
 */
export function listingServiceItems(types) {
	if (!types) return [];
	const raw = Array.isArray(types) ? types : String(types).split(/[,;|]/);
	const out = [];
	const seen = new Set();
	for (const item of raw) {
		const phrase = String(item).replace(/[_[\]"]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
		if (!phrase || phrase === 'point of interest') continue;
		const service = serviceData.find((s) => s.types.some((k) => phrase.includes(k)));
		const label = service
			? service.label
			: (() => {
					const t = phrase.replace(/\s+(cleaning service|cleaning services|service|services|cleaners?|cleaning)$/, '').trim() || phrase;
					return t.charAt(0).toUpperCase() + t.slice(1);
				})();
		const key = service ? service.slug : label.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		out.push({ slug: service ? service.slug : null, label });
	}
	return out;
}
