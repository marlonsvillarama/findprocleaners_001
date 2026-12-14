-- The person to talk to at the business, noted in the CRM (used to greet them
-- in the Request details email). Not shown on the public listing.
-- Additive only and safe to re-run.
alter table fpc_listing_drafts add column if not exists contact_name text;
