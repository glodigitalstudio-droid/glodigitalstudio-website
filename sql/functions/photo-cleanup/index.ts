// Deletes the order photos listed by glo_photos_due(). Without {"delete":true} it only returns the list.
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const key = Deno.env.get('CLEANUP_KEY');
  if (!key || req.headers.get('x-cleanup-key') !== key) return new Response('Not allowed', { status: 401 });
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { delete: really } = await req.json().catch(() => ({}));
  const { data, error } = await sb.rpc('glo_photos_due');
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const names = (data ?? []).map((r: { name: string }) => r.name);
  if (really !== true) return Response.json({ preview: true, due: data });
  let deleted = 0;
  for (let i = 0; i < names.length; i += 100) {
    const r = await sb.storage.from('web-orders').remove(names.slice(i, i + 100));
    if (r.error) return Response.json({ error: r.error.message, deleted }, { status: 500 });
    deleted += r.data.length;
  }
  return Response.json({ deleted });
});
