-- Main image for each listing: the thumbnail in search results and the image
-- on the profile. Uploaded in the CRM, which converts it (sharp) into AVIF,
-- WebP and a JPEG or PNG fallback at a few widths and stores them in the
-- public `fpc_listings` storage bucket under main/<draftId>-<hash>/<width>.<ext>.
--
-- image: { "key": "main/12-ab34cd56", "widths": [128, 256, 384],
--          "fallback": "jpg" | "png", "width": 384, "height": 288 }
-- (width and height are those of the largest file.)
-- fpc_listings.image_path keeps pointing at the largest fallback file, for
-- share previews and anything that wants one URL.
--
-- Additive only and safe to re-run. Run before deploying code that selects `image`.
begin;

alter table fpc_listings add column if not exists image jsonb;
alter table fpc_listing_drafts add column if not exists image jsonb;

-- Public bucket: anyone can read files by URL; only the service role (CRM) writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fpc_listings', 'fpc_listings', true, 5242880, array['image/avif', 'image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

commit;
