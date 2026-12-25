-- Fixes from the check before launch, for a database that already has schema.sql and photo_decks.sql.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run. It keeps rooms, photos and reports,
-- it is safe to run again, and the app works before and after it.
-- Everything here is copied from schema.sql and photo_decks.sql, and tests/sql.test.ts checks that they match.

create or replace function public._auth(p_player uuid, p_token text) returns public.players
language plpgsql security definer set search_path = public as $$
declare v public.players;
begin
  select p.* into v from players p join player_secrets s on s.player_id = p.id
   where p.id = p_player and s.token = p_token;
  if not found then raise exception 'You are not in this game.'; end if;
  -- Always the room first, then its players, like every step of the game. The other way round, a last-second
  -- guess and the clock wait for each other, and the database throws one of them away.
  perform 1 from rooms where code = v.room_code for update;
  -- Read again: the host may have changed, or removed this player, while we waited.
  update players set last_seen = now() where id = p_player returning * into v;
  if not found then raise exception 'You are not in this game.'; end if;
  return v;
end $$;

create or replace function public._move_on(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  if r.status = 'selecting' then
    if not exists (select 1 from round_questions q join players d on d.id = q.driver_id
                    where q.room_code = r.code and q.round = r.round and not q.locked and _active(d.last_seen)) then
      perform _start_round_play(r.code);
    end if;
  elsif r.status = 'playing' and r.phase = 'guess' then
    if not exists (select 1 from players pl join round_questions q on q.room_code = pl.room_code
                    where pl.room_code = r.code and q.round = r.round and q.idx = r.q_index
                      and pl.id <> q.driver_id and _active(pl.last_seen) and not pl.id = any (q.guessed_ids)) then
      perform _reveal_answer(r.code);
    end if;
  end if;
end $$;

create or replace function public.leave_room(p_player uuid, p_token text) returns void
language plpgsql security definer set search_path = public as $$
declare p players; r rooms; v_next uuid;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code for update;
  if r.host_id = p.id then
    -- The room goes to the next player, someone who is still here if possible, so nobody waits for a host who left.
    select id into v_next from players
     where room_code = r.code and id <> p.id order by _active(last_seen) desc, seat limit 1;
    if v_next is null then return; end if;
    update players set is_host = (id = v_next) where room_code = r.code and (id = v_next or is_host);
    update rooms set host_id = v_next where code = r.code;
  end if;
  if r.status = 'lobby' then
    delete from players where id = p.id;
  else
    -- Mid-game they stay on the board, but nobody waits for them any more.
    update players set last_seen = now() - interval '1 minute' where id = p.id;
    perform _move_on(r.code);
  end if;
end $$;

-- When the host's phone has died or wandered off, anyone still in the room can take over.
create or replace function public.take_host(p_player uuid, p_token text) returns void
language plpgsql security definer set search_path = public as $$
declare p players;
begin
  p := _auth(p_player, p_token);
  -- The host is back, or someone else was faster: nothing to do.
  if exists (select 1 from rooms r join players h on h.id = r.host_id where r.code = p.room_code and _active(h.last_seen)) then return; end if;
  update players set is_host = (id = p.id) where room_code = p.room_code and (id = p.id or is_host);
  update rooms set host_id = p.id where code = p.room_code;
end $$;

create or replace function public.start_game(p_player uuid, p_token text, p_question_ids text[], p_ad_free boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare p players; r rooms; v_ids uuid[]; v_n int;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code for update;
  if not p.is_host then raise exception 'Only the host can start.'; end if;
  if r.status <> 'lobby' then raise exception 'The game has already started.'; end if;
  -- Phones that left the lobby without tapping Leave don't get a seat.
  delete from players where room_code = r.code and not is_host and not _active(last_seen);
  select array_agg(id order by seat) into v_ids from players where room_code = r.code;
  v_n := array_length(v_ids, 1);
  if r.mode = 'duos' and v_n <> 2 then raise exception 'Duos needs exactly 2 players.'; end if;
  if r.mode = 'party' and v_n < 3 then raise exception 'Party needs at least 3 players.'; end if;
  if array_length(p_question_ids, 1) <> 24 then raise exception 'Wrong number of questions.'; end if;
  -- Our own question ids look like "dogs.adopt:golden,pug,husky,corgi". Anything else is a player's pack, photo or text.
  if r.built_in and exists (select 1 from unnest(p_question_ids) q where q !~ '^[a-z0-9]+\.[a-zA-Z0-9]+:[a-zA-Z0-9]+(,[a-zA-Z0-9]+){3}$') then
    raise exception 'This room plays only our own decks.';
  end if;
  -- The host's phone drops questions about drinks and dating once it knows someone is under 13. Give it time to hear.
  if r.built_in and exists (select 1 from players where room_code = r.code and joined_at > now() - interval '3 seconds') then
    raise exception 'Someone just joined. Try again in a moment.';
  end if;
  update rooms set ad_free = coalesce(p_ad_free, false) where code = r.code;
  insert into round_questions (room_code, round, idx, driver_id, question_id)
  select r.code, rd, i, v_ids[1 + ((rd - 1) * 8 + i) % v_n], p_question_ids[(rd - 1) * 8 + i + 1]
    from generate_series(1, 3) rd, generate_series(0, 7) i;
  perform _begin_selection(r.code, 1);
end $$;

create or replace function public.lock_pick(p_player uuid, p_token text, p_round int, p_idx int, p_choice int) returns void
language plpgsql security definer set search_path = public as $$
declare p players; r rooms; q round_questions;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code for update;
  if r.status <> 'selecting' or r.round <> p_round then raise exception 'Selection is over.'; end if;
  if now() > r.phase_ends_at + interval '500 milliseconds' then raise exception 'Time is up.'; end if;
  if p_choice not between 0 and 3 then raise exception 'Bad choice.'; end if;
  select * into q from round_questions where room_code = r.code and round = p_round and idx = p_idx;
  if not found or q.driver_id <> p.id then raise exception 'That is not your question.'; end if;
  if q.locked then raise exception 'Already locked.'; end if;
  insert into picks values (r.code, p_round, p_idx, p_choice);
  update round_questions set locked = true where room_code = r.code and round = p_round and idx = p_idx;
  perform _move_on(r.code);
end $$;

create or replace function public.submit_guess(p_player uuid, p_token text, p_round int, p_idx int, p_choice int) returns void
language plpgsql security definer set search_path = public as $$
declare p players; r rooms; q round_questions;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code for update;
  if r.status <> 'playing' or r.phase <> 'guess' or r.round <> p_round or r.q_index <> p_idx then
    raise exception 'Guessing is closed.';
  end if;
  if now() > r.phase_ends_at + interval '500 milliseconds' then raise exception 'Time is up.'; end if;
  if p_choice not between 0 and 3 then raise exception 'Bad choice.'; end if;
  select * into q from round_questions where room_code = r.code and round = p_round and idx = p_idx;
  if q.driver_id = p.id then raise exception 'You are driving this one.'; end if;
  insert into guesses values (r.code, p_round, p_idx, p.id, p_choice, now());
  update round_questions set guessed_ids = array_append(guessed_ids, p.id)
   where room_code = r.code and round = p_round and idx = p_idx;
  perform _move_on(r.code);
exception when unique_violation then
  raise exception 'Already guessed.';
end $$;

revoke execute on function public._auth(uuid, text), public._move_on(text) from public, anon, authenticated;
grant execute on function public.take_host(uuid, text) to anon, authenticated;

-- Existing rows are left alone.
alter table public.players drop constraint if exists players_avatar_small;
alter table public.players add constraint players_avatar_small check (jsonb_typeof(avatar) = 'object' and length(avatar::text) <= 500) not valid;
alter table public.round_questions drop constraint if exists round_questions_id_short;
alter table public.round_questions add constraint round_questions_id_short check (length(question_id) <= 2000) not valid;

create or replace function public.deck_is_open(p_file text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from photo_decks where id = split_part(p_file, '/', 1) and deleted_at is null and created_at > now() - interval '1 hour')
$$;
revoke execute on function public.deck_is_open(text) from public;
grant execute on function public.deck_is_open(text) to anon, authenticated;

drop policy if exists "decks upload" on storage.objects;
create policy "decks upload" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'decks' and name ~ '^c-[a-z0-9]+/(p[0-9]{1,2}\.jpg|deck\.json)$' and public.deck_is_open(name));
