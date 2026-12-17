/**
 * New Zealand's 16 regions with their main towns and cities (roughly 1,000+
 * people), main town first. Auckland is split into five areas (Central, North
 * Shore, West, East, South) instead of towns. These are the District options
 * in the search.
 *
 * Market-specific data (BRIEF.md §11): swap this file to launch in another
 * country. This is the hard-coded list of searchable places: the site only
 * serves pages for these regions and towns (see places.js). Coordinates are
 * approximate town centres, used to suggest nearby towns.
 */
export const COUNTRY = { code: 'NZ', name: 'New Zealand' };

/** Slug for country-wide pages, e.g. /cleaners/new-zealand/carpet-cleaning */
export const NATIONWIDE = 'new-zealand';

/**
 * `aliases` are older or local names a town (or area) also answers to, e.g.
 * "Manukau" for South Auckland: they resolve to it in lookups, old links and
 * stored data, but aren't shown as places of their own.
 * @type {{ slug: string, name: string, towns: { name: string, lat: number, lng: number, aliases?: string[] }[] }[]}
 */
export const regions = [
	{
		slug: 'northland',
		name: 'Northland',
		towns: [
			{ name: 'Whangārei', lat: -35.725, lng: 174.323 },
			{ name: 'Kerikeri', lat: -35.227, lng: 173.947 },
			{ name: 'Kaitaia', lat: -35.115, lng: 173.264 },
			{ name: 'Dargaville', lat: -35.94, lng: 173.869 },
			{ name: 'Kaikohe', lat: -35.407, lng: 173.799 },
			{ name: 'Paihia', lat: -35.282, lng: 174.091 },
			{ name: 'Kawakawa', lat: -35.38, lng: 174.066 },
			{ name: 'Ruakākā', lat: -35.909, lng: 174.454 },
			{ name: 'Waipu', lat: -35.985, lng: 174.446 },
			{ name: 'Mangawhai', lat: -36.128, lng: 174.573 }
		]
	},
	{
		slug: 'auckland',
		name: 'Auckland',
		towns: [
			{ name: 'Central Auckland', lat: -36.848, lng: 174.763, aliases: ['Auckland', 'Waiheke Island'] },
			{ name: 'North Shore', lat: -36.8, lng: 174.75, aliases: ['Orewa', 'Whangaparāoa', 'Warkworth', 'Wellsford'] },
			{ name: 'West Auckland', lat: -36.879, lng: 174.631, aliases: ['Waitākere', 'Kumeū', 'Helensville'] },
			{ name: 'East Auckland', lat: -36.93, lng: 174.91, aliases: ['Howick', 'Beachlands'] },
			{ name: 'South Auckland', lat: -36.993, lng: 174.88, aliases: ['Manukau', 'Papakura', 'Pukekohe', 'Waiuku'] }
		]
	},
	{
		slug: 'waikato',
		name: 'Waikato',
		towns: [
			{ name: 'Hamilton', lat: -37.787, lng: 175.279 },
			{ name: 'Cambridge', lat: -37.884, lng: 175.469 },
			{ name: 'Taupō', lat: -38.686, lng: 176.07 },
			{ name: 'Thames', lat: -37.138, lng: 175.541 },
			{ name: 'Te Awamutu', lat: -38.009, lng: 175.323 },
			{ name: 'Tokoroa', lat: -38.22, lng: 175.872 },
			{ name: 'Matamata', lat: -37.81, lng: 175.773 },
			{ name: 'Morrinsville', lat: -37.657, lng: 175.528 },
			{ name: 'Huntly', lat: -37.558, lng: 175.159 },
			{ name: 'Ngāruawāhia', lat: -37.668, lng: 175.147 },
			{ name: 'Raglan', lat: -37.8, lng: 174.876 },
			{ name: 'Te Kūiti', lat: -38.334, lng: 175.165 },
			{ name: 'Ōtorohanga', lat: -38.188, lng: 175.209 },
			{ name: 'Putāruru', lat: -38.051, lng: 175.78 },
			{ name: 'Te Aroha', lat: -37.543, lng: 175.708 },
			{ name: 'Paeroa', lat: -37.38, lng: 175.672 },
			{ name: 'Waihī', lat: -37.393, lng: 175.84 },
			{ name: 'Whitianga', lat: -36.833, lng: 175.7 },
			{ name: 'Whangamatā', lat: -37.208, lng: 175.871 },
			{ name: 'Tairua', lat: -37.002, lng: 175.849 },
			{ name: 'Coromandel', lat: -36.759, lng: 175.497 },
			{ name: 'Ngātea', lat: -37.277, lng: 175.495 },
			{ name: 'Te Kauwhata', lat: -37.403, lng: 175.144 },
			{ name: 'Pōkeno', lat: -37.244, lng: 175.021 },
			{ name: 'Tuakau', lat: -37.264, lng: 174.948 },
			{ name: 'Tūrangi', lat: -38.99, lng: 175.808 },
			{ name: 'Mangakino', lat: -38.371, lng: 175.773 }
		]
	},
	{
		slug: 'bay-of-plenty',
		name: 'Bay of Plenty',
		towns: [
			{ name: 'Tauranga', lat: -37.687, lng: 176.165 },
			{ name: 'Rotorua', lat: -38.137, lng: 176.252 },
			{ name: 'Whakatāne', lat: -37.953, lng: 176.991 },
			{ name: 'Mount Maunganui', lat: -37.636, lng: 176.186 },
			{ name: 'Ōpōtiki', lat: -38.007, lng: 177.287 },
			{ name: 'Te Puke', lat: -37.785, lng: 176.325 },
			{ name: 'Pāpāmoa', lat: -37.7, lng: 176.283 },
			{ name: 'Katikati', lat: -37.553, lng: 175.917 },
			{ name: 'Ōmokoroa', lat: -37.635, lng: 176.05 },
			{ name: 'Waihī Beach', lat: -37.41, lng: 175.94 },
			{ name: 'Kawerau', lat: -38.1, lng: 176.7 },
			{ name: 'Edgecumbe', lat: -37.973, lng: 176.828 },
			{ name: 'Murupara', lat: -38.458, lng: 176.703 }
		]
	},
	{
		slug: 'gisborne',
		name: 'Tairāwhiti Gisborne',
		towns: [{ name: 'Gisborne', lat: -38.662, lng: 178.018 }]
	},
	{
		slug: 'hawkes-bay',
		name: "Hawke's Bay",
		towns: [
			{ name: 'Napier', lat: -39.493, lng: 176.912 },
			{ name: 'Hastings', lat: -39.639, lng: 176.839 },
			{ name: 'Havelock North', lat: -39.67, lng: 176.88 },
			{ name: 'Taradale', lat: -39.533, lng: 176.85 },
			{ name: 'Wairoa', lat: -39.033, lng: 177.367 },
			{ name: 'Waipukurau', lat: -39.996, lng: 176.556 },
			{ name: 'Waipawa', lat: -39.942, lng: 176.588 },
			{ name: 'Clive', lat: -39.586, lng: 176.917 }
		]
	},
	{
		slug: 'taranaki',
		name: 'Taranaki',
		towns: [
			{ name: 'New Plymouth', lat: -39.057, lng: 174.075 },
			{ name: 'Hāwera', lat: -39.591, lng: 174.284 },
			{ name: 'Stratford', lat: -39.338, lng: 174.284 },
			{ name: 'Waitara', lat: -38.997, lng: 174.234 },
			{ name: 'Inglewood', lat: -39.157, lng: 174.205 },
			{ name: 'Eltham', lat: -39.429, lng: 174.3 },
			{ name: 'Ōpunake', lat: -39.455, lng: 173.858 },
			{ name: 'Pātea', lat: -39.757, lng: 174.479 },
			{ name: 'Oākura', lat: -39.117, lng: 173.953 }
		]
	},
	{
		slug: 'manawatu-whanganui',
		name: 'Manawatū-Whanganui',
		towns: [
			{ name: 'Palmerston North', lat: -40.352, lng: 175.608 },
			{ name: 'Whanganui', lat: -39.93, lng: 175.05 },
			{ name: 'Levin', lat: -40.622, lng: 175.286 },
			{ name: 'Feilding', lat: -40.226, lng: 175.565 },
			{ name: 'Dannevirke', lat: -40.209, lng: 176.1 },
			{ name: 'Marton', lat: -40.069, lng: 175.379 },
			{ name: 'Taumarunui', lat: -38.884, lng: 175.262 },
			{ name: 'Foxton', lat: -40.473, lng: 175.284 },
			{ name: 'Foxton Beach', lat: -40.464, lng: 175.229 },
			{ name: 'Ashhurst', lat: -40.29, lng: 175.755 },
			{ name: 'Shannon', lat: -40.549, lng: 175.415 },
			{ name: 'Taihape', lat: -39.677, lng: 175.797 },
			{ name: 'Ōhakune', lat: -39.418, lng: 175.399 },
			{ name: 'Bulls', lat: -40.175, lng: 175.385 },
			{ name: 'Pahiatua', lat: -40.453, lng: 175.841 },
			{ name: 'Woodville', lat: -40.337, lng: 175.867 }
		]
	},
	{
		slug: 'wellington',
		name: 'Wellington',
		towns: [
			{ name: 'Wellington', lat: -41.286, lng: 174.776 },
			{ name: 'Lower Hutt', lat: -41.209, lng: 174.908 },
			{ name: 'Upper Hutt', lat: -41.124, lng: 175.07 },
			{ name: 'Porirua', lat: -41.133, lng: 174.84 },
			{ name: 'Paraparaumu', lat: -40.914, lng: 175.006 },
			{ name: 'Waikanae', lat: -40.875, lng: 175.065 },
			{ name: 'Masterton', lat: -40.951, lng: 175.657 },
			{ name: 'Petone', lat: -41.227, lng: 174.87 },
			{ name: 'Wainuiomata', lat: -41.262, lng: 174.948 },
			{ name: 'Eastbourne', lat: -41.294, lng: 174.9 },
			{ name: 'Ōtaki', lat: -40.758, lng: 175.15 },
			{ name: 'Carterton', lat: -41.025, lng: 175.528 },
			{ name: 'Greytown', lat: -41.081, lng: 175.459 },
			{ name: 'Featherston', lat: -41.117, lng: 175.325 },
			{ name: 'Martinborough', lat: -41.217, lng: 175.459 }
		]
	},
	{
		slug: 'tasman',
		name: 'Tasman',
		towns: [
			{ name: 'Richmond', lat: -41.338, lng: 173.183 },
			{ name: 'Motueka', lat: -41.122, lng: 173.011 },
			{ name: 'Tākaka', lat: -40.858, lng: 172.806 },
			{ name: 'Māpua', lat: -41.256, lng: 173.095 },
			{ name: 'Brightwater', lat: -41.378, lng: 173.112 },
			{ name: 'Wakefield', lat: -41.405, lng: 173.046 }
		]
	},
	{
		slug: 'nelson',
		name: 'Nelson',
		towns: [{ name: 'Nelson', lat: -41.271, lng: 173.284 }]
	},
	{
		slug: 'marlborough',
		name: 'Marlborough',
		towns: [
			{ name: 'Blenheim', lat: -41.514, lng: 173.96 },
			{ name: 'Picton', lat: -41.29, lng: 174.006 },
			{ name: 'Renwick', lat: -41.509, lng: 173.828 }
		]
	},
	{
		slug: 'west-coast',
		name: 'West Coast',
		towns: [
			{ name: 'Greymouth', lat: -42.45, lng: 171.21 },
			{ name: 'Westport', lat: -41.754, lng: 171.603 },
			{ name: 'Hokitika', lat: -42.717, lng: 170.966 },
			{ name: 'Reefton', lat: -42.116, lng: 171.861 },
			{ name: 'Runanga', lat: -42.401, lng: 171.252 }
		]
	},
	{
		slug: 'canterbury',
		name: 'Canterbury',
		towns: [
			{ name: 'Christchurch', lat: -43.532, lng: 172.636 },
			{ name: 'Timaru', lat: -44.396, lng: 171.255 },
			{ name: 'Ashburton', lat: -43.904, lng: 171.746 },
			{ name: 'Rangiora', lat: -43.304, lng: 172.597 },
			{ name: 'Rolleston', lat: -43.596, lng: 172.383 },
			{ name: 'Kaiapoi', lat: -43.378, lng: 172.657 },
			{ name: 'Lincoln', lat: -43.64, lng: 172.486 },
			{ name: 'Woodend', lat: -43.317, lng: 172.665 },
			{ name: 'Pegasus', lat: -43.312, lng: 172.7 },
			{ name: 'Prebbleton', lat: -43.578, lng: 172.513 },
			{ name: 'West Melton', lat: -43.522, lng: 172.37 },
			{ name: 'Darfield', lat: -43.488, lng: 172.112 },
			{ name: 'Leeston', lat: -43.763, lng: 172.299 },
			{ name: 'Oxford', lat: -43.296, lng: 172.192 },
			{ name: 'Amberley', lat: -43.156, lng: 172.731 },
			{ name: 'Rakaia', lat: -43.751, lng: 172.023 },
			{ name: 'Methven', lat: -43.633, lng: 171.648 },
			{ name: 'Geraldine', lat: -44.091, lng: 171.244 },
			{ name: 'Temuka', lat: -44.243, lng: 171.278 },
			{ name: 'Pleasant Point', lat: -44.262, lng: 171.128 },
			{ name: 'Waimate', lat: -44.733, lng: 171.046 },
			{ name: 'Fairlie', lat: -44.098, lng: 170.828 },
			{ name: 'Twizel', lat: -44.258, lng: 170.1 },
			{ name: 'Kaikōura', lat: -42.4, lng: 173.681 },
			{ name: 'Hanmer Springs', lat: -42.523, lng: 172.829 }
		]
	},
	{
		slug: 'otago',
		name: 'Otago',
		towns: [
			{ name: 'Dunedin', lat: -45.879, lng: 170.503 },
			{ name: 'Queenstown', lat: -45.031, lng: 168.663 },
			{ name: 'Wānaka', lat: -44.703, lng: 169.132 },
			{ name: 'Oamaru', lat: -45.098, lng: 170.97 },
			{ name: 'Mosgiel', lat: -45.875, lng: 170.348 },
			{ name: 'Brighton', lat: -45.946, lng: 170.334 },
			{ name: 'Port Chalmers', lat: -45.817, lng: 170.62 },
			{ name: 'Milton', lat: -46.12, lng: 169.963 },
			{ name: 'Balclutha', lat: -46.234, lng: 169.746 },
			{ name: 'Cromwell', lat: -45.046, lng: 169.197 },
			{ name: 'Alexandra', lat: -45.248, lng: 169.379 },
			{ name: 'Clyde', lat: -45.186, lng: 169.316 },
			{ name: 'Arrowtown', lat: -44.941, lng: 168.833 },
			{ name: 'Lake Hāwea', lat: -44.613, lng: 169.258 }
		]
	},
	{
		slug: 'southland',
		name: 'Southland',
		towns: [
			{ name: 'Invercargill', lat: -46.413, lng: 168.355 },
			{ name: 'Gore', lat: -46.098, lng: 168.944 },
			{ name: 'Bluff', lat: -46.6, lng: 168.333 },
			{ name: 'Te Anau', lat: -45.414, lng: 167.718 },
			{ name: 'Winton', lat: -46.143, lng: 168.325 },
			{ name: 'Riverton', lat: -46.354, lng: 168.017 },
			{ name: 'Mataura', lat: -46.193, lng: 168.865 }
		]
	}
];

/** Strip macrons and other diacritics, e.g. "Whangārei" -> "Whangarei". */
export function stripDiacritics(value = '') {
	return value.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Case- and macron-insensitive comparison key. */
export function placeKey(value = '') {
	return stripDiacritics(value).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function findRegionBySlug(slug = '') {
	return regions.find((r) => r.slug === slug.toLowerCase()) ?? null;
}

/** Region that contains a town of this name, if any. */
export function findRegionForTown(name = '') {
	return findTown(name)?.region ?? null;
}

/** Every name a town answers to: its own, then its aliases. */
export const townNames = (town) => [town.name, ...(town.aliases ?? [])];

/** The town with this name or alias (the canonical town, with its region). */
export function findTown(name = '') {
	const key = placeKey(name);
	if (!key) return null;
	for (const region of regions) {
		const town = region.towns.find((t) => townNames(t).some((n) => placeKey(n) === key));
		if (town) return { ...town, region };
	}
	return null;
}

export function distanceKm(a, b) {
	const rad = (d) => (d * Math.PI) / 180;
	const dLat = rad(b.lat - a.lat);
	const dLng = rad(b.lng - a.lng);
	const h =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
	return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** All towns sorted by distance from a point. */
export function townsByDistance(point) {
	return regions
		.flatMap((region) => region.towns.map((t) => ({ ...t, region })))
		.map((t) => ({ ...t, km: distanceKm(point, t) }))
		.sort((a, b) => a.km - b.km);
}

/** Towns nearest to the named town (excluding itself). */
export function nearbyTowns(name, limit = 6) {
	const town = findTown(name);
	if (!town) return [];
	return townsByDistance(town)
		.filter((t) => t.name !== town.name)
		.slice(0, limit);
}
