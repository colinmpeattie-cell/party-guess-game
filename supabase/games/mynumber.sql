-- What's My Number. Run after games.sql. Safe to run again, and on a live database.
-- The rules mirror src/games/mynumber/rules.ts; change both together.
insert into public.games values ('mynumber', 2, 8) on conflict (id) do nothing;

create or replace function public._mynumber_turn(p_code text, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_data jsonb := p_data; v_at int; v_n int; v_who uuid;
begin
  delete from secrets where room_code = p_code and player_id is not null;
  select count(*) into v_n from players where room_code = p_code;
  loop
    v_at := (v_data ->> 'at')::int;
    -- Everyone else is gone, so there is nobody left to ask.
    if v_at >= jsonb_array_length(v_data -> 'turns')
       or (select count(*) from players where room_code = p_code and _active(last_seen)) < 2 then
      update rooms set data = v_data where code = p_code;
      perform _finish_game(p_code);
      return;
    end if;
    if v_at % v_n = 0 then
      update rooms set round = v_at / v_n + 1 where code = p_code;
      perform _count_from_here(p_code);
    end if;
    v_who := (v_data -> 'turns' ->> v_at)::uuid;
    exit when exists (select 1 from players where id = v_who and _active(last_seen));
    -- Whoever is gone when their turn comes is passed over, as if they didn't guess.
    perform _add_points(p_code, jsonb_build_object(v_who, 50));
    v_data := v_data || jsonb_build_object('at', v_at + 1,
      'results', (v_data -> 'results') || jsonb_build_array(jsonb_build_object('number', _hidden(p_code) -> 'numbers' -> v_at, 'guess', null, 'off', 50)));
  end loop;
  perform _set_step(p_code, 'ready', v_at || ':ready', 30000, v_data, array[v_who]);
end $$;

create or replace function public._start_mynumber(p_code text, p_setup jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_ids uuid[]; v_n int; v_total int; v_spin int;
begin
  if coalesce((p_setup -> 'spin')::text !~ '^[0-9]{1,4}$', true) then raise exception 'Bad choice.'; end if;
  v_spin := (p_setup ->> 'spin')::int;
  select array_agg(id order by seat), count(*) into v_ids, v_n from players where room_code = p_code;
  v_total := v_n * case when v_n = 2 then 3 when v_n <= 4 then 2 else 1 end;
  -- Drawn here, so no phone knows a number early.
  perform _keep(p_code, null, jsonb_build_object('numbers',
    (select jsonb_agg(x) from (select x from generate_series(1, 100) x order by random() limit v_total) d)));
  perform _mynumber_turn(p_code, jsonb_build_object('at', 0, 'results', '[]'::jsonb,
    'turns', (select jsonb_agg(v_ids[(i + v_spin) % v_n + 1] order by i) from generate_series(0, v_total - 1) i)));
end $$;

create or replace function public._check_mynumber(p_code text, p_player uuid, p_move jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(p_move::text !~ (case when (select phase from rooms where code = p_code) = 'guess' then '^([1-9][0-9]?|100)$' else '^true$' end), true) then
    raise exception 'Bad choice.';
  end if;
  return p_move;
end $$;

create or replace function public._next_mynumber(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms; v_at int; v_who uuid; v_number int; v_guess int; v_off int; v_after jsonb;
begin
  select * into r from rooms where code = p_code;
  v_at := (r.data ->> 'at')::int;
  v_who := (r.data -> 'turns' ->> v_at)::uuid;
  v_number := (_hidden(p_code) -> 'numbers' ->> v_at)::int;
  if r.phase = 'ready' and exists (select 1 from moves where room_code = p_code and step = r.step) then
    perform _keep(p_code, id, jsonb_build_object('number', v_number)) from players where room_code = p_code;
    perform _set_step(p_code, 'ask', v_at || ':ask', 63000, r.data, array[v_who]);
  elsif r.phase = 'ask' then
    delete from secrets where room_code = p_code and player_id is not null;
    perform _set_step(p_code, 'guess', v_at || ':guess', 15000, r.data, array[v_who]);
  elsif r.phase in ('ready', 'guess') then
    select move::text::int into v_guess from moves where room_code = p_code and step = v_at || ':guess' and player_id = v_who;
    v_off := coalesce(abs(v_guess - v_number), 50);
    perform _add_points(p_code, jsonb_build_object(v_who, 100 - v_off));
    perform _set_step(p_code, 'answer', v_at || ':answer', 7000, jsonb_set(r.data, '{results}',
      (r.data -> 'results') || jsonb_build_array(jsonb_build_object('number', v_number, 'guess', v_guess, 'off', v_off))), '{}');
  else
    v_after := r.data || jsonb_build_object('at', v_at + 1);
    if r.phase = 'answer' and v_at + 1 = jsonb_array_length(r.data -> 'turns') then perform _finish_game(p_code);
    elsif r.phase = 'answer' and (v_at + 1) % (select count(*) from players where room_code = p_code) = 0 then
      perform _set_step(p_code, 'leaderboard', v_at || ':board', 4000, r.data, '{}');
    else perform _mynumber_turn(p_code, v_after);
    end if;
  end if;
end $$;

revoke execute on function public._mynumber_turn(text, jsonb), public._start_mynumber(text, jsonb),
  public._check_mynumber(text, uuid, jsonb), public._next_mynumber(text)
  from public, anon, authenticated;
