import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "preact/hooks";
import { cityName } from "../cities";
import { LANGS, LANG_NAMES, type Lang } from "../i18n";
import { AnimalForm } from "./AnimalForm";
import { CandidatesTab } from "./Candidates";
import { CatalogHealth } from "./CatalogHealth";
import { Moderation, SettingsTab, Volunteers } from "./Coordinator";
import { BASE, BOT, CONFIGURED, PROVIDERS, afterSave, must, photoUrl, sb, useAsync, type AnimalRow, type Profile } from "./lib";
import { getLang, initLang, s, setLang, useLang } from "./strings";

initLang();

type Tab = "animals" | "requests" | "moderation" | "volunteers" | "candidates" | "problems" | "settings" | "profile";

export default function App() {
  useLang();
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!CONFIGURED) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, sess) => setSession(sess));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!CONFIGURED) return <Frame><div class="form-msg err">{s("notConfigured")}</div></Frame>;
  if (session === undefined) return <Frame><p class="hint">{s("loading")}</p></Frame>;
  if (!session) return <Frame><Login /></Frame>;
  return <Signed session={session} />;
}

function LangPicker() {
  const cur = useLang();
  return (
    <div class="langs">
      {LANGS.map((l) => (
        <a href="#" aria-current={l === cur ? "true" : undefined} onClick={(e) => { e.preventDefault(); setLang(l); }}>{l.toUpperCase()}</a>
      ))}
    </div>
  );
}

function ThemeToggle() {
  const [, force] = useState(0);
  const dark = typeof document !== "undefined" && document.documentElement.dataset.theme === "dark";
  return (
    <button class="theme-toggle" type="button" aria-label="Theme" title="Theme"
      onClick={() => { (window as any).__toggleTheme?.(); force((x) => x + 1); }}>
      {dark ? "☀" : "☾"}
    </button>
  );
}

// In-app browsers (Facebook, Instagram, Messenger, Telegram, Android WebView…)
// keep their own short-lived storage, so the login is often forgotten there.
const UA = typeof navigator !== "undefined" ? navigator.userAgent : "";
const IN_APP = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|Telegram|Line\/|MicroMessenger|; wv\)/i.test(UA);
const IS_ANDROID = /Android/i.test(UA);

function InAppWarning() {
  const [copied, setCopied] = useState(false);
  const [hidden, setHidden] = useState(false);
  if (!IN_APP || hidden) return null;
  const url = location.href;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
  }
  const chrome = `intent://${location.host}${location.pathname}${location.search}#Intent;scheme=https;package=com.android.chrome;end`;
  return (
    <div class="inapp-warn" role="alert">
      <p><b>{s("inAppTitle")}</b> {s(IS_ANDROID ? "inAppHintAndroid" : "inAppHintIos")}</p>
      <div class="inapp-actions">
        {IS_ANDROID && <a class="btn btn-primary" href={chrome}>{s("inAppOpenChrome")}</a>}
        <button class="btn btn-ghost" onClick={copy}>{copied ? s("inAppCopied") : s("inAppCopy")}</button>
        <button class="link-btn" onClick={() => setHidden(true)}>{s("inAppDismiss")}</button>
      </div>
    </div>
  );
}

// Suggest adding the admin to the phone's home screen, so it always opens
// in the same place and the sign-in is kept.
const IS_IOS = /iPhone|iPad|iPod/i.test(UA);
const IS_MOBILE = IS_IOS || IS_ANDROID;
const STANDALONE = typeof window !== "undefined" &&
  (window.matchMedia?.("(display-mode: standalone)").matches || (navigator as any).standalone === true);
let installEvent: any = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvent = e; });
}
const A2HS_KEY = "admin-a2hs-dismissed";

function HomeScreenHint() {
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(A2HS_KEY) === "1"; } catch { return false; }
  });
  const [, force] = useState(0);
  useEffect(() => {
    const on = () => force((n) => n + 1);
    window.addEventListener("beforeinstallprompt", on);
    return () => window.removeEventListener("beforeinstallprompt", on);
  }, []);
  if (!IS_MOBILE || STANDALONE || IN_APP || hidden) return null;
  function dismiss() {
    try { localStorage.setItem(A2HS_KEY, "1"); } catch { /* private mode */ }
    setHidden(true);
  }
  async function install() {
    installEvent.prompt();
    const r = await installEvent.userChoice.catch(() => null);
    if (r?.outcome === "accepted") dismiss();
  }
  return (
    <div class="a2hs" role="note">
      <span class="a2hs-icon" aria-hidden="true">📲</span>
      <div class="a2hs-main">
        <p><b>{s("a2hsTitle")}</b> {s(IS_IOS ? "a2hsIos" : installEvent ? "a2hsAndroidBtn" : "a2hsAndroid")}</p>
        <div class="inapp-actions">
          {installEvent && <button class="btn btn-primary" onClick={install}>{s("a2hsInstall")}</button>}
          <button class="link-btn" onClick={dismiss}>{s("a2hsDismiss")}</button>
        </div>
      </div>
    </div>
  );
}

function Frame({ children, right }: { children: any; right?: any }) {
  return (
    <div class="admin">
      <header class="admin-top">
        <a class="logo" href={`${BASE}${getLang()}/`}>🐾 {s("title")}</a>
        <div class="admin-top-right">{right}<LangPicker /><ThemeToggle /></div>
      </header>
      <InAppWarning />
      <HomeScreenHint />
      {children}
      <footer class="admin-foot"><ReportProblem /></footer>
    </div>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function send(e: Event) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: `${location.origin}${BASE}admin/` },
    });
    setBusy(false);
    if (error) setErr(error.message); else setStep("code");
  }
  async function verify(e: Event) {
    e.preventDefault();
    setBusy(true); setErr(null);
    const { error } = await sb.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setErr(error.message);
  }

  async function social(provider: (typeof PROVIDERS)[number]) {
    setErr(null);
    const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: `${location.origin}${BASE}admin/` } });
    if (error) setErr(error.message);
  }
  const NAMES = { google: "Google", facebook: "Facebook", apple: "Apple" };

  return (
    <div class="box login">
      {step === "email" && PROVIDERS.length > 0 && (
        <div class="social">
          {PROVIDERS.map((p) => (
            <button type="button" class={`btn btn-ghost social-${p}`} onClick={() => social(p)}>{s("continueWith")} {NAMES[p]}</button>
          ))}
          <div class="or"><span>{s("or")}</span></div>
        </div>
      )}
      {step === "email" ? (
        <form class="form" onSubmit={send}>
          <p>{s("loginIntro")}</p>
          <label>{s("email")}<input class="field" type="email" required autoComplete="email" value={email} onInput={(e) => setEmail((e.target as HTMLInputElement).value)} /></label>
          <button class="btn btn-primary" disabled={busy}>{s("sendCode")}</button>
        </form>
      ) : (
        <form class="form" onSubmit={verify}>
          <p>{s("codeSent", { email })}</p>
          <label>{s("code")}<input class="field" inputMode="numeric" autoComplete="one-time-code" required value={code} onInput={(e) => setCode((e.target as HTMLInputElement).value)} /></label>
          <button class="btn btn-primary" disabled={busy}>{s("signIn")}</button>
          <button type="button" class="link-btn" onClick={() => setStep("email")}>{s("otherEmail")}</button>
        </form>
      )}
      {err && <div class="form-msg err">{err}</div>}
    </div>
  );
}

function Signed({ session }: { session: Session }) {
  const uid = session.user.id;
  const prof = useAsync(async () => must(await sb.from("profiles").select("*").eq("id", uid).single()) as Profile, [uid]);
  const [tab, setTab] = useState<Tab>("animals");
  const [editing, setEditing] = useState<AnimalRow | "new" | null>(null);

  const signOut = <button class="link-btn" onClick={() => sb.auth.signOut()}>{s("signOut")}</button>;

  useEffect(() => {
    // Use the profile language for the admin UI on first load
    if (prof.data && !localStorage.getItem("admin-lang")) setLang(prof.data.lang);
  }, [prof.data?.id]);

  const isCoord = prof.data?.role === "coordinator" && prof.data?.status === "approved";
  const isActive = prof.data?.status === "approved";
  // When "Заявки" was opened before this visit: newer requests are marked as new in the list
  const [reqSeenBefore, setReqSeenBefore] = useState<string | null>(null);
  useEffect(() => {
    if (tab !== "requests" || !prof.data) return;
    setReqSeenBefore(prof.data.requests_seen_at);
    sb.from("profiles").update({ requests_seen_at: new Date().toISOString() }).eq("id", uid).then(() => counts.reload());
  }, [tab, prof.data?.id]);
  // Badges: what is waiting
  const counts = useAsync(async () => {
    if (!isActive) return {} as Partial<Record<Tab, number>>;
    const { data: me } = await sb.from("profiles").select("requests_seen_at").eq("id", uid).single();
    const reqQ = sb.from("adoption_requests").select("id", { count: "exact", head: true });
    const [r, p, m, v, c] = await Promise.all([
      me ? reqQ.gt("created_at", me.requests_seen_at) : Promise.resolve({ count: 0 }),
      isCoord ? sb.from("bug_reports").select("id", { count: "exact", head: true }).is("resolved_at", null) : Promise.resolve({ count: 0 }),
      isCoord ? sb.from("animals").select("id", { count: "exact", head: true }).or("moderation.eq.pending,deletion_requested_at.not.is.null") : Promise.resolve({ count: 0 }),
      // New volunteers waiting for approval: the sign-up screen promises an answer within 24–48 hours
      isCoord ? sb.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending") : Promise.resolve({ count: 0 }),
      // Coordinator applications not yet reviewed
      isCoord ? sb.from("coordinator_applications").select("id", { count: "exact", head: true }).is("reviewed_at", null) : Promise.resolve({ count: 0 }),
    ]);
    return { requests: tab === "requests" ? 0 : r.count ?? 0, problems: p.count ?? 0, moderation: m.count ?? 0, volunteers: v.count ?? 0, candidates: c.count ?? 0 } as Partial<Record<Tab, number>>;
  }, [isActive, isCoord, tab, editing]);
  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(counts.reload, 60_000);
    return () => clearInterval(id);
  }, [isActive]);

  if (prof.loading && !prof.data) return <Frame right={signOut}><p class="hint">{s("loading")}</p></Frame>;
  if (prof.error || !prof.data) return <Frame right={signOut}><div class="form-msg err">{prof.error}</div></Frame>;
  const me = prof.data;

  if (me.status === "blocked") return <Frame right={signOut}><div class="form-msg err">{s("blocked")}</div></Frame>;
  if (me.status === "pending") {
    return (
      <Frame right={signOut}>
        <div class="form-msg ok" style="margin-bottom:16px">{s("pending")}</div>
        <ProfileTab me={me} onSaved={prof.reload} />
      </Frame>
    );
  }

  const coord = me.role === "coordinator";
  const tabs: Tab[] = coord
    ? ["animals", "requests", "moderation", "volunteers", "candidates", "problems", "settings", "profile"]
    : ["animals", "requests", "profile"];
  const label: Record<Tab, string> = {
    animals: s("tabAnimals"), requests: s("tabRequests"), moderation: s("tabModeration"),
    volunteers: s("tabVolunteers"), candidates: s("tabCandidates"), problems: s("tabProblems"), settings: s("tabSettings"), profile: s("tabProfile"),
  };

  return (
    <Frame right={<><a class="link-btn" href={`${BASE}${getLang()}/`}>{s("toSite")}</a>{signOut}</>}>
      {editing ? (
        <AnimalForm
          key={editing === "new" ? "new" : editing.id}
          animal={editing === "new" ? null : editing}
          userId={uid}
          coord={coord}
          onDone={() => setEditing(null)}
        />
      ) : (
        <>
          <nav class="admin-tabs">
            {tabs.map((t) => {
              const n = counts.data?.[t] ?? 0;
              return (
                <button class={tab === t ? "on" : ""} onClick={() => setTab(t)}>
                  {label[t]}{n > 0 && <span class="tab-badge" aria-label={`(${n})`}>{n > 99 ? "99+" : n}</span>}
                </button>
              );
            })}
          </nav>
          {tab === "animals" && <AnimalsTab me={me} onEdit={setEditing} />}
          {tab === "requests" && <RequestsTab seenBefore={reqSeenBefore} />}
          {tab === "moderation" && coord && <Moderation onEdit={setEditing} />}
          {tab === "volunteers" && coord && <Volunteers me={me} />}
          {tab === "candidates" && coord && <CandidatesTab uid={uid} onChange={counts.reload} />}
          {tab === "problems" && coord && <ProblemsTab onChange={counts.reload} />}
          {tab === "settings" && coord && <SettingsTab />}
          {tab === "profile" && <ProfileTab me={me} onSaved={prof.reload} />}
        </>
      )}
    </Frame>
  );
}

function AnimalsTab({ me, onEdit }: { me: Profile; onEdit: (a: AnimalRow | "new") => void }) {
  const coord = me.role === "coordinator";
  const [all, setAll] = useState(false);
  const q = useAsync(async () => {
    let req = sb.from("animals").select("*, animal_photos(*)").order("updated_at", { ascending: false });
    if (!all) req = req.eq("owner_id", me.id);
    return must(await req) as AnimalRow[];
  }, [all]);

  return (
    <div>
      {coord && <CatalogHealth />}
      <div class="row-between" style="margin-bottom:12px">
        <button class="btn btn-primary" onClick={() => onEdit("new")}>{s("add")}</button>
        {coord && (
          <div class="seg">
            <label><input type="radio" checked={!all} onChange={() => setAll(false)} /><span>{s("mine")}</span></label>
            <label><input type="radio" checked={all} onChange={() => setAll(true)} /><span>{s("everyone")}</span></label>
          </div>
        )}
      </div>
      {q.loading && !q.data && <p class="hint">{s("loading")}</p>}
      {q.error && <div class="form-msg err">{q.error}</div>}
      {q.data && q.data.length === 0 && <p class="hint">{s("empty")}</p>}
      <div class="list">
        {q.data?.map((a) => {
          const ph = [...(a.animal_photos ?? [])].sort((x, y) => x.position - y.position)[0];
          return (
            <button class="item item-btn" onClick={() => onEdit(a)}>
              {ph ? <img src={photoUrl(ph.thumb_path)} alt="" /> : <div class="noimg">🐾</div>}
              <div class="item-main">
                <b>{a.name}</b>
                <div class="hint">{s(a.species)} · {cityName(getLang(), a.city)} · {s(a.status)}</div>
              </div>
              {a.deletion_requested_at
                ? <span class="mod mod-delete">{s("mod_delete")}</span>
                : <span class={`mod mod-${a.moderation}`}>{s(`mod_${a.moderation}`)}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface Req { id: string; name: string; contact: string; message: string | null; answers: Record<string, string>; delivered: boolean; created_at: string; animals: { name: string } | null }

function ReportProblem() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "err" | "many">("idle");
  async function send(e: Event) {
    e.preventDefault();
    if (!text.trim()) return;
    setState("sending");
    try {
      const { error } = await sb.functions.invoke("report-bug", {
        body: { message: text.trim(), page: location.href, lang: getLang() },
      });
      if (error) {
        const status = (error as any).context?.status;
        setState(status === 429 ? "many" : "err");
        return;
      }
      setState("sent");
      setText("");
    } catch {
      setState("err");
    }
  }
  if (!CONFIGURED) return null;
  if (!open) return <button class="link-btn report-btn" onClick={() => { setOpen(true); setState("idle"); }}>{s("reportBtn")}</button>;
  return (
    <div class="modal-back" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <form class="box modal" onSubmit={send}>
        <h3>{s("reportTitle")}</h3>
        {state === "sent" ? (
          <>
            <div class="form-msg ok">{s("reportSent")}</div>
            <div class="actions"><button type="button" class="btn btn-primary" onClick={() => setOpen(false)}>OK</button></div>
          </>
        ) : (
          <>
            <p class="hint">{s("reportHint")}</p>
            <textarea class="field" rows={5} maxLength={3000} required autoFocus placeholder={s("reportPlaceholder")}
              value={text} onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
            {state === "err" && <div class="form-msg err">{s("reportErr")}</div>}
            {state === "many" && <div class="form-msg err">{s("reportTooMany")}</div>}
            <div class="actions">
              <button class="btn btn-primary" disabled={state === "sending" || !text.trim()}>{state === "sending" ? s("saving") : s("reportSend")}</button>
              <button type="button" class="btn btn-ghost" onClick={() => setOpen(false)}>{s("reportCancel")}</button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}

interface Bug { id: string; message: string; contact: string | null; page: string | null; device: string | null; created_at: string; resolved_at: string | null; profiles: { display_name: string; email: string } | null }

function ProblemsTab({ onChange }: { onChange: () => void }) {
  const [done, setDone] = useState(false);
  const q = useAsync(async () => {
    let r = sb.from("bug_reports").select("id, message, contact, page, device, created_at, resolved_at, profiles(display_name, email)")
      .order("created_at", { ascending: false }).limit(200);
    r = done ? r.not("resolved_at", "is", null) : r.is("resolved_at", null);
    return must(await r) as unknown as Bug[];
  }, [done]);
  async function toggle(b: Bug) {
    must(await sb.from("bug_reports").update({ resolved_at: b.resolved_at ? null : new Date().toISOString() }).eq("id", b.id));
    q.reload();
    onChange();
  }
  return (
    <div>
      <div class="seg" style="margin-bottom:12px">
        <label><input type="radio" checked={!done} onChange={() => setDone(false)} /><span>{s("probNew")}</span></label>
        <label><input type="radio" checked={done} onChange={() => setDone(true)} /><span>{s("probDone")}</span></label>
      </div>
      {q.loading && !q.data && <p class="hint">{s("loading")}</p>}
      {q.error && <div class="form-msg err">{q.error}</div>}
      {q.data && q.data.length === 0 && <p class="hint">{s("empty")}</p>}
      <div class="list">
        {q.data?.map((b) => (
          <div class="item item-mod">
            <div class="item-main">
              <span class="hint">{new Date(b.created_at).toLocaleString(getLang())} · {b.profiles ? `${b.profiles.display_name || "—"} (${b.profiles.email})` : s("probVisitor")}</span>
              <p class="bug-text">{b.message}</p>
              {b.contact && <span class="hint">{s("probContact")}: {b.contact}</span>}
              {b.page && <span class="hint">{s("probPage")}: <a href={b.page} target="_blank" rel="noopener">{b.page.replace(/^https?:\/\/[^/]+/, "") || "/"}</a></span>}
              {b.device && <span class="hint">{s("probDevice")}: {b.device}</span>}
            </div>
            <div class="item-actions">
              <button class={b.resolved_at ? "btn btn-ghost" : "btn btn-primary"} onClick={() => toggle(b)}>{b.resolved_at ? s("probReopen") : s("probResolve")}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RequestsTab({ seenBefore }: { seenBefore: string | null }) {
  const q = useAsync(async () =>
    must(await sb.from("adoption_requests").select("id, name, contact, message, answers, delivered, created_at, animals(name)")
      .order("created_at", { ascending: false }).limit(200)) as unknown as Req[], []);
  if (q.loading) return <p class="hint">{s("loading")}</p>;
  if (q.error) return <div class="form-msg err">{q.error}</div>;
  if (!q.data?.length) return <p class="hint">{s("empty")}</p>;
  return (
    <div class="list">
      {q.data.map((r) => (
        <div class="item">
          <div class="item-main">
            <span><b>{r.name}</b>{seenBefore && r.created_at > seenBefore && <span class="new-chip">{s("reqNew")}</span>}</span> <span class="hint">{s("reqFor")} {r.animals?.name} · {new Date(r.created_at).toLocaleString(getLang())}</span>
            <div><a href={/^[+\d\s()-]+$/.test(r.contact) ? `tel:${r.contact.replace(/[^\d+]/g, "")}` : undefined}>{r.contact}</a></div>
            {Object.values(r.answers ?? {}).filter(Boolean).length > 0 && <div class="hint">{Object.values(r.answers).filter(Boolean).join(" · ")}</div>}
            {r.message && <p class="clip">{r.message}</p>}
            <div class="hint">{r.delivered ? `✓ ${s("delivered")}` : `⚠ ${s("notDelivered")}`}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfileTab({ me, onSaved }: { me: Profile; onSaved: () => void }) {
  const [p, setP] = useState(me);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));

  async function save(e: Event) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      must(await sb.from("profiles").update({
        display_name: p.display_name.trim(),
        lang: p.lang,
        contact_mode: p.contact_mode,
        telegram_username: p.telegram_username?.replace(/^@/, "").trim() || null,
        whatsapp_phone: p.whatsapp_phone?.replace(/\D/g, "") || null,
        phone: p.phone?.trim() || null,
      }).eq("id", me.id));
      setLang(p.lang);
      if (me.status === "approved") await afterSave();
      setMsg({ kind: "ok", text: s("saved") });
      onSaved();
    } catch (err: any) {
      setMsg({ kind: "err", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form class="box form" onSubmit={save}>
      <label>{s("displayName")}<input class="field" required maxLength={60} value={p.display_name} onInput={(e) => set("display_name", (e.target as HTMLInputElement).value)} /></label>
      <label>{s("uiLang")}
        <select class="field" value={p.lang} onChange={(e) => set("lang", (e.target as HTMLSelectElement).value as Lang)}>
          {LANGS.map((l) => <option value={l}>{LANG_NAMES[l]}</option>)}
        </select>
      </label>

      <fieldset>
        <legend>{s("contactMode")}</legend>
        <label class="radio"><input type="radio" checked={p.contact_mode === "hidden"} onChange={() => set("contact_mode", "hidden")} />{s("modeHidden")}</label>
        <label class="radio"><input type="radio" checked={p.contact_mode === "open"} onChange={() => set("contact_mode", "open")} />{s("modeOpen")}</label>
      </fieldset>
      {p.contact_mode === "open" && (
        <div class="grid3">
          <label>{s("tgUsername")}<input class="field" value={p.telegram_username ?? ""} onInput={(e) => set("telegram_username", (e.target as HTMLInputElement).value)} /></label>
          <label>{s("waPhone")}<input class="field" inputMode="tel" placeholder="995555123456" value={p.whatsapp_phone ?? ""} onInput={(e) => set("whatsapp_phone", (e.target as HTMLInputElement).value)} /></label>
          <label>{s("phone")}<input class="field" inputMode="tel" value={p.phone ?? ""} onInput={(e) => set("phone", (e.target as HTMLInputElement).value)} /></label>
        </div>
      )}

      <fieldset>
        <legend>{s("bot")}</legend>
        {me.telegram_chat_id ? <p>{s("botConnected")}</p> : BOT ? (
          <>
            <a class="btn btn-tg" href={`https://t.me/${BOT}?start=${me.link_token}`} target="_blank" rel="noopener">{s("botConnect")}</a>
            <p class="hint">{s("botHint")}</p>
          </>
        ) : <p class="hint">{s("botMissing")}</p>}
      </fieldset>

      {msg && <div class={`form-msg ${msg.kind}`}>{msg.text}</div>}
      <div class="actions"><button class="btn btn-primary" disabled={busy}>{busy ? s("saving") : s("save")}</button></div>
    </form>
  );
}
