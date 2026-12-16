import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useEffect, useState } from "preact/hooks";
import type { Lang } from "../i18n";

const URL_ = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
export const CONFIGURED = !!URL_ && !!KEY;
// Social sign-in providers enabled in Supabase, e.g. "google,facebook"
export const PROVIDERS = ((import.meta.env.PUBLIC_AUTH_PROVIDERS as string | undefined) ?? "")
  .split(",").map((x) => x.trim()).filter(Boolean) as ("google" | "facebook" | "apple")[];
export const BOT = (import.meta.env.PUBLIC_TELEGRAM_BOT as string | undefined) ?? "";
export const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export const sb: SupabaseClient = CONFIGURED
  ? createClient(URL_!, KEY!, { auth: { persistSession: true, detectSessionInUrl: true } })
  : (null as unknown as SupabaseClient);

export const photoUrl = (path: string) => (/^https?:\/\//.test(path) ? path : `${URL_}/storage/v1/object/public/animal-photos/${path}`);

export type Tri = "yes" | "no" | "unknown";
export interface Profile {
  id: string; email: string; display_name: string;
  role: "volunteer" | "coordinator"; status: "pending" | "approved" | "blocked";
  trusted: boolean; lang: Lang; contact_mode: "open" | "hidden";
  telegram_username: string | null; whatsapp_phone: string | null; phone: string | null;
  telegram_chat_id: number | null; link_token: string; created_at: string; requests_seen_at: string;
}
export interface PhotoRow { id: string; path: string; thumb_path: string; width: number | null; height: number | null; position: number }
export interface AnimalRow {
  id: string; short_id: string; owner_id: string; species: "cat" | "dog"; name: string;
  sex: "male" | "female" | "unknown"; birth_date: string | null; size: "small" | "medium" | "large" | null;
  sterilized: Tri; vaccinated: Tri; good_with_kids: Tri; good_with_cats: Tri; good_with_dogs: Tri;
  city: string; district: string; can_deliver: boolean; status: "looking" | "reserved" | "adopted";
  moderation: "draft" | "pending" | "published" | "rejected"; moderation_note: string | null; deletion_requested_at: string | null; deletion_reason: string | null;
  source_lang: Lang; description: Partial<Record<Lang, string>>; happy_story: Partial<Record<Lang, string>>;
  auto_translated: Record<string, string | false>; updated_at: string; animal_photos?: PhotoRow[];
}
export interface Settings { moderation_mode: "none" | "untrusted" | "all"; trust_threshold: number; volunteer_approval: boolean }

/** Translate, rebuild the public site. Errors are non-fatal. */
/** Coordinator only: removes the card, its photo rows and files. */
export async function deleteAnimal(id: string) {
  const ph = must(await sb.from("animal_photos").select("path, thumb_path").eq("animal_id", id)) as { path: string; thumb_path: string }[];
  must(await sb.from("animals").delete().eq("id", id));
  if (ph.length) await sb.storage.from("animal-photos").remove(ph.flatMap((p) => [p.path, p.thumb_path]));
  await afterSave();
}

export async function afterSave(animalId?: string, opts: { rebuild?: boolean } = {}) {
  try {
    await sb.functions.invoke("after-save", { body: { animal_id: animalId, rebuild: opts.rebuild } });
  } catch (e) {
    console.warn("after-save failed", e);
  }
}

// ---------------------------------------------------------------------------
// Image processing: resize in the browser before upload to save storage.
// ---------------------------------------------------------------------------
async function encode(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  const webp = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
  if (webp && webp.type === "image/webp") return webp;
  // Safari may not encode WebP
  return (await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality)))!;
}

function draw(bmp: ImageBitmap, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c;
}

export async function processImage(file: File) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" } as ImageBitmapOptions);
  const big = draw(bmp, 1600);
  const small = draw(bmp, 520);
  const [large, thumb] = await Promise.all([encode(big, 0.8), encode(small, 0.75)]);
  return { large, thumb, width: big.width, height: big.height };
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, set] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    set((s) => ({ ...s, loading: true }));
    fn().then(
      (data) => alive && set({ data, loading: false }),
      (e) => alive && set({ error: String(e?.message ?? e), loading: false }),
    );
    return () => { alive = false; };
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((x) => x + 1) };
}

export function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}
