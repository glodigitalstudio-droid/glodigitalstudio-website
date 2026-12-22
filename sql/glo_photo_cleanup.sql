-- GLO online store: delete customers' order photos on time (Supabase project glo-studio).
-- The customer chooses at checkout (web.wipe): 'now' = when they get the order, 'week' = one week after.
-- Applied 22 Dec 2026 (migration glo_photo_cleanup), with Vasanth's yes. Preview what is due: select * from glo_photos_due();
-- To pause deleting: select cron.unschedule('glo-photo-cleanup');

-- glo_public_order stores the choice in the 'web' object:
--   'wipe', case when p->>'wipe' = 'now' then 'now' else 'week' end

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

-- The key is made in the database and stays in Vault; the function checks it with glo_cleanup_key_ok().
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'photo_cleanup_key', 'Lets the hourly job call the photo-cleanup function');
create or replace function public.glo_cleanup_key_ok(k text)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select coalesce(length(k) = 64 and k = (select decrypted_secret from vault.decrypted_secrets where name = 'photo_cleanup_key'), false)
$$;
revoke all on function public.glo_cleanup_key_ok(text) from public, anon, authenticated;
grant execute on function public.glo_cleanup_key_ok(text) to service_role;

-- Every hour, at 15 minutes past
select cron.schedule('glo-photo-cleanup', '15 * * * *', $job$select net.http_post(url := 'https://ajwmbvwpyaojattengty.supabase.co/functions/v1/photo-cleanup', headers := jsonb_build_object('Content-Type', 'application/json', 'x-cleanup-key', (select decrypted_secret from vault.decrypted_secrets where name = 'photo_cleanup_key')), body := '{"delete":true}'::jsonb)$job$);
