// Coordinators: is the catalog ready to be shown to a big audience (e.g. a large Telegram channel)?
// Thresholds agreed with the project owner; change them in GOALS below.
import { useState } from "preact/hooks";
import { must, sb, useAsync } from "./lib";
import { getLang } from "./strings";

const GOALS = {
  looking: 20,      // published cards "looking for a home"
  perSpecies: 5,    // at least this many cats AND dogs among them
  cities: 3,        // different cities (Tbilisi is a separate check)
  volunteers: 5,    // different curators of those cards
  coordinators: 2,  // approved coordinators
  weekly: 5,        // new published cards per week, averaged over the last 4 weeks
  staleDays: 30,    // a "reserved" card untouched this long counts as stale
};

type Row = { species: "cat" | "dog"; city: string | null; owner_id: string; status: string; moderation: string; created_at: string; published_at: string | null; updated_at: string; adopted_at: string | null };

const T = {
  title: { ru: "Готовность каталога", en: "Catalog readiness" },
  sub: { ru: "Когда всё зелёное — можно звать большую аудиторию.", en: "When everything is green, it's time to invite a big audience." },
  ready: { ru: "Готов к большому анонсу", en: "Ready for a big announcement" },
  notReady: { ru: "Пока рано для большого анонса", en: "Too early for a big announcement" },
  looking: { ru: "Карточек «ищет дом»", en: "Cards “looking for a home”" },
  cats: { ru: "Кошек", en: "Cats" },
  dogs: { ru: "Собак", en: "Dogs" },
  cities: { ru: "Городов", en: "Cities" },
  tbilisi: { ru: "Есть карточки из Тбилиси", en: "Cards from Tbilisi" },
  yes: { ru: "да", en: "yes" },
  no: { ru: "нет", en: "no" },
  volunteers: { ru: "Волонтёров с карточками", en: "Volunteers with cards" },
  coordinators: { ru: "Координаторов", en: "Coordinators" },
  weekly: { ru: "Новых карточек в неделю (за 4 недели)", en: "New cards per week (last 4 weeks)" },
  stale: { ru: "Забронированы больше 30 дней без изменений", en: "Reserved over 30 days with no changes" },
  outcome: { ru: "Результат", en: "Outcome" },
  adopted: { ru: "Пристроено за 60 дней", en: "Adopted in the last 60 days" },
  perCard: { ru: "Заявок на одну карточку «ищет дом»", en: "Requests per “looking” card" },
  met: { ru: "выполнено", en: "met" },
  notMet: { ru: "не выполнено", en: "not met" },
  show: { ru: "Показать", en: "Show" },
  hide: { ru: "Свернуть", en: "Hide" },
};
const t = (x: { ru: string; en: string }) => (getLang() === "ru" ? x.ru : x.en);

export function CatalogHealth() {
  const [open, setOpen] = useState(() => { try { return localStorage.getItem("health-open") !== "0"; } catch { return true; } });
  const q = useAsync(async () => {
    const [animals, coords, requests] = await Promise.all([
      sb.from("animals").select("species, city, owner_id, status, moderation, created_at, published_at, updated_at, adopted_at").limit(5000),
      sb.from("profiles").select("id", { count: "exact", head: true }).eq("role", "coordinator").eq("status", "approved"),
      sb.from("adoption_requests").select("id", { count: "exact", head: true }),
    ]);
    return { rows: must(animals) as Row[], coordinators: coords.count ?? 0, requests: requests.count ?? 0 };
  }, []);

  function toggle() {
    const next = !open;
    setOpen(next);
    try { localStorage.setItem("health-open", next ? "1" : "0"); } catch { /* fine */ }
  }

  if (!q.data) return null;
  const { rows, coordinators, requests } = q.data;
  const now = Date.now();
  const day = 86_400_000;
  const live = rows.filter((r) => r.moderation === "published");
  const looking = live.filter((r) => r.status === "looking");
  const cats = looking.filter((r) => r.species === "cat").length;
  const dogs = looking.filter((r) => r.species === "dog").length;
  const cities = new Set(looking.map((r) => r.city).filter(Boolean));
  const volunteers = new Set(looking.map((r) => r.owner_id)).size;
  const recent = live.filter((r) => now - Date.parse(r.published_at ?? r.created_at) <= 28 * day).length;
  const weekly = Math.round((recent / 4) * 10) / 10;
  const stale = live.filter((r) => r.status === "reserved" && now - Date.parse(r.updated_at) > GOALS.staleDays * day).length;
  const adopted = live.filter((r) => r.adopted_at && now - Date.parse(r.adopted_at) <= 60 * day).length;
  const perCard = looking.length ? Math.round((requests / looking.length) * 10) / 10 : 0;

  const checks: { label: string; value: string; ok: boolean }[] = [
    { label: t(T.looking), value: `${looking.length} / ${GOALS.looking}`, ok: looking.length >= GOALS.looking },
    { label: t(T.cats), value: `${cats} / ${GOALS.perSpecies}`, ok: cats >= GOALS.perSpecies },
    { label: t(T.dogs), value: `${dogs} / ${GOALS.perSpecies}`, ok: dogs >= GOALS.perSpecies },
    { label: t(T.cities), value: `${cities.size} / ${GOALS.cities}`, ok: cities.size >= GOALS.cities },
    { label: t(T.tbilisi), value: cities.has("tbilisi") ? t(T.yes) : t(T.no), ok: cities.has("tbilisi") },
    { label: t(T.volunteers), value: `${volunteers} / ${GOALS.volunteers}`, ok: volunteers >= GOALS.volunteers },
    { label: t(T.coordinators), value: `${coordinators} / ${GOALS.coordinators}`, ok: coordinators >= GOALS.coordinators },
    { label: t(T.weekly), value: `${weekly} / ${GOALS.weekly}`, ok: weekly >= GOALS.weekly },
    { label: t(T.stale), value: String(stale), ok: stale === 0 },
  ];
  const done = checks.filter((c) => c.ok).length;
  const allOk = done === checks.length;

  return (
    <section class="box health" aria-labelledby="health-title">
      <div class="row-between">
        <div>
          <h3 id="health-title">{t(T.title)} · {done}/{checks.length}</h3>
          <p class="hint">{allOk ? `✓ ${t(T.ready)}` : t(T.notReady)}</p>
        </div>
        <button class="link-btn" onClick={toggle} aria-expanded={open}>{open ? t(T.hide) : t(T.show)}</button>
      </div>
      {open && (
        <>
          <ul class="health-list">
            {checks.map((c) => (
              <li class={c.ok ? "ok" : "no"}>
                <span class="health-mark" role="img" aria-label={c.ok ? t(T.met) : t(T.notMet)}>{c.ok ? "✓" : "○"}</span>
                <span class="health-label">{c.label}</span>
                <b>{c.value}</b>
              </li>
            ))}
          </ul>
          <p class="hint"><b>{t(T.outcome)}:</b> {t(T.adopted)} — {adopted} · {t(T.perCard)} — {perCard}</p>
          <p class="hint">{t(T.sub)}</p>
        </>
      )}
    </section>
  );
}
