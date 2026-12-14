/**
 * After outreach: copy an approved draft into fpc_listings as an INACTIVE
 * listing (hidden from the site until the owner completes the profile and the
 * team switches it on), and mark the draft approved.
 *
 *   npm run discover:promote -- <draftId>
 */
import { TYPE_WORDS } from './config.js';
import { db } from './lib/db.js';

const id = Number(process.argv[2]);
if (!id) throw new Error('Usage: npm run discover:promote -- <draftId>');

const client = db();
const { data: d, error } = await client.from('fpc_listing_drafts').select('*').eq('id', id).single();
if (error) throw new Error(error.message);
if (d.status === 'opted_out') throw new Error('This business asked not to be listed.');
if (d.listing_id) throw new Error(`Already promoted as listing ${d.listing_id}.`);

const types = [...new Set(d.services.map((s) => TYPE_WORDS[s]).filter(Boolean))].join(', ') || 'house cleaning service';
const { data: listing, error: insertError } = await client
	.from('fpc_listings')
	.insert({
		name: d.name,
		types,
		address_1: d.street,
		city: d.town,
		zip: d.postcode,
		website: d.website,
		email_1: d.email,
		phone_1: d.phone,
		areas_served: d.areas.join(', ') || null,
		is_active: false,
		is_featured: false,
		review_count: 0,
		rating_ave: 0,
		area_service: true
	})
	.select('id')
	.single();
if (insertError) throw new Error(insertError.message);

await client.from('fpc_listing_drafts').update({ status: 'approved', listing_id: listing.id, updated_at: new Date().toISOString() }).eq('id', id);
console.log(`Draft ${id} -> listing ${listing.id} (inactive). Switch it on once the owner has completed the profile.`);
