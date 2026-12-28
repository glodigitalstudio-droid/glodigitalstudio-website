// store-talk: the customer orders a frame or print by talking to Claude on the phone page (m/talk.js). Rules, limits and what Claude is told: core.mjs.
// The phone turns speech into words and reads the answer aloud by itself, so no speech service is used (and never the shop iPad's Microsoft hours).
// Deployed with Verify JWT off. Needs: sql/store_talk.sql and the secret ANTHROPIC_API_KEY (shared with ipad-talk). To switch it off: set the secret STORE_TALK to "off"; the button then disappears by itself.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";
import { handle } from "./core.mjs";

const CORS = { "Access-Control-Allow-Origin": "https://www.glodigitalstudio.com", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Cache-Control": "no-store" };
const out = (status: number, body: unknown) => Response.json(body, { status, headers: CORS });
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const key = Deno.env.get("ANTHROPIC_API_KEY") || "";
const deps = {
  now: () => Date.now(), on: !!key && Deno.env.get("STORE_TALK") !== "off",
  hash: async (t: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t + key)))].slice(0, 8).map((x) => x.toString(16).padStart(2, "0")).join(""),
  book: async () => { const { data, error } = await sb.from("docs").select("data").eq("path", "co/gd/live/storetalk").maybeSingle(); if (error) throw new Error("database"); return data ? data.data : null; },
  keep: async (b: unknown, rev: number | null) => { const { data, error } = await sb.rpc("store_talk_keep", { p_data: b, p_rev: rev }); if (error) throw new Error("book"); return data === true; },
  ask: async (system: string, messages: any[]) => {
    const r: any = await new Anthropic({ apiKey: key, timeout: 30000, maxRetries: 0 }).messages.create({ model: "claude-opus-5-6", max_tokens: 1000, system, messages, output_config: { effort: "low" } } as any);
    return { text: r.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join(""), usage: r.usage, model: r.model };
  },
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return out(405, { error: "POST only" });
  let body; try { const t = await req.text(); if (t.length > 30000) return out(413, { error: "big" }); body = JSON.parse(t); } catch { return out(400, { error: "bad json" }); }
  try { const [s, b] = await handle(body, deps); return out(s, b); } catch (e) { console.error("store-talk", String((e as any)?.message).slice(0, 100)); return out(502, { error: "busy" }); }
});
