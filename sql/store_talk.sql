-- GLO store · ordering by voice: the day's book (money used, number of answers, answers per phone number as a scrambled code). Run on 28 Dec 2026.
-- Adds ONE function, changes no table and no rule. Only the server function store-talk may call it. Safe to run twice.
-- Undo: drop function public.store_talk_keep(jsonb, int); delete from public.docs where path = 'co/gd/live/storetalk';
create or replace function public.store_talk_keep(p_data jsonb, p_rev int) returns boolean
language plpgsql security definer set search_path = public as $$
declare at text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
begin
  if jsonb_typeof(p_data) is distinct from 'object' or length(p_data::text) > 30000 then return false; end if;
  if p_rev is null then
    insert into docs(path, coll, data, ts, updated_at) values ('co/gd/live/storetalk', 'co/gd/live', p_data, at, now()) on conflict (path) do nothing;
  else
    update docs set data = p_data, ts = at, updated_at = now() where path = 'co/gd/live/storetalk' and data->>'rev' = p_rev::text;
  end if;
  return found;
end $$;
revoke all on function public.store_talk_keep(jsonb, int) from public, anon, authenticated;
grant execute on function public.store_talk_keep(jsonb, int) to service_role;
