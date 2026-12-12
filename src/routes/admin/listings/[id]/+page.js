import { error } from '@sveltejs/kit';
import { listings } from '$lib/admin/sample-data.js';

export function load({ params }) {
	const id = Number(params.id);
	if (!listings.some((l) => l.id === id)) error(404, 'No listing with that number');
	return { id };
}
