-- The daily game: everyone gets the same 10 questions, and the next day they guess what most people picked.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run. Then do the same with daily_sets.sql, which
-- holds the questions. Both are safe to run again: they only add, and they keep every answer.
--
-- People per day, and how many came back the next day:   select * from public.daily_stats;

-- Ten questions each, as question ids from src/game/content.ts.
create table if not exists public.daily_sets (
  n int primary key,
  questions text[] not null check (cardinality(questions) = 10)
);

-- One row per day, made when the first phone asks that day. Once the day is over it also holds the totals.
create table if not exists public.daily_days (
  day date primary key,
  set_n int not null,
  questions text[] not null,
  people int,
  -- For each question, how many people picked each of the 4 options.
  totals jsonb
);

create table if not exists public.daily_answers (
  day date not null references public.daily_days (day),
  -- A random id made only for this game.
  player uuid not null,
  picks smallint[] not null,
  primary key (day, player)
);

-- Phones can't read the tables; they only call the two functions below.
alter table public.daily_sets enable row level security;
alter table public.daily_days enable row level security;
alter table public.daily_answers enable row level security;
revoke all on public.daily_sets, public.daily_days, public.daily_answers from anon, authenticated;

-- A day runs from midnight to midnight on the US East Coast.
create or replace function public._daily_today() returns date
language sql stable set search_path = public as $$ select (now() at time zone 'America/New_York')::date $$;

-- Today's questions, and yesterday's with what most people picked.
create or replace function public.daily_game() returns json
language plpgsql security definer set search_path = public as $$
declare v_today date := _daily_today(); t daily_days; y daily_days; v_last json;
begin
  select * into t from daily_days where day = v_today;
  if not found then
    -- The privacy policy promises that answers are deleted after 30 days. The totals stay.
    delete from daily_answers where day < v_today - 30;
    -- The set that was never used, or was used longest ago.
    insert into daily_days (day, set_n, questions)
      select v_today, s.n, s.questions from daily_sets s
       order by (select max(d.day) from daily_days d where d.set_n = s.n) nulls first, s.n limit 1
      on conflict (day) do nothing;
    select * into t from daily_days where day = v_today;
    if not found then return null; end if;
  end if;

  select * into y from daily_days where day = v_today - 1;
  if found and y.totals is null then
    -- The day is over, so its totals can't change any more.
    update daily_days set
      people = (select count(*) from daily_answers a where a.day = y.day),
      totals = (
        select jsonb_agg(per.counts order by per.q) from (
          select g.q, jsonb_agg(coalesce(c.n, 0) order by g.o) as counts
            from (select q, o from generate_series(1, 10) q, generate_series(0, 3) o) g
            left join (
              select p.q, p.o, count(*) as n
                from daily_answers a, unnest(a.picks) with ordinality p(o, q)
               where a.day = y.day group by p.q, p.o
            ) c on c.q = g.q and c.o = g.o
           group by g.q
        ) per)
     where day = y.day returning * into y;
  end if;

  -- With fewer than 3 people, the most picked answer would give away what one of them chose.
  if y.people >= 3 then
    v_last := json_build_object(
      'day', y.day, 'questions', y.questions, 'people', y.people,
      -- Every option that tied for the most picks.
      'top', (select json_agg(
                (select json_agg(c.o - 1 order by c.o) from jsonb_array_elements_text(q.counts) with ordinality c(n, o)
                  where c.n::int = (select max(m::int) from jsonb_array_elements_text(q.counts) m))
                order by q.i)
              from jsonb_array_elements(y.totals) with ordinality q(counts, i)),
      -- The exact numbers only once there are enough people to hide in.
      'counts', case when y.people >= 50 then y.totals end);
  end if;

  return json_build_object(
    'day', t.day, 'questions', t.questions, 'last', v_last,
    'left', ceil(extract(epoch from ((v_today + 1)::timestamp at time zone 'America/New_York') - now())));
end $$;

-- Saves one phone's 10 picks for today. The first ones count. False when that day is over.
create or replace function public.daily_answer(p_player uuid, p_day date, p_picks smallint[]) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_player is null or p_day is null or p_picks is null or array_ndims(p_picks) <> 1 or cardinality(p_picks) <> 10
     or array_position(p_picks, null) is not null or not (0 <= all (p_picks) and 3 >= all (p_picks)) then
    raise exception 'Those answers don’t look right.';
  end if;
  if p_day <> _daily_today() or not exists (select 1 from daily_days where day = p_day) then return false; end if;
  insert into daily_answers (day, player, picks) values (p_day, p_player, p_picks) on conflict do nothing;
  return true;
end $$;

revoke execute on function public._daily_today() from public, anon, authenticated;
revoke execute on function public.daily_game(), public.daily_answer(uuid, date, smallint[]) from public;
grant execute on function public.daily_game(), public.daily_answer(uuid, date, smallint[]) to anon, authenticated;

-- Covers the last 30 days, because older answers are gone.
create or replace view public.daily_stats with (security_invoker = true) as
  select a.day, count(*) as people, count(b.player) as back_next_day
    from public.daily_answers a left join public.daily_answers b on b.player = a.player and b.day = a.day + 1
   group by a.day order by a.day desc;
revoke all on public.daily_stats from anon, authenticated;
