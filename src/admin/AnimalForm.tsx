import { useState } from "preact/hooks";
import { CITIES } from "../cities";
import { LANGS, LANG_NAMES, type Lang } from "../i18n";
import { afterSave, deleteAnimal, must, photoUrl, processImage, sb, type AnimalRow, type Tri } from "./lib";
import { getLang, s } from "./strings";

interface PhotoItem { id: string; path: string; thumb_path: string; width: number | null; height: number | null }

function monthsSince(d: string | null): number | null {
  if (!d) return null;
  const b = new Date(d), n = new Date();
  return Math.max(0, (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth());
}
function birthFrom(years: number, months: number): string | null {
  const total = years * 12 + months;
  if (!total) return null;
  const d = new Date();
  d.setDate(15);
  d.setMonth(d.getMonth() - total);
  return d.toISOString().slice(0, 10);
}

function TriSelect({ label, value, onChange }: { label: string; value: Tri; onChange: (v: Tri) => void }) {
  return (
    <label>{label}
      <select class="field" value={value} onChange={(e) => onChange((e.target as HTMLSelectElement).value as Tri)}>
        <option value="yes">{s("yes")}</option>
        <option value="no">{s("no")}</option>
        <option value="unknown">{s("unknown")}</option>
      </select>
    </label>
  );
}

export function AnimalForm({ animal, userId, coord = false, onDone }: { animal: AnimalRow | null; userId: string; coord?: boolean; onDone: () => void }) {
  const isNew = !animal;
  const [delReq, setDelReq] = useState<string | null>(animal?.deletion_requested_at ?? null);
  const [id] = useState(() => animal?.id ?? crypto.randomUUID());
  const [a, setA] = useState<Omit<AnimalRow, "id" | "short_id" | "owner_id" | "updated_at" | "animal_photos" | "deletion_requested_at" | "deletion_reason">>(() => ({
    species: animal?.species ?? "cat",
    name: animal?.name ?? "",
    sex: animal?.sex ?? "unknown",
    birth_date: animal?.birth_date ?? null,
    size: animal?.size ?? null,
    sterilized: animal?.sterilized ?? "unknown",
    vaccinated: animal?.vaccinated ?? "unknown",
    good_with_kids: animal?.good_with_kids ?? "unknown",
    good_with_cats: animal?.good_with_cats ?? "unknown",
    good_with_dogs: animal?.good_with_dogs ?? "unknown",
    city: animal?.city ?? "tbilisi",
    district: animal?.district ?? "",
    status: animal?.status ?? "looking",
    moderation: animal?.moderation ?? "draft",
    moderation_note: animal?.moderation_note ?? null,
    source_lang: animal?.source_lang ?? getLang(),
    description: { ...(animal?.description ?? {}) },
    happy_story: { ...(animal?.happy_story ?? {}) },
    auto_translated: { ...(animal?.auto_translated ?? {}) },
  }));
  const m0 = monthsSince(animal?.birth_date ?? null);
  const [years, setYears] = useState(m0 === null ? "" : String(Math.floor(m0 / 12)));
  const [months, setMonths] = useState(m0 === null ? "" : String(m0 % 12));
  const [photos, setPhotos] = useState<PhotoItem[]>(() =>
    [...(animal?.animal_photos ?? [])].sort((x, y) => x.position - y.position));
  const [removed, setRemoved] = useState<PhotoItem[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [transTab, setTransTab] = useState<Lang>(LANGS.find((l) => l !== a.source_lang)!);

  const set = <K extends keyof typeof a>(k: K, v: (typeof a)[K]) => setA((x) => ({ ...x, [k]: v }));
  const setText = (field: "description" | "happy_story", l: Lang, v: string) => {
    setA((x) => {
      const next = { ...x, [field]: { ...x[field], [l]: v } };
      if (l !== x.source_lang) next.auto_translated = { ...x.auto_translated, [l]: false }; // now manual
      return next;
    });
  };
  const retranslate = (l: Lang) => setA((x) => {
    const auto = { ...x.auto_translated };
    delete auto[l];
    return { ...x, auto_translated: auto, description: { ...x.description, [l]: "" }, happy_story: { ...x.happy_story, [l]: "" } };
  });

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(s("uploading"));
    setMsg(null);
    try {
      const added: PhotoItem[] = [];
      for (const file of Array.from(files)) {
        const img = await processImage(file);
        const pid = crypto.randomUUID();
        const ext = img.large.type === "image/webp" ? "webp" : "jpg";
        const path = `${userId}/${id}/${pid}.${ext}`;
        const thumb = `${userId}/${id}/${pid}_t.${ext}`;
        must(await sb.storage.from("animal-photos").upload(path, img.large, { contentType: img.large.type, upsert: false }));
        must(await sb.storage.from("animal-photos").upload(thumb, img.thumb, { contentType: img.thumb.type, upsert: false }));
        added.push({ id: pid, path, thumb_path: thumb, width: img.width, height: img.height });
      }
      setPhotos((p) => [...p, ...added]);
    } catch (e: any) {
      setMsg({ kind: "err", text: e.message ?? String(e) });
    } finally {
      setBusy(null);
    }
  }

  const move = (i: number, d: number) => setPhotos((p) => {
    const j = i + d;
    if (j < 0 || j >= p.length) return p;
    const n = [...p];
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  });
  const removePhoto = (i: number) => {
    setRemoved((r) => [...r, photos[i]]);
    setPhotos((p) => p.filter((_, k) => k !== i));
  };

  async function save(target: AnimalRow["moderation"]) {
    if (!a.name.trim() || !a.city) { setMsg({ kind: "err", text: s("required") }); return; }
    setBusy(s("saving"));
    setMsg(null);
    try {
      const y = parseInt(years || "0", 10) || 0, m = parseInt(months || "0", 10) || 0;
      const row = {
        ...a,
        name: a.name.trim(),
        district: a.district.trim(),
        birth_date: years === "" && months === "" ? null : birthFrom(y, m),
        size: a.species === "cat" && !a.size ? "small" : a.size,
        moderation: target,
      };
      const { moderation_note, ...payload } = row;
      const saved = isNew
        ? must(await sb.from("animals").insert({ id, owner_id: userId, ...payload }).select("moderation").single())
        : must(await sb.from("animals").update(payload).eq("id", id).select("moderation").single());

      // Photos: drop removed rows, upsert the rest in order
      if (removed.length) {
        must(await sb.from("animal_photos").delete().in("id", removed.map((p) => p.id)));
      }
      if (photos.length) {
        must(await sb.from("animal_photos").upsert(photos.map((p, position) => ({ ...p, animal_id: id, position }))));
      }
      if (removed.length) {
        await sb.storage.from("animal-photos").remove(removed.flatMap((p) => [p.path, p.thumb_path]));
        setRemoved([]);
      }

      await afterSave(id);
      set("moderation", (saved as any).moderation);
      setMsg({ kind: "ok", text: (saved as any).moderation === "pending" && target === "published" ? s("sentToReview") : s("saved") });
      if (isNew) setTimeout(onDone, 900);
    } catch (e: any) {
      setMsg({ kind: "err", text: e.message ?? String(e) });
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!confirm(s("confirmDelete"))) return;
    setBusy(s("saving"));
    try {
      if (removed.length) await sb.storage.from("animal-photos").remove(removed.flatMap((p) => [p.path, p.thumb_path]));
      await deleteAnimal(id);
      onDone();
    } catch (e: any) {
      setMsg({ kind: "err", text: e.message ?? String(e) });
      setBusy(null);
    }
  }

  async function requestDelete(on: boolean) {
    let reason: string | null = null;
    if (on) {
      reason = prompt(s("deleteReasonPrompt"));
      if (reason === null) return;
    }
    setBusy(s("saving"));
    try {
      const row = must(await sb.from("animals")
        .update({ deletion_requested_at: on ? new Date().toISOString() : null, deletion_reason: on ? reason!.trim() || null : null })
        .eq("id", id).select("deletion_requested_at").single()) as { deletion_requested_at: string | null };
      setDelReq(row.deletion_requested_at);
      if (on) await afterSave(id, { rebuild: false }); // notifies coordinators
      setMsg(on ? { kind: "ok", text: s("deleteRequested") } : null);
    } catch (e: any) {
      setMsg({ kind: "err", text: e.message ?? String(e) });
    } finally {
      setBusy(null);
    }
  }

  const others = LANGS.filter((l) => l !== a.source_lang);
  const badge = (l: Lang) => {
    const v = a.auto_translated[l];
    if (typeof v === "string") return <span class="mini auto">{s("autoBadge")}</span>;
    if (v === false || a.description[l] || a.happy_story[l]) return <span class="mini manual">{s("manualBadge")}</span>;
    return null;
  };

  return (
    <div class="admin-form">
      <div class="form-head">
        <button class="link-btn" onClick={onDone}>← {s("tabAnimals")}</button>
        {!isNew && <span class={`mod mod-${a.moderation}`}>{s(`mod_${a.moderation}`)}</span>}
      </div>

      {a.moderation === "rejected" && animal?.moderation_note && (
        <div class="form-msg err"><b>{s("rejectedNote")}:</b> {animal.moderation_note}</div>
      )}

      <section class="box">
        <div class="grid2">
          <label>{s("name")}<input class="field" value={a.name} maxLength={60} onInput={(e) => set("name", (e.target as HTMLInputElement).value)} /></label>
          <label>{s("species")}
            <select class="field" value={a.species} onChange={(e) => set("species", (e.target as HTMLSelectElement).value as any)}>
              <option value="cat">{s("cat")}</option><option value="dog">{s("dog")}</option>
            </select>
          </label>
          <label>{s("sex")}
            <select class="field" value={a.sex} onChange={(e) => set("sex", (e.target as HTMLSelectElement).value as any)}>
              <option value="female">{s("female")}</option><option value="male">{s("male")}</option><option value="unknown">{s("unknown")}</option>
            </select>
          </label>
          <label>{s("ageNow")}
            <span class="age">
              <input class="field" type="number" min="0" max="25" inputMode="numeric" value={years} onInput={(e) => setYears((e.target as HTMLInputElement).value)} /> {s("years")}
              <input class="field" type="number" min="0" max="11" inputMode="numeric" value={months} onInput={(e) => setMonths((e.target as HTMLInputElement).value)} /> {s("months")}
            </span>
          </label>
          {a.species === "dog" && (
            <label>{s("size")}
              <select class="field" value={a.size ?? ""} onChange={(e) => set("size", ((e.target as HTMLSelectElement).value || null) as any)}>
                <option value="">—</option>
                <option value="small">{s("small")}</option><option value="medium">{s("medium")}</option><option value="large">{s("large")}</option>
              </select>
            </label>
          )}
          <label>{s("city")}
            <select class="field" value={a.city} onChange={(e) => set("city", (e.target as HTMLSelectElement).value)}>
              {Object.entries(CITIES).map(([k, v]) => <option value={k}>{v[getLang()]}</option>)}
            </select>
          </label>
          <label>{s("district")}<input class="field" value={a.district} maxLength={60} onInput={(e) => set("district", (e.target as HTMLInputElement).value)} /></label>
        </div>
        <div class="grid3">
          <TriSelect label={s("sterilized")} value={a.sterilized} onChange={(v) => set("sterilized", v)} />
          <TriSelect label={s("vaccinated")} value={a.vaccinated} onChange={(v) => set("vaccinated", v)} />
          <TriSelect label={s("kids")} value={a.good_with_kids} onChange={(v) => set("good_with_kids", v)} />
          <TriSelect label={s("cats")} value={a.good_with_cats} onChange={(v) => set("good_with_cats", v)} />
          <TriSelect label={s("dogs")} value={a.good_with_dogs} onChange={(v) => set("good_with_dogs", v)} />
        </div>
      </section>

      <section class="box">
        <h3>{s("photos")}</h3>
        <p class="hint">{s("photoHint")}</p>
        <div class="photo-grid">
          {photos.map((p, i) => (
            <figure class={i === 0 ? "cover" : ""}>
              <img src={photoUrl(p.thumb_path)} alt="" />
              <div class="photo-tools">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="←">←</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === photos.length - 1} aria-label="→">→</button>
                <button type="button" onClick={() => removePhoto(i)} aria-label={s("delete")}>✕</button>
              </div>
            </figure>
          ))}
          <label class="photo-add">
            <input type="file" accept="image/*" multiple hidden onChange={(e) => { const el = e.target as HTMLInputElement; addFiles(el.files); el.value = ""; }} />
            <span>🖼️<br />{s("addPhotos")}</span>
          </label>
          <label class="photo-add photo-cam">
            <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const el = e.target as HTMLInputElement; addFiles(el.files); el.value = ""; }} />
            <span>📸<br />{s("takePhoto")}</span>
          </label>
        </div>
        <details class="photo-help">
          <summary>{s("photoHelpTitle")}</summary>
          <p><b>{s("photoHelpGalleryT")}</b> {s("photoHelpGallery")}</p>
          <p><b>Android:</b> {s("photoHelpAndroid")}</p>
          <p><b>iPhone:</b> {s("photoHelpIos")}</p>
          <p><b>{s("photoHelpCamT")}</b> {s("photoHelpCam")}</p>
          <p>{s("photoHelpTips")}</p>
        </details>
      </section>

      <section class="box">
        <div class="row-between">
          <h3>{s("description")}</h3>
          <label class="inline">{s("writeIn")}
            <select class="field" value={a.source_lang} onChange={(e) => {
              const l = (e.target as HTMLSelectElement).value as Lang;
              set("source_lang", l);
              setTransTab(LANGS.find((x) => x !== l)!);
            }}>
              {LANGS.map((l) => <option value={l}>{LANG_NAMES[l]}</option>)}
            </select>
          </label>
        </div>
        <textarea class="field" rows={6} placeholder={s("descrHint")} value={a.description[a.source_lang] ?? ""}
          onInput={(e) => setText("description", a.source_lang, (e.target as HTMLTextAreaElement).value)} />

        <label>{s("status")}
          <select class="field" value={a.status} onChange={(e) => set("status", (e.target as HTMLSelectElement).value as any)}>
            <option value="looking">{s("looking")}</option><option value="reserved">{s("reserved")}</option><option value="adopted">{s("adopted")}</option>
          </select>
        </label>
        {a.status === "adopted" && (
          <label>{s("happyStory")}
            <textarea class="field" rows={4} placeholder={s("happyHint")} value={a.happy_story[a.source_lang] ?? ""}
              onInput={(e) => setText("happy_story", a.source_lang, (e.target as HTMLTextAreaElement).value)} />
          </label>
        )}

        <details class="trans">
          <summary>{s("translations")}</summary>
          <p class="hint">{s("transHint")}</p>
          <div class="tabs">
            {others.map((l) => (
              <button type="button" class={transTab === l ? "on" : ""} onClick={() => setTransTab(l)}>{LANG_NAMES[l]} {badge(l)}</button>
            ))}
          </div>
          <textarea class="field" rows={5} value={a.description[transTab] ?? ""}
            onInput={(e) => setText("description", transTab, (e.target as HTMLTextAreaElement).value)} />
          {a.status === "adopted" && (
            <textarea class="field" rows={3} placeholder={s("happyStory")} value={a.happy_story[transTab] ?? ""}
              onInput={(e) => setText("happy_story", transTab, (e.target as HTMLTextAreaElement).value)} />
          )}
          <button type="button" class="link-btn" onClick={() => retranslate(transTab)}>↻ {s("retranslate")}</button>
        </details>
      </section>

      {delReq && !coord && <div class="form-msg warn">{s("deletePendingNote")}</div>}
      {msg && <div class={`form-msg ${msg.kind}`}>{msg.text}</div>}

      <div class="actions">
        {a.moderation === "published" ? (
          <>
            <button class="btn btn-primary" disabled={!!busy} onClick={() => save("published")}>{busy ?? s("save")}</button>
            <button class="btn btn-ghost" disabled={!!busy} onClick={() => save("draft")}>{s("unpublish")}</button>
          </>
        ) : (
          <>
            <button class="btn btn-primary" disabled={!!busy} onClick={() => save(a.moderation === "pending" ? "pending" : "published")}>
              {busy ?? (a.moderation === "pending" ? s("save") : s("publish"))}
            </button>
            {a.moderation !== "pending" && <button class="btn btn-ghost" disabled={!!busy} onClick={() => save("draft")}>{s("saveDraft")}</button>}
          </>
        )}
        {!isNew && coord && <button class="btn btn-danger" disabled={!!busy} onClick={remove}>{s("delete")}</button>}
        {!isNew && !coord && (delReq
          ? <button class="btn btn-ghost" disabled={!!busy} onClick={() => requestDelete(false)}>{s("cancelDeleteRequest")}</button>
          : <button class="btn btn-danger" disabled={!!busy} onClick={() => requestDelete(true)}>{s("requestDelete")}</button>)}
      </div>
    </div>
  );
}
