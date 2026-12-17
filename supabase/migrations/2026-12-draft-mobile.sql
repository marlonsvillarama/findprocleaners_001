-- A business's mobile number, kept beside its main phone in the CRM.
-- Published to the listing's second phone (phone_2). Additive only and safe to re-run.
alter table fpc_listing_drafts add column if not exists mobile text;
