# Design Brief
## FindProCleaners CRM: Listings and Lead Tracking

**Project:** Internal CRM for managing listings, leads, reviews and paid placements
**Users:** FindProCleaners team (phase 1), listed cleaners (phase 2)
**Builds on:** [BRIEF.md](BRIEF.md) (public site), the Supabase database behind it
**Version:** 1.0 (draft for review)

---

## 1. Purpose

The public site promises visitors a directory that feels fair and useful (BRIEF.md §12). The CRM is where that promise is kept. It is the one place the team:

- keeps listings accurate and complete
- sees every enquiry a visitor sends and makes sure a cleaner answers it
- collects and moderates reviews by the same rules for every business
- runs premium and sponsored placements without letting them distort results

Today listings are edited straight in the database, and enquiries and reviews have nowhere to go: both forms on the site say they aren't saved yet. The CRM closes that gap.

**One-line goal:** every enquiry gets a response, every listing stays trustworthy, and every review is real.

---

## 2. Users and Their Context

### Phase 1: the FindProCleaners team
- A small team (assumed 1 to 5 people), working on a laptop or desktop.
- **Daily triage:** short sessions to check new leads, chase leads nobody has answered, approve reviews and handle listing changes.
- **Occasional bulk work:** adding batches of listings, fixing data, setting up a sponsored campaign.
- **What they need:** to see what needs attention right now, act in one or two clicks, and trust that nothing slips through.
- **Success:** they open the CRM, clear the "Today" queue in minutes, and close it.

### Phase 2: cleaners (listing owners)
- Sole traders and small cleaning companies, mostly on a phone, between jobs.
- **What they need:** to know a new lead arrived, see the job details, mark what happened, and keep their profile current.
- **Success:** a cleaner sees a lead, replies the same day and marks it quoted, all from their phone in under a minute.

Phase 2 uses the same data and rules as phase 1. Phase 1 must be designed so the portal can be added without reworking the data.

---

## 3. Outcomes and Success Measures

| Outcome | Measure |
|---|---|
| Leads get answered | Median time from lead to first status change; share answered within 24 hours |
| Outcomes are known | Share of leads that reach won, lost or closed within 30 days |
| Listings stay complete | Average listing completeness score; number of listings missing key fields |
| Reviews are real and steady | Review invitations sent per won lead; share of invitations that become reviews |
| Paid placements sell | Sponsored slots filled per region and service; premium listings active |
| The data stays clean | Duplicate listings found and merged; spam leads caught before reaching cleaners |

---

## 4. Core Objects

Plain names are what the UI says. Table names are what the database uses. Existing tables keep their current columns; new tables are proposals for the build.

| In the UI | Table | Status |
|---|---|---|
| **Listing** | `fpc_listings`, plus profile columns from `supabase/migrations/2026-12-profile-details.sql` | Exists |
| **Listing photo** | `fpc_listing_photos` (path, caption, sort) | Exists |
| **Lead** (an enquiry) | `fpc_enquiries` | New |
| **Lead activity** | `fpc_enquiry_events` (status changes, notes, emails sent) | New |
| **Review** | `fpc_reviews`, with the four category ratings, overall `rating` and `job_date` | Exists |
| **Review invitation** | `fpc_review_invites` (lead, token, sent, opened, completed) | New |
| **Plan** | `fpc_plans` (free, premium, sponsored) and `fpc_listing_plans` (listing, plan, start, end) | New |
| **Sponsored slot** | `fpc_sponsored_slots` (service, place, position 1–3, listing, start, end) | New |
| **Team member** | Supabase Auth users plus `fpc_staff` (role) | New |
| **Audit entry** | `fpc_audit_log` (who, what, when, before and after) | New |

### Listing
- **Already stored:** name, services (`types`), address, town (`city`), website, emails, phones, active flag, featured flag (`is_featured`, which today drives "Sponsored"), rating average, review count, logo, description, business type, free quotes, areas served, jobs completed.
- **Added:** claimed or unclaimed, owner (phase 2), plan, completeness score (calculated), verified-business flag with the date and method of verification.

### Lead
These fields come straight from the Contact this cleaner form (`src/routes/cleaner/[id]/enquire/+page.svelte`):
- listing, job title, introduction, service, town, description, how often, photos (up to 6)
- customer name, email, phone (optional)
- status, source page, created and updated times

**Lead statuses:** **New** → **Contacted** → **Quoted** → **Won** or **Lost**. **Spam** and **Closed** (no reply, duplicate) sit outside the pipeline. A lead is in exactly one status at a time.

### Review
- The overall rating is the plain average of the four answers, to one decimal (decided for the review form).
- A listing's `rating_ave` and `review_count` are recalculated whenever a review is published or removed.
- **Review statuses:** **Pending** → **Published** or **Rejected** (with a reason).

---

## 5. Basic Features: Phase 1 (Admin MVP)

### 5.1 Today (dashboard)
The first screen. A short list of what needs action, not a wall of charts.
- New leads in the last 24 hours
- Overdue leads: no status change for 48 hours
- Reviews waiting for moderation
- Listing changes or reports waiting for review
- Plans and sponsored slots ending in the next 14 days
- Small totals for the week: leads, won, reviews published

Each item opens the filtered list behind it.

### 5.2 Leads
- **Inbox:**
  - Filter by status, listing, region, town, service and date; search by customer or listing.
  - Each row shows: status, job title, listing, town, service, age, last activity.
  - Saved views: "New", "Overdue", "Won this month".
- **Lead detail:**
  - Job details and photos; customer contact details, behind a reveal that is logged.
  - A status bar with one-click changes, plus notes.
  - An activity timeline: created, emailed, status changes, notes, review invitation.
- **Actions:**
  - Resend to the cleaner
  - Mark as spam (hides the lead and blocks repeat senders)
  - Merge duplicates
  - Reassign to another listing, only with a recorded reason
- **History:** each listing shows all its leads with win and loss counts.

### 5.3 Lead intake (from the public site)
- The Contact this cleaner form saves a lead through a server action using a server-side key, never the public read-only key.
- The cleaner is emailed the lead straight away. The customer gets a confirmation email saying their details went only to that cleaner.
- **Spam protection:** a hidden honeypot field, rate limits by IP and email, and basic content checks.
- **Reminder:** if a lead is still New after 48 hours, the cleaner gets a reminder and the lead shows as overdue on Today.

### 5.4 Listings
- **Directory table:** search; filter by region, town, service, plan, active, claimed and completeness; sort by name, rating, leads, last updated.
- **Listing editor:**
  - all profile fields, services and areas served
  - logo and photo upload, reorder and captions (to Supabase Storage)
  - a preview of the public card and profile
- **States:** create, deactivate (hidden from the site, kept in the CRM) and reactivate.
- **Completeness score:** shows what's missing (photos, description, areas served) so the team can ask cleaners to fill gaps.
- **Duplicates:** detection by name, phone, email and website, with a merge tool that keeps leads and reviews.
- **Status labels:** claimed or unclaimed, verified or not, in plain words.

### 5.5 Reviews
- **Invitation:** when a lead is marked Won, the customer is emailed an invitation, with a reminder once after 7 days. Invitations go to every customer with a won lead, never only happy ones.
- **Moderation queue:**
  - Each review shows its text, the four ratings, the overall rating, and the lead it came from.
  - Publish, or reject with a reason from a fixed list (abusive, not a real customer, conflict of interest, private details).
- **Equal treatment:** negative reviews are published by the same rules as positive ones, and paid and free listings are moderated the same way (Commerce Commission guidance).
- **Owner response (phase 2):** a cleaner can post one public reply per review.

### 5.6 Plans and sponsored placements
- Assign a plan to a listing, with start and end dates. Premium unlocks the profile features listed in BRIEF.md §12.1.
- **Sponsored slots:** up to 3 per service and place (e.g. End-of-tenancy · Wellington).
  - A grid shows which slots are free, booked or ending.
  - The site's "Sponsored" label and sponsored ordering come from these slots, replacing the single `is_featured` flag.
- **Billing:** manual in phase 1 (invoice reference and paid date recorded on the plan). Automatic billing comes later.

### 5.7 Team and access
- Sign-in with Supabase Auth (email link or password plus a second factor).
- **Roles:**
  - **Admin:** everything, including team and plans
  - **Editor:** leads, listings and reviews
  - **Viewer:** read-only, no customer contact details
- **Audit log:** every edit to listings, plans, reviews and lead status, with who, when, and before and after.

### 5.8 Settings
- **Email templates:** lead to cleaner, confirmation to customer, 48-hour reminder, review invitation and reminder. Plain-text first, NZ English, with the privacy wording.
- **Spam rules and rate limits.**
- **Data retention:** how long customer contact details are kept (see Open decisions).

---

## 6. Phase 2: Cleaner Portal

The same data, seen through one listing owner's eyes, mobile-first.
- **Claim a listing:** verify ownership by email or phone on file, or a team check.
- **My profile:** edit details, services, areas and photos. Changes to name or contact details go to the team for review.
- **My leads:** an inbox with a push or email alert. Open a lead, call or email the customer, mark Contacted, Quoted, Won or Lost.
- **Reply templates** for common first replies.
- **Stats:** profile views, leads, win rate, compared with the previous month.
- **Upgrade:** see the premium and sponsored options and request or buy one.
- **Notification preferences.**

---

## 7. Later

- Online billing for plans and sponsored slots
- SMS alerts for new leads
- One enquiry sent to several cleaners (needs the customer's consent on the form)
- CSV import and export
- Analytics by region and service (demand versus supply)
- Public "usually replies within X hours" badge, only once the data is reliable

---

## 8. States and Ranges

- **Volumes (assumed):** 1,000 to 5,000 listings at launch; leads from a handful a day up to a few hundred at scale; up to 6 photos per lead and 20 per listing.
- **Empty states** say what to do next, e.g. "No new leads. Overdue leads will show here after 48 hours."
- **Loading:** tables keep their layout while loading; nothing jumps.
- **Errors** say what failed and how to fix it. A failed email send is shown on the lead with a Retry button.
- **Permissions:** viewers never see customer contact details; phase 2 cleaners only ever see their own listings and leads (enforced in the database, not just hidden in the UI).
- **Long content:** long business names, descriptions and lead text truncate in tables and show in full in detail views.
- **Devices:** the admin tool is desktop-first and usable on a tablet; the cleaner portal is designed for phones first.

---

## 9. Interaction and Layout Direction

This is an Operate surface: people come to get tasks done quickly and accurately.

- **App shell:** a left navigation (Today, Leads, Listings, Reviews, Plans, Settings) and a top bar with global search and the signed-in user.
- **List plus detail:** dense, scannable tables. Selecting a row opens the record in a side panel, so the team can work through a queue without losing their place. Full-page views for editing a listing.
- **One primary action per screen** (e.g. "Mark as contacted" on a new lead). Destructive actions ask for confirmation and can be undone where possible.
- **Status always shows as colour and a word,** never colour alone.
- **Keyboard-friendly triage:** move through rows with the arrow keys, open with Enter, change status with shortcuts shown in the UI.
- **Same family as the public site:** the same tokens (teal, navy, slate, cloud, mist), type and shared components (the dropdown and list styles in `src/lib/components/search/`), in a calmer, denser version. No marketing imagery inside the CRM.
- **The cleaner portal (phase 2)** keeps the same look with larger touch targets and a bottom navigation on phones.

---

## 10. Constraints

- **Stack:** SvelteKit and Supabase, as for the public site.
  - Supabase Auth for sign-in.
  - Row-level security for roles and, in phase 2, listing ownership.
  - Supabase Storage for photos.
  - Server-side keys only, for anything that writes.
- **Email:** a transactional email provider (to choose) with a verified sending domain. Every send is recorded on the lead's timeline.
- **NZ Privacy Act 2020:** collect only what's needed, say why, let people see and delete their details, and keep customer contact details only for a set period.
- **Commerce Commission review guidance:** invite every customer, publish negative reviews, disclose any incentives, moderate free and paid listings the same way, and publish a review policy page on the public site.
- **Accessibility:** WCAG 2.2 AA, with full keyboard use and visible focus.
- **Separate from the public site:** the CRM is never indexed by search engines, never linked from public pages, and never slows the public site down.

---

## 11. Open Decisions

These need an answer before or during the build:

1. **Where the CRM lives:** `/admin` on the same app, or a separate subdomain and app.
2. **Email provider** and sending domain.
3. **Retention:** how long customer contact details are kept after a lead is closed (e.g. 12 or 24 months).
4. **Listing claims:** how a cleaner proves they own a listing in phase 2.
5. **Plan names and prices** for premium and sponsored, and whether sponsored slots are sold by region, town or both.
6. **Verified business:** what the team checks before showing the badge (NZBN, insurance, police vetting).
7. **Multi-cleaner enquiries:** whether a lead ever goes to more than one cleaner (see Later).

---

## 12. Things to Avoid

- Selling or sharing customer details with anyone other than the cleaner they contacted.
- Hiding, delaying or editing negative reviews, or only inviting happy customers to review.
- Letting payment affect ratings, review moderation or organic ranking.
- Any tool that lets a cleaner contact people who didn't send them an enquiry.
- Dashboards full of charts that don't lead to an action.
- Showing customer contact details to roles that don't need them.
