-- Manual intake: the drafts table becomes the outreach list for businesses
-- added by hand in /admin/intake (local only). Run after
-- 2026-12-listing-drafts.sql. Additive and safe to re-run.
--
-- Statuses: new (to contact), contacted, details_in (the business sent its
-- details), approved (live listing), rejected (not listing), opted_out
-- (asked not to be listed). 'reviewing' stays valid for older rows.
begin;

alter table fpc_listing_drafts add column if not exists maps_url text;        -- for the team only, never published
alter table fpc_listing_drafts add column if not exists description text;     -- written by the business
alter table fpc_listing_drafts add column if not exists business_type text;   -- Sole trader / Partnership / Company
alter table fpc_listing_drafts add column if not exists free_quotes boolean;
alter table fpc_listing_drafts add column if not exists jobs_completed integer check (jobs_completed >= 0);
alter table fpc_listing_drafts add column if not exists activity jsonb not null default '[]'; -- [{ at, kind, text }]

alter table fpc_listing_drafts drop constraint if exists fpc_listing_drafts_source_check;
alter table fpc_listing_drafts add constraint fpc_listing_drafts_source_check
  check (source in ('web', 'nzbn', 'manual'));

alter table fpc_listing_drafts drop constraint if exists fpc_listing_drafts_status_check;
alter table fpc_listing_drafts add constraint fpc_listing_drafts_status_check
  check (status in ('new', 'reviewing', 'contacted', 'details_in', 'approved', 'rejected', 'opted_out'));

create index if not exists fpc_listing_drafts_updated on fpc_listing_drafts (updated_at desc);

commit;
