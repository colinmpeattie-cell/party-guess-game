-- Party Guess beta: database schema and game rules.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run.
-- It is safe to run again: it drops and recreates the game tables.
--
-- The server decides all timing and scoring (design doc: "Server decides").
-- Phones read rooms, players and round_questions, and listen for changes
-- with Supabase Realtime. They change anything only through the functions
-- below. Driver picks and guesses live in private tables until the answer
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
  created_at timestamptz not null default now()
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  room_code text not null references public.rooms (code) on delete cascade,
  name text not null,
  avatar jsonb not null default '{}'::jsonb,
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
  question_id text not null,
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

-- Everyone can read the public game state; nobody can write it directly.
alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.player_secrets enable row level security;
alter table public.round_questions enable row level security;
alter table public.picks enable row level security;
alter table public.guesses enable row level security;

-- Explicit grants, in case the project doesn't expose new tables automatically.
grant usage on schema public to anon, authenticated;
grant select on public.rooms, public.players, public.round_questions to anon, authenticated;
revoke all on public.player_secrets, public.picks, public.guesses from anon, authenticated;

create policy "read rooms" on public.rooms for select using (true);
create policy "read players" on public.players for select using (true);
create policy "read round questions" on public.round_questions for select using (true);

-- Realtime change events for the public tables.
do $$
begin
  begin alter publication supabase_realtime add table public.rooms; exception when others then null; end;
  begin alter publication supabase_realtime add table public.players; exception when others then null; end;
  begin alter publication supabase_realtime add table public.round_questions; exception when others then null; end;
end $$;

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
  update players set last_seen = now() where id = p_player;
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

create or replace function public.create_room(p_name text, p_avatar jsonb, p_mode text) returns json
language plpgsql security definer set search_path = public as $$
declare v_code text; v_id uuid := gen_random_uuid(); v_token text := replace(gen_random_uuid()::text, '-', '');
begin
  delete from rooms where created_at < now() - interval '1 day';
  v_code := _new_code();
  insert into rooms (code, host_id, mode) values (v_code, v_id, coalesce(p_mode, 'party'));
  insert into players (id, room_code, name, avatar, seat, is_host)
    values (v_id, v_code, left(trim(p_name), 16), p_avatar, 0, true);
  insert into player_secrets values (v_id, v_token);
  return json_build_object('code', v_code, 'player_id', v_id, 'token', v_token);
end $$;

create or replace function public.join_room(p_code text, p_name text, p_avatar jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare r rooms; v_id uuid := gen_random_uuid(); v_token text := replace(gen_random_uuid()::text, '-', ''); v_seat int;
begin
  select * into r from rooms where code = upper(trim(p_code)) for update;
  if not found then raise exception 'No room with that code.'; end if;
  if r.status <> 'lobby' then raise exception 'That game has already started.'; end if;
  if (select count(*) from players where room_code = r.code) >= 8 then raise exception 'That room is full.'; end if;
  select coalesce(max(seat), -1) + 1 into v_seat from players where room_code = r.code;
  insert into players (id, room_code, name, avatar, seat) values (v_id, r.code, left(trim(p_name), 16), p_avatar, v_seat);
  insert into player_secrets values (v_id, v_token);
  return json_build_object('code', r.code, 'player_id', v_id, 'token', v_token);
end $$;

create or replace function public.leave_room(p_player uuid, p_token text) returns void
language plpgsql security definer set search_path = public as $$
declare p players;
begin
  p := _auth(p_player, p_token);
  -- Only lobby players are removed; mid-game leavers just stop answering.
  delete from players where id = p.id and not is_host
    and (select status from rooms where code = p.room_code) = 'lobby';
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

create or replace function public.start_game(p_player uuid, p_token text, p_question_ids text[]) returns void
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
  -- Start as soon as every phone that's still here has locked in.
  if not exists (select 1 from round_questions q2 join players d on d.id = q2.driver_id
                  where q2.room_code = r.code and q2.round = p_round and not q2.locked and _active(d.last_seen)) then
    perform _start_round_play(r.code);
  end if;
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
  -- Reveal as soon as every guesser who's still here has answered.
  if not exists (select 1 from players pl
                  where pl.room_code = r.code and pl.id <> q.driver_id and _active(pl.last_seen)
                    and not exists (select 1 from guesses g where g.room_code = r.code and g.round = p_round
                                      and g.idx = p_idx and g.player_id = pl.id)) then
    perform _reveal_answer(r.code);
  end if;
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
  public._begin_question_or_recap(text, int), public._start_round_play(text), public._reveal_answer(text), public._new_code()
  from public, anon, authenticated;
grant execute on function public.server_now(), public.create_room(text, jsonb, text), public.join_room(text, text, jsonb),
  public.leave_room(uuid, text), public.set_mode(uuid, text, text), public.start_game(uuid, text, text[]),
  public.lock_pick(uuid, text, int, int, int), public.submit_guess(uuid, text, int, int, int), public.tick(text),
  public.my_picks(uuid, text), public.rejoin(uuid, text), public.heartbeat(uuid, text), public.play_again(uuid, text), public.remove_player(uuid, text, uuid)
  to anon, authenticated;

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
