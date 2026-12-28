-- Say the Same Word. Run after games.sql and photo_decks.sql. Safe to run again, and on a live database.
-- The rules mirror src/games/sameword/rules.ts; change both together.
insert into public.games values ('sameword', 2, 8, true) on conflict (id) do nothing;

-- Two words match if these are the same: capitals, accents, spaces, hyphens and a last "s" don't count.
create or replace function public._sameword_key(p_word text) returns text
language sql immutable set search_path = public as $$
  select regexp_replace(regexp_replace(regexp_replace(normalize(replace(lower(p_word collate "und-x-icu"), 'ß', 'ss'), NFD),
    '[\u0300-\u036f]', '', 'g'), '[\s\u200b-\u200f\ufe0f\u2010-\u2015''’‘.,!?"“”&_/()-]', '', 'g'), '(.)s$', '\1')
$$;

-- Partners for a round: straight across a circle, with one in the middle if the number is even. One more turn gives new partners.
create or replace function public._sameword_groups(p_ids uuid[], p_turn int) returns jsonb
language plpgsql immutable set search_path = public as $$
declare n int := cardinality(p_ids); m int; r int; k int; g jsonb := '[]';
begin
  if n < 4 then return jsonb_build_array(to_jsonb(p_ids)); end if;
  m := case when n % 2 = 1 then n else n - 1 end;
  r := p_turn % m;
  -- SQL lists count from 1.
  for k in 1 .. (m - 1) / 2 loop
    g := g || jsonb_build_array(jsonb_build_array(p_ids[(r + k) % m + 1], p_ids[(r - k + m) % m + 1])
      || case when k = 1 and n % 2 = 1 then jsonb_build_array(p_ids[r + 1]) else '[]' end);
  end loop;
  if n % 2 = 0 then g := g || jsonb_build_array(jsonb_build_array(p_ids[r + 1], p_ids[n])); end if;
  return g;
end $$;

create or replace function public._sameword_round(p_code text, p_turn int, p_rounds jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_ids uuid[]; v_round int := jsonb_array_length(p_rounds) + 1; v_groups jsonb;
begin
  v_ids := array(select id from players where room_code = p_code and _active(last_seen) order by seat);
  if cardinality(v_ids) < 2 then perform _finish_game(p_code); return; end if;
  v_groups := _sameword_groups(v_ids, p_turn + v_round - 1);
  update rooms set round = v_round where code = p_code;
  perform _count_from_here(p_code);
  delete from secrets where room_code = p_code;
  perform _keep(p_code, null, jsonb_build_object('tries', (select jsonb_agg('[]'::jsonb) from jsonb_array_elements(v_groups))));
  perform _set_step(p_code, 'reveal', v_round || ':round', 3500, jsonb_build_object('turn', p_turn, 'groups', v_groups, 'try', 0,
    'solved', (select jsonb_agg('null'::jsonb) from jsonb_array_elements(v_groups)), 'rounds', p_rounds), '{}');
end $$;

create or replace function public._sameword_end(p_code text, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_rounds jsonb; v_points jsonb;
begin
  select jsonb_object_agg(id, case when x.at is null then 0 when x.at = 1 then 15 else 12 - x.at end) into v_points
    from (select g, (p_data -> 'solved' ->> (i - 1)::int)::int as at from jsonb_array_elements(p_data -> 'groups') with ordinality as e(g, i)) x,
         jsonb_array_elements_text(x.g) id;
  perform _add_points(p_code, v_points);
  v_rounds := (p_data -> 'rounds') || jsonb_build_array(jsonb_build_object('groups', p_data -> 'groups', 'solved', p_data -> 'solved', 'tries', _hidden(p_code) -> 'tries'));
  perform _set_step(p_code, 'answer', jsonb_array_length(v_rounds) || ':end', 6000 + 2000 * jsonb_array_length(p_data -> 'groups'),
    p_data || jsonb_build_object('rounds', v_rounds), '{}');
end $$;

-- The next try, for the groups that haven't matched and still have two people.
create or replace function public._sameword_type(p_code text, p_data jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_movers uuid[]; v_try int := (p_data ->> 'try')::int + 1;
begin
  v_movers := array(select m::uuid from jsonb_array_elements(p_data -> 'groups') with ordinality as e(g, i), jsonb_array_elements_text(g) m
    where p_data -> 'solved' ->> (i - 1)::int is null
      and (select count(*) from players where room_code = p_code and _active(last_seen) and g ? id::text) > 1);
  if v_try > 10 or cardinality(v_movers) = 0 then perform _sameword_end(p_code, p_data); return; end if;
  perform _set_step(p_code, 'type', split_part((select step from rooms where code = p_code), ':', 1) || ':' || v_try || ':type', 20000,
    p_data || jsonb_build_object('try', v_try), v_movers);
end $$;

create or replace function public._sameword_show(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare
  r rooms; v_said jsonb; v_here uuid[]; v_tries jsonb; v_solved jsonb; v_group jsonb; v_words jsonb; v_late jsonb;
  v_n int; v_keys int; v_missing int; v_all boolean; v_any boolean := false; i int;
begin
  select * into r from rooms where code = p_code;
  select coalesce(jsonb_object_agg(player_id, move), '{}') into v_said from moves where room_code = p_code and step = r.step;
  v_here := array(select id from players where room_code = p_code and _active(last_seen));
  if cardinality(v_here) < 2 and (select count(*) from jsonb_object_keys(v_said)) < 2 then perform _finish_game(p_code); return; end if;
  v_tries := _hidden(p_code) -> 'tries';
  v_solved := r.data -> 'solved';
  for i in 0 .. jsonb_array_length(r.data -> 'groups') - 1 loop
    v_group := r.data -> 'groups' -> i;
    continue when not (v_group ->> 0)::uuid = any (r.movers);
    -- Someone who left isn't waited for, as long as two are still in it.
    select coalesce(jsonb_object_agg(id, v_said -> id) filter (where v_said ? id), '{}'), coalesce(jsonb_agg(id) filter (where not v_said ? id), '[]'),
           count(*) filter (where v_said ? id), count(distinct _sameword_key(v_said ->> id)), count(*) filter (where not v_said ? id and id::uuid = any (v_here))
      into v_words, v_late, v_n, v_keys, v_missing from jsonb_array_elements_text(v_group) id;
    v_all := v_n > 1 and v_missing = 0;
    v_any := v_any or v_all;
    v_tries := jsonb_set(v_tries, array[i::text], (v_tries -> i) || jsonb_build_array(jsonb_build_object('words', case when v_all then v_words else '{}' end, 'late', v_late)));
    if v_all and v_keys = 1 then v_solved := jsonb_set(v_solved, array[i::text], r.data -> 'try'); end if;
  end loop;
  perform _keep(p_code, null, jsonb_build_object('tries', v_tries));
  perform _keep(p_code, m::uuid, jsonb_build_object('tries', v_tries -> (e.i - 1)::int))
    from jsonb_array_elements(r.data -> 'groups') with ordinality as e(g, i), jsonb_array_elements_text(g) m;
  perform _set_step(p_code, 'show', r.round || ':' || (r.data ->> 'try') || ':show', case when v_any then 5000 else 2500 end,
    r.data || jsonb_build_object('solved', v_solved), '{}');
end $$;

create or replace function public._start_sameword(p_code text, p_setup jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(p_setup ->> 'turn' !~ '^[0-9]{1,3}$', true) then raise exception 'That game is not ready yet.'; end if;
  perform _sameword_round(p_code, (p_setup ->> 'turn')::int, '[]');
end $$;

create or replace function public._check_sameword(p_code text, p_player uuid, p_move jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_word text := btrim(regexp_replace(p_move #>> '{}', '\s+', ' ', 'g')); v_at int;
begin
  if jsonb_typeof(p_move) is distinct from 'string' or _sameword_key(v_word) = '' then
    raise exception 'Type a word first.';
  end if;
  if char_length(v_word) > 24 then raise exception 'That word is too long.'; end if;
  select i - 1 into v_at from rooms, jsonb_array_elements(data -> 'groups') with ordinality as e(g, i) where code = p_code and g ? p_player::text;
  if exists (select 1 from jsonb_array_elements(_hidden(p_code) -> 'tries' -> v_at) x, jsonb_each_text(x -> 'words') w
              where _sameword_key(w.value) = _sameword_key(v_word)) then
    raise exception 'Your group already used that word.';
  end if;
  return to_jsonb(v_word);
end $$;

create or replace function public._next_sameword(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms;
begin
  select * into r from rooms where code = p_code;
  if r.phase = 'type' then perform _sameword_show(p_code);
  elsif r.phase = 'answer' and r.round = 3 then perform _finish_game(p_code);
  -- Partners who are the whole room have the same points, so there is nothing to rank.
  elsif r.phase = 'answer' and jsonb_array_length(r.data -> 'groups') > 1 then perform _set_step(p_code, 'leaderboard', r.round || ':board', 4000, r.data, '{}');
  elsif r.phase in ('answer', 'leaderboard') then perform _sameword_round(p_code, (r.data ->> 'turn')::int, r.data -> 'rounds');
  else perform _sameword_type(p_code, r.data);
  end if;
end $$;

-- Reports what a player typed in the game that is on. Only words that were really typed can be reported, and each phone
-- reports a player once. They show up in deck_report_list with an id like "w-...", because the words go when the room does.
create or replace function public.report_words(p_player uuid, p_install uuid, p_reason text) returns boolean
language plpgsql security definer set search_path = public as $$
declare v_words text;
begin
  select left(string_agg(distinct m.move #>> '{}', ', '), 1000) into v_words from moves m
   where m.player_id = p_player and jsonb_typeof(m.move) = 'string' and m.step like '%:type';
  if p_install is null or v_words is null then return false; end if;
  insert into deck_reports (deck_id, install_id, reason, question) values ('w-' || left(replace(p_player::text, '-', ''), 24), p_install, p_reason, v_words)
    on conflict (deck_id, install_id) do update set reason = excluded.reason, question = excluded.question, created_at = now();
  return true;
end $$;
grant execute on function public.report_words(uuid, uuid, text) to anon, authenticated;

revoke execute on function public._sameword_key(text), public._sameword_groups(uuid[], int), public._sameword_round(text, int, jsonb),
  public._sameword_end(text, jsonb), public._sameword_type(text, jsonb), public._sameword_show(text),
  public._start_sameword(text, jsonb), public._check_sameword(text, uuid, jsonb), public._next_sameword(text)
  from public, anon, authenticated;
