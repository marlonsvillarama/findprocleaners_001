-- Listing drafts from the discovery pipeline (scripts/discovery), and the
-- do-not-list of businesses that asked not to be listed.
-- Neither table is readable with the public (anon) key: RLS is on and there
-- are no policies, so only the service role (local scripts, the future CRM
-- backend) can read or write them. Additive and safe to re-run.
begin;

create table if not exists fpc_listing_drafts (
  id bigint generated always as identity primary key,
  source_key text not null,                    -- 'example.co.nz' (web) or 'nzbn:9429…' (register); one draft each
  source text not null default 'web' check (source in ('web', 'nzbn')),
  domain text unique,                          -- null for businesses with no website
  website text,
  name text not null,
  phone text,
  email text,
  street text,
  postcode text,
  town text,
  region text,                                 -- region slug from regions.js
  services text[] not null default '{}',       -- service slugs from services-data.js
  areas text[] not null default '{}',
  logo_hint text,                              -- URL only, as a hint for outreach; never copied
  sources jsonb not null default '{}',         -- field -> { source: url, at: timestamp }
  score smallint not null default 0 check (score between 0 and 100),
  needs_look boolean not null default false,
  score_reasons text[] not null default '{}',
  nzbn text,
  nzbn_name text,
  nzbn_status text,
  nzbn_confidence numeric(3,2),
  found_by text[] not null default '{}',       -- search queries that surfaced it
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'contacted', 'approved', 'rejected', 'opted_out')),
  notes text,
  listing_id bigint references fpc_listings (id) on delete set null,
  discovered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists fpc_listing_drafts_status_town on fpc_listing_drafts (status, town);

create table if not exists fpc_do_not_list (
  id bigint generated always as identity primary key,
  domain text,
  phone text,                                  -- national digits, e.g. 0211234567
  nzbn text,
  reason text,
  created_at timestamptz not null default now(),
  check (domain is not null or phone is not null or nzbn is not null)
);
create unique index if not exists fpc_do_not_list_domain on fpc_do_not_list (domain) where domain is not null;
create unique index if not exists fpc_do_not_list_phone on fpc_do_not_list (phone) where phone is not null;

-- If an earlier version of this file was already run: bring those tables up to date.
alter table fpc_listing_drafts add column if not exists source_key text;
alter table fpc_listing_drafts add column if not exists source text not null default 'web';
update fpc_listing_drafts set source_key = domain where source_key is null;
alter table fpc_listing_drafts alter column source_key set not null;
alter table fpc_listing_drafts alter column domain drop not null;
alter table fpc_listing_drafts alter column website drop not null;
create unique index if not exists fpc_listing_drafts_source_key on fpc_listing_drafts (source_key);
alter table fpc_do_not_list add column if not exists nzbn text;
alter table fpc_do_not_list drop constraint if exists fpc_do_not_list_check;
alter table fpc_do_not_list add constraint fpc_do_not_list_check check (domain is not null or phone is not null or nzbn is not null);
create unique index if not exists fpc_do_not_list_nzbn on fpc_do_not_list (nzbn) where nzbn is not null;

alter table fpc_listing_drafts enable row level security;
alter table fpc_do_not_list enable row level security;
-- Deliberately no policies: anon and authenticated users get nothing.

commit;
