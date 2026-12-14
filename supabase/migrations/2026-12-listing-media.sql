-- Work photos and a video link for each listing, added in the CRM.
--
-- photos: ordered list of converted photos (src/lib/server/listing-image.js),
--   each { "key": "photos/12-ab34cd56", "widths": [128, 384, 768],
--          "fallback": "jpg" | "png", "width": 768, "height": 576 },
--   files in the public fpc_listings bucket under <key>/<width>.<ext>.
-- video_url: the YouTube or Vimeo link as typed.
-- video: { "provider": "youtube" | "vimeo", "id": "...", "thumb": "https://..." | null }
--
-- Additive only and safe to re-run. Run before deploying code that selects these columns.
begin;

alter table fpc_listings add column if not exists photos jsonb not null default '[]';
alter table fpc_listings add column if not exists video_url text;
alter table fpc_listings add column if not exists video jsonb;

alter table fpc_listing_drafts add column if not exists photos jsonb not null default '[]';
alter table fpc_listing_drafts add column if not exists video_url text;
alter table fpc_listing_drafts add column if not exists video jsonb;

commit;
