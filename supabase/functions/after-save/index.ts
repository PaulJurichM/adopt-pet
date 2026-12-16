// Called by the admin after any save.
// 1. Machine-translates description / happy story into the other languages
//    (only versions that are missing or were machine translated before).
// 2. Asks GitHub Actions to rebuild the public site.
//
// Body: { animal_id?: string, rebuild?: boolean }
import { corsHeaders, dispatchRebuild, escapeHtml, json, LANGS, Lang, serviceClient, sha256, telegramSend, userClient } from "../_shared/common.ts";

const N: Record<Lang, Record<string, string>> = {
  ru: { review: "🆕 Новая карточка ждёт модерации", del: "🗑 Волонтёр просит удалить карточку", reason: "Причина", by: "Волонтёр", open: "Открыть админку" },
  en: { review: "🆕 A new card is waiting for review", del: "🗑 A volunteer asks to delete a card", reason: "Reason", by: "Volunteer", open: "Open admin" },
  ka: { review: "🆕 ახალი ბარათი ელოდება მოდერაციას", del: "🗑 მოხალისე ითხოვს ბარათის წაშლას", reason: "მიზეზი", by: "მოხალისე", open: "ადმინკის გახსნა" },
};

/** Tell coordinators (who linked the bot) about a card waiting for review or a deletion request. Once per event. */
async function notifyCoordinators(animalId: string) {
  const db = serviceClient();
  const { data: a } = await db
    .from("animals")
    .select("id, name, species, moderation, deletion_requested_at, deletion_reason, review_notified_at, deletion_notified_at, profiles!animals_owner_id_fkey(display_name, email)")
    .eq("id", animalId)
    .single();
  if (!a) return;
  const kinds: ("review" | "del")[] = [];
  if (a.moderation === "pending" && !a.review_notified_at) kinds.push("review");
  if (a.deletion_requested_at && !a.deletion_notified_at) kinds.push("del");
  if (!kinds.length) return;

  const { data: coords } = await db
    .from("profiles")
    .select("telegram_chat_id, lang")
    .eq("role", "coordinator")
    .eq("status", "approved")
    .not("telegram_chat_id", "is", null);
  const site = (Deno.env.get("SITE_URL") ?? "").replace(/\/$/, "");
  const owner = (a as any).profiles;
  const who = escapeHtml(owner?.display_name || owner?.email || "?");
  const icon = a.species === "dog" ? "🐶" : "🐱";

  for (const kind of kinds) {
    let sent = false;
    for (const c of coords ?? []) {
      const l = (LANGS.includes(c.lang as Lang) ? c.lang : "ru") as Lang;
      const lines = [`<b>${N[l][kind === "review" ? "review" : "del"]}</b>`, `${icon} ${escapeHtml(a.name)}`, `${N[l].by}: ${who}`];
      if (kind === "del" && a.deletion_reason) lines.push(`${N[l].reason}: ${escapeHtml(a.deletion_reason)}`);
      if (site) lines.push(`<a href="${site}/admin/">${N[l].open}</a>`);
      if (await telegramSend(c.telegram_chat_id, lines.join("\n"))) sent = true;
    }
    // Mark even with no linked coordinator, so a later bot link doesn't flood old events.
    await db.from("animals")
      .update(kind === "review" ? { review_notified_at: new Date().toISOString() } : { deletion_notified_at: new Date().toISOString() })
      .eq("id", a.id);
    if (!sent) console.warn("no coordinator received", kind, a.id);
  }
}

type I18n = Partial<Record<Lang, string>>;

async function translate(texts: string[], source: Lang, target: Lang): Promise<string[] | null> {
  const key = Deno.env.get("GOOGLE_TRANSLATE_API_KEY");
  if (!key || texts.length === 0) return null;
  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: texts, source, target, format: "text" }),
  });
  if (!res.ok) {
    console.error("translate failed", res.status, await res.text());
    return null;
  }
  const data = await res.json();
  return data.data.translations.map((t: { translatedText: string }) => t.translatedText);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method" }, 405);

  // Must be a signed-in user; RLS decides which animals they can see.
  const user = userClient(req);
  const { data: auth } = await user.auth.getUser();
  if (!auth?.user) return json({ error: "unauthorized" }, 401);

  const body = await req.json().catch(() => ({}));
  const animalId: string | undefined = body.animal_id;
  let translated: string[] = [];

  if (animalId) {
    const { data: animal, error } = await user
      .from("animals")
      .select("id, source_lang, description, happy_story, auto_translated")
      .eq("id", animalId)
      .single();
    if (error || !animal) return json({ error: "not found" }, 404);

    const src = animal.source_lang as Lang;
    const desc: I18n = animal.description ?? {};
    const story: I18n = animal.happy_story ?? {};
    // auto_translated[lang] = hash of the source text it was translated from
    const auto: Record<string, string | false> = animal.auto_translated ?? {};
    const srcText = [desc[src] ?? "", story[src] ?? ""];
    const srcHash = await sha256(srcText.join("\u0000"));

    for (const target of LANGS) {
      if (target === src) continue;
      const hasManual = auto[target] === false || (auto[target] === undefined && (desc[target] || story[target]));
      if (hasManual) continue;
      if (auto[target] === srcHash) continue; // up to date

      const parts = srcText.map((t) => t.trim());
      const idx = parts.map((t, i) => (t ? i : -1)).filter((i) => i >= 0);
      const out = await translate(idx.map((i) => parts[i]), src, target);
      if (!out) continue;
      const result = ["", ""];
      idx.forEach((i, k) => (result[i] = out[k]));
      desc[target] = result[0];
      story[target] = result[1];
      auto[target] = srcHash;
      translated.push(target);
    }

    if (translated.length) {
      const { error: upErr } = await serviceClient()
        .from("animals")
        .update({ description: desc, happy_story: story, auto_translated: auto })
        .eq("id", animalId);
      if (upErr) return json({ error: upErr.message }, 500);
    }
  }

  if (animalId) {
    try { await notifyCoordinators(animalId); } catch (e) { console.error("notify failed", e); }
  }

  const rebuilt = body.rebuild === false ? false : await dispatchRebuild();
  return json({ ok: true, translated, rebuilt });
});
