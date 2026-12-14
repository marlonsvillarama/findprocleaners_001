-- Which parts of a home a House cleaning business cleans: interior,
-- exterior, roof, floor. Noted in the CRM only; not shown on the public site.
-- Additive only and safe to re-run.
alter table fpc_listing_drafts add column if not exists house_scopes text[] not null default '{}';
