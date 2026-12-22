// Deletes the order photos listed by glo_photos_due(). Without {"delete":true} it only returns the list.
// {"selftest":true} uploads one tiny dummy picture, to test deleting without touching a real photo.
// The caller must send the key kept in Vault as 'photo_cleanup_key'.
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const ok = await sb.rpc('glo_cleanup_key_ok', { k: req.headers.get('x-cleanup-key') ?? '' });
  if (ok.error || ok.data !== true) return new Response('Not allowed', { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (body.selftest === true) {
    const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0));
    const r = await sb.storage.from('web-orders').upload('t/dummydummydummydummydumm/1-dummy.png', png, { contentType: 'image/png', upsert: true });
    return Response.json({ uploaded: r.data?.path, error: r.error?.message });
  }
  const { data, error } = await sb.rpc('glo_photos_due');
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const names = (data ?? []).map((r: { name: string }) => r.name);
  if (body.delete !== true) return Response.json({ preview: true, due: data });
  let deleted = 0;
  for (let i = 0; i < names.length; i += 100) {
    const r = await sb.storage.from('web-orders').remove(names.slice(i, i + 100));
    if (r.error) return Response.json({ error: r.error.message, deleted }, { status: 500 });
    deleted += r.data.length;
  }
  return Response.json({ deleted });
});
