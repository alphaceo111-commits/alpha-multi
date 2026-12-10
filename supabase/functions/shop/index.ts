// Alpha Multi shop: creates TON orders and confirms payments from the blockchain.
// The app is never trusted: an order is paid only when a real incoming transfer to the treasury
// carries the order's code in its comment and is large enough.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type, x-client-info", "access-control-allow-methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "content-type": "application/json" } });

async function treasury(): Promise<string> {
  const { data } = await db.from("payment_config").select("value").eq("key", "ton_treasury").single();
  return data!.value;
}
async function rate(): Promise<number> {
  try {
    const r = await fetch("https://tonapi.io/v2/rates?tokens=ton&currencies=usd"); const j = await r.json();
    const v = j?.rates?.TON?.prices?.USD; if (v > 0) return v;
  } catch (_) { /* try the next source */ }
  const r = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=the-open-network&vs_currencies=usd"); const j = await r.json();
  const v = j?.["the-open-network"]?.usd; if (!(v > 0)) throw new Error("no price"); return v;
}
type Incoming = { hash: string; value: number; comment: string };
async function incoming(addr: string): Promise<Incoming[]> {
  try {
    const r = await fetch(`https://tonapi.io/v2/blockchain/accounts/${addr}/transactions?limit=60`);
    if (!r.ok) throw new Error("tonapi " + r.status); const j = await r.json();
    return (j.transactions || []).filter((t: any) => t.success !== false && t.aborted !== true && t.in_msg?.source).map((t: any) => ({
      hash: String(t.hash), value: Number(t.in_msg.value || 0), comment: String(t.in_msg.decoded_body?.text ?? t.in_msg.message_content?.decoded?.comment ?? "").trim() }));
  } catch (_) {
    const r = await fetch(`https://toncenter.com/api/v3/transactions?account=${addr}&limit=60&sort=desc`);
    if (!r.ok) throw new Error("toncenter " + r.status); const j = await r.json();
    return (j.transactions || []).filter((t: any) => t.description?.aborted === false && t.in_msg?.source).map((t: any) => ({
      hash: String(t.hash), value: Number(t.in_msg.value || 0), comment: String(t.in_msg.message_content?.decoded?.comment ?? "").trim() }));
  }
}
const shape = (o: any, addr: string) => ({ order_id: o.id, product_id: o.product_id, status: o.status, memo: o.memo, amount_nano: Number(o.amount_nano), amount_ton: Number(o.amount_nano) / 1e9, usd_cents: o.usd_cents, expires_at: o.expires_at, treasury: addr,
  link: `ton://transfer/${addr}?amount=${o.amount_nano}&text=${o.memo}` });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  try {
    const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await db.auth.getUser(token); if (!u?.user) return out({ error: "sign in required" }, 401);
    const uid = u.user.id; const body = await req.json().catch(() => ({}));
    const addr = await treasury();
    if (body.action === "create") {
      const { data, error } = await db.rpc("order_create", { p_user: uid, p_product: String(body.product || ""), p_rate: await rate() });
      if (error) return out({ error: error.message }, 400); return out(shape(data, addr));
    }
    if (body.action === "check") {
      const { data: o } = await db.from("orders").select("*").eq("id", String(body.order || "")).eq("user_id", uid).single();
      if (!o) return out({ error: "no such order" }, 404);
      if (o.status === "pending") {
        const hit = (await incoming(addr)).filter((t) => t.comment === o.memo).sort((a, b) => b.value - a.value)[0];
        if (hit) await db.rpc("order_settle", { p_order: o.id, p_tx: hit.hash, p_amount: hit.value, p_raw: hit });
        const { data: o2 } = await db.from("orders").select("*").eq("id", o.id).single(); return out(shape(o2, addr));
      }
      return out(shape(o, addr));
    }
    return out({ error: "unknown action" }, 400);
  } catch (e) { return out({ error: "server error", detail: String((e as Error).message || e) }, 500); }
});
