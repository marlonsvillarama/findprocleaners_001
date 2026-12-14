-- Intake by region: a business covers one or more regions, each whole or
-- narrowed to chosen towns (kept in the existing `areas` column). The town
-- becomes an optional "based in". Safe to run more than once.

alter table fpc_listing_drafts add column if not exists regions text[] not null default '{}';

-- Entries added before this change keep their one region.
update fpc_listing_drafts
set regions = array[region]
where region is not null and regions = '{}';
