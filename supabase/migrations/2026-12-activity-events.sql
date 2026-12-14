-- Visitor activity on the public site, for a future CRM dashboard.
-- One row per event: a page view, a search (with its filters), a click on a
-- cleaner, or a request sent. Anonymous: a random per-visit session id
-- (sessionStorage), no names, emails, phone numbers or IP addresses.
--
-- Written by the site's /api/events endpoint with the public (anon) key:
-- anon may only INSERT, never read. Reading is for the service role (CRM).

create table if not exists fpc_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id uuid not null,
  event text not null check (event in ('page_view', 'search', 'select_cleaner', 'request_sent')),
  path text not null check (char_length(path) <= 300),
  referrer text check (char_length(referrer) <= 300),     -- external site that sent the visit (first page only)
  place text check (char_length(place) <= 100),           -- place slug, e.g. 'wellington', 'south-auckland'
  service text check (char_length(service) <= 100),       -- service slug, e.g. 'house'
  filters jsonb check (pg_column_size(filters) <= 2000),  -- search: types, sort, page, results
  listing_id bigint,                                      -- select_cleaner, request_sent
  position int check (position between 1 and 1000),       -- select_cleaner: place in the list
  source text check (char_length(source) <= 40),          -- select_cleaner: results, nearby, featured, similar
  device text check (device in ('mobile', 'tablet', 'desktop'))
);

create index if not exists fpc_events_created_at on fpc_events (created_at desc);
create index if not exists fpc_events_event_created_at on fpc_events (event, created_at desc);
create index if not exists fpc_events_session on fpc_events (session_id, created_at);
create index if not exists fpc_events_listing on fpc_events (listing_id) where listing_id is not null;

alter table fpc_events enable row level security;

drop policy if exists "anon can record events" on fpc_events;
create policy "anon can record events" on fpc_events for insert to anon with check (true);

grant insert on fpc_events to anon;
revoke select, update, delete on fpc_events from anon;
