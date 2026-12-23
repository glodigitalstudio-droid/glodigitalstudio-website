// Gives the staff photo page (files/) addresses for one order's photos. The bucket is private,
// so each address is signed and stops working after 15 minutes.
// The caller must send the order's 24-character token, which is only in the order notes.
import { createClient } from 'npm:@supabase/supabase-js@2';

const LIFE = 15 * 60; // seconds
const cors = {
  'Access-Control-Allow-Origin': 'https://www.glodigitalstudio.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

type File = { path: string; name?: string; qty?: number; w?: number; h?: number };
type Item = { type?: string; line?: string; files?: File[] };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const { token } = await req.json().catch(() => ({}));
  if (typeof token !== 'string' || !/^[a-z0-9]{24}$/.test(token)) return reply({ error: 'Bad link' }, 404);
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data, error } = await sb.rpc('glo_order_files', { tok: token });
  if (error) return reply({ error: 'Could not read the order' }, 500);
  if (!data?.no) return reply({ error: 'Not found' }, 404);

  const items = (data.items ?? []) as Item[];
  const store = sb.storage.from('web-orders');
  try {
    const out = await Promise.all(items.map(async (it) => ({
      ...it,
      files: await Promise.all((it.files ?? []).filter((f) => f.path.startsWith(`t/${token}/`)).map(async (f) => {
        const [view, save] = await Promise.all([
          store.createSignedUrl(f.path, LIFE),
          store.createSignedUrl(f.path, LIFE, { download: f.name || 'photo.jpg' }),
        ]);
        const { path: _path, ...rest } = f;
        const bad = view.error ?? save.error;
        if (bad && !/not.?found/i.test(bad.message)) throw bad; // a deleted photo is fine, anything else is not
        return { ...rest, url: view.data?.signedUrl ?? null, download: save.data?.signedUrl ?? null };
      })),
    })));
    return reply({ no: data.no, ts: data.ts, items: out });
  } catch (_e) {
    return reply({ error: 'Could not open the photos' }, 500);
  }
});
