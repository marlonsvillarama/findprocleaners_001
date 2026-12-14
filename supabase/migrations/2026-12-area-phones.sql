-- A phone number for each chosen town ({"Hamilton": "07 555 0101"}), optional.
-- Branches of one business can have their own numbers. Safe to run more than once.

alter table fpc_listing_drafts add column if not exists area_phones jsonb not null default '{}';
