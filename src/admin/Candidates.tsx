// Coordinators: applications from the public form /<lang>/coordinator/.
import { useState } from "preact/hooks";
import { QUESTIONS, SECTIONS, answerText, pick } from "../coordinatorForm";
import { BASE, must, sb, useAsync } from "./lib";
import { getLang, s } from "./strings";

interface Application {
  id: string; name: string; contact: string; lang: string; created_at: string;
  answers: Record<string, string | string[]>;
  reviewed_at: string | null; note: string | null;
  reviewer: { display_name: string; email: string } | null;
}

export function CandidatesTab({ uid, onChange }: { uid: string; onChange: () => void }) {
  const [reviewed, setReviewed] = useState(false);
  const [copied, setCopied] = useState(false);
  const q = useAsync(async () => {
    let r = sb.from("coordinator_applications")
      .select("id, name, contact, lang, created_at, answers, reviewed_at, note, reviewer:profiles!coordinator_applications_reviewed_by_fkey(display_name, email)")
      .order("created_at", { ascending: false }).limit(200);
    r = reviewed ? r.not("reviewed_at", "is", null) : r.is("reviewed_at", null);
    return must(await r) as unknown as Application[];
  }, [reviewed]);

  const formUrl = new URL(`${BASE}${getLang()}/coordinator/`, location.href).href;
  async function copy() {
    try { await navigator.clipboard.writeText(formUrl); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the link is visible anyway */ }
  }
  async function toggle(a: Application) {
    must(await sb.from("coordinator_applications")
      .update(a.reviewed_at ? { reviewed_at: null, reviewed_by: null } : { reviewed_at: new Date().toISOString(), reviewed_by: uid })
      .eq("id", a.id));
    q.reload();
    onChange();
  }

  return (
    <div>
      <div class="cand-link">
        <span class="hint">{s("candFormLink")}:</span> <a href={formUrl} target="_blank" rel="noopener">{formUrl}</a>{" "}
        <button class="link-btn" onClick={copy}>{copied ? `✓ ${s("candCopied")}` : s("candCopy")}</button>
      </div>
      <div class="seg" style="margin-bottom:12px">
        <label><input type="radio" checked={!reviewed} onChange={() => setReviewed(false)} /><span>{s("candNew")}</span></label>
        <label><input type="radio" checked={reviewed} onChange={() => setReviewed(true)} /><span>{s("candReviewed")}</span></label>
      </div>
      {q.loading && !q.data && <p class="hint">{s("loading")}</p>}
      {q.error && <div class="form-msg err">{q.error}</div>}
      {q.data && q.data.length === 0 && <p class="hint">{s("empty")}</p>}
      <div class="list">
        {q.data?.map((a) => <Card key={a.id} a={a} onToggle={() => toggle(a)} />)}
      </div>
    </div>
  );
}

function Card({ a, onToggle }: { a: Application; onToggle: () => void }) {
  const lang = getLang();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(a.note ?? "");
  const [saved, setSaved] = useState(false);
  const short = QUESTIONS.filter((q) => ["city", "hours", "response"].includes(q.key))
    .map((q) => answerText(lang, q, a.answers[q.key])).filter(Boolean).join(" · ");

  async function saveNote() {
    must(await sb.from("coordinator_applications").update({ note: note.trim() || null }).eq("id", a.id));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div class="item item-mod cand">
      <div class="item-main">
        <span><b>{a.name}</b> <span class="hint">· {new Date(a.created_at).toLocaleString(lang)}</span></span>
        <div>{s("candContact")}: {a.contact}</div>
        {short && <div class="hint">{short}</div>}
        {a.reviewed_at && a.reviewer && <div class="hint">✓ {a.reviewer.display_name || a.reviewer.email} · {new Date(a.reviewed_at).toLocaleDateString(lang)}</div>}
        <details open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
          <summary>{s("candAll")}</summary>
          {SECTIONS.map((sec) => {
            const qs = QUESTIONS.filter((q) => q.section === sec.key && answerText(lang, q, a.answers[q.key]));
            if (!qs.length) return null;
            return (
              <div class="cand-sec">
                <h4>{pick(lang, sec.title)}</h4>
                {qs.map((q) => (
                  <div class="cand-qa">
                    <div class="hint">{pick(lang, q.label)}</div>
                    <p class="bug-text">{answerText(lang, q, a.answers[q.key])}</p>
                  </div>
                ))}
              </div>
            );
          })}
          <label class="cand-note">
            <span class="hint">{s("candNote")}</span>
            <textarea class="field" rows={2} maxLength={3000} value={note} onInput={(e) => setNote((e.currentTarget as HTMLTextAreaElement).value)} />
          </label>
          <button class="btn btn-ghost" onClick={saveNote}>{saved ? `✓ ${s("candNoteSaved")}` : s("candSaveNote")}</button>
        </details>
      </div>
      <div class="item-actions">
        <button class={a.reviewed_at ? "btn btn-ghost" : "btn btn-primary"} onClick={onToggle}>
          {a.reviewed_at ? s("candReopen") : s("candMarkReviewed")}
        </button>
      </div>
    </div>
  );
}
