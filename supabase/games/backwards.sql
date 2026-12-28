-- Say It Backwards. Run after games.sql. Safe to run again, and on a live database.
-- The rules mirror src/games/backwards/rules.ts; change both together.
-- Recordings never come here: they stay on the speaker's phone. "typed" keeps under 13s out, who don't record their voice.
insert into public.games values ('backwards', 2, 8, true) on conflict (id) do nothing;

-- Starts turn p_from, or the next one of someone who is still here. Ends the game when it is decided.
create or replace function public._backwards_turn(p_code text, p_data jsonb, p_from int) returns void
language plpgsql security definer set search_path = public as $$
declare v_words jsonb; v_team boolean; v_order uuid[]; v_here uuid[]; v_data jsonb; v_n int; v_at int; v_best int; v_speaker uuid;
begin
  v_words := _hidden(p_code) -> 'words';
  v_team := (p_data ->> 'team')::boolean;
  v_order := array(select x::uuid from jsonb_array_elements_text(p_data -> 'order') with ordinality o(x, n) order by n);
  v_here := array(select id from players where room_code = p_code and _active(last_seen));
  v_n := cardinality(v_order);
  v_data := p_data || jsonb_build_object('word', null,
    'until', case when v_team then coalesce((p_data ->> 'until')::bigint, _ms(now()) + 180000) end);
  delete from secrets where room_code = p_code and player_id is not null;
  -- Nobody left to guess, or nobody to play against.
  if (select count(*) from unnest(v_order) x where x = any (v_here)) < 2 or not (v_team or (p_data ->> 'guesser')::uuid = any (v_here)) then
    perform _finish_game(p_code);
    return;
  end if;
  for v_at in p_from .. jsonb_array_length(v_words) - 1 loop
    if v_team then
      exit when _ms(now()) >= (v_data ->> 'until')::bigint;
    elsif v_at % v_n = 0 then
      -- A lap is finished before anyone wins, and a tie takes one more.
      select max(score) into v_best from players where room_code = p_code;
      exit when v_best >= (v_data ->> 'target')::int and (select count(*) from players where room_code = p_code and score = v_best) = 1;
    end if;
    v_speaker := v_order[v_at % v_n + 1];
    continue when not v_speaker = any (v_here);
    perform _keep(p_code, v_speaker, jsonb_build_object('word', v_words -> v_at));
    perform _set_step(p_code, 'ready', v_at || ':ready', 45000, v_data || jsonb_build_object('at', v_at, 'speaker', v_speaker,
      'guesser', case when v_team then to_jsonb(v_order[(v_at + 1) % 2 + 1]) else v_data -> 'guesser' end), array[v_speaker]);
    return;
  end loop;
  perform _finish_game(p_code);
end $$;

create or replace function public._backwards_answer(p_code text, p_data jsonb, p_got boolean, p_said boolean) returns void
language plpgsql security definer set search_path = public as $$
declare v_word jsonb := _hidden(p_code) -> 'words' -> (p_data ->> 'at')::int;
begin
  perform _add_points(p_code, case when not p_got then '{}'::jsonb
    when (p_data ->> 'team')::boolean then (select jsonb_object_agg(x, 1) from jsonb_array_elements_text(p_data -> 'order') x)
    else jsonb_build_object(p_data ->> 'speaker', 1) end);
  perform _set_step(p_code, 'answer', (p_data ->> 'at') || ':answer', 8000, p_data || jsonb_build_object('word', v_word, 'turns',
    (p_data -> 'turns') || jsonb_build_array(jsonb_build_object('speaker', p_data -> 'speaker', 'word', v_word, 'got', p_got, 'said', p_said))), '{}');
end $$;

create or replace function public._start_backwards(p_code text, p_setup jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_ids uuid[]; v_team boolean; v_guesser uuid; v_data jsonb;
begin
  if jsonb_typeof(p_setup -> 'words') is distinct from 'array' or jsonb_array_length(p_setup -> 'words') not between 4 and 70
     or exists (select 1 from jsonb_array_elements(p_setup -> 'words') x where jsonb_typeof(x) <> 'string' or x #>> '{}' !~ '^[A-Za-z ]{2,40}$') then
    raise exception 'Wrong number of questions.';
  end if;
  v_ids := array(select id from players where room_code = p_code order by seat);
  v_team := cardinality(v_ids) = 2;
  -- Whoever the host's phone suggested, or the last to join.
  select id into v_guesser from players where room_code = p_code and id::text = p_setup ->> 'guesser';
  v_guesser := coalesce(v_guesser, v_ids[cardinality(v_ids)]);
  v_data := jsonb_build_object('team', v_team, 'target', case when not v_team then 3 end, 'at', 0,
    'order', case when v_team then to_jsonb(v_ids) else '[]'::jsonb end,
    'speaker', null, 'guesser', v_guesser, 'until', null, 'word', null, 'turns', '[]'::jsonb);
  perform _keep(p_code, null, jsonb_build_object('words', p_setup -> 'words'));
  if v_team then perform _backwards_turn(p_code, v_data, 0);
  else perform _set_step(p_code, 'choose', 'choose', 30000, v_data, array[(select host_id from rooms where code = p_code)]);
  end if;
end $$;

create or replace function public._check_backwards(p_code text, p_player uuid, p_move jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_phase text;
begin
  select phase into v_phase from rooms where code = p_code;
  if v_phase = 'choose' then
    if not exists (select 1 from players where room_code = p_code and id::text = p_move ->> 'guesser')
       or coalesce(p_move -> 'target' not in ('3'::jsonb, '5'::jsonb), true) then
      raise exception 'Bad choice.';
    end if;
    return jsonb_build_object('guesser', p_move -> 'guesser', 'target', p_move -> 'target');
  end if;
  -- The rest are a yes or a no: ready or skipping the turn, said it or not, and had it or not. SQL null, a missing move, fails too.
  if coalesce(jsonb_typeof(p_move) <> 'boolean', true) or (p_move = 'false'::jsonb and v_phase = 'guess') then
    raise exception 'Bad choice.';
  end if;
  return p_move;
end $$;

create or replace function public._next_backwards(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms; v_move jsonb; v_yes boolean; v_at text;
begin
  select * into r from rooms where code = p_code;
  v_at := r.data ->> 'at';
  select move into v_move from moves where room_code = p_code and step = r.step limit 1;
  v_yes := coalesce(v_move = 'true'::jsonb, false);
  if r.phase = 'choose' then
    r.data := r.data || coalesce(v_move, '{}');
    perform _backwards_turn(p_code, r.data || jsonb_build_object('order',
      (select jsonb_agg(id order by seat) from players where room_code = p_code and id::text <> r.data ->> 'guesser')), 0);
  elsif r.phase in ('ready', 'speak') and not v_yes then
    perform _backwards_answer(p_code, r.data, false, false);
  elsif r.phase = 'ready' then
    perform _set_step(p_code, 'speak', v_at || ':speak', 60000, r.data, array[(r.data ->> 'speaker')::uuid]);
  elsif r.phase = 'speak' then
    perform _set_step(p_code, 'guess', v_at || ':guess', 15000, r.data, array[(r.data ->> 'guesser')::uuid]);
  elsif r.phase = 'guess' then
    perform _set_step(p_code, 'judge', v_at || ':judge', 20000,
      r.data || jsonb_build_object('word', _hidden(p_code) -> 'words' -> v_at::int), array[(r.data ->> 'guesser')::uuid]);
  elsif r.phase = 'judge' then
    perform _backwards_answer(p_code, r.data, v_yes, true);
  else
    perform _backwards_turn(p_code, r.data, v_at::int + 1);
  end if;
end $$;

revoke execute on function public._backwards_turn(text, jsonb, int), public._backwards_answer(text, jsonb, boolean, boolean),
  public._start_backwards(text, jsonb), public._check_backwards(text, uuid, jsonb), public._next_backwards(text)
  from public, anon, authenticated;
