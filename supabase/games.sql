-- What every game after the original shares: which game a room plays, and rooms that go from step to
-- step, where the players a step waits for make one secret move each. Mirrors src/game/play.ts.
-- Run it after schema.sql (or, on the live database, after update_2026_12_25.sql), then run each file in supabase/games/. All of it is safe to run again,
-- and safe on a live database: it adds things and keeps every room.
--
-- Each game is a row in public.games plus three functions named after its id:
--   _start_<id>(code, setup)          sets the first step
--   _check_<id>(code, player, move)   returns the move as it is kept, or raises an error
--   _next_<id>(code)                  everyone has moved or time is up: sets the next step or finishes
-- Give them "security definer set search_path = public" and revoke them from public, anon and authenticated.

create table if not exists public.games (
  id text primary key check (id ~ '^[a-z0-9]+$'),
  min_players int not null,
  max_players int not null,
  -- Players type words in it, so rooms with someone under 13 don't get it.
  typed boolean not null default false,
  -- Runs on the original's functions (start_game, lock_pick, submit_guess) instead of the three above.
  questions boolean not null default false
);
insert into public.games values ('4cast', 2, 8, false, true) on conflict (id) do nothing;

alter table public.rooms add column if not exists game text not null default '4cast' references public.games (id);
alter table public.rooms add column if not exists step text;
-- Who the step waits for. Null means everyone, empty means nobody.
alter table public.rooms add column if not exists movers uuid[];
-- The step ends after this many moves. Null means once everyone it waits for has moved.
alter table public.rooms add column if not exists need int;
-- What the game shows everyone. Never put a secret in here before its reveal.
alter table public.rooms add column if not exists data jsonb;
-- Each game names its own phases.
alter table public.rooms drop constraint if exists rooms_phase_check;

create table if not exists public.moves (
  room_code text not null references public.rooms (code) on delete cascade,
  step text not null,
  player_id uuid not null references public.players (id) on delete cascade,
  move jsonb not null,
  primary key (room_code, step, player_id)
);
create index if not exists moves_player on public.moves (player_id);

-- What only the server knows, such as words nobody has guessed yet (player_id is null), and what only one player may see.
create table if not exists public.secrets (
  room_code text not null references public.rooms (code) on delete cascade,
  player_id uuid references public.players (id) on delete cascade,
  data jsonb not null,
  unique nulls not distinct (room_code, player_id)
);
create index if not exists secrets_player on public.secrets (player_id);

alter table public.games enable row level security;
alter table public.moves enable row level security;
alter table public.secrets enable row level security;
revoke all on public.games, public.moves, public.secrets from anon, authenticated;

-- ── Helpers for the games ─────────────────────────────────────────
create or replace function public._set_step(p_code text, p_phase text, p_step text, p_ms int, p_data jsonb, p_movers uuid[] default null, p_need int default null) returns void
language sql security definer set search_path = public as $$
  update rooms set status = 'playing', phase = p_phase, step = p_step, data = p_data, movers = p_movers, need = p_need,
    phase_started_at = now(), phase_ends_at = now() + make_interval(secs => p_ms / 1000.0)
  where code = p_code
$$;

-- Keeps something for one player's eyes, or with null for the server's own.
create or replace function public._keep(p_code text, p_player uuid, p_data jsonb) returns void
language sql security definer set search_path = public as $$
  insert into secrets values (p_code, p_player, p_data) on conflict (room_code, player_id) do update set data = excluded.data
$$;

create or replace function public._hidden(p_code text) returns jsonb
language sql stable security definer set search_path = public as $$ select data from secrets where room_code = p_code and player_id is null $$;

create or replace function public._finish_game(p_code text) returns void
language sql security definer set search_path = public as $$
  update rooms set status = 'finished', phase = null, step = null, movers = null, need = null where code = p_code
$$;

-- p_points is {"player id": points}. Someone who gets none loses their streak.
create or replace function public._add_points(p_code text, p_points jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  update players set
    last_delta = last_delta + coalesce((p_points ->> id::text)::int, 0),
    score = score + coalesce((p_points ->> id::text)::int, 0),
    streak = case when coalesce((p_points ->> id::text)::int, 0) > 0 then streak + 1 else 0 end
   where room_code = p_code;
  update players pl set rank = 1 + (select count(*) from players o where o.room_code = p_code and o.score > pl.score)
   where pl.room_code = p_code;
end $$;

-- The next leaderboard shows what each player gained, and how they moved, since this was called.
create or replace function public._count_from_here(p_code text) returns void
language sql security definer set search_path = public as $$
  update players set prev_rank = rank, last_delta = 0 where room_code = p_code
$$;

-- ── Called by the app ─────────────────────────────────────────────
create or replace function public.set_game(p_player uuid, p_token text, p_game text) returns void
language plpgsql security definer set search_path = public as $$
declare p players; g games;
begin
  p := _auth(p_player, p_token);
  if not p.is_host then raise exception 'Only the host can change the game.'; end if;
  select * into g from games where id = p_game;
  if not found then raise exception 'That game is not ready yet.'; end if;
  if g.typed and (select built_in from rooms where code = p.room_code) then raise exception 'This room plays only our own decks.'; end if;
  update rooms set game = p_game where code = p.room_code and status = 'lobby';
end $$;

create or replace function public.start_play(p_player uuid, p_token text, p_setup jsonb, p_ad_free boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare p players; r rooms; g games; v_n int;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code for update;
  if not p.is_host then raise exception 'Only the host can start.'; end if;
  if r.status <> 'lobby' then raise exception 'The game has already started.'; end if;
  select * into g from games where id = r.game;
  if g.questions or p_setup is null or octet_length(p_setup::text) > 20000 then raise exception 'That game is not ready yet.'; end if;
  if g.typed and r.built_in then raise exception 'This room plays only our own decks.'; end if;
  -- The host's phone picks only what suits everyone once it knows someone is under 13. Give it time to hear.
  if r.built_in and exists (select 1 from players where room_code = r.code and joined_at > now() - interval '3 seconds') then
    raise exception 'Someone just joined. Try again in a moment.';
  end if;
  -- Phones that left the lobby without tapping Leave don't get a seat.
  delete from players where room_code = r.code and not is_host and not _active(last_seen);
  select count(*) into v_n from players where room_code = r.code;
  if v_n < g.min_players then raise exception 'You need at least % players.', g.min_players; end if;
  if v_n > g.max_players then raise exception 'Too many players for this mode.'; end if;
  update rooms set ad_free = coalesce(p_ad_free, false), round = 1, mode = case when v_n = 2 then 'duos' else 'party' end where code = r.code;
  -- The name comes from public.games, never from the phone.
  execute format('select public.%I($1, $2)', '_start_' || r.game) using r.code, p_setup;
end $$;

create or replace function public.make_move(p_player uuid, p_token text, p_step text, p_move jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare p players; r rooms; v_move jsonb;
begin
  p := _auth(p_player, p_token);
  select * into r from rooms where code = p.room_code for update;
  if r.status <> 'playing' or r.step is distinct from p_step or r.step is null then raise exception 'Too late for that one.'; end if;
  if now() > r.phase_ends_at + interval '500 milliseconds' then raise exception 'Time is up.'; end if;
  if r.movers is not null and not p.id = any (r.movers) then raise exception 'It is not your turn.'; end if;
  if exists (select 1 from moves where room_code = r.code and step = p_step and player_id = p.id) then raise exception 'Already locked.'; end if;
  if octet_length(p_move::text) > 4000 then raise exception 'Bad choice.'; end if;
  execute format('select public.%I($1, $2, $3)', '_check_' || r.game) into v_move using r.code, p.id, p_move;
  if v_move is null then raise exception 'Bad choice.'; end if;
  insert into moves values (r.code, p_step, p.id, v_move);
  perform _move_on(r.code);
end $$;

-- Tells the phones that someone moved, but not what they did.
drop trigger if exists room_changed on public.moves;
create trigger room_changed after insert on public.moves for each row execute function public._room_changed();

-- ── Functions of the original game that now know about the others ─

-- Stops start_game in a room that has just been switched to a game that goes by steps.
create or replace function public._begin_selection(p_code text, p_round int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (select g.questions from rooms r join games g on g.id = r.game where r.code = p_code) then raise exception 'That game is not ready yet.'; end if;
  update rooms set round = p_round, q_index = -1 where code = p_code;
  perform _set_phase(p_code, 'selecting', null, 60000);
end $$;

-- Goes on as soon as everyone it waits for, and who is still here, is done. Called after a move, and when someone leaves.
-- This takes the place of the one in schema.sql: run that file, or update_2026_12_25.sql, before this one.
create or replace function public._move_on(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  if r.step is not null then
    -- A step that waits for nobody runs its full time.
    if r.movers = '{}' then return; end if;
    if (select count(*) from moves where room_code = r.code and step = r.step) >= r.need or not exists (select 1 from players pl
                    where pl.room_code = r.code and _active(pl.last_seen) and (r.movers is null or pl.id = any (r.movers))
                      and not exists (select 1 from moves m where m.room_code = r.code and m.step = r.step and m.player_id = pl.id)) then
      execute format('select public.%I($1)', '_next_' || r.game) using r.code;
    end if;
  elsif r.status = 'selecting' then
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
  delete from moves where room_code = r.code;
  delete from secrets where room_code = r.code;
  update players set score = 0, streak = 0, last_delta = 0, prev_rank = 1, rank = 1 where room_code = r.code;
  update rooms set status = 'lobby', round = 0, q_index = -1, phase = null, step = null, movers = null, need = null, data = null,
    phase_started_at = null, phase_ends_at = null, created_at = now() where code = r.code;
end $$;

-- Everything a phone shows about its own room. Unlike _auth, it doesn't count as checking in.
create or replace function public.room_state(p_player uuid, p_token text) returns json
language plpgsql stable security definer set search_path = public as $$
declare r rooms;
begin
  select o.* into r from players p join player_secrets s on s.player_id = p.id join rooms o on o.code = p.room_code
   where p.id = p_player and s.token = p_token;
  if not found then raise exception 'You are not in this game.'; end if;
  return json_build_object(
    'room', row_to_json(r),
    'players', (select coalesce(json_agg(p order by p.seat), '[]'::json) from players p where p.room_code = r.code),
    'questions', (select coalesce(json_agg(q order by q.round, q.idx), '[]'::json) from round_questions q where q.room_code = r.code),
    'done', (select coalesce(json_agg(m.player_id), '[]'::json) from moves m where m.room_code = r.code and m.step = r.step),
    'my_move', (select m.move from moves m where m.room_code = r.code and m.step = r.step and m.player_id = p_player),
    'mine', (select x.data from secrets x where x.room_code = r.code and x.player_id = p_player));
end $$;

-- Any phone may call tick; it advances one step only once the phase has run out.
create or replace function public.tick(p_code text) returns bigint
language plpgsql security definer set search_path = public as $$
declare r rooms; v_grace interval; v_steps boolean;
begin
  select * into r from rooms where code = p_code for update;
  if not found or r.status in ('lobby', 'finished') then return _ms(now()); end if;
  v_steps := not (select questions from games where id = r.game);
  v_grace := case when v_steps then case when r.movers = '{}' then interval '0' else interval '500 milliseconds' end
    when r.status = 'selecting' or r.phase = 'guess' then interval '500 milliseconds' else interval '0' end;
  if now() < r.phase_ends_at + v_grace then return _ms(now()); end if;

  if v_steps then
    execute format('select public.%I($1)', '_next_' || r.game) using r.code;
  elsif r.status = 'selecting' then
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

-- Only what the app calls is open to it.
revoke execute on function public._set_step(text, text, text, int, jsonb, uuid[], int), public._keep(text, uuid, jsonb), public._hidden(text), public._finish_game(text), public._add_points(text, jsonb), public._count_from_here(text), public._move_on(text)
  from public, anon, authenticated;
grant execute on function public.set_game(uuid, text, text), public.start_play(uuid, text, jsonb, boolean),
  public.make_move(uuid, text, text, jsonb), public.play_again(uuid, text), public.room_state(uuid, text), public.tick(text) to anon, authenticated;
