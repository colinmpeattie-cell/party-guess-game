-- Run this alone if your database already has schema.sql from before custom decks.
-- ── Custom photo decks (4cast+) ──────────────────────────────────────────
-- Public bucket: anyone with a deck id can view its photos, which is how
-- other phones in a room load the host's deck. Uploads are small JPEGs and
-- one deck.json per deck. Beta note: any app user can upload; tighten this
-- (e.g. a signed-upload function that checks 4cast+) before launch.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('decks', 'decks', true, 1048576, array['image/jpeg', 'application/json'])
on conflict (id) do nothing;

drop policy if exists "decks upload" on storage.objects;
create policy "decks upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'decks' and name ~ '^c-[a-z0-9]+/(p[0-9]{1,2}\.jpg|deck\.json)$');
