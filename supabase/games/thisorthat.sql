-- This or That. Run after games.sql. Safe to run again, and on a live database.
-- The rules mirror src/games/thisorthat/rules.ts; change both together.
insert into public.games values ('thisorthat', 2, 8) on conflict (id) do nothing;

create or replace function public._thisorthat_round(p_code text, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  update rooms set round = (p_data ->> 'at')::int / 6 + 1 where code = p_code;
  perform _count_from_here(p_code);
  perform _set_step(p_code, 'reveal', (p_data ->> 'at') || ':round', 2500, p_data, '{}');
end $$;

create or replace function public._thisorthat_pick(p_code text, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from secrets where room_code = p_code;
  perform _set_step(p_code, 'pick', (p_data ->> 'at') || ':pick', 5000, p_data || '{"voters": []}');
end $$;

create or replace function public._thisorthat_reveal(p_code text, p_data jsonb, p_result jsonb) returns void
language sql security definer set search_path = public as $$
  select _set_step(p_code, 'answer', (p_data ->> 'at') || ':answer', 5000,
    jsonb_set(p_data, '{results}', (p_data -> 'results') || jsonb_build_array(p_result)), '{}')
$$;

create or replace function public._start_thisorthat(p_code text, p_setup jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if jsonb_typeof(p_setup -> 'pairs') is distinct from 'array' or jsonb_array_length(p_setup -> 'pairs') <> 18
     or exists (select 1 from jsonb_array_elements_text(p_setup -> 'pairs') x
                 where x is null or x !~ '^[a-z0-9]+/[a-zA-Z0-9]+\|[a-z0-9]+/[a-zA-Z0-9]+$') then
    raise exception 'Wrong number of questions.';
  end if;
  perform _thisorthat_round(p_code, jsonb_build_object('pairs', p_setup -> 'pairs', 'at', 0, 'voters', '[]'::jsonb, 'results', '[]'::jsonb));
end $$;

create or replace function public._check_thisorthat(p_code text, p_player uuid, p_move jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  -- SQL null, a missing move, fails the first test too.
  if coalesce(p_move::text !~ '^[0-9]$', true)
     or p_move::text::int > (case when r.phase = 'pick' then 1 else jsonb_array_length(r.data -> 'voters') end) then
    raise exception 'Bad choice.';
  end if;
  return p_move;
end $$;

create or replace function public._next_thisorthat(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms; v_at int; v_picks jsonb; v_guesses jsonb; v_points jsonb; v_n int; v_first int; v_after jsonb;
begin
  select * into r from rooms where code = p_code;
  v_at := (r.data ->> 'at')::int;
  if r.phase = 'reveal' then perform _thisorthat_pick(p_code, r.data); return; end if;

  select coalesce(jsonb_object_agg(player_id, move), '{}'), count(*), count(*) filter (where move = '0')
    into v_picks, v_n, v_first from moves where room_code = p_code and step = v_at || ':pick';

  if r.phase = 'pick' then
    -- Everyone else is gone, so there is nobody left to play with.
    if (select count(*) from players where room_code = p_code and _active(last_seen)) < 2 and v_n < 2 then
      perform _finish_game(p_code);
    -- One pick is no split to guess.
    elsif v_n < 2 then
      perform _thisorthat_reveal(p_code, r.data, jsonb_build_object('picks', v_picks, 'guesses', '{}'::jsonb, 'points', '{}'::jsonb));
    else
      perform _keep(p_code, m.player_id, jsonb_build_object('pick', m.move)) from moves m where m.room_code = p_code and m.step = v_at || ':pick';
      perform _set_step(p_code, 'guess', v_at || ':guess', 8000,
        r.data || jsonb_build_object('voters', (select jsonb_agg(k) from jsonb_object_keys(v_picks) k)));
    end if;
  elsif r.phase = 'guess' then
    select coalesce(jsonb_object_agg(player_id, move), '{}'),
           coalesce(jsonb_object_agg(player_id, _mult(r.round) * case abs(move::text::int - v_first)
             when 0 then 1000 when 1 then case when v_n >= 5 then 300 else 0 end else 0 end), '{}')
      into v_guesses, v_points from moves where room_code = p_code and step = v_at || ':guess';
    perform _add_points(p_code, v_points);
    perform _thisorthat_reveal(p_code, r.data, jsonb_build_object('picks', v_picks, 'guesses', v_guesses, 'points', v_points));
  else
    v_after := r.data || jsonb_build_object('at', v_at + 1);
    if r.phase = 'leaderboard' then perform _thisorthat_round(p_code, v_after);
    elsif v_at + 1 = 18 then perform _finish_game(p_code);
    -- The last round goes straight to the results, so a leaderboard doesn't give the winner away.
    elsif (v_at + 1) % 6 = 0 then perform _set_step(p_code, 'leaderboard', v_at || ':board', 4000, r.data, '{}');
    else perform _thisorthat_pick(p_code, v_after);
    end if;
  end if;
end $$;

revoke execute on function public._thisorthat_round(text, jsonb), public._thisorthat_pick(text, jsonb), public._thisorthat_reveal(text, jsonb, jsonb),
  public._start_thisorthat(text, jsonb), public._check_thisorthat(text, uuid, jsonb), public._next_thisorthat(text)
  from public, anon, authenticated;
