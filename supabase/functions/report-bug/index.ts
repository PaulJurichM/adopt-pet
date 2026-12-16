// "Report a problem" from the public site and the admin.
// Only saves the report; coordinators review them in the admin ("Проблемы" tab).
//
// Body: { message, contact?, page?, lang?, website? (honeypot) }
// Optional Authorization: the signed-in admin user, to say who wrote it.
import { corsHeaders, json, Lang, LANGS, serviceClient, sha256, userClient } from "../_shared/common.ts";

const MAX_PER_IP_PER_HOUR = 5;

/** Short, human description of the device from the user agent. */
function describeDevice(ua: string): string {
  const os = /iPhone/.test(ua) ? "iPhone"
    : /iPad/.test(ua) ? "iPad"
    : /Android/.test(ua) ? "Android"
    : /Windows/.test(ua) ? "Windows"
    : /Mac OS X|Macintosh/.test(ua) ? "Mac"
    : /Linux/.test(ua) ? "Linux" : "?";
  const inApp = /FBAN|FBAV|FB_IAB|FBIOS/.test(ua) ? "Facebook (встроенный браузер)"
    : /Messenger/.test(ua) ? "Messenger (встроенный браузер)"
    : /Instagram/.test(ua) ? "Instagram (встроенный браузер)"
    : /Telegram/.test(ua) ? "Telegram (встроенный браузер)"
    : /; wv\)/.test(ua) ? "встроенный браузер приложения" : "";
  const browser = inApp
    || (/Edg\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /SamsungBrowser/.test(ua) ? "Samsung Internet"
    : /YaBrowser/.test(ua) ? "Яндекс Браузер"
    : /Firefox|FxiOS/.test(ua) ? "Firefox"
    : /CriOS|Chrome/.test(ua) ? "Chrome"
    : /Safari/.test(ua) ? "Safari" : "?");
  return `${os}, ${browser}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "bad request" }, 400);
  if (body.website) return json({ ok: true }); // honeypot: pretend success

  const message = String(body.message ?? "").trim().slice(0, 3000);
  const contact = String(body.contact ?? "").trim().slice(0, 200) || null;
  const page = String(body.page ?? "").trim().slice(0, 500) || null;
  const lang = (LANGS.includes(body.lang) ? body.lang : "ru") as Lang;
  if (!message) return json({ error: "empty" }, 400);

  const ua = (req.headers.get("user-agent") ?? "").slice(0, 500);
  const device = describeDevice(ua);

  // Who wrote it, if signed in to the admin
  let userId: string | null = null;
  const auth = req.headers.get("Authorization") ?? "";
  if (auth.startsWith("Bearer ") && auth.split(".").length === 3) {
    const { data } = await userClient(req).auth.getUser().catch(() => ({ data: null }));
    userId = data?.user?.id ?? null;
  }

  const db = serviceClient();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const ipHash = await sha256(ip + (Deno.env.get("IP_SALT") ?? "adopt-pet"));
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db
    .from("bug_reports")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_IP_PER_HOUR) return json({ error: "too many requests" }, 429);

  const { error } = await db
    .from("bug_reports")
    .insert({ message, contact, page, device, user_agent: ua, lang, user_id: userId, ip_hash: ipHash });
  if (error) return json({ error: error.message }, 500);

  return json({ ok: true });
});
