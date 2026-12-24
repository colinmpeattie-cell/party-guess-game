-- Creator codes: which creator brought each player.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run. It is safe to run again: it keeps your codes and counts.
--
-- Add a creator (letters and numbers only, in capitals):
--   insert into public.creator_codes (code, creator) values ('MAYA', '@maya on TikTok');
-- Stop a code:
--   update public.creator_codes set active = false where code = 'MAYA';
-- See how many players each creator brought:
--   select * from public.creator_totals;

create table if not exists public.creator_codes (
  code text primary key check (code ~ '^[A-Z0-9]{3,16}$'),
  creator text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- One row per phone. Typing a second creator's code moves the phone to them.
create table if not exists public.creator_code_uses (
  install_id uuid primary key,
  code text not null references public.creator_codes (code) on delete cascade,
  used_at timestamptz not null default now()
);

-- Phones can't read either table; they only call the function below.
alter table public.creator_codes enable row level security;
alter table public.creator_code_uses enable row level security;
revoke all on public.creator_codes, public.creator_code_uses from anon, authenticated;

create or replace view public.creator_totals with (security_invoker = true) as
  select c.code, c.creator, c.active, count(u.install_id) as players, max(u.used_at) as last_used
    from public.creator_codes c left join public.creator_code_uses u using (code)
   group by c.code order by players desc;
revoke all on public.creator_totals from anon, authenticated;

-- Returns the code when it counts, or null when there is no such code.
create or replace function public.use_creator_code(p_code text, p_install uuid) returns text
language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  select code into v_code from creator_codes where code = upper(trim(p_code)) and active;
  if v_code is null or p_install is null then return null; end if;
  insert into creator_code_uses (install_id, code) values (p_install, v_code)
    on conflict (install_id) do update set code = excluded.code, used_at = now()
    where creator_code_uses.code <> excluded.code;
  return v_code;
end $$;
revoke execute on function public.use_creator_code(text, uuid) from public;
grant execute on function public.use_creator_code(text, uuid) to anon, authenticated;
