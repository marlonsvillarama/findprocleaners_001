-- The business's NZBN (New Zealand Business Number, 13 digits), noted in the CRM.
-- Not shown on the public listing. Additive only and safe to re-run.
alter table fpc_listing_drafts add column if not exists nzbn text;
