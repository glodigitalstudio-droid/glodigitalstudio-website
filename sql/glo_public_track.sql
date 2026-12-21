-- GLO online store: public order tracking (Supabase project glo-studio).
-- A customer types their order number and the phone number they ordered with, and sees the progress.
-- Read only. Returns what the customer already knows plus the progress: no address, notes or staff names.
-- Works for website orders and bookings (OG-…) and for counter orders that have a phone number.
create or replace function public.glo_public_track(p jsonb)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare
  no_in text := upper(regexp_replace(trim(coalesce(p->>'no', '')), '\s+', '', 'g'));
  ph text := right(regexp_replace(coalesce(p->>'phone', ''), '\D', '', 'g'), 9);
  d jsonb; st text; kind text; paid numeric := 0; total numeric; bal numeric; getk text;
  steps jsonb; cur int; title text; line text; whenl text; due timestamptz; items jsonb;
begin
  if no_in !~ '^[A-Z]{1,4}-?[0-9]{1,6}$' then return jsonb_build_object('error', 'Please type your order number, for example OG-0004.'); end if;
  if no_in ~ '^[A-Z]+[0-9]' then no_in := regexp_replace(no_in, '^([A-Z]+)([0-9]+)$', '\1-\2'); end if;
  if length(ph) < 9 then return jsonb_build_object('error', 'Please type the phone number you ordered with.'); end if;
  -- OG-4 finds OG-0004 too
  select data into d from docs
   where coll = 'co/gd/orders'
     and (upper(data->>'no') = no_in or upper(data->>'no') = split_part(no_in, '-', 1) || '-' || lpad(split_part(no_in, '-', 2), 4, '0'))
     and length(regexp_replace(coalesce(data->>'phone', ''), '\D', '', 'g')) >= 9
     and right(regexp_replace(coalesce(data->>'phone', ''), '\D', '', 'g'), 9) = ph
   order by updated_at desc limit 1;
  if d is null then return jsonb_build_object('error', 'We could not find that order with that phone number. Please check both, or WhatsApp us on 077 696 0118.'); end if;

  st := coalesce(d->>'status', 'new');
  kind := coalesce(d->'web'->>'kind', 'order');
  select coalesce(sum((e->>'amt')::numeric), 0) into paid from jsonb_array_elements(coalesce(d->'pays', '[]')) e;
  total := coalesce((d->>'total')::numeric, 0);
  bal := greatest(total - paid, 0);
  getk := case when coalesce(d->'web'->>'get', '') = 'Deliver to me' then 'deliver' else 'collect' end;
  begin due := (d->>'due')::timestamptz; exception when others then due := null; end;
  select coalesce(jsonb_agg(e->>'name'), '[]') into items from jsonb_array_elements(coalesce(d->'lines', '[]')) e;

  if kind = 'booking' then
    steps := '["Booked","Advance paid","Sitting done","Photos collected"]';
    cur := case st when 'delivered' then 3 when 'ready' then 2 else case when paid > 0 then 1 else 0 end end;
  else
    steps := case when getk = 'deliver' then '["Order received","Payment confirmed","Being made","Ready for delivery","Delivered"]'
                  else '["Order received","Payment confirmed","Being made","Ready to collect","Collected"]' end;
    cur := case st when 'delivered' then 4 when 'ready' then 3 when 'new' then case when paid > 0 or d->'web' is null then 2 else 0 end else 2 end;
    -- counter orders (not from the website) have no online payment step: show it as done
  end if;

  whenl := case when due is null then '' else to_char(due at time zone 'Asia/Colombo', 'FMDay FMDD FMMonth') end;
  if st = 'cancelled' then
    title := 'This order was cancelled'; line := 'If you did not expect this, please WhatsApp us on 077 696 0118.';
  elsif kind = 'booking' then
    title := case cur when 0 then 'Booked · waiting for the advance' when 1 then 'Your sitting is confirmed' when 2 then 'Sitting done' else 'All done. Thank you!' end;
    line := case cur when 0 then 'We send the bank details on WhatsApp. Your time is confirmed once the advance is paid.'
                     when 1 then 'See you on ' || coalesce(to_char(due at time zone 'Asia/Colombo', 'FMDay FMDD FMMonth "at" FMHH12:MI AM'), 'the booked day') || '. Please come 5 minutes early.'
                     when 2 then 'We are getting your photos ready.'
                     else 'Thank you for coming to GLO.' end;
  else
    title := case cur when 0 then 'Order received · waiting for payment'
                      when 2 then case when paid > 0 and d->'web' is not null then 'Payment received · being made' else 'Being made' end
                      when 3 then case when getk = 'deliver' then 'Ready · on its way soon' else 'Ready to collect' end
                      else case when getk = 'deliver' then 'Delivered. Thank you!' else 'Collected. Thank you!' end end;
    line := case cur when 0 then 'We send the bank details on WhatsApp. We start as soon as your bank transfer shows.'
                     when 2 then case when getk = 'deliver' then 'Planned delivery: ' else 'Planned collection: ' end || whenl || '.'
                     when 3 then case when getk = 'deliver' then 'We will WhatsApp you before the rider leaves.'
                                      else 'Come to GLO, 118A Galle Road, Wellawatte (ground floor). Open Mon–Sat 9 am–7 pm, Sundays and holidays 10 am–6 pm.' end
                     else 'Thank you for choosing GLO.' end;
  end if;

  return jsonb_build_object('ok', true, 'no', d->>'no', 'kind', kind, 'status', st, 'cancelled', st = 'cancelled',
    'steps', steps, 'cur', cur, 'title', title, 'line', line, 'get', getk, 'when', whenl,
    'total', total, 'paid', paid, 'balance', bal, 'quotes', coalesce((d->'web'->>'quotes')::int, 0),
    'items', items, 'placed', to_char((d->>'ts')::timestamptz at time zone 'Asia/Colombo', 'FMDD FMMon YYYY'),
    'name', split_part(coalesce(d->>'name', ''), ' ', 1));
end $$;
grant execute on function public.glo_public_track(jsonb) to anon, authenticated;
