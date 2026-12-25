-- Safety for photo decks and typed questions: reports, and deleting a deck's photos from the server.
-- Run schema.sql first. Then paste this whole file into Supabase → SQL Editor → New query and Run.
-- It is safe to run again: it keeps the reports and deletes no photos by itself.
--
-- See what was reported, newest first:
--   select * from public.deck_report_list;
-- Look at the photos: Storage → decks → the folder named after deck_id.
-- Take a deck down for everyone: delete that folder there.
-- Reports with an id like "m-..." are about a typed question only: there are no photos, and
-- the question leaves the server with its room, about a day after the game.
-- Clear a report once handled:
--   delete from public.deck_reports where deck_id = '...';

-- One row per uploaded deck. Only the phone that made the deck gets its key, and only the key can delete it.
create table if not exists public.photo_decks (
  id text primary key,
  key uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- One report per phone and deck. `items` are the photos that were on screen, `question` is the text a player typed.
create table if not exists public.deck_reports (
  deck_id text not null,
  install_id uuid not null,
  reason text not null check (reason in ('sexual', 'hateful', 'private', 'other')),
  items text not null default '',
  created_at timestamptz not null default now(),
  primary key (deck_id, install_id)
);

alter table public.deck_reports add column if not exists question text not null default '';

-- Phones can't read either table; they only call the functions below.
alter table public.photo_decks enable row level security;
alter table public.deck_reports enable row level security;
revoke all on public.photo_decks, public.deck_reports from anon, authenticated;

create or replace view public.deck_report_list with (security_invoker = true) as
  select deck_id, count(*) as reports, string_agg(distinct reason, ', ') as reasons,
         string_agg(distinct items, ' | ') as photos, max(created_at) as last_report,
         string_agg(distinct nullif(question, ''), ' | ') as questions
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

-- Turns "%20" and the like in a question id back into text.
create or replace function public.typed_text(p_encoded text) returns text
language plpgsql immutable set search_path = public as $$
begin
  return convert_from(coalesce((
    select string_agg(case when m[1] like '\%__' then decode(substr(m[1], 2), 'hex') else convert_to(m[1], 'UTF8') end, ''::bytea order by n)
      from regexp_matches(p_encoded, '(%[0-9A-Fa-f]{2}|.)', 'g') with ordinality as r(m, n)), ''::bytea), 'UTF8');
exception when others then return p_encoded;
end $$;

-- A question id looks like "deck.prompt:item,item,item,item:typed text:maker". Only a question that is
-- in a game right now, or a deck that has photos, can be reported, so nobody can send us made-up text.
drop function if exists public.report_deck(text, uuid, text, text);
create or replace function public.report_deck(p_question_id text, p_install uuid, p_reason text) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_deck text := split_part(split_part(p_question_id, ':', 1), '.', 1);
  v_text text := '';
begin
  if p_install is null or p_question_id is null or v_deck !~ '^[cm]-[a-z0-9]{6,24}$' then return false; end if;
  if split_part(p_question_id, ':', 3) <> '' and exists (select 1 from round_questions where question_id = p_question_id) then
    v_text := left(typed_text(split_part(p_question_id, ':', 3)), 200);
  end if;
  if v_text = '' and not exists (select 1 from storage.objects where bucket_id = 'decks' and name like v_deck || '/%') then return false; end if;
  insert into deck_reports (deck_id, install_id, reason, items, question)
    values (v_deck, p_install, p_reason, left(split_part(p_question_id, ':', 2), 200), v_text)
    on conflict (deck_id, install_id) do update
      set reason = excluded.reason, items = excluded.items, question = excluded.question, created_at = now();
  return true;
end $$;

create or replace function public.deck_is_deleted(p_file text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from photo_decks where id = split_part(p_file, '/', 1) and deleted_at is not null)
$$;

-- A deck takes uploads for an hour after its phone asked for it, and never once it is deleted.
create or replace function public.deck_is_open(p_file text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from photo_decks where id = split_part(p_file, '/', 1) and deleted_at is null and created_at > now() - interval '1 hour')
$$;

revoke execute on function public.claim_deck(text), public.deck_is_open(text), public.delete_deck(text, uuid), public.report_deck(text, uuid, text), public.typed_text(text), public.deck_is_deleted(text) from public;
grant execute on function public.claim_deck(text), public.delete_deck(text, uuid), public.report_deck(text, uuid, text), public.deck_is_deleted(text), public.deck_is_open(text) to anon, authenticated;

-- Beta note: this doesn't check that the phone has 4cast+. That needs a function that asks RevenueCat.
drop policy if exists "decks upload" on storage.objects;
create policy "decks upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'decks' and name ~ '^c-[a-z0-9]+/(p[0-9]{1,2}\.jpg|deck\.json)$' and public.deck_is_open(name));

-- Files can be removed only once their deck was marked as deleted by its maker. Removing needs both policies.
drop policy if exists "decks see deleted" on storage.objects;
create policy "decks see deleted" on storage.objects
  for select to anon, authenticated using (bucket_id = 'decks' and public.deck_is_deleted(name));
drop policy if exists "decks remove deleted" on storage.objects;
create policy "decks remove deleted" on storage.objects
  for delete to anon, authenticated using (bucket_id = 'decks' and public.deck_is_deleted(name));
