-- How far players get: opened the app, started a game, finished it, came back.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run. It is safe to run again: it keeps your counts.
-- Until it is run, the app counts nothing.
--
-- Each day:         select * from public.stats_daily;
-- Who comes back:   select * from public.stats_return;

create table if not exists public.app_days (
  install_id uuid not null,
  day date not null default current_date,
  opened int not null default 0,
  started int not null default 0,
  finished int not null default 0,
  primary key (install_id, day)
);
create index if not exists app_days_day on public.app_days (day);

-- Phones can't read the table; they only call the function below.
alter table public.app_days enable row level security;
revoke all on public.app_days from anon, authenticated;

create or replace function public.count_step(p_install uuid, p_step text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_install is null or p_step is null or p_step not in ('opened', 'started', 'finished') then return; end if;
  -- The privacy policy promises that counts are deleted after a year.
  delete from app_days where day < current_date - 365;
  insert into app_days as d (install_id, opened, started, finished)
    values (p_install, (p_step = 'opened')::int, (p_step = 'started')::int, (p_step = 'finished')::int)
    on conflict (install_id, day) do update set
      opened = least(d.opened + excluded.opened, 1000),
      started = least(d.started + excluded.started, 1000),
      finished = least(d.finished + excluded.finished, 1000);
end $$;
revoke execute on function public.count_step(uuid, text) from public;
grant execute on function public.count_step(uuid, text) to anon, authenticated;

-- Phones per day, and how many of them got to each step.
create or replace view public.stats_daily with (security_invoker = true) as
  select day, count(*) as phones,
         count(*) filter (where started > 0) as started_a_game,
         count(*) filter (where finished > 0) as finished_a_game,
         sum(finished) as games_finished
    from public.app_days group by day order by day desc;

-- For each first day: how many new phones, and how many were back the next day and within a week.
create or replace view public.stats_return with (security_invoker = true) as
  with first as (select install_id, min(day) as day from public.app_days group by install_id)
  select f.day as first_day, count(*) as new_phones,
         count(*) filter (where exists (select 1 from public.app_days d where d.install_id = f.install_id and d.day = f.day + 1)) as back_next_day,
         count(*) filter (where exists (select 1 from public.app_days d where d.install_id = f.install_id and d.day between f.day + 1 and f.day + 7)) as back_within_a_week
    from first f group by f.day order by f.day desc;
revoke all on public.stats_daily, public.stats_return from anon, authenticated;
