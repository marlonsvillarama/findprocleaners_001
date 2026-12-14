/**
 * The directory's real listings (fpc_listings), for the local-only CRM.
 * Every caller sits behind the dev-only guard in src/routes/admin/+layout.server.js.
 *
 * Details are edited in one place, the Intake panel, which keeps a published
 * listing in step. Here a listing is only switched on or off; one that came
 * through Intake goes through Intake's publish and hide, so its outreach
 * status and readiness checks stay in step too.
 */
import { adminDb } from '$lib/server/admin-db.js';
import * as intake from '$lib/server/intake.js';

const FIELDS = 'id, slug, name, types, city, phone_1, email_1, website, is_active, review_count, rating_ave, area_service';

function check(error, what) {
	if (error) throw new Error(`${what}: ${error.message}`);
}

export async function listListings() {
	const db = adminDb();
	const [listings, drafts] = await Promise.all([
		db.from('fpc_listings').select(FIELDS).order('name').limit(5000),
		db.from('fpc_listing_drafts').select('id, status, services, listing_id').not('listing_id', 'is', null).limit(5000)
	]);
	check(listings.error, 'Could not load listings');
	check(drafts.error, 'Could not load listings');
	const byListing = new Map(drafts.data.map((d) => [d.listing_id, { id: d.id, status: d.status, services: d.services ?? [] }]));
	return listings.data.map((l) => ({ ...l, draft: byListing.get(l.id) ?? null }));
}

async function getListing(id) {
	const { data, error } = await adminDb().from('fpc_listings').select('id, name, is_active').eq('id', id).single();
	check(error, 'Could not find that listing');
	const { data: draft, error: draftError } = await adminDb().from('fpc_listing_drafts').select('id, status').eq('listing_id', id).maybeSingle();
	check(draftError, 'Could not find that listing');
	return { ...data, draft };
}

/** Switch a listing on or off the public site. Returns { listing } or { errors }. */
export async function setActive(id, active) {
	const l = await getListing(id);
	if (l.draft) {
		const result = await intake.setLive(l.draft.id, active);
		if (result.errors) return result;
	} else {
		const { error } = await adminDb().from('fpc_listings').update({ is_active: active }).eq('id', id);
		check(error, active ? 'Could not show the listing' : 'Could not hide the listing');
	}
	return { listing: { id: l.id, name: l.name, is_active: active } };
}
