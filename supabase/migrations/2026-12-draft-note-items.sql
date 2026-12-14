-- Quick notes for each business, written from the Notes panel in the CRM.
--   note_items: [{ "id": uuid, "text": "...", "at": iso time, "edited_at": iso time | null }]
-- History (activity) stays a read-only log; notes can be edited and deleted.
--
-- Also copies each business's existing notes (activity entries of kind "note")
-- into note_items with their original times. Only fills businesses whose
-- note_items is still empty, and leaves activity unchanged: safe to re-run.
begin;

alter table fpc_listing_drafts add column if not exists note_items jsonb not null default '[]';

update fpc_listing_drafts d
set note_items = (
	select coalesce(
		jsonb_agg(
			jsonb_build_object('id', gen_random_uuid(), 'text', a->>'text', 'at', a->>'at', 'edited_at', null)
			order by a->>'at'
		),
		'[]'::jsonb
	)
	from jsonb_array_elements(d.activity) a
	where a->>'kind' = 'note' and coalesce(a->>'text', '') <> ''
)
where d.note_items = '[]'::jsonb
	and jsonb_typeof(d.activity) = 'array'
	and exists (select 1 from jsonb_array_elements(d.activity) a where a->>'kind' = 'note');

commit;
