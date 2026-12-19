// Application form for future coordinators (/<lang>/coordinator/).
// Only saves the application; coordinators review it in the admin ("Кандидаты" tab).
//
// Body: { name, contact, answers: { [key]: string | string[] }, lang?, website? (honeypot) }
import { corsHeaders, json, Lang, LANGS, serviceClient, sha256 } from "../_shared/common.ts";

const MAX_PER_IP_PER_HOUR = 3;
const MAX_KEYS = 40;
const MAX_VALUE = 3000;

/** Keep only short keys with text (or a list of short texts) as values. */
function cleanAnswers(raw: unknown): Record<string, string | string[]> {
  const out: Record<string, string | string[]> = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, MAX_KEYS)) {
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(k)) continue;
    if (Array.isArray(v)) {
      const list = v.map((x) => String(x ?? "").trim().slice(0, 100)).filter(Boolean).slice(0, 20);
      if (list.length) out[k] = list;
    } else {
      const text = String(v ?? "").trim().slice(0, MAX_VALUE);
      if (text) out[k] = text;
    }
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "bad request" }, 400);
  if (body.website) return json({ ok: true }); // honeypot: pretend success

  const name = String(body.name ?? "").trim().slice(0, 200);
  const contact = String(body.contact ?? "").trim().slice(0, 300);
  const lang = (LANGS.includes(body.lang) ? body.lang : "ru") as Lang;
  const answers = cleanAnswers(body.answers);
  if (!name || !contact) return json({ error: "empty" }, 400);

  const db = serviceClient();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const ipHash = await sha256(ip + (Deno.env.get("IP_SALT") ?? "adopt-pet"));
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db
    .from("coordinator_applications")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_IP_PER_HOUR) return json({ error: "too many requests" }, 429);

  const { error } = await db
    .from("coordinator_applications")
    .insert({ name, contact, answers, lang, ip_hash: ipHash });
  if (error) return json({ error: error.message }, 500);

  return json({ ok: true });
});
