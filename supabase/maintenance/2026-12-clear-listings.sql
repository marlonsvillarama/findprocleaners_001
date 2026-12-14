-- PERMANENTLY delete every listing, with its reviews and photo records, to
-- start the directory again by hand (decided 2026-12-13). There is no archive
-- copy: this cannot be undone.
--
-- Run once in the Supabase SQL editor. Everything happens in one transaction,
-- so if any step fails nothing is deleted.
--
-- IDs are NOT restarted: new listings continue from the old highest id, so an
-- old indexed link such as /cleaner/42 shows "not found" instead of a
-- different business.
--
-- Not covered: photo FILES in the `fpc_listings` storage bucket. Empty that
-- bucket in the dashboard (Storage, fpc_listings, select all, Delete) if you
-- want the files gone too.
begin;

select 'before' as at,
  (select count(*) from fpc_listings) as listings,
  (select count(*) from fpc_reviews) as reviews,
  (select count(*) from fpc_listing_photos) as photos;

delete from fpc_listing_photos;
delete from fpc_reviews;
update fpc_listing_drafts set listing_id = null where listing_id is not null;
delete from fpc_listings;

select 'after' as at,
  (select count(*) from fpc_listings) as listings,
  (select count(*) from fpc_reviews) as reviews,
  (select count(*) from fpc_listing_photos) as photos;

commit;
