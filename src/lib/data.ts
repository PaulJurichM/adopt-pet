import type { Lang } from "../i18n";
import { mockAnimals } from "./mock";

export type Tri = "yes" | "no" | "unknown";

export interface Photo {
  url: string;
  thumb: string;
  width?: number | null;
  height?: number | null;
}

export interface Curator {
  id: string;
  display_name: string;
  contact_mode: "open" | "hidden";
  telegram_username?: string | null;
  whatsapp_phone?: string | null;
  phone?: string | null;
}

export interface Animal {
  id: string;
  short_id: string;
  name: string;
  species: "cat" | "dog";
  sex: "male" | "female" | "unknown";
  birth_date: string | null;
  size: "small" | "medium" | "large" | null;
  sterilized: Tri;
  vaccinated: Tri;
  good_with_kids: Tri;
  good_with_cats: Tri;
  good_with_dogs: Tri;
  city: string;
  district: string;
  can_deliver: boolean;
  status: "looking" | "reserved" | "adopted";
  source_lang: Lang;
  description: Partial<Record<Lang, string>>;
  happy_story: Partial<Record<Lang, string>>;
  auto_translated: Record<string, string | false>;
  adopted_at: string | null;
  published_at: string | null;
  photos: Photo[];
  curator: Curator | null;
}

export const SUPABASE_URL = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
export const SUPABASE_ANON_KEY = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;
export const IS_DEMO = !SUPABASE_URL || !SUPABASE_ANON_KEY;

const FIELDS = [
  "id", "short_id", "name", "species", "sex", "birth_date", "size",
  "sterilized", "vaccinated", "good_with_kids", "good_with_cats", "good_with_dogs",
  "city", "district", "can_deliver", "status", "source_lang", "description", "happy_story",
  "auto_translated", "adopted_at", "published_at", "owner_id",
  "animal_photos(path,thumb_path,width,height,position)",
].join(",");

async function rest<T>(path: string, from = 0, to = 999): Promise<T[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: {
      apikey: SUPABASE_ANON_KEY!,
      ...(SUPABASE_ANON_KEY!.startsWith("eyJ") ? { Authorization: `Bearer ${SUPABASE_ANON_KEY}` } : {}),
      Range: `${from}-${to}`,
      "Range-Unit": "items",
    },
  });
  if (!res.ok) throw new Error(`Supabase ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

async function restAll<T>(path: string): Promise<T[]> {
  const page = 1000;
  const out: T[] = [];
  for (let from = 0; ; from += page) {
    const chunk = await rest<T>(path, from, from + page - 1);
    out.push(...chunk);
    if (chunk.length < page) break;
  }
  return out;
}

// Absolute URLs (e.g. demo images shipped with the site) are used as is
const publicUrl = (p: string) => (/^https?:\/\//.test(p) ? p : `${SUPABASE_URL}/storage/v1/object/public/animal-photos/${p}`);

async function load(): Promise<Animal[]> {
  if (IS_DEMO) return mockAnimals();

  const [rows, curators] = await Promise.all([
    restAll<any>(`animals?select=${FIELDS}&moderation=eq.published&order=published_at.desc`),
    restAll<Curator>(`public_curators?select=*`),
  ]);
  const byId = new Map(curators.map((c) => [c.id, c]));

  return rows.map((r) => {
    const photos = [...(r.animal_photos ?? [])]
      .sort((a: any, b: any) => a.position - b.position)
      .map((p: any) => ({ url: publicUrl(p.path), thumb: publicUrl(p.thumb_path), width: p.width, height: p.height }));
    const { animal_photos, owner_id, ...rest } = r;
    return { ...rest, photos, curator: byId.get(owner_id) ?? null } as Animal;
  });
}

let cache: Promise<Animal[]> | null = null;
export function getAnimals(): Promise<Animal[]> {
  return (cache ??= load());
}

/** Text in the requested language, falling back to the source language. */
export function pickText(
  a: Pick<Animal, "source_lang" | "auto_translated">,
  field: Partial<Record<Lang, string>>,
  lang: Lang,
): { text: string; auto: boolean; fallback: boolean } {
  const own = field[lang]?.trim();
  if (own) {
    const auto = lang !== a.source_lang && typeof a.auto_translated?.[lang] === "string";
    return { text: own, auto, fallback: false };
  }
  return { text: field[a.source_lang]?.trim() ?? "", auto: false, fallback: lang !== a.source_lang };
}
