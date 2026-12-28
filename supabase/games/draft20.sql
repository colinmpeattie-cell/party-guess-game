-- $20 Draft. Run after games.sql. Safe to run again, and on a live database.
-- The rules mirror src/games/draft20/rules.ts; change both together.
insert into public.games values ('draft20', 2, 8) on conflict (id) do nothing;

-- Asks one player for something. Someone who has left is asked only briefly, so the match goes on without them.
create or replace function public._draft20_ask(p_code text, p_phase text, p_step text, p_ms int, p_data jsonb, p_player uuid) returns void
language sql security definer set search_path = public as $$
  select _set_step(p_code, p_phase, p_step,
    case when exists (select 1 from players where id = p_player and _active(last_seen)) then p_ms else 1500 end, p_data, array[p_player])
$$;

create or replace function public._draft20_give(p_code text, p_data jsonb, p_to int, p_paid int) returns void
language sql security definer set search_path = public as $$
  select _set_step(p_code, 'answer', (p_data ->> 'at') || ':sold', case when p_paid > 0 then 2600 else 1800 end,
    p_data || jsonb_build_object(
      'teams', jsonb_set(p_data -> 'teams', array[p_to::text], (p_data -> 'teams' -> p_to) || jsonb_build_array(jsonb_build_object('item', p_data -> 'item', 'paid', p_paid))),
      'cash', jsonb_set(p_data -> 'cash', array[p_to::text], to_jsonb((p_data -> 'cash' ->> p_to)::int - p_paid)),
      'sold', jsonb_build_object('to', p_to, 'paid', p_paid)), '{}')
$$;

create or replace function public._draft20_item(p_code text, p_data jsonb, p_at int) returns void
language plpgsql security definer set search_path = public as $$
declare d jsonb;
begin
  d := p_data || jsonb_build_object('at', p_at, 'item', _hidden(p_code) -> p_at, 'bid', null, 'sold', null);
  -- Once a team is full, or nobody has money, there is nothing to bid.
  if jsonb_array_length(d -> 'teams' -> 0) = 5 then perform _draft20_give(p_code, d, 1, 0);
  elsif jsonb_array_length(d -> 'teams' -> 1) = 5 then perform _draft20_give(p_code, d, 0, 0);
  elsif d -> 'cash' = '[0, 0]' then perform _draft20_give(p_code, d, p_at % 2, 0);
  else perform _set_step(p_code, 'reveal', p_at || ':reveal', 1800, d, '{}');
  end if;
end $$;

-- Two different people in the room, as a list of their ids.
create or replace function public._draft20_pair(p_code text, p_ids jsonb) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if jsonb_typeof(p_ids) is distinct from 'array' or jsonb_array_length(p_ids) <> 2
     or (select count(*) from players where room_code = p_code and to_jsonb(id::text) in (p_ids -> 0, p_ids -> 1)) <> 2 then
    raise exception 'Bad choice.';
  end if;
  return p_ids;
end $$;

create or replace function public._start_draft20(p_code text, p_setup jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare d jsonb; l jsonb; v_lists jsonb := '{}';
begin
  if jsonb_typeof(p_setup -> 'lineups') is distinct from 'array' or jsonb_array_length(p_setup -> 'lineups') <> 4 then raise exception 'Wrong number of questions.'; end if;
  for l in select * from jsonb_array_elements(p_setup -> 'lineups') loop
    if jsonb_typeof(l -> 'items') is distinct from 'array' or coalesce(l ->> 'list' !~ '^[a-z0-9]+$', true) then raise exception 'Wrong number of questions.'; end if;
    if (select count(distinct x) filter (where x ~ '^[a-z0-9]+/[a-zA-Z0-9]+$') from jsonb_array_elements_text(l -> 'items') x) <> 10
       or jsonb_array_length(l -> 'items') <> 10 then raise exception 'Wrong number of questions.'; end if;
    v_lists := v_lists || jsonb_build_object(l ->> 'list', l -> 'items');
  end loop;
  d := jsonb_build_object('drafters', _draft20_pair(p_code, p_setup -> 'drafters'),
    'choices', (select jsonb_agg(x -> 'list' order by n) from jsonb_array_elements(p_setup -> 'lineups') with ordinality e (x, n)),
    'list', null, 'at', 0, 'item', null, 'teams', '[[], []]'::jsonb, 'cash', '[20, 20]'::jsonb, 'bid', null, 'sold', null, 'votes', null, 'winner', null);
  perform _keep(p_code, null, v_lists);
  if (select count(*) from players where room_code = p_code) = 2 then
    perform _draft20_ask(p_code, 'category', 'category', 10000, d, (d -> 'drafters' ->> 1)::uuid);
  else
    perform _draft20_ask(p_code, 'who', 'who', 20000, d, (select host_id from rooms where code = p_code));
  end if;
end $$;

create or replace function public._check_draft20(p_code text, p_player uuid, p_move jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r rooms; v_move int; v_seat int; v_bid int;
begin
  select * into r from rooms where code = p_code;
  if r.phase = 'who' then return _draft20_pair(p_code, p_move); end if;
  -- SQL null, a missing move, fails the test too.
  if coalesce(p_move::text !~ '^[0-9]{1,2}$', true) then raise exception 'Bad choice.'; end if;
  v_move := p_move::text::int;
  if r.phase = 'bid' then
    v_seat := case when r.data -> 'drafters' ->> 0 = p_player::text then 0 else 1 end;
    v_bid := coalesce((r.data -> 'bid' ->> 'amount')::int, 0);
    -- Whoever opens has to bid, and a raise has to be higher.
    if v_move > (r.data -> 'cash' ->> v_seat)::int or (case when v_move = 0 then v_bid = 0 else v_move <= v_bid end) then raise exception 'Bad choice.'; end if;
  elsif v_move > (case when r.phase = 'category' then 3 else 1 end) then
    raise exception 'Bad choice.';
  end if;
  return p_move;
end $$;

create or replace function public._next_draft20(p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare r rooms; d jsonb; v_at int; v_move jsonb; v_seat int; v_amount int; v_votes jsonb; v_lead int; v_winner int; v_voters uuid[];
begin
  select * into r from rooms where code = p_code;
  d := r.data;
  v_at := (d ->> 'at')::int;
  if r.phase in ('who', 'category', 'bid', 'offer') then
    select move into v_move from moves where room_code = p_code and step = r.step;
    v_seat := case when d -> 'drafters' ->> 0 = r.movers[1]::text then 0 else 1 end;
  end if;

  if r.phase = 'who' then
    d := d || jsonb_build_object('drafters', coalesce(v_move, d -> 'drafters'));
    perform _draft20_ask(p_code, 'category', 'category', 10000, d, (d -> 'drafters' ->> 1)::uuid);
  elsif r.phase = 'category' then
    d := d || jsonb_build_object('list', d -> 'choices' -> coalesce(v_move::text::int, 0));
    perform _keep(p_code, null, _hidden(p_code) -> (d ->> 'list'));
    perform _draft20_item(p_code, d, 0);
  elsif r.phase = 'reveal' then
    if d -> 'cash' -> 0 = '0' then perform _draft20_ask(p_code, 'offer', v_at || ':offer', 10000, d, (d -> 'drafters' ->> 1)::uuid);
    elsif d -> 'cash' -> 1 = '0' then perform _draft20_ask(p_code, 'offer', v_at || ':offer', 10000, d, (d -> 'drafters' ->> 0)::uuid);
    else perform _draft20_ask(p_code, 'bid', v_at || ':bid:0', 10000, d, (d -> 'drafters' ->> (v_at % 2))::uuid);
    end if;
  elsif r.phase = 'offer' then
    if v_move = '0' then perform _draft20_give(p_code, d, 1 - v_seat, 0);
    else perform _draft20_give(p_code, d, v_seat, 1);
    end if;
  elsif r.phase = 'bid' then
    -- Out of time: the opener bids $1, anyone else lets it go.
    v_amount := coalesce(v_move::text::int, case when d -> 'bid' = 'null' then 1 else 0 end);
    if v_amount = 0 then
      perform _draft20_give(p_code, d, (d -> 'bid' ->> 'by')::int, (d -> 'bid' ->> 'amount')::int);
      return;
    end if;
    d := d || jsonb_build_object('bid', jsonb_build_object('by', v_seat, 'amount', v_amount));
    -- The other one can't beat it.
    if v_amount >= (d -> 'cash' ->> (1 - v_seat))::int then perform _draft20_give(p_code, d, v_seat, v_amount);
    else perform _draft20_ask(p_code, 'bid', v_at || ':bid:' || v_amount, 10000, d, (d -> 'drafters' ->> (1 - v_seat))::uuid);
    end if;
  elsif r.phase = 'answer' then
    if v_at < 9 then perform _draft20_item(p_code, d, v_at + 1); return; end if;
    select array_agg(id order by seat) into v_voters from players where room_code = p_code and not d -> 'drafters' ? id::text;
    -- Nobody here to vote.
    if not exists (select 1 from players where id = any (v_voters) and _active(last_seen)) then perform _finish_game(p_code);
    else perform _set_step(p_code, 'vote', 'vote', 15000, d, v_voters);
    end if;
  else
    select coalesce(jsonb_object_agg(player_id, move), '{}'), coalesce(sum(case when move = '0' then 1 else -1 end), 0)
      into v_votes, v_lead from moves where room_code = p_code and step = 'vote';
    -- More votes wins, then more money left.
    if v_lead = 0 then v_lead := (d -> 'cash' ->> 0)::int - (d -> 'cash' ->> 1)::int; end if;
    v_winner := case when v_lead > 0 then 0 when v_lead < 0 then 1 end;
    update rooms set data = d || jsonb_build_object('votes', v_votes, 'winner', v_winner) where code = p_code;
    if v_winner is not null then perform _add_points(p_code, jsonb_build_object(d -> 'drafters' ->> v_winner, 1)); end if;
    perform _finish_game(p_code);
  end if;
end $$;

revoke execute on function public._draft20_ask(text, text, text, int, jsonb, uuid), public._draft20_give(text, jsonb, int, int), public._draft20_item(text, jsonb, int),
  public._draft20_pair(text, jsonb), public._start_draft20(text, jsonb), public._check_draft20(text, uuid, jsonb), public._next_draft20(text)
  from public, anon, authenticated;
