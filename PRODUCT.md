# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **People looking for a cleaner** (primary, public site): homeowners and renters, property managers and landlords, and businesses or facilities managers across New Zealand. Short on time, they want someone reliable who actually services their area.
- **Cleaning professionals** (secondary): sole traders and cleaning companies who want to be listed and found, and who will later manage their own listing and leads, mostly from a phone between jobs.
- **The FindProCleaners team** (internal CRM): a small team (assumed 1 to 5 people) at a desk, triaging new leads, moderating reviews, keeping listings accurate and running paid placements in short daily sessions.

## Product Purpose

findprocleaners.co.nz is a national directory that helps Kiwis find the right cleaning professional anywhere in New Zealand. Visitors search by region, town and service, compare providers and contact them directly.

The internal CRM is where the directory's promise is kept: every enquiry gets a response, every listing stays trustworthy, and every review is real. Success for visitors is finding a relevant local cleaner in one search; success for the team is clearing the day's queue in minutes with nothing slipping through.

## Positioning

A directory that feels fair: reviews come from customers who enquired through the site (first-party, invited after every won job, negative reviews published by the same rules), and paid placements are clearly labelled and never change ratings, moderation or organic order.

## Constraints

- NZ Privacy Act 2020: collect only what's needed, say why, allow access and deletion, keep customer contact details for a set period.
- Commerce Commission guidance on online reviews: invite every customer, publish negative reviews, disclose incentives, moderate free and paid listings the same way.
- WCAG 2.2 AA, full keyboard use, visible focus.
- Built to expand to other countries without a redesign (market data kept in swappable files).
- Stack: SvelteKit (Svelte 5) with Supabase; the public site uses a read-only key, so anything that writes runs server-side.

## Terminology

Listing (a cleaner's entry), lead (an enquiry sent through "Contact this cleaner"), review, plan (free, premium, sponsored), sponsored slot (one of up to three top positions for a service and place), region, town or city ("District" in search).

## Open Decisions

Where the CRM lives (`/admin` or a subdomain); email provider; retention period for customer data; how cleaners prove they own a listing; plan names and prices; what earns the Verified badge; whether a lead can go to more than one cleaner. See CRM-BRIEF.md §11.
