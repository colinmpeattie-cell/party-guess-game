-- Photo deck safety: reports, and deleting a deck's photos from the server.
-- Run schema.sql (or decks.sql) first. Then paste this whole file into Supabase → SQL Editor → New query and Run.
-- It is safe to run again: it keeps the reports and deletes no photos by itself.
--
-- See what was reported, newest first:
--   select * from public.deck_report_list;
-- Look at the photos: Storage → decks → the folder named after deck_id.
-- Take a deck down for everyone: delete that folder there.
-- Clear a report once handled:
--   delete from public.deck_reports where deck_id = 'c-...';

-- One row per uploaded deck. Only the phone that made the deck gets its key, and only the key can delete it.
create table if not exists public.photo_decks (
  id text primary key,
  key uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- One report per phone and deck. `items` are the photos that were on screen.
create table if not exists public.deck_reports (
  deck_id text not null,
  install_id uuid not null,
  reason text not null check (reason in ('sexual', 'hateful', 'private', 'other')),
  items text not null default '',
  created_at timestamptz not null default now(),
  primary key (deck_id, install_id)
);

-- Phones can't read either table; they only call the functions below.
alter table public.photo_decks enable row level security;
alter table public.deck_reports enable row level security;
revoke all on public.photo_decks, public.deck_reports from anon, authenticated;

create or replace view public.deck_report_list with (security_invoker = true) as
  select deck_id, count(*) as reports, string_agg(distinct reason, ', ') as reasons,
         string_agg(distinct items, ' | ') as photos, max(created_at) as last_report
    from public.deck_reports group by deck_id order by max(created_at) desc;
revoke all on public.deck_report_list from anon, authenticated;

-- Called before a new deck is uploaded. Gives out the key once, and never for a deck that already has photos.
create or replace function public.claim_deck(p_id text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_key uuid;
begin
  if p_id is null or p_id !~ '^c-[a-z0-9]{6,24}$' then return null; end if;
  if exists (select 1 from storage.objects where bucket_id = 'decks' and name like p_id || '/%') then return null; end if;
  insert into photo_decks (id) values (p_id) on conflict (id) do nothing returning key into v_key;
  return v_key;
end $$;

-- Marks a deck as deleted. Its files can then be removed (see the policies below).
create or replace function public.delete_deck(p_id text, p_key uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update photo_decks set deleted_at = coalesce(deleted_at, now()) where id = p_id and key = p_key;
  return found;
end $$;

create or replace function public.report_deck(p_id text, p_install uuid, p_reason text, p_items text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_install is null or p_id !~ '^c-[a-z0-9]{6,24}$'
     or not exists (select 1 from storage.objects where bucket_id = 'decks' and name like p_id || '/%') then return false; end if;
  insert into deck_reports (deck_id, install_id, reason, items) values (p_id, p_install, p_reason, left(coalesce(p_items, ''), 60))
    on conflict (deck_id, install_id) do update set reason = excluded.reason, items = excluded.items, created_at = now();
  return true;
end $$;

create or replace function public.deck_is_deleted(p_file text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from photo_decks where id = split_part(p_file, '/', 1) and deleted_at is not null)
$$;

revoke execute on function public.claim_deck(text), public.delete_deck(text, uuid), public.report_deck(text, uuid, text, text), public.deck_is_deleted(text) from public;
grant execute on function public.claim_deck(text), public.delete_deck(text, uuid), public.report_deck(text, uuid, text, text), public.deck_is_deleted(text) to anon, authenticated;

-- Files can be removed only once their deck was marked as deleted by its maker. Removing needs both policies.
drop policy if exists "decks see deleted" on storage.objects;
create policy "decks see deleted" on storage.objects
  for select to anon, authenticated using (bucket_id = 'decks' and public.deck_is_deleted(name));
drop policy if exists "decks remove deleted" on storage.objects;
create policy "decks remove deleted" on storage.objects
  for delete to anon, authenticated using (bucket_id = 'decks' and public.deck_is_deleted(name));
