import { useState } from "preact/hooks";
import { cityName } from "../cities";
import { afterSave, deleteAnimal, must, photoUrl, sb, useAsync, type AnimalRow, type Profile, type Settings } from "./lib";
import { getLang, s } from "./strings";

export function Moderation({ onEdit }: { onEdit: (a: AnimalRow) => void }) {
  const q = useAsync(async () =>
    must(await sb.from("animals").select("*, animal_photos(*)").eq("moderation", "pending").is("deletion_requested_at", null).order("updated_at")) as AnimalRow[], []);
  const del = useAsync(async () =>
    must(await sb.from("animals").select("*, animal_photos(*)").not("deletion_requested_at", "is", null).order("deletion_requested_at")) as AnimalRow[], []);
  const owners = useAsync(async () => must(await sb.from("profiles").select("id, display_name, email")) as Pick<Profile, "id" | "display_name" | "email">[], []);
  const [err, setErr] = useState<string | null>(null);
  const ownerName = (id: string) => {
    const p = owners.data?.find((o) => o.id === id);
    return p ? p.display_name || p.email : "";
  };

  async function decide(a: AnimalRow, ok: boolean) {
    let note: string | null = null;
    if (!ok) {
      note = prompt(s("rejectReason")) ?? null;
      if (note === null) return;
    }
    must(await sb.from("animals").update(ok ? { moderation: "published", moderation_note: null } : { moderation: "rejected", moderation_note: note }).eq("id", a.id));
    if (ok) await afterSave(a.id);
    q.reload();
  }

  async function decideDelete(a: AnimalRow, ok: boolean) {
    setErr(null);
    try {
      if (ok) {
        if (!confirm(s("confirmDelete"))) return;
        await deleteAnimal(a.id);
      } else {
        must(await sb.from("animals").update({ deletion_requested_at: null, deletion_reason: null }).eq("id", a.id));
      }
      del.reload();
    } catch (e: any) {
      setErr(e.message ?? String(e));
    }
  }

  const row = (a: AnimalRow, actions: any, extra?: any) => {
    const ph = [...(a.animal_photos ?? [])].sort((x, y) => x.position - y.position)[0];
    return (
      <div class="item item-mod">
        {ph ? <img src={photoUrl(ph.thumb_path)} alt="" /> : <div class="noimg">🐾</div>}
        <div class="item-main">
          <b>{a.name}</b> <span class="hint">· {s(a.species)} · {cityName(getLang(), a.city)} · {ownerName(a.owner_id)}</span>
          {extra ?? <p class="clip">{a.description[a.source_lang] ?? ""}</p>}
        </div>
        <div class="item-actions">
          {actions}
          <button class="link-btn" onClick={() => onEdit(a)}>{s("open")}</button>
        </div>
      </div>
    );
  };

  if (q.loading || del.loading) return <p class="hint">{s("loading")}</p>;
  if (q.error || del.error) return <div class="form-msg err">{q.error || del.error}</div>;
  if (!q.data?.length && !del.data?.length) return <p class="hint">{s("empty")}</p>;
  return (
    <div>
      {err && <div class="form-msg err">{err}</div>}
      {!!del.data?.length && (
        <>
          <h3 class="mod-section">{s("delRequestsTitle")}</h3>
          <div class="list">
            {del.data.map((a) => row(a,
              <>
                <button class="btn btn-danger" onClick={() => decideDelete(a, true)}>{s("approveDelete")}</button>
                <button class="btn btn-ghost" onClick={() => decideDelete(a, false)}>{s("keepCard")}</button>
              </>,
              <p class="hint del-reason">{a.deletion_reason || "—"}</p>))}
          </div>
        </>
      )}
      {!!q.data?.length && (
        <>
          {!!del.data?.length && <h3 class="mod-section">{s("newCardsTitle")}</h3>}
          <div class="list">
            {q.data.map((a) => row(a,
              <>
                <button class="btn btn-primary" onClick={() => decide(a, true)}>{s("approve")}</button>
                <button class="btn btn-ghost" onClick={() => decide(a, false)}>{s("reject")}</button>
              </>))}
          </div>
        </>
      )}
    </div>
  );
}

export function Volunteers({ me }: { me: Profile }) {
  const q = useAsync(async () => must(await sb.from("profiles").select("*").order("created_at", { ascending: false })) as Profile[], []);
  async function patch(p: Profile, change: Partial<Profile>) {
    must(await sb.from("profiles").update(change).eq("id", p.id));
    q.reload();
    afterSave(); // names / contacts on the site may change
  }
  if (q.loading) return <p class="hint">{s("loading")}</p>;
  if (q.error) return <div class="form-msg err">{q.error}</div>;
  return (
    <div class="list">
      {q.data!.map((p) => (
        <div class="item">
          <div class="item-main">
            <b>{p.display_name || "—"}</b> <span class="hint">{p.email}</span>
            <div class="hint">
              <span class={`st st-${p.status}`}>{s(`st_${p.status}`)}</span>
              {p.role === "coordinator" && <> · <b>{s("coordinator")}</b></>}
              {!p.telegram_chat_id && <> · {s("noBot")}</>}
            </div>
          </div>
          {p.id !== me.id && (
            <div class="item-actions">
              {p.status !== "approved" && <button class="btn btn-primary" onClick={() => patch(p, { status: "approved" })}>{p.status === "blocked" ? s("unblock") : s("approve")}</button>}
              {p.status !== "blocked" && <button class="btn btn-ghost" onClick={() => patch(p, { status: "blocked" })}>{s("block")}</button>}
              {p.role !== "coordinator" && (
                <label class="chip"><input type="checkbox" checked={p.trusted} onChange={(e) => patch(p, { trusted: (e.target as HTMLInputElement).checked })} />{s("trusted")}</label>
              )}
              {p.role !== "coordinator" && p.status === "approved" && (
                <button class="link-btn" onClick={() => confirm(`${s("makeCoord")}: ${p.display_name || p.email}?`) && patch(p, { role: "coordinator", trusted: true })}>{s("makeCoord")}</button>
              )}
              {p.role === "coordinator" && (
                <button class="link-btn" onClick={() => confirm(`${s("revokeCoord")}: ${p.display_name || p.email}?`) && patch(p, { role: "volunteer" })}>{s("revokeCoord")}</button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function SettingsTab() {
  const q = useAsync(async () => must(await sb.from("settings").select("*").single()) as Settings, []);
  const [saved, setSaved] = useState(false);
  async function patch(change: Partial<Settings>) {
    setSaved(false);
    must(await sb.from("settings").update({ ...change, updated_at: new Date().toISOString() }).eq("id", true));
    q.reload();
    setSaved(true);
  }
  if (q.loading && !q.data) return <p class="hint">{s("loading")}</p>;
  if (q.error) return <div class="form-msg err">{q.error}</div>;
  const st = q.data!;
  return (
    <div class="box settings">
      <h3>{s("modMode")}</h3>
      {(["none", "untrusted", "all"] as const).map((m) => (
        <label class="radio">
          <input type="radio" name="mm" checked={st.moderation_mode === m} onChange={() => patch({ moderation_mode: m })} />
          {s(m === "none" ? "modNone" : m === "all" ? "modAll" : "modUntrusted")}
        </label>
      ))}
      {st.moderation_mode === "untrusted" && (
        <label class="inline">{s("threshold")}
          <input class="field" type="number" min="0" max="50" style="width:90px" value={st.trust_threshold}
            onChange={(e) => patch({ trust_threshold: Math.max(0, parseInt((e.target as HTMLInputElement).value || "0", 10)) })} />
        </label>
      )}
      <p class="hint">{s("modNote")}</p>
      <hr />
      <label class="radio">
        <input type="checkbox" checked={st.volunteer_approval} onChange={(e) => patch({ volunteer_approval: (e.target as HTMLInputElement).checked })} />
        {s("volApproval")}
      </label>
      {saved && <div class="form-msg ok">✓ {s("saved").split(".")[0]}</div>}
    </div>
  );
}
