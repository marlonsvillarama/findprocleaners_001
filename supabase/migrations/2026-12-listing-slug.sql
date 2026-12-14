-- Profile URLs without the id: /cleaner/kiwi-shine-cleaning instead of
-- /cleaner/123-kiwi-shine-cleaning (old links still work and redirect).
--
-- slug: the business name in lowercase, macrons removed, "&" as "and",
--   anything else between words as "-", at most 60 characters (the same
--   rules as nameSlug in src/lib/utils.js). Unique: a second business with
--   the same name gets "-2", a third "-3", by id order. Set once when the
--   listing is created, so renaming a business keeps its link.
--
-- Fills in every existing listing. Additive and safe to re-run (only empty
-- slugs are filled). Run before using the code that reads the column.
begin;

create extension if not exists unaccent with schema extensions;

alter table fpc_listings add column if not exists slug text;

with base as (
	select
		id,
		coalesce(
			nullif(
				trim(both '-' from left(
					trim(both '-' from regexp_replace(lower(extensions.unaccent(replace(coalesce(name, ''), '&', ' and '))), '[^a-z0-9]+', '-', 'g')),
					60
				)),
				''
			),
			'cleaner'
		) as s
	from fpc_listings
	where slug is null
),
numbered as (
	select id, s, row_number() over (partition by s order by id) as n from base
)
update fpc_listings l
set slug = case when numbered.n = 1 then numbered.s else numbered.s || '-' || numbered.n end
from numbered
where l.id = numbered.id;

create unique index if not exists fpc_listings_slug_key on fpc_listings (slug);

commit;
