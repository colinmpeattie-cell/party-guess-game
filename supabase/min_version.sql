-- The oldest version of the app that may still play. Older ones show "Time to update" with a link to the App Store.
-- Paste this whole file into Supabase → SQL Editor → New query, then Run. To push everyone to a newer version, change
-- the number, but only once that version is live in the App Store. Without this function the app never asks.

create or replace function public.min_version() returns text
language sql stable set search_path = public as $$ select '1.0.0' $$;

revoke execute on function public.min_version() from public;
grant execute on function public.min_version() to anon, authenticated;
