/**
 * Session state for the CRM prototype. Every change made in the browser
 * (status changes, notes, review decisions, slots, listing edits) lives here
 * until the page is reloaded, then the sample data comes back. Nothing is saved.
 */
import * as sample from './sample-data.js';
import { OPEN_STATUSES, OVERDUE_HOURS, statusLabel } from './sample-data.js';
import { daysUntil } from './format.js';

const HOUR = 3_600_000;
const ME = 'admin';

/** Event time: never earlier than the sample clock, so new entries sort first. */
function stamp() {
	return new Date(Math.max(Date.now(), sample.NOW)).toISOString();
}

class CrmStore {
	listings = $state(structuredClone(sample.listings));
	leads = $state(structuredClone(sample.leads));
	reviews = $state(structuredClone(sample.reviews));
	plans = $state(structuredClone(sample.listingPlans));
	slots = $state(structuredClone(sample.slots));
	reports = $state(structuredClone(sample.reports));
	audit = $state(structuredClone(sample.audit));
	toasts = $state([]);

	// -- Look-ups ------------------------------------------------------------

	listing(id) {
		return this.listings.find((l) => l.id === Number(id));
	}
	lead(id) {
		return this.leads.find((l) => l.id === id);
	}
	review(id) {
		return this.reviews.find((r) => r.id === id);
	}

	isOverdue(lead) {
		return lead.status === 'new' && sample.NOW - Date.parse(lead.createdAt) > OVERDUE_HOURS * HOUR;
	}

	// -- Counts shown on Today and in the nav ---------------------------------

	get counts() {
		const newLeads = this.leads.filter((l) => l.status === 'new' && sample.NOW - Date.parse(l.createdAt) <= 24 * HOUR);
		const overdue = this.leads.filter((l) => this.isOverdue(l));
		const open = this.leads.filter((l) => OPEN_STATUSES.includes(l.status));
		const pendingReviews = this.reviews.filter((r) => r.status === 'pending');
		const plansEnding = this.plans.filter((p) => {
			const d = daysUntil(p.end);
			return d >= 0 && d <= 14;
		});
		return {
			newLeads: newLeads.length,
			overdue: overdue.length,
			open: open.length,
			unhandled: this.leads.filter((l) => l.status === 'new').length,
			pendingReviews: pendingReviews.length,
			reports: this.reports.length,
			plansEnding: plansEnding.length
		};
	}

	// -- Audit and toasts ----------------------------------------------------

	log(text, href = '') {
		this.audit.unshift({ id: `A-${crypto.randomUUID()}`, at: stamp(), by: ME, text, href });
	}

	/** A confirmation toast. With `undo`, it offers Undo for 8 seconds. */
	notify(text, { undo = null } = {}) {
		const id = crypto.randomUUID();
		this.toasts.push({ id, text, undo });
		setTimeout(() => this.dismiss(id), undo ? 8000 : 4000);
	}

	undo(id) {
		const toast = this.toasts.find((t) => t.id === id);
		this.dismiss(id);
		toast?.undo?.();
	}

	dismiss(id) {
		const i = this.toasts.findIndex((t) => t.id === id);
		if (i >= 0) this.toasts.splice(i, 1);
	}

	// -- Leads ---------------------------------------------------------------

	#event(lead, event) {
		const at = stamp();
		lead.events.push({ id: `${lead.id}-e${lead.events.length}`, at, by: ME, ...event });
		lead.updatedAt = at;
	}

	setLeadStatus(id, status, { quiet = false } = {}) {
		const lead = this.lead(id);
		if (!lead || lead.status === status) return false;
		const from = lead.status;
		lead.status = status;
		this.#event(lead, { type: 'status', from, to: status });
		if (status === 'won') {
			// Prototype: the real build holds the invitation for the Undo window before sending.
			this.#event(lead, { type: 'invite', by: 'system', text: 'Review invitation queued for the customer' });
		}
		this.log(`Changed lead ${lead.id} from ${statusLabel(from)} to ${statusLabel(status)}`, `/admin/leads?lead=${lead.id}`);
		if (!quiet) {
			this.notify(`${lead.id} is now ${statusLabel(status)}`, {
				undo: () => {
					lead.status = from;
					this.#event(lead, { type: 'status', from: status, to: from, text: 'Undone' });
					this.log(`Undid ${lead.id}: back to ${statusLabel(from)}`, `/admin/leads?lead=${lead.id}`);
				}
			});
		}
		return true;
	}

	addNote(id, text) {
		const lead = this.lead(id);
		if (!lead || !text.trim()) return;
		this.#event(lead, { type: 'note', text: text.trim() });
	}

	revealContact(id) {
		const lead = this.lead(id);
		if (!lead) return;
		this.#event(lead, { type: 'reveal', text: 'Viewed the customer’s contact details' });
	}

	resend(id) {
		const lead = this.lead(id);
		if (!lead) return;
		this.#event(lead, { type: 'emailed', text: `Emailed again to ${this.listing(lead.listingId)?.name}` });
		this.notify(`Lead ${lead.id} sent again (prototype: no email went out)`);
	}

	markSpam(id) {
		this.setLeadStatus(id, 'spam');
	}

	reassign(id, listingId, reason) {
		const lead = this.lead(id);
		const to = this.listing(listingId);
		if (!lead || !to) return;
		const from = this.listing(lead.listingId);
		lead.listingId = to.id;
		this.#event(lead, { type: 'reassign', text: `Moved from ${from?.name} to ${to.name}. Reason: ${reason}` });
		this.log(`Reassigned lead ${lead.id} to ${to.name}`, `/admin/leads?lead=${lead.id}`);
		this.notify(`Lead ${lead.id} moved to ${to.name}`);
	}

	// -- Listings ------------------------------------------------------------

	saveListing(id, patch) {
		const listing = this.listing(id);
		if (!listing) return;
		const changed = Object.keys(patch).filter((k) => JSON.stringify(listing[k]) !== JSON.stringify(patch[k]));
		Object.assign(listing, structuredClone($state.snapshot(patch)), { updatedAt: stamp(), is_featured: patch.plan ? patch.plan === 'sponsored' : listing.is_featured });
		this.log(changed.length ? `Edited ${listing.name}: ${changed.join(', ')}` : `Saved ${listing.name} with no changes`, `/admin/listings/${listing.id}`);
		this.notify('Changes saved (prototype: kept until you reload)');
	}

	resolveReport(id) {
		const i = this.reports.findIndex((r) => r.id === id);
		if (i < 0) return;
		const [report] = this.reports.splice(i, 1);
		const listing = this.listing(report.listingId);
		this.log(`Checked ${report.kind.toLowerCase()} ${report.id} for ${listing?.name}`, `/admin/listings/${report.listingId}`);
		this.notify(`${report.kind} ${report.id} marked as checked`);
	}

	/** Merge a duplicate listing into the one kept: leads, reviews and spots move across. */
	mergeListings(keepId, dropId, reportId = '') {
		const keep = this.listing(keepId);
		const drop = this.listing(dropId);
		if (!keep || !drop || keep === drop) return;
		const moved = {
			leads: this.leads.filter((l) => l.listingId === drop.id).map((l) => l.id),
			reviews: this.reviews.filter((r) => r.listingId === drop.id).map((r) => r.id),
			slots: this.slots.filter((x) => x.listingId === drop.id).map((x) => x.id)
		};
		const keepBefore = { review_count: keep.review_count, rating_ave: keep.rating_ave };
		const report = this.reports.find((r) => r.id === reportId);
		for (const l of this.leads) if (l.listingId === drop.id) l.listingId = keep.id;
		for (const r of this.reviews) if (r.listingId === drop.id) r.listingId = keep.id;
		for (const x of this.slots) if (x.listingId === drop.id) x.listingId = keep.id;
		const total = keep.review_count + drop.review_count;
		if (total) keep.rating_ave = Math.round(((keep.rating_ave * keep.review_count + drop.rating_ave * drop.review_count) / total) * 10) / 10;
		keep.review_count = total;
		drop.active = false;
		drop.mergedInto = keep.id;
		this.#recount(keep.id);
		if (report) this.reports.splice(this.reports.indexOf(report), 1);
		this.log(`Merged ${drop.name} into ${keep.name}`, `/admin/listings/${keep.id}`);
		this.notify(`${drop.name} merged into ${keep.name}`, {
			undo: () => {
				for (const l of this.leads) if (moved.leads.includes(l.id)) l.listingId = drop.id;
				for (const r of this.reviews) if (moved.reviews.includes(r.id)) r.listingId = drop.id;
				for (const x of this.slots) if (moved.slots.includes(x.id)) x.listingId = drop.id;
				Object.assign(keep, keepBefore);
				drop.active = true;
				delete drop.mergedInto;
				this.#recount(keep.id);
				this.#recount(drop.id);
				if (report) this.reports.push(report);
				this.log(`Undid merging ${drop.name}`, `/admin/listings/${drop.id}`);
			}
		});
	}

	/** Merge a duplicate lead into another: the duplicate closes and both timelines say so. */
	mergeLeads(keepId, dropId) {
		const keep = this.lead(keepId);
		const drop = this.lead(dropId);
		if (!keep || !drop || keep === drop) return;
		const from = drop.status;
		drop.status = 'closed';
		this.#event(drop, { type: 'reassign', text: `Merged into ${keep.id} as a duplicate` });
		this.#event(keep, { type: 'reassign', text: `${drop.id} merged into this lead` });
		this.log(`Merged lead ${drop.id} into ${keep.id}`, `/admin/leads?status=all&lead=${keep.id}`);
		this.notify(`${drop.id} merged into ${keep.id}`, {
			undo: () => {
				drop.status = from;
				this.#event(drop, { type: 'reassign', text: 'Merge undone' });
				this.#event(keep, { type: 'reassign', text: `Merge with ${drop.id} undone` });
			}
		});
	}

	// -- Reviews -------------------------------------------------------------

	#recount(listingId) {
		const listing = this.listing(listingId);
		if (!listing) return;
		const published = this.reviews.filter((r) => r.listingId === listingId && r.status === 'published');
		listing.fpc_reviews = published.map((r) => ({ review_text: r.review_text, author_title: r.author_title, review_timestamp: r.review_timestamp }));
	}

	publishReview(id) {
		const review = this.review(id);
		if (!review) return;
		const listing = this.listing(review.listingId);
		if (listing && review.status !== 'published') {
			// Same rules for every listing: the published average moves either way.
			const total = listing.rating_ave * listing.review_count + review.rating;
			listing.review_count += 1;
			listing.rating_ave = Math.round((total / listing.review_count) * 10) / 10;
		}
		Object.assign(review, { status: 'published', rejectReason: '', decidedBy: ME, decidedAt: stamp() });
		this.#recount(review.listingId);
		this.log(`Published review ${review.id}`, `/admin/reviews?status=published&review=${review.id}`);
		this.notify(`Review ${review.id} published`);
	}

	rejectReview(id, reason) {
		const review = this.review(id);
		if (!review) return;
		const listing = this.listing(review.listingId);
		if (listing && review.status === 'published' && listing.review_count > 0) {
			// Taking a published review down moves the average back.
			const total = listing.rating_ave * listing.review_count - review.rating;
			listing.review_count -= 1;
			listing.rating_ave = listing.review_count ? Math.round((total / listing.review_count) * 10) / 10 : 0;
		}
		const before = $state.snapshot(review);
		const listingBefore = listing ? { rating_ave: listing.rating_ave, review_count: listing.review_count } : null;
		Object.assign(review, { status: 'rejected', rejectReason: reason, decidedBy: ME, decidedAt: stamp() });
		this.#recount(review.listingId);
		this.log(`Rejected review ${review.id}: ${reason}`, `/admin/reviews?status=rejected&review=${review.id}`);
		this.notify(before.status === 'published' ? `Review ${review.id} removed` : `Review ${review.id} rejected`, {
			undo: () => {
				Object.assign(review, before);
				if (listing && listingBefore) Object.assign(listing, listingBefore);
				this.#recount(review.listingId);
				this.log(`Undid the decision on review ${review.id}`, `/admin/reviews?review=${review.id}`);
			}
		});
	}

	// -- Sponsored slots -----------------------------------------------------

	cellSlots(region, service) {
		return this.slots.filter((s) => s.region === region && s.service === service).sort((a, b) => a.position - b.position);
	}

	assignSlot(region, service, listingId, weeks) {
		const taken = this.cellSlots(region, service).map((s) => s.position);
		const position = [1, 2, 3].find((p) => !taken.includes(p));
		const listing = this.listing(listingId);
		if (!position || !listing) return;
		const start = stamp();
		const end = new Date(Date.parse(start) + weeks * 7 * 24 * HOUR).toISOString();
		this.slots.push({ id: `S-${crypto.randomUUID().slice(0, 6)}`, region, service, position, listingId: listing.id, start, end });
		this.log(`Gave sponsored spot ${position} to ${listing.name}`, `/admin/plans?cell=${region}|${service}`);
		this.notify(`Spot ${position} booked for ${listing.name}`);
	}

	releaseSlot(id) {
		const i = this.slots.findIndex((s) => s.id === id);
		if (i < 0) return;
		const [slot] = this.slots.splice(i, 1);
		const listing = this.listing(slot.listingId);
		this.log(`Released sponsored spot ${slot.position} from ${listing?.name}`, `/admin/plans?cell=${slot.region}|${slot.service}`);
		this.notify(`Spot ${slot.position} is free again`, {
			undo: () => {
				this.slots.push(slot);
				this.log(`Undid releasing spot ${slot.position} from ${listing?.name}`, `/admin/plans?cell=${slot.region}|${slot.service}`);
			}
		});
	}
}

export const crm = new CrmStore();
