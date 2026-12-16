// Called by the admin after any save.
// 1. Machine-translates description / happy story into the other languages
//    (only versions that are missing or were machine translated before).
// 2. Asks GitHub Actions to rebuild the public site.
//
// Body: { animal_id?: string, rebuild?: boolean }
import { corsHeaders, dispatchRebuild, json, LANGS, Lang, serviceClient, sha256, userClient } from "../_shared/common.ts";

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

  const rebuilt = body.rebuild === false ? false : await dispatchRebuild();
  return json({ ok: true, translated, rebuilt });
});
