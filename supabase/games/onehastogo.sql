-- One Has to Go. Run after games.sql. Safe to run again, and on a live database.
-- It runs on the original's functions in schema.sql, so all it needs is its row.
insert into public.games values ('onehastogo', 2, 8, false, true) on conflict (id) do nothing;
