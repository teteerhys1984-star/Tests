import { useEffect, useState, type ReactNode } from "react";
import { R } from "./KMath";

export type Kind = "perp" | "alt" | "med" | "bis";

export const KIND = {
  perp: { name: "محور الضلع", short: "المحور", color: "#1f9d8b", soft: "#e3f4f1", dark: "#0f6b5d", pt: "O", ptName: "مركز الدائرة المحيطة", icon: "⟂" },
  alt: { name: "الارتفاع", short: "الارتفاع", color: "#e0664a", soft: "#fbe9e4", dark: "#a8402a", pt: "H", ptName: "مركز التعامد", icon: "⊥" },
  med: { name: "المتوسط", short: "المتوسط", color: "#d89212", soft: "#fbf0d9", dark: "#8f5f00", pt: "G", ptName: "مركز الثقل", icon: "◐" },
  bis: { name: "منصّف الزاوية", short: "المنصّف", color: "#7b6bd6", soft: "#ece9fa", dark: "#4c3fa3", pt: "I", ptName: "مركز الدائرة الداخلة", icon: "∠" },
} as const;
export const KINDS: Kind[] = ["perp", "alt", "med", "bis"];

/* ---------------------------------------------------------------- text */
export function P({ children, className = "" }: { children: string; className?: string }) {
  return (
    <p className={`text-[1.02rem] leading-9 text-[#2c3752] ${className}`}>
      <R t={children} />
    </p>
  );
}

export function H2({ children, accent = "#1f9d8b", sub }: { children: ReactNode; accent?: string; sub?: string }) {
  return (
    <div className="mb-4">
      <h3 className="flex items-center gap-3 text-xl font-bold text-[#1a2440] md:text-2xl">
        <span className="inline-block h-7 w-1.5 rounded-full" style={{ background: accent }} />
        {children}
      </h3>
      {sub && <p className="mt-1 pr-4 text-sm text-slate-500">{sub}</p>}
    </div>
  );
}

export function Card({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`rounded-3xl border border-white/80 bg-white/90 p-5 shadow-[0_8px_30px_rgba(36,48,73,0.07)] backdrop-blur md:p-7 ${className}`} style={style}>
      {children}
    </div>
  );
}

type CalloutType = "def" | "note" | "warn" | "tip" | "enrich" | "prop" | "ex";
const CALL: Record<CalloutType, { c: string; bg: string; icon: string; label: string }> = {
  def: { c: "#2f6fcb", bg: "#eaf1fc", icon: "📘", label: "تعريف" },
  prop: { c: "#1f9d8b", bg: "#e3f4f1", icon: "⭐", label: "خاصة" },
  note: { c: "#64748b", bg: "#eef1f6", icon: "📝", label: "ملاحظة" },
  warn: { c: "#d4503a", bg: "#fdeae6", icon: "⚠️", label: "انتبه" },
  tip: { c: "#d89212", bg: "#fdf3dc", icon: "💡", label: "تلميح" },
  enrich: { c: "#7b6bd6", bg: "#efecfb", icon: "🚀", label: "إثراء" },
  ex: { c: "#c2527a", bg: "#fbe9f0", icon: "✏️", label: "مثال" },
};
export function Callout({ type = "note", title, children, color }: { type?: CalloutType; title?: string; children: ReactNode; color?: string }) {
  const s = CALL[type];
  const c = color ?? s.c;
  return (
    <div className="my-4 rounded-2xl border-r-4 p-4 md:p-5" style={{ background: color ? color + "14" : s.bg, borderColor: c }}>
      <div className="mb-1.5 flex items-center gap-2 text-sm font-bold" style={{ color: c }}>
        <span className="text-lg">{s.icon}</span>
        {title ?? s.label}
      </div>
      <div className="space-y-2 text-[#2c3752]">{children}</div>
    </div>
  );
}

export function Chip({ children, color = "#1f9d8b", active = true }: { children: ReactNode; color?: string; active?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-sm font-semibold" style={{ background: active ? color + "1f" : "#eef1f6", color: active ? color : "#94a3b8" }}>
      {children}
    </span>
  );
}

export function Fig({ children, caption }: { children: ReactNode; caption?: string }) {
  return (
    <figure className="my-3 overflow-hidden rounded-2xl border border-slate-200/70 bg-[#fcfbf8] shadow-inner">
      <div dir="ltr" className="flex justify-center p-2">
        {children}
      </div>
      {caption && <figcaption className="border-t border-slate-200/70 bg-white/70 px-4 py-2 text-center text-sm text-slate-500"><R t={caption} /></figcaption>}
    </figure>
  );
}

export function Collapse({ title, children, defaultOpen = false, color = "#2f6fcb", icon = "🔍" }: { title: string; children: ReactNode; defaultOpen?: boolean; color?: string; icon?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="my-3 overflow-hidden rounded-2xl border bg-white" style={{ borderColor: color + "55" }}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-right font-semibold" style={{ color }}>
        <span className="flex items-center gap-2">
          <span>{icon}</span>
          {title}
        </span>
        <span className={`transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      {open && <div className="fade-up border-t px-4 py-4" style={{ borderColor: color + "33" }}>{children}</div>}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 0.01, onChange, display, color = "#1f9d8b" }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; display?: string; color?: string }) {
  return (
    <label className="block">
      <div className="mb-1 flex items-center justify-between text-sm font-semibold text-slate-600">
        <span>{label}</span>
        <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs" dir="ltr" style={{ color }}>
          {display ?? value.toFixed(2)}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} style={{ accentColor: color }} />
    </label>
  );
}

export function Toggle({ on, onClick, children, color = "#1f9d8b" }: { on: boolean; onClick: () => void; children: ReactNode; color?: string }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-all hover:-translate-y-0.5"
      style={on ? { background: color, color: "#fff", borderColor: color, boxShadow: `0 4px 14px ${color}55` } : { background: "#fff", color: "#64748b", borderColor: "#d5dbe7" }}
    >
      <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: on ? "#fff" : "#cbd5e1" }} />
      {children}
    </button>
  );
}

export function Btn({ children, onClick, color = "#243049", ghost = false, disabled = false }: { children: ReactNode; onClick?: () => void; color?: string; ghost?: boolean; disabled?: boolean }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className="rounded-full px-5 py-2 text-sm font-bold transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
      style={ghost ? { background: "#fff", color, border: `1.5px solid ${color}55` } : { background: color, color: "#fff", boxShadow: `0 6px 16px ${color}44` }}
    >
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------- tabs */
export type TabDef = { id: string; label: string; icon?: string; node: ReactNode };

export function Tabs({ tabs, accent = "#1f9d8b", storeKey, scrollTopOnChange = true }: { tabs: TabDef[]; accent?: string; storeKey: string; scrollTopOnChange?: boolean }) {
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("seen:" + storeKey) || "[]");
    } catch {
      return [];
    }
  });
  useEffect(() => {
    const id = tabs[idx].id;
    if (!seen.includes(id)) {
      const n = [...seen, id];
      setSeen(n);
      try {
        localStorage.setItem("seen:" + storeKey, JSON.stringify(n));
      } catch {
        /* ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);
  const go = (i: number) => {
    setIdx(i);
    if (scrollTopOnChange) document.getElementById("tab-anchor-" + storeKey)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const cur = tabs[idx];
  const doneCount = tabs.filter((t) => seen.includes(t.id)).length;
  return (
    <div id={"tab-anchor-" + storeKey} className="scroll-mt-28">
      <div className="mb-2 flex items-center justify-between px-1 text-xs font-semibold text-slate-500">
        <span>
          التبويب {idx + 1} من {tabs.length}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
            <span className="block h-full rounded-full transition-all" style={{ width: `${(doneCount / tabs.length) * 100}%`, background: accent }} />
          </span>
          تقدّمك {doneCount}/{tabs.length}
        </span>
      </div>
      <div className="scroll-x -mx-1 mb-5 flex gap-2 px-1 pb-2" role="tablist">
        {tabs.map((t, i) => {
          const active = i === idx;
          const done = seen.includes(t.id);
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={active}
              onClick={() => go(i)}
              className="flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition-all hover:-translate-y-0.5"
              style={active ? { background: accent, color: "#fff", borderColor: accent, boxShadow: `0 8px 20px ${accent}44` } : { background: "#fff", color: "#475569", borderColor: "#e2e8f0" }}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs" style={active ? { background: "rgba(255,255,255,.25)" } : { background: done ? accent + "22" : "#f1f5f9", color: done ? accent : "#94a3b8" }}>
                {done && !active ? "✓" : (t.icon ?? i + 1)}
              </span>
              {t.label}
            </button>
          );
        })}
      </div>
      <div key={cur.id} className="fade-up">
        {cur.node}
      </div>
      <div className="mt-8 flex items-center justify-between gap-3">
        <Btn ghost color={accent} disabled={idx === 0} onClick={() => go(idx - 1)}>
          → السابق
        </Btn>
        <span className="hidden text-sm text-slate-400 sm:block">{cur.label}</span>
        <Btn color={accent} disabled={idx === tabs.length - 1} onClick={() => go(idx + 1)}>
          التالي ←
        </Btn>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- stepper */
export function Stepper({ steps, figure, accent = "#1f9d8b" }: { steps: { title: string; text: string }[]; figure: (i: number) => ReactNode; accent?: string }) {
  const [i, setI] = useState(0);
  const s = steps[i];
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="order-2 lg:order-1">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {steps.map((_, k) => (
            <button key={k} onClick={() => setI(k)} className="h-8 w-8 rounded-full text-sm font-bold transition-all" style={k === i ? { background: accent, color: "#fff", boxShadow: `0 4px 12px ${accent}66` } : k < i ? { background: accent + "26", color: accent } : { background: "#eef1f6", color: "#94a3b8" }}>
              {k + 1}
            </button>
          ))}
        </div>
        <div key={i} className="fade-up rounded-2xl border bg-white p-4" style={{ borderColor: accent + "44" }}>
          <div className="mb-1 text-sm font-bold" style={{ color: accent }}>
            الخطوة {i + 1}: {s.title}
          </div>
          <div className="text-[1.02rem] leading-9 text-[#2c3752]">
            <R t={s.text} />
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <Btn ghost color={accent} disabled={i === 0} onClick={() => setI(i - 1)}>
            → الخطوة السابقة
          </Btn>
          <Btn color={accent} disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>
            الخطوة التالية ←
          </Btn>
        </div>
      </div>
      <div className="order-1 lg:order-2">
        <Fig>{figure(i)}</Fig>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- quick check */
export type QC = { q: string; opts: string[]; ans: number; why: string };
export function QuickCheck({ qs, accent = "#1f9d8b", title = "تحقّق سريع من فهمك" }: { qs: QC[]; accent?: string; title?: string }) {
  const [sel, setSel] = useState<(number | null)[]>(qs.map(() => null));
  const score = sel.filter((s, i) => s === qs[i].ans).length;
  const answered = sel.filter((s) => s !== null).length;
  return (
    <div className="my-5 rounded-3xl border-2 border-dashed p-4 md:p-6" style={{ borderColor: accent + "66", background: accent + "0d" }}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h4 className="text-lg font-bold" style={{ color: accent }}>
          🎯 {title}
        </h4>
        <span className="rounded-full bg-white px-3 py-1 text-sm font-bold" style={{ color: accent }}>
          {score}/{qs.length}
        </span>
      </div>
      <div className="space-y-5">
        {qs.map((q, qi) => {
          const s = sel[qi];
          return (
            <div key={qi} className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="mb-3 font-semibold text-[#243049]">
                <span className="ml-2 inline-flex h-7 w-7 items-center justify-center rounded-full text-sm text-white" style={{ background: accent }}>
                  {qi + 1}
                </span>
                <R t={q.q} />
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.opts.map((o, oi) => {
                  const chosen = s === oi;
                  const correct = s !== null && oi === q.ans;
                  const wrong = chosen && oi !== q.ans;
                  return (
                    <button
                      key={oi}
                      disabled={s !== null}
                      onClick={() => setSel(sel.map((v, k) => (k === qi ? oi : v)))}
                      className="rounded-xl border px-3 py-2 text-right text-[0.98rem] transition-all enabled:hover:-translate-y-0.5 enabled:hover:shadow"
                      style={correct ? { background: "#e3f6ea", borderColor: "#2e9e5b", color: "#1b6b3a" } : wrong ? { background: "#fde8e4", borderColor: "#d4503a", color: "#9b2c1a" } : { background: "#fff", borderColor: "#e2e8f0" }}
                    >
                      {correct && "✓ "}
                      {wrong && "✗ "}
                      <R t={o} />
                    </button>
                  );
                })}
              </div>
              {s !== null && (
                <div className="fade-up mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-8 text-slate-700">
                  <b>{s === q.ans ? "أحسنت! " : "ليس تمامًا. "}</b>
                  <R t={q.why} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {answered > 0 && (
        <div className="mt-4 text-left">
          <Btn ghost color={accent} onClick={() => setSel(qs.map(() => null))}>
            ↺ أعد المحاولة
          </Btn>
        </div>
      )}
    </div>
  );
}

export function Li({ children }: { children: string }) {
  return (
    <li className="leading-9">
      <R t={children} />
    </li>
  );
}
