import { useMemo, useRef, useState } from "preact/hooks";
import { CITIES, cityName, cityOptions } from "../cities";
import { getLang, s } from "./strings";

const norm = (x: string) => x.toLowerCase().replace(/ё/g, "е").trim();

/** City field with search. Stores a key from cities.ts, or the typed name if the place isn't listed. */
export function CityPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const lang = getLang();
  const all = useMemo(() => cityOptions(lang), [lang]);
  const [text, setText] = useState(() => (value ? cityName(lang, value) : ""));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  const q = norm(text);
  const showAll = !q || (value && text === cityName(lang, value));
  const list = showAll
    ? all
    : all.filter((c) => {
        const names = [CITIES[c.key].ru, CITIES[c.key].en].map(norm);
        return names.some((n) => n.startsWith(q) || n.includes(" " + q) || n.includes("(" + q));
      });

  function pick(key: string) {
    onChange(key);
    setText(cityName(lang, key));
    setOpen(false);
  }

  function commitTyped() {
    const t = text.trim();
    if (!t) { onChange(""); return; }
    const exact = all.find((c) => norm(c.name) === norm(t) || [CITIES[c.key].ru, CITIES[c.key].en].some((n) => norm(n) === norm(t)));
    if (exact) pick(exact.key);
    else onChange(t); // not in the list: keep as typed
  }

  return (
    <div class="city-picker" ref={box}
      onFocusOut={(e) => {
        if (!box.current?.contains(e.relatedTarget as Node)) { setOpen(false); commitTyped(); }
      }}>
      <input class="field" value={text} placeholder={s("cityPlaceholder")} autoComplete="off" role="combobox"
        aria-expanded={open} aria-autocomplete="list"
        onFocus={(e) => { setOpen(true); setActive(0); (e.target as HTMLInputElement).select(); }}
        onInput={(e) => { setText((e.target as HTMLInputElement).value); setOpen(true); setActive(0); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, list.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
          else if (e.key === "Enter") { e.preventDefault(); if (open && list[active]) pick(list[active].key); else commitTyped(); }
          else if (e.key === "Escape") setOpen(false);
        }} />
      {open && (
        <div class="city-list" role="listbox">
          {list.slice(0, 60).map((c, i) => (
            <button type="button" role="option" aria-selected={i === active} class={i === active ? "on" : ""}
              onMouseDown={(e) => e.preventDefault()} onClick={() => pick(c.key)}>{c.name}</button>
          ))}
          {list.length === 0 && <p class="hint city-none">{s("cityNotListed")}</p>}
        </div>
      )}
    </div>
  );
}
