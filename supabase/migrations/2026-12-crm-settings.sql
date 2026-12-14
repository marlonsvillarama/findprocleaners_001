-- CRM settings, one row per key, e.g. the "Request details" email template:
--   key = 'email.request_details', value = { "subject": "...", "body": "..." }
-- No row means the built-in default. Read and written only with the
-- service-role key (RLS on, no public policies). Additive and safe to re-run.
begin;

create table if not exists fpc_settings (
	key text primary key,
	value jsonb not null,
	updated_at timestamptz not null default now()
);

alter table fpc_settings enable row level security;

commit;
