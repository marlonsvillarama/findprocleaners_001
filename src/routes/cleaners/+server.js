import { redirect } from '@sveltejs/kit';
import { NATIONWIDE } from '$lib/data/regions.js';

export function GET() {
	redirect(301, `/cleaners/${NATIONWIDE}`);
}
