-- Blind Ranking. Run after games.sql. Safe to run again, and on a live database.
-- The rules mirror src/games/blindranking/rules.ts; change both together.
insert into public.games values ('blindranking', 2, 8) on conflict (id) do nothing;

-- The pictures still to come are kept with _keep(code, null): no phone gets one before its turn.
create or replace function public._blindranking_topic(p_code text, p_at int, p_results jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from secrets where room_code = p_code and player_id is not null;
  update rooms set round = p_at + 1 where code = p_code;
  perform _count_from_here(p_code);
  perform _set_step(p_code, 'reveal', p_at || ':topic', 2500, jsonb_build_object('at', p_at,
    'topic', split_part(_hidden(p_code) -> 'topics' -> p_at ->> 0, '/', 1), 'shown', '[]'::jsonb, 'lists', '{}'::jsonb, 'results', p_results), '{}');
end $$;

create or replace function public._blindranking_place(p_code text, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_at int := (p_data ->> 'at')::int; v_n int := jsonb_array_length(p_data -> 'shown');
begin
  perform _set_step(p_code, 'place', v_at || ':' || v_n || ':place', 10000,
    jsonb_set(p_data, '{shown}', (p_data -> 'shown') || jsonb_build_array(_hidden(p_code) -> 'topics' -> v_at -> v_n)));
end $$;

create or replace function public._blindranking_reveal(p_code text, p_data jsonb, p_lists jsonb, p_votes jsonb, p_points jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform _add_points(p_code, p_points);
  perform _set_step(p_code, 'answer', (p_data ->> 'at') || ':answer', 7000, p_data || jsonb_build_object('lists', p_lists, 'results',
    (p_data -> 'results') || jsonb_build_array(jsonb_build_object('items', p_data -> 'shown', 'lists', p_lists, 'votes', p_votes, 'points', p_points))), '{}');
end $$;

create or replace function public._start_blindranking(p_code text, p_setup jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_topic jsonb;
begin
  if jsonb_typeof(p_setup -> 'topics') is distinct from 'array' or jsonb_array_length(p_setup -> 'topics') <> 3 then
    raise exception 'Wrong number of questions.';
  end if;
  for v_topic in select * from jsonb_array_elements(p_setup -> 'topics') loop
    if jsonb_typeof(v_topic) <> 'array' or jsonb_array_length(v_topic) <> 5
       or (select count(distinct x) from jsonb_array_elements_text(v_topic) x where x ~ '^[a-z0-9]+/[a-zA-Z0-9]+$') <> 5 then
      raise exception 'Wrong number of questions.';
    end if;
  end loop;
  perform _keep(p_code, null, jsonb_build_object('topics', p_setup -> 'topics'));
  perform _blindranking_topic(p_code, 0, '[]');
end $$;

create or replace function public._check_blindranking(p_code text, p_player uuid, p_move jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r rooms; v_list jsonb; v_ok boolean;
begin
  select * into r from rooms where code = p_code;
  if r.phase = 'place' then
    select data -> 'list' into v_list from secrets where room_code = p_code and player_id = p_player;
    -- An open place holds null. Nobody has a list before the first picture is placed.
    v_ok := p_move::text ~ '^[0-4]$' and (v_list is null or v_list -> p_move::text::int = 'null');
  else
    v_ok := jsonb_typeof(p_move) = 'string' and p_move #>> '{}' <> p_player::text and (r.data -> 'lists') ? (p_move #>> '{}');
  end if;
  if not coalesce(v_ok, false) then raise exception 'Bad choice.'; end if;
  return p_move;
end $$;

create or replace function public._next_blindranking(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms; p record; v_n int; v_list jsonb; v_place int; v_lists jsonb; v_same int; v_votes jsonb; v_points jsonb;
begin
  select * into r from rooms where code = p_code;
  if r.phase = 'reveal' then perform _blindranking_place(p_code, r.data); return; end if;

  if r.phase = 'place' then
    -- Everyone else is gone, so there is nobody left to play with.
    if (select count(*) from players where room_code = p_code and _active(last_seen)) < 2
       and (select count(*) from moves where room_code = p_code and step = r.step) < 2 then
      perform _finish_game(p_code);
      return;
    end if;
    v_n := jsonb_array_length(r.data -> 'shown');
    for p in select pl.id, m.move, s.data from players pl
               left join moves m on m.room_code = p_code and m.step = r.step and m.player_id = pl.id
               left join secrets s on s.room_code = p_code and s.player_id = pl.id
              where pl.room_code = p_code loop
      v_list := coalesce(p.data -> 'list', '[null, null, null, null, null]');
      -- Out of time: it goes into the lowest place still open.
      v_place := coalesce(p.move::text::int, (select max(i) - 1 from jsonb_array_elements(v_list) with ordinality x(v, i) where v = 'null'));
      perform _keep(p_code, p.id, jsonb_build_object('list', jsonb_set(v_list, array[v_place::text], to_jsonb(v_n - 1)),
        'played', coalesce((p.data ->> 'played')::boolean, false) or p.move is not null));
    end loop;
    if v_n < 5 then perform _blindranking_place(p_code, r.data); return; end if;

    select coalesce(jsonb_object_agg(player_id, data -> 'list'), '{}') into v_lists
      from secrets where room_code = p_code and player_id is not null and (data ->> 'played')::boolean;
    select count(*) into v_n from jsonb_object_keys(v_lists);
    if r.mode = 'duos' then
      -- A team: a point each for every place where both have the same picture.
      select count(*) into v_same from generate_series(0, 4) i
       where v_n = 2 and (select count(distinct l.value -> i) from jsonb_each(v_lists) l) = 1;
      select jsonb_object_agg(id, v_same) into v_points from players where room_code = p_code;
      perform _blindranking_reveal(p_code, r.data, v_lists, '{}', v_points);
    -- One list has nothing to win against.
    elsif v_n < 2 then
      perform _blindranking_reveal(p_code, r.data, v_lists, '{}', '{}');
    else
      perform _set_step(p_code, 'vote', (r.data ->> 'at') || ':vote', 20000, jsonb_set(r.data, '{lists}', v_lists));
    end if;
  elsif r.phase = 'vote' then
    select coalesce(jsonb_object_agg(player_id, move), '{}') into v_votes from moves where room_code = p_code and step = r.step;
    select coalesce(jsonb_object_agg(who, n), '{}') into v_points
      from (select v.value as who, count(*) as n from jsonb_each_text(v_votes) v group by v.value) x;
    perform _blindranking_reveal(p_code, r.data, r.data -> 'lists', v_votes, v_points);
  else
    if r.phase = 'answer' and r.round = 3 then perform _finish_game(p_code);
    -- A team has no leaderboard, and the last topic goes straight to the results.
    elsif r.phase = 'leaderboard' or r.mode = 'duos' then perform _blindranking_topic(p_code, r.round, r.data -> 'results');
    else perform _set_step(p_code, 'leaderboard', (r.data ->> 'at') || ':board', 4000, r.data, '{}');
    end if;
  end if;
end $$;

revoke execute on function public._blindranking_topic(text, int, jsonb), public._blindranking_place(text, jsonb), public._blindranking_reveal(text, jsonb, jsonb, jsonb, jsonb),
  public._start_blindranking(text, jsonb), public._check_blindranking(text, uuid, jsonb), public._next_blindranking(text)
  from public, anon, authenticated;
