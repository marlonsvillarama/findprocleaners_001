-- Profile details: About text and business facts, a photo gallery, and richer
-- reviews (per-review stars, the job, and four rating categories).
-- Additive only and safe to re-run. Run before seed/sample-profile-details.sql.
begin;

-- Business facts shown in the profile's About section.
alter table fpc_listings add column if not exists description text;
alter table fpc_listings add column if not exists business_type text;   -- Sole trader / Partnership / Company
alter table fpc_listings add column if not exists free_quotes boolean;
alter table fpc_listings add column if not exists areas_served text;    -- comma list, e.g. 'Hamilton, Cambridge'
alter table fpc_listings add column if not exists jobs_completed integer check (jobs_completed >= 0);

-- Work photos. path is a file in the fpc_listings storage bucket, or a site
-- path starting with '/' (sample photos only).
create table if not exists fpc_listing_photos (
  id bigint generated always as identity primary key,
  listing_id bigint not null references fpc_listings (id) on delete cascade,
  path text not null,
  caption text,
  sort smallint not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists fpc_listing_photos_listing_sort on fpc_listing_photos (listing_id, sort);

alter table fpc_listing_photos enable row level security;
drop policy if exists "Photos are public" on fpc_listing_photos;
create policy "Photos are public" on fpc_listing_photos for select using (true);

-- Reviews collected from customers after the job.
alter table fpc_reviews add column if not exists rating smallint check (rating between 1 and 5);
alter table fpc_reviews add column if not exists job_title text;
alter table fpc_reviews add column if not exists service text;          -- a service slug, e.g. 'end-of-tenancy'
alter table fpc_reviews add column if not exists suburb text;
alter table fpc_reviews add column if not exists rating_quality smallint check (rating_quality between 1 and 5);
alter table fpc_reviews add column if not exists rating_cost smallint check (rating_cost between 1 and 5);
alter table fpc_reviews add column if not exists rating_schedule smallint check (rating_schedule between 1 and 5);
alter table fpc_reviews add column if not exists rating_communication smallint check (rating_communication between 1 and 5);

commit;
