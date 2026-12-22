-- GLO online store: delete customers' order photos on time (Supabase project glo-studio).
-- The customer chooses at checkout (web.wipe): 'now' = when they get the order, 'week' = one week after.
-- NOT APPLIED until Vasanth says yes. Steps, in order:
--   1. Store the choice: in glo_public_order, add to the 'web' object:
--        'wipe', case when p->>'wipe' = 'now' then 'now' else 'week' end
--   2. Create the function below, and check what it lists: select * from glo_photos_due();
--   3. Deploy functions/photo-cleanup and put the same long random secret in Vault as 'photo_cleanup_key'
--      and in the function's secrets as CLEANUP_KEY.
--   4. Switch on the hourly job (last statement).

-- Which photos are due. Only looks at the web-orders bucket, never at galleries.
create or replace function public.glo_photos_due()
returns table(name text, order_no text, reason text)
language sql stable security definer set search_path to 'public' as $$
  with o as (
    select data->'web'->>'token' tok, data->>'no' no, data->>'status' st,
           coalesce(data->'web'->>'wipe', 'week') wipe,
           jsonb_array_length(coalesce(data->'pays', '[]')) pays,
           (data->>'ts')::timestamptz placed,
           -- the last time the order was marked with the status it has now
           (select max((e->>'ts')::timestamptz) from jsonb_array_elements(coalesce(data->'log', '[]')) e
             where e->>'s' = data->>'status') since
      from docs where coll = 'co/gd/orders' and data->'web'->>'token' is not null
  )
  select f.name, o.no,
         case when o.tok is null then 'no order' when o.st = 'delivered' then 'received' when o.st = 'cancelled' then 'cancelled' else 'never paid' end
    from storage.objects f left join o on o.tok = split_part(f.name, '/', 2)
   where f.bucket_id = 'web-orders' and f.name like 't/%' and (
         (o.st = 'delivered' and o.since < now() - case when o.wipe = 'now' then interval '0' else interval '7 days' end)
      or (o.st = 'cancelled' and o.since < now() - interval '7 days')
      or (o.st = 'new' and o.pays = 0 and o.placed < now() - interval '14 days')
      or (o.tok is null and f.created_at < now() - interval '14 days'))
$$;
revoke all on function public.glo_photos_due() from public, anon, authenticated;
grant execute on function public.glo_photos_due() to service_role;

-- 4. Switch on (hourly):
-- select cron.schedule('glo-photo-cleanup', '15 * * * *', $job$
--   select net.http_post(
--     url := 'https://ajwmbvwpyaojattengty.supabase.co/functions/v1/photo-cleanup',
--     headers := jsonb_build_object('Content-Type', 'application/json',
--       'x-cleanup-key', (select decrypted_secret from vault.decrypted_secrets where name = 'photo_cleanup_key')),
--     body := '{"delete":true}'::jsonb) $job$);
