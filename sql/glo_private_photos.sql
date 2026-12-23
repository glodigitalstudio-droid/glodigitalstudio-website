-- GLO online store: make customers' order photos private (Supabase project glo-studio).
-- Applied 23 Dec 2026 with Vasanth's yes (migration glo_private_photos), after:
--   1. the Edge Function order-photos is deployed (sql/functions/order-photos, verify_jwt off), and
--   2. the new files/ page is live on www.glodigitalstudio.com.

-- New orders link to the photo page on the live shop, not on the old test shop.
-- Only this one address changes; the rest of the function stays exactly as it is.
do $do$
declare d text := pg_get_functiondef('public.glo_public_order(jsonb)'::regprocedure);
begin
  if position('www.candidcineframe.com/online/files/#' in d) = 0 then raise exception 'old photo link not found in glo_public_order'; end if;
  execute replace(d, 'www.candidcineframe.com/online/files/#', 'www.glodigitalstudio.com/files/#');
end $do$;

-- The photo list is read only by the order-photos function.
revoke all on function public.glo_order_files(text) from public, anon, authenticated;
grant execute on function public.glo_order_files(text) to service_role;

-- Direct photo addresses stop working. Customers can still upload (policy "web order uploads").
update storage.buckets set public = false where id = 'web-orders';

-- To undo:
--   update storage.buckets set public = true where id = 'web-orders';
--   grant execute on function public.glo_order_files(text) to public, anon, authenticated;
