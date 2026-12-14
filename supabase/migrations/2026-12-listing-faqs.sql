-- Frequently asked questions for each business, written in the CRM and shown
-- on the public profile once the listing is live.
--
-- faqs: ordered list of { "q": "Are you insured?", "a": "Yes, ..." }
--
-- Additive only and safe to re-run. Run before deploying code that selects these columns.
begin;

alter table fpc_listings add column if not exists faqs jsonb not null default '[]';
alter table fpc_listing_drafts add column if not exists faqs jsonb not null default '[]';

commit;
