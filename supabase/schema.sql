-- Party Guess beta: database schema and game rules.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run.
-- It is safe to run again: it drops and recreates the game tables.
--
-- The server decides all timing and scoring (design doc: "Server decides").
-- Phones read their own room with room_state() and get an empty "changed"
-- message over Supabase Realtime when there is something new. They change
-- anything only through the functions below. Driver picks and guesses live in private tables until the answer
-- is revealed.
--
-- The rules mirror src/game/engine.ts and src/game/rules.ts; keep them in step.

drop table if exists public.guesses cascade;
drop table if exists public.picks cascade;
drop table if exists public.round_questions cascade;
drop table if exists public.player_secrets cascade;
drop table if exists public.players cascade;
drop table if exists public.rooms cascade;

create table public.rooms (
  code text primary key,
  host_id uuid,
  mode text not null default 'party' check (mode in ('party', 'duos')),
  status text not null default 'lobby' check (status in ('lobby', 'selecting', 'playing', 'recap', 'finished')),
  round int not null default 0,
  q_index int not null default -1,
  phase text check (phase in ('reveal', 'guess', 'answer', 'leaderboard')),
  phase_started_at timestamptz,
  phase_ends_at timestamptz,
  -- Only our own decks: no photos and no typed questions. A setting of the room, so it doesn't say who asked for it.
  built_in boolean not null default false,
  -- The host has 4cast+ or Host Unlock, so nobody in the room sees ads.
  ad_free boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  room_code text not null references public.rooms (code) on delete cascade,
  name text not null,
  avatar jsonb not null default '{}'::jsonb constraint players_avatar_small check (jsonb_typeof(avatar) = 'object' and length(avatar::text) <= 500),
  seat int not null,
  is_host boolean not null default false,
  score int not null default 0,
  streak int not null default 0,
  last_delta int not null default 0,
  prev_rank int not null default 1,
  rank int not null default 1,
  joined_at timestamptz not null default now(),
  -- Phones check in every few seconds; a player silent for 15 s is "away"
  -- and the game stops waiting for them.
  last_seen timestamptz not null default now()
);
create index on public.players (room_code);

create table public.player_secrets (
  player_id uuid primary key references public.players (id) on delete cascade,
  token text not null
);

create table public.round_questions (
  room_code text not null references public.rooms (code) on delete cascade,
  round int not null,
  idx int not null,
  driver_id uuid not null,
  -- Long enough for the longest typed question (80 letters, up to 12 characters each once encoded).
  question_id text not null constraint round_questions_id_short check (length(question_id) <= 2000),
  locked boolean not null default false,
  dropped boolean not null default false,
  answer int,
  guessed_ids uuid[] not null default '{}',
  results jsonb,
  primary key (room_code, round, idx)
);

create table public.picks (
  room_code text not null,
  round int not null,
  idx int not null,
  choice int not null,
  primary key (room_code, round, idx),
  foreign key (room_code, round, idx) references public.round_questions on delete cascade
);

create table public.guesses (
  room_code text not null,
  round int not null,
  idx int not null,
  player_id uuid not null references public.players (id) on delete cascade,
  choice int not null,
  answered_at timestamptz not null,
  primary key (room_code, round, idx, player_id),
  foreign key (room_code, round, idx) references public.round_questions on delete cascade
);

-- Phones can't read any table. They get their own room from room_state(), which needs
-- the player's secret token, so nobody can list other rooms' names or questions.
alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.player_secrets enable row level security;
alter table public.round_questions enable row level security;
alter table public.picks enable row level security;
alter table public.guesses enable row level security;
grant usage on schema public to anon, authenticated;
revoke all on public.rooms, public.players, public.player_secrets, public.round_questions, public.picks, public.guesses from anon, authenticated;

-- ── Rule constants ────────────────────────────────────────────────
create or replace function public._guess_ms(p_round int) returns int
language sql immutable as $$ select (array[8000, 7000, 5000])[p_round] $$;

create or replace function public._mult(p_round int) returns int
language sql immutable as $$ select (array[1, 2, 3])[p_round] $$;

-- Kahoot-style speed score with round multiplier and 1.10x streak (capped at 5).
create or replace function public._points(p_elapsed_ms numeric, p_round int, p_streak int) returns int
language sql immutable as $$
  select round(
    (1000 * (1 - least(greatest(p_elapsed_ms, 0) / public._guess_ms(p_round), 1) / 2)
     * public._mult(p_round) * power(1.1::numeric, least(p_streak, 5)))::numeric
  )::int
$$;

create or replace function public._ms(p_ts timestamptz) returns bigint
language sql immutable as $$ select (extract(epoch from p_ts) * 1000)::bigint $$;

-- ── Helpers ───────────────────────────────────────────────────────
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

create or replace function public._active(p_last_seen timestamptz) returns boolean
language sql stable as $$ select p_last_seen > now() - interval '15 seconds' $$;

create or replace function public._set_phase(p_code text, p_status text, p_phase text, p_ms int) returns void
language sql security definer set search_path = public as $$
  update rooms set status = p_status, phase = p_phase,
    phase_started_at = now(), phase_ends_at = now() + make_interval(secs => p_ms / 1000.0)
  where code = p_code
$$;

create or replace function public._begin_selection(p_code text, p_round int) returns void
language plpgsql security definer set search_path = public as $$
begin
  update rooms set round = p_round, q_index = -1 where code = p_code;
  perform _set_phase(p_code, 'selecting', null, 60000);
end $$;

create or replace function public._begin_question_or_recap(p_code text, p_after int) returns void
language plpgsql security definer set search_path = public as $$
declare v_round int; v_idx int;
begin
  select round into v_round from rooms where code = p_code;
  select min(idx) into v_idx from round_questions
   where room_code = p_code and round = v_round and idx > p_after and not dropped;
  if v_idx is null then
    update rooms set q_index = -1 where code = p_code;
    perform _set_phase(p_code, 'recap', null, 6000);
  else
    update rooms set q_index = v_idx where code = p_code;
    perform _set_phase(p_code, 'playing', 'reveal', 2000);
  end if;
end $$;

create or replace function public._start_round_play(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare v_round int;
begin
  select round into v_round from rooms where code = p_code;
  update round_questions set dropped = true
   where room_code = p_code and round = v_round and not locked;
  perform _begin_question_or_recap(p_code, -1);
end $$;

create or replace function public._reveal_answer(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare
  r rooms; q round_questions; p players;
  v_answer int; v_choice int; v_at timestamptz; v_points int;
  v_results jsonb := '{}'::jsonb;
begin
  select * into r from rooms where code = p_code;
  select * into q from round_questions where room_code = p_code and round = r.round and idx = r.q_index;
  select choice into v_answer from picks where room_code = p_code and round = r.round and idx = r.q_index;
  update players set prev_rank = rank where room_code = p_code;
  for p in select * from players where room_code = p_code and id <> q.driver_id loop
    v_choice := null; v_at := null;
    select g.choice, g.answered_at into v_choice, v_at from guesses g
     where g.room_code = p_code and g.round = r.round and g.idx = r.q_index and g.player_id = p.id;
    if v_choice is not null and v_choice = v_answer then
      v_points := _points(_ms(v_at) - _ms(r.phase_started_at), r.round, p.streak);
      update players set score = score + v_points, streak = streak + 1, last_delta = v_points where id = p.id;
      v_results := v_results || jsonb_build_object(p.id::text,
        jsonb_build_object('choice', v_choice, 'correct', true, 'points', v_points));
    else
      update players set streak = 0, last_delta = 0 where id = p.id;
      v_results := v_results || jsonb_build_object(p.id::text,
        jsonb_build_object('choice', v_choice, 'correct', false, 'points', 0));
    end if;
  end loop;
  -- The driver's own question is neutral: no points, no penalty, streak untouched.
  update players set last_delta = 0 where id = q.driver_id;
  update players pl set rank = 1 + (select count(*) from players o where o.room_code = p_code and o.score > pl.score)
   where pl.room_code = p_code;
  update round_questions set answer = v_answer, results = v_results
   where room_code = p_code and round = r.round and idx = r.q_index;
  perform _set_phase(p_code, 'playing', 'answer', 3000);
end $$;

-- Moves on as soon as nobody who is still here is being waited for.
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

create or replace function public._new_code() returns text
language plpgsql as $$
declare
  letters text := 'ABCDEFGHJKLMNPQRSTUVWXYZ'; -- no I or O
  v text;
begin
  loop
    v := '';
    for i in 1..4 loop v := v || substr(letters, 1 + floor(random() * length(letters))::int, 1); end loop;
    exit when not exists (select 1 from public.rooms where code = v);
  end loop;
  return v;
end $$;

-- ── Public API (called by the app) ────────────────────────────────
create or replace function public.server_now() returns bigint
language sql stable as $$ select (extract(epoch from now()) * 1000)::bigint $$;

create or replace function public.create_room(p_name text, p_avatar jsonb, p_mode text, p_built_in boolean default false) returns json
language plpgsql security definer set search_path = public as $$
declare v_code text; v_id uuid := gen_random_uuid(); v_token text := replace(gen_random_uuid()::text, '-', '');
begin
  delete from rooms where created_at < now() - interval '1 day';
  v_code := _new_code();
  insert into rooms (code, host_id, mode, built_in) values (v_code, v_id, coalesce(p_mode, 'party'), coalesce(p_built_in, false));
  insert into players (id, room_code, name, avatar, seat, is_host)
    values (v_id, v_code, left(trim(p_name), 16), p_avatar, 0, true);
  insert into player_secrets values (v_id, v_token);
  return json_build_object('code', v_code, 'player_id', v_id, 'token', v_token);
end $$;

create or replace function public.join_room(p_code text, p_name text, p_avatar jsonb, p_built_in boolean default false) returns json
language plpgsql security definer set search_path = public as $$
declare r rooms; v_id uuid := gen_random_uuid(); v_token text := replace(gen_random_uuid()::text, '-', ''); v_seat int;
begin
  select * into r from rooms where code = upper(trim(p_code)) for update;
  if not found then raise exception 'No room with that code.'; end if;
  if r.status <> 'lobby' then raise exception 'That game has already started.'; end if;
  if (select count(*) from players where room_code = r.code) >= 8 then raise exception 'That room is full.'; end if;
  select coalesce(max(seat), -1) + 1 into v_seat from players where room_code = r.code;
  insert into players (id, room_code, name, avatar, seat) values (v_id, r.code, left(trim(p_name), 16), p_avatar, v_seat);
  if p_built_in then update rooms set built_in = true where code = r.code; end if;
  insert into player_secrets values (v_id, v_token);
  return json_build_object('code', r.code, 'player_id', v_id, 'token', v_token);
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

create or replace function public.remove_player(p_player uuid, p_token text, p_target uuid) returns void
language plpgsql security definer set search_path = public as $$
declare p players;
begin
  p := _auth(p_player, p_token);
  if not p.is_host then raise exception 'Only the host can remove players.'; end if;
  if (select status from rooms where code = p.room_code) <> 'lobby' then raise exception 'The game has already started.'; end if;
  delete from players where id = p_target and room_code = p.room_code and not is_host;
end $$;

create or replace function public.set_mode(p_player uuid, p_token text, p_mode text) returns void
language plpgsql security definer set search_path = public as $$
declare p players;
begin
  p := _auth(p_player, p_token);
  if not p.is_host then raise exception 'Only the host can change the mode.'; end if;
  update rooms set mode = p_mode where code = p.room_code and status = 'lobby';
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

-- After a game ends, the host sends everyone back to the lobby with the same group.
create or replace function public.play_again(p_player uuid, p_token text) returns void
language plpgsql security definer set search_path = public as $$
declare p players; r rooms;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code for update;
  if not p.is_host then raise exception 'Only the host can start a new game.'; end if;
  if r.status <> 'finished' then raise exception 'The game is still going.'; end if;
  delete from round_questions where room_code = r.code;
  update players set score = 0, streak = 0, last_delta = 0, prev_rank = 1, rank = 1 where room_code = r.code;
  update rooms set status = 'lobby', round = 0, q_index = -1, phase = null,
    phase_started_at = null, phase_ends_at = null, created_at = now() where code = r.code;
end $$;

-- Phones call this every few seconds so the game knows who is still here.
create or replace function public.heartbeat(p_player uuid, p_token text) returns bigint
language plpgsql security definer set search_path = public as $$
begin
  perform _auth(p_player, p_token);
  return _ms(now());
end $$;

-- A driver's own locked picks, so their screen can show them after a reconnect.
create or replace function public.my_picks(p_player uuid, p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare p players;
begin
  p := _auth(p_player, p_token);
  return coalesce((select json_agg(json_build_object('round', k.round, 'idx', k.idx, 'choice', k.choice))
    from picks k join round_questions q using (room_code, round, idx)
   where q.room_code = p.room_code and q.driver_id = p.id), '[]'::json);
end $$;

-- Everything a phone shows about its own room. Unlike _auth, it doesn't count as checking in.
create or replace function public.room_state(p_player uuid, p_token text) returns json
language plpgsql stable security definer set search_path = public as $$
declare v_code text;
begin
  select p.room_code into v_code from players p join player_secrets s on s.player_id = p.id
   where p.id = p_player and s.token = p_token;
  if not found then raise exception 'You are not in this game.'; end if;
  return json_build_object(
    'room', (select row_to_json(r) from rooms r where r.code = v_code),
    'players', (select coalesce(json_agg(p order by p.seat), '[]'::json) from players p where p.room_code = v_code),
    'questions', (select coalesce(json_agg(q order by q.round, q.idx), '[]'::json) from round_questions q where q.room_code = v_code));
end $$;

-- Tells a room's phones to fetch it again. The message is empty, because anyone could listen to it.
create or replace function public._room_changed() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_row jsonb := to_jsonb(coalesce(new, old));
begin
  perform realtime.send('{}'::jsonb, 'changed', 'room-' || coalesce(v_row ->> 'room_code', v_row ->> 'code'), false);
  return null;
end $$;

-- Scores and dropped questions change together with the room, so these cover every step. Check-ins (last_seen) stay quiet.
drop trigger if exists room_changed on public.rooms;
create trigger room_changed after update on public.rooms for each row execute function public._room_changed();
drop trigger if exists room_changed on public.players;
create trigger room_changed after insert or delete on public.players for each row execute function public._room_changed();
drop trigger if exists room_changed on public.round_questions;
create trigger room_changed after update of locked, guessed_ids on public.round_questions for each row execute function public._room_changed();

-- Checks a saved seat is still valid before rejoining.
create or replace function public.rejoin(p_player uuid, p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare p players; r rooms;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code;
  return json_build_object('code', r.code, 'status', r.status);
end $$;

-- Any phone may call tick; it advances one step only once the phase has run out.
create or replace function public.tick(p_code text) returns bigint
language plpgsql security definer set search_path = public as $$
declare r rooms; v_grace interval;
begin
  select * into r from rooms where code = p_code for update;
  if not found or r.status in ('lobby', 'finished') then return _ms(now()); end if;
  v_grace := case when r.status = 'selecting' or r.phase = 'guess' then interval '500 milliseconds' else interval '0' end;
  if now() < r.phase_ends_at + v_grace then return _ms(now()); end if;

  if r.status = 'selecting' then
    perform _start_round_play(r.code);
  elsif r.status = 'recap' then
    if r.round < 3 then perform _begin_selection(r.code, r.round + 1);
    else update rooms set status = 'finished', phase = null where code = r.code; end if;
  elsif r.phase = 'reveal' then
    perform _set_phase(r.code, 'playing', 'guess', _guess_ms(r.round));
  elsif r.phase = 'guess' then
    perform _reveal_answer(r.code);
  elsif r.phase = 'answer' then
    perform _set_phase(r.code, 'playing', 'leaderboard', 4000);
  elsif r.phase = 'leaderboard' then
    perform _begin_question_or_recap(r.code, r.q_index);
  end if;
  return _ms(now());
end $$;

-- Only the public API is callable from the app.
revoke execute on function public._active(timestamptz), public._guess_ms(int), public._mult(int), public._points(numeric, int, int), public._ms(timestamptz),
  public._auth(uuid, text), public._set_phase(text, text, text, int), public._begin_selection(text, int),
  public._begin_question_or_recap(text, int), public._start_round_play(text), public._reveal_answer(text), public._move_on(text), public._new_code(), public._room_changed()
  from public, anon, authenticated;
grant execute on function public.server_now(), public.create_room(text, jsonb, text, boolean), public.join_room(text, text, jsonb, boolean),
  public.leave_room(uuid, text), public.take_host(uuid, text), public.set_mode(uuid, text, text), public.start_game(uuid, text, text[], boolean),
  public.lock_pick(uuid, text, int, int, int), public.submit_guess(uuid, text, int, int, int), public.tick(text),
  public.room_state(uuid, text), public.my_picks(uuid, text), public.rejoin(uuid, text), public.heartbeat(uuid, text), public.play_again(uuid, text), public.remove_player(uuid, text, uuid)
  to anon, authenticated;

-- ── Custom photo decks (4cast+) ──────────────────────────────────────────
-- Public bucket: anyone with a deck id can view its photos, which is how
-- other phones in a room load the host's deck. Uploads are small JPEGs and
-- one deck.json per deck. Who may upload is in photo_decks.sql: run it next.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('decks', 'decks', true, 1048576, array['image/jpeg', 'application/json'])
on conflict (id) do nothing;
