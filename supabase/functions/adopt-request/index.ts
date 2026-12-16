// Public endpoint for the "I want to adopt" form.
// Stores the request and forwards it to the curator via the Telegram bot,
// so the curator's own contacts stay hidden.
//
// Body: { animal_id, name, contact, message?, answers?, lang?, website? (honeypot) }
import { corsHeaders, escapeHtml, json, Lang, LANGS, serviceClient, sha256, telegramSend } from "../_shared/common.ts";

const MAX_PER_IP_PER_HOUR = 5;

const T: Record<Lang, Record<string, string>> = {
  ru: {
    title: "🐾 Новая заявка на",
    name: "Имя", contact: "Контакт", message: "Сообщение",
    home: "Жильё", pets: "Другие животные", kids: "Дети", travel: "Если в другом городе",
    open: "Открыть карточку",
    fallback: "Куратор ещё не подключил бота, заявка пришла координатору. Куратор:",
  },
  en: {
    title: "🐾 New adoption request for",
    name: "Name", contact: "Contact", message: "Message",
    home: "Home", pets: "Other pets", kids: "Children", travel: "If in another city",
    open: "Open card",
    fallback: "The curator hasn't connected the bot yet, so this went to coordinators. Curator:",
  },
  ka: {
    title: "🐾 ახალი განაცხადი:",
    name: "სახელი", contact: "კონტაქტი", message: "შეტყობინება",
    home: "საცხოვრებელი", pets: "სხვა ცხოველები", kids: "ბავშვები", travel: "სხვა ქალაქი",
    open: "ბარათის გახსნა",
    fallback: "კურატორს ბოტი ჯერ არ აქვს დაკავშირებული, განაცხადი კოორდინატორს გადაეგზავნა. კურატორი:",
  },
};

function clip(v: unknown, n: number): string {
  return typeof v === "string" ? v.trim().slice(0, n) : "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  const body = await req.json().catch(() => null);
  if (!body) return json({ error: "bad request" }, 400);
  if (body.website) return json({ ok: true }); // honeypot: pretend success

  const name = clip(body.name, 100);
  const contact = clip(body.contact, 150);
  const message = clip(body.message, 2000);
  const lang: Lang = LANGS.includes(body.lang) ? body.lang : "ru";
  const answers: Record<string, string> = {};
  for (const k of ["home", "pets", "kids", "travel"]) {
    const v = clip(body.answers?.[k], 200);
    if (v) answers[k] = v;
  }
  if (!name || !contact || typeof body.animal_id !== "string") {
    return json({ error: "missing fields" }, 400);
  }

  const db = serviceClient();

  const { data: animal } = await db
    .from("animals")
    .select("id, short_id, name, owner_id, status, moderation")
    .eq("id", body.animal_id)
    .single();
  if (!animal || animal.moderation !== "published" || animal.status === "adopted") {
    return json({ error: "not available" }, 404);
  }

  // Rate limit by IP hash
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const ipHash = await sha256(ip + (Deno.env.get("IP_SALT") ?? "adopt-pet"));
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db
    .from("adoption_requests")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_IP_PER_HOUR) return json({ error: "too many requests" }, 429);

  const { data: inserted, error } = await db
    .from("adoption_requests")
    .insert({ animal_id: animal.id, name, contact, message, answers, lang, ip_hash: ipHash })
    .select("id")
    .single();
  if (error) return json({ error: error.message }, 500);

  // Deliver
  const { data: curator } = await db
    .from("profiles")
    .select("display_name, telegram_chat_id, lang")
    .eq("id", animal.owner_id)
    .single();

  const siteUrl = Deno.env.get("SITE_URL") ?? "";
  const render = (l: Lang, prefix = "") => {
    const t = T[l];
    const lines = [
      prefix,
      `<b>${t.title} ${escapeHtml(animal.name)}</b>`,
      `${t.name}: ${escapeHtml(name)}`,
      `${t.contact}: ${escapeHtml(contact)}`,
      ...Object.entries(answers).map(([k, v]) => `${t[k]}: ${escapeHtml(v)}`),
      message ? `\n${t.message}:\n${escapeHtml(message)}` : "",
      siteUrl ? `\n<a href="${siteUrl}/${l}/pets/${animal.short_id}/">${t.open}</a>` : "",
    ];
    return lines.filter(Boolean).join("\n");
  };

  let delivered = false;
  if (curator?.telegram_chat_id) {
    delivered = await telegramSend(curator.telegram_chat_id, render((curator.lang as Lang) ?? "ru"));
  }
  if (!delivered) {
    const { data: coords } = await db
      .from("profiles")
      .select("telegram_chat_id, lang")
      .eq("role", "coordinator")
      .eq("status", "approved")
      .not("telegram_chat_id", "is", null);
    for (const c of coords ?? []) {
      const l = (c.lang as Lang) ?? "ru";
      const prefix = `ℹ️ ${T[l].fallback} ${escapeHtml(curator?.display_name ?? "?")}`;
      if (await telegramSend(c.telegram_chat_id, render(l, prefix))) delivered = true;
    }
  }

  await db.from("adoption_requests").update({ delivered }).eq("id", inserted.id);
  return json({ ok: true });
});
