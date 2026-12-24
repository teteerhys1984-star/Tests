import { useEffect, useRef, useState } from "react";
import type { PadKind } from "../data/types";
import { playTap } from "../lib/sound";

const SYMS: Record<PadKind, string[]> = {
  speed: ["v", "d", "t"],
  weight: ["w", "m", "g"],
  force: ["F", "F₁", "F₂", "F′", "F″"],
};
const UNITS: Record<PadKind, string[]> = {
  speed: ["m", "s", "m/s", "km/h", "km", "h", "min"],
  weight: ["N", "kg", "N/kg"],
  force: ["N"],
};
const ROWS = ["القانون", "التعويض", "الحساب", "النتيجة"];
const KEYS = [
  ["7", "8", "9", "÷", "⌫"],
  ["4", "5", "6", "×", "("],
  ["1", "2", "3", "−", ")"],
  ["0", ".", "=", "+", "/"],
];

const isCoarse = () => typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

/**
 * لوحة الكتابة العلمية: مرتبطة بحقول هذا الفرع فقط (القانون، التعويض، الحساب، النتيجة).
 * كل إدراج يذهب إلى الحقل النشط في هذا الفرع وحده.
 */
export function CalcWorkspace({ id, kind, rows, onChange, hide = [] }: { id: string; kind: PadKind; rows: string[]; onChange: (rows: string[]) => void; hide?: number[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(true);
  const [native, setNative] = useState(() => !isCoarse());
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const pending = useRef<{ i: number; pos: number } | null>(null);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;

  useEffect(() => {
    if (pending.current) {
      const { i, pos } = pending.current;
      pending.current = null;
      const el = refs.current[i];
      if (el) { el.focus({ preventScroll: true }); try { el.setSelectionRange(pos, pos); } catch { /* ignore */ } }
    }
  });

  const set = (i: number, v: string) => { const r = [...rowsRef.current]; r[i] = v; onChange(r); };

  const insert = (text: string) => {
    const el = refs.current[active];
    const cur = rowsRef.current[active] ?? "";
    const s = el?.selectionStart ?? cur.length;
    const e = el?.selectionEnd ?? cur.length;
    pending.current = { i: active, pos: s + text.length };
    set(active, cur.slice(0, s) + text + cur.slice(e));
    playTap();
  };
  const backspace = () => {
    const el = refs.current[active];
    const cur = rowsRef.current[active] ?? "";
    const s = el?.selectionStart ?? cur.length;
    const e = el?.selectionEnd ?? cur.length;
    if (s !== e) { pending.current = { i: active, pos: s }; set(active, cur.slice(0, s) + cur.slice(e)); }
    else if (s > 0) { pending.current = { i: active, pos: s - 1 }; set(active, cur.slice(0, s - 1) + cur.slice(s)); }
  };
  const keep = (e: React.PointerEvent | React.MouseEvent) => e.preventDefault();

  const Key = ({ k, cls = "" }: { k: string; cls?: string }) => (
    <button type="button" className={`pad-key ${cls}`} onPointerDown={keep} onMouseDown={keep} onClick={() => (k === "⌫" ? backspace() : insert(k))} aria-label={k === "⌫" ? "حذف رمز" : k}>
      {k}
    </button>
  );
  const visible = ROWS.map((l, i) => ({ l, i })).filter((r) => !hide.includes(r.i));

  return (
    <div className="rounded-2xl border border-line bg-paper/60 p-3 sm:p-4" data-pad={id}>
      <div className="mb-2 text-sm font-bold text-muted">ورقة الحل</div>
      <div className="space-y-2">
        {visible.map(({ l, i }) => (
          <div className="sheet-row" key={i}>
            <label htmlFor={`${id}-r${i}`}>{l}</label>
            <input
              id={`${id}-r${i}`}
              ref={(el) => { refs.current[i] = el; }}
              className={`sheet-input ${active === i ? "active" : ""}`}
              value={rows[i] ?? ""}
              onFocus={() => setActive(i)}
              onChange={(e) => set(i, e.target.value)}
              inputMode={native ? "text" : "none"}
              autoComplete="off" autoCorrect="off" spellCheck={false}
              aria-label={`${l} – حقل الإجابة`}
              placeholder={i === 3 ? "مثال: 12 m" : ""}
            />
            <button type="button" className="grid h-9 w-9 flex-none place-items-center rounded-lg text-muted hover:bg-brand-50 hover:text-brand" aria-label={`مسح حقل ${l}`} onPointerDown={keep} onMouseDown={keep} onClick={() => { set(i, ""); setActive(i); }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" className="text-sm font-bold text-brand underline-offset-4 hover:underline" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "إخفاء لوحة الكتابة" : "إظهار لوحة الكتابة"}
        </button>
        {isCoarse() && (
          <button type="button" className="text-xs font-semibold text-muted underline-offset-4 hover:underline" onClick={() => setNative((n) => !n)}>
            {native ? "استخدام لوحة الرموز فقط" : "استخدام لوحة مفاتيح الجهاز"}
          </button>
        )}
      </div>

      {open && (
        <div className="mt-2 rounded-xl bg-white p-2.5 shadow-[0_1px_0_#dde2f1]">
          <div className="mb-2 flex flex-wrap gap-1.5" role="tablist" aria-label="الحقل الذي تُدرَج فيه الرموز">
            {visible.map(({ l, i }) => (
              <button key={i} type="button" role="tab" aria-selected={active === i} onPointerDown={keep} onMouseDown={keep}
                onClick={() => { setActive(i); refs.current[i]?.focus({ preventScroll: true }); }}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${active === i ? "bg-ink text-white" : "bg-brand-50 text-brand hover:bg-brand-100"}`}>
                {l}
              </button>
            ))}
          </div>
          <div dir="ltr" className="grid grid-cols-5 gap-1.5">
            {KEYS.flat().map((k) => <Key key={k} k={k} cls={"÷×−+=/()".includes(k) ? "op" : k === "⌫" ? "act" : ""} />)}
          </div>
          <div dir="ltr" className="mt-1.5 flex flex-wrap gap-1.5">
            {SYMS[kind].map((k) => <Key key={k} k={k} cls="sym" />)}
          </div>
          <div dir="ltr" className="mt-1.5 flex flex-wrap gap-1.5">
            {UNITS[kind].map((k) => <Key key={k} k={k} />)}
          </div>
        </div>
      )}
    </div>
  );
}
