-- The business's Facebook page, noted in the CRM (not shown on the public listing yet).
-- Additive only and safe to re-run.
alter table fpc_listing_drafts add column if not exists facebook_url text;
