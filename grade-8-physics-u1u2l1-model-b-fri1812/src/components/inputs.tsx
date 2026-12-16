import { useEffect, useRef, useState } from "react";
import type { Branch, BranchAnswer, CalcBranch, ClozeBranch, McqBranch, OrderBranch, PointBranch, ResultSpec, TfBranch } from "@/data/types";
import { Rich, Tex } from "@/lib/rich";
import { lineToTex } from "@/lib/mathparse";
import { Figure, Grid10 } from "./diagrams";

type Change = (next: BranchAnswer) => void;

/* ======================= قائمة منسدلة تعرض KaTeX ======================= */
export function RichSelect({ options, value, onChange, placeholder = "اختر…", label }: { options: string[]; value?: string; onChange: (v: string) => void; placeholder?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  const sel = value !== undefined && value !== "" ? options[Number(value)] : undefined;
  return (
    <span className="rs" ref={ref}>
      <button type="button" className={"rs-btn" + (sel === undefined ? " rs-empty" : " rs-filled")} aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={() => setOpen((o) => !o)}>
        <span className="rs-val">{sel === undefined ? placeholder : <Rich text={sel} />}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {open && (
        <ul className="rs-list" role="listbox">
          {options.map((o, i) => (
            <li key={i} role="option" aria-selected={String(i) === value}>
              <button type="button" className={String(i) === value ? "on" : ""} onClick={() => { onChange(String(i)); setOpen(false); }}>
                <Rich text={o} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}

/* ======================= لوحة الرموز العلمية ======================= */
function insertAt(el: HTMLInputElement, text: string, back = 0) {
  const s = el.selectionStart ?? el.value.length;
  const e = el.selectionEnd ?? s;
  const v = el.value.slice(0, s) + text + el.value.slice(e);
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  setter.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  const pos = s + text.length - back;
  el.focus();
  el.setSelectionRange(pos, pos);
}
function backspace(el: HTMLInputElement) {
  const s = el.selectionStart ?? el.value.length;
  const e = el.selectionEnd ?? s;
  const from = s === e ? Math.max(0, s - 1) : s;
  const v = el.value.slice(0, from) + el.value.slice(e);
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  setter.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.focus();
  el.setSelectionRange(from, from);
}

const OPS: { show: string; ins: string; back?: number; tex?: string; aria: string }[] = [
  { show: "=", ins: " = ", aria: "يساوي" },
  { show: "+", ins: " + ", aria: "زائد" },
  { show: "−", ins: " − ", aria: "ناقص" },
  { show: "×", ins: " × ", aria: "ضرب" },
  { show: "÷", ins: " ÷ ", aria: "قسمة" },
  { show: "( )", ins: "()", back: 1, aria: "قوسان" },
  { show: "√", ins: "√()", back: 1, tex: "\\sqrt{\\ \\,}", aria: "جذر تربيعي" },
  { show: "x²", ins: "²", tex: "x^{2}", aria: "تربيع" },
  { show: "xⁿ", ins: "^", tex: "x^{n}", aria: "أُس" },
  { show: "×10ⁿ", ins: "×10^", tex: "\\times10^{n}", aria: "ضرب في عشرة أس" },
  { show: ".", ins: ".", aria: "فاصلة عشرية" },
];
const UNITS_BTN = ["N", "m", "cm", "C", "μC"];

function MathPad({ symbols, target }: { symbols: string[]; target: React.RefObject<HTMLInputElement | null> }) {
  const syms = Array.from(new Set([...symbols]));
  const press = (text: string, back = 0) => {
    const el = target.current;
    if (!el) return;
    insertAt(el, text, back);
  };
  const noFocusLoss = (e: React.MouseEvent | React.PointerEvent) => e.preventDefault();
  return (
    <div className="pad" role="group" aria-label="لوحة الرموز العلمية">
      <div className="pad-title">لوحة الرموز — اضغط داخل حقل ثم اختر</div>
      {syms.length > 0 && (
        <div className="pad-row">
          <span className="pad-tag">رموز</span>
          {syms.map((s) => (
            <button key={s} type="button" className="pad-btn sym" onPointerDown={noFocusLoss} onMouseDown={noFocusLoss} onClick={() => press(s)}>{s}</button>
          ))}
          <button type="button" className="pad-btn sym" onPointerDown={noFocusLoss} onMouseDown={noFocusLoss} onClick={() => press("₁")} aria-label="دليل سفلي 1">x₁</button>
          <button type="button" className="pad-btn sym" onPointerDown={noFocusLoss} onMouseDown={noFocusLoss} onClick={() => press("₂")} aria-label="دليل سفلي 2">x₂</button>
        </div>
      )}
      <div className="pad-row">
        <span className="pad-tag">عمليات</span>
        {OPS.map((o) => (
          <button key={o.show} type="button" className="pad-btn" aria-label={o.aria} onPointerDown={noFocusLoss} onMouseDown={noFocusLoss} onClick={() => press(o.ins, o.back ?? 0)}>
            {o.tex ? <Tex>{o.tex}</Tex> : o.show}
          </button>
        ))}
        <button type="button" className="pad-btn del" aria-label="حذف حرف" onPointerDown={noFocusLoss} onMouseDown={noFocusLoss} onClick={() => target.current && backspace(target.current)}><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9L3 12l6-7z M12 9l6 6 M18 9l-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
      </div>
      <div className="pad-row">
        <span className="pad-tag">وحدات</span>
        {UNITS_BTN.map((u) => (
          <button key={u} type="button" className="pad-btn" onPointerDown={noFocusLoss} onMouseDown={noFocusLoss} onClick={() => press(" " + u)}>
            <Tex>{u === "μC" ? "\\mu\\mathrm{C}" : `\\mathrm{${u}}`}</Tex>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ======================= سطر رياضي مع معاينة ======================= */
function MathLine({ label, value, onChange, onFocus, inputRef, placeholder }: { label: string; value: string; onChange: (v: string) => void; onFocus: (el: HTMLInputElement) => void; inputRef?: (el: HTMLInputElement | null) => void; placeholder?: string }) {
  const tex = value.trim() ? lineToTex(value) : null;
  return (
    <div className="mline">
      <label className="mline-label">{label}</label>
      <input
        ref={inputRef}
        className="math-input"
        dir="ltr"
        lang="en"
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        value={value}
        placeholder={placeholder}
        onFocus={(e) => onFocus(e.currentTarget)}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className={"mline-prev" + (value.trim() && !tex ? " bad" : "")} dir="ltr" aria-live="off">
        {!value.trim() ? <span className="ph">المعاينة</span> : tex ? <Tex>{tex}</Tex> : <span className="raw">{value}</span>}
      </div>
    </div>
  );
}

function UnitChips({ units, value, onChange }: { units: string[]; value?: string; onChange: (u: string) => void }) {
  return (
    <span className="chips" role="radiogroup" aria-label="الوحدة">
      {units.map((u) => (
        <button key={u} type="button" role="radio" aria-checked={value === u} className={"chip" + (value === u ? " on" : "")} onClick={() => onChange(u)}>
          <Tex>{u === "μC" ? "\\mu\\mathrm{C}" : u === "N·m" ? "\\mathrm{N\\cdot m}" : `\\mathrm{${u}}`}</Tex>
        </button>
      ))}
    </span>
  );
}

function ResultFields({ results, ans, onChange, onFocus, setRef }: { results: ResultSpec[]; ans: BranchAnswer; onChange: Change; onFocus: (el: HTMLInputElement) => void; setRef?: (id: string, el: HTMLInputElement | null) => void }) {
  const setRes = (id: string, patch: { v?: string; u?: string }) => {
    onChange({ ...ans, res: { ...(ans.res ?? {}), [id]: { ...(ans.res?.[id] ?? {}), ...patch } } });
  };
  return (
    <div className="results">
      {results.map((r) => {
        const cur = ans.res?.[r.id];
        return (
          <div className="res-row" key={r.id}>
            <div className="res-label"><Rich text={r.label} /></div>
            {r.kind === "choice" ? (
              <RichSelect options={r.options ?? []} value={cur?.v} onChange={(v) => setRes(r.id, { v })} label="اختر الجهة" />
            ) : (
              <div className="res-input">
                <input
                  ref={(el) => setRef?.(r.id, el)}
                  className="math-input res-field"
                  dir="ltr"
                  lang="en"
                  spellCheck={false}
                  autoComplete="off"
                  value={cur?.v ?? ""}
                  placeholder="القيمة"
                  onFocus={(e) => onFocus(e.currentTarget)}
                  onChange={(e) => setRes(r.id, { v: e.target.value })}
                  aria-label="القيمة العددية"
                />
                {r.units && <UnitChips units={r.units} value={cur?.u} onChange={(u) => setRes(r.id, { u })} />}
                {r.fixedUnit && <span className="fixed-unit"><Tex>{r.fixedUnit === "N" ? "\\mathrm{N}" : r.fixedUnit === "cm" ? "\\mathrm{cm}" : r.fixedUnit}</Tex></span>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ======================= حسابي ======================= */
function CalcEditor({ b, ans, onChange }: { b: CalcBranch; ans: BranchAnswer; onChange: Change }) {
  const target = useRef<HTMLInputElement | null>(null);
  const lines = ans.lines && ans.lines.length ? ans.lines : ["", ""];
  const setLine = (i: number, v: string) => {
    const n = [...lines];
    n[i] = v;
    onChange({ ...ans, lines: n });
  };
  const labels = ["القانون", "التعويض"];
  const hasInputs = b.workspace || b.results.length > 0;
  return (
    <div className="calc">
      {b.table && (
        <table className="info-table calc-table">
          <thead><tr>{b.table.headers.map((h, i) => <th key={i}><Rich text={h} /></th>)}</tr></thead>
          <tbody>
            {b.table.rows.map((row, i) => (
              <tr key={i}>
                <td dir="ltr">{row.given}</td>
                <td>
                  {row.resultId ? (
                    <input
                      className="math-input res-field"
                      dir="ltr" lang="en" spellCheck={false}
                      value={ans.res?.[row.resultId]?.v ?? ""}
                      placeholder="؟"
                      onFocus={(e) => { target.current = e.currentTarget; }}
                      onChange={(e) => onChange({ ...ans, res: { ...(ans.res ?? {}), [row.resultId!]: { ...(ans.res?.[row.resultId!] ?? {}), v: e.target.value } } })}
                      aria-label={`قيمة d2 عندما AB = ${row.given}`}
                    />
                  ) : row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {b.workspace && (
        <div className="workspace">
          <div className="ws-head">ورقة الحل</div>
          {lines.map((l, i) => (
            <div className="ws-line" key={i}>
              <MathLine
                label={i < 2 ? labels[i] : "سطر إضافي"}
                value={l}
                onChange={(v) => setLine(i, v)}
                onFocus={(el) => { target.current = el; }}
              />
              {i >= 2 && (
                <button type="button" className="mini-btn" onClick={() => onChange({ ...ans, lines: lines.filter((_, k) => k !== i) })}>حذف السطر</button>
              )}
            </div>
          ))}
          {lines.length < 6 && (
            <button type="button" className="mini-btn add" onClick={() => onChange({ ...ans, lines: [...lines, ""] })}>+ سطر إضافي</button>
          )}
        </div>
      )}
      {hasInputs && !b.table && (
        <>
          <div className="ws-head sub">النتيجة النهائية</div>
          <ResultFields results={b.results} ans={ans} onChange={onChange} onFocus={(el) => { target.current = el; }} />
        </>
      )}
      {b.table && null}
      {(b.workspace || b.results.some((r) => r.kind !== "choice")) && (
        <MathPad symbols={b.symbols} target={target} />
      )}
    </div>
  );
}

/* ======================= اختيار من متعدد ======================= */
function McqEditor({ b, ans, onChange }: { b: McqBranch; ans: BranchAnswer; onChange: Change }) {
  return (
    <div className="mcq" role="radiogroup">
      {b.options.map((o) => (
        <button key={o.key} type="button" role="radio" aria-checked={ans.choice === o.key} className={"opt" + (ans.choice === o.key ? " on" : "") + (o.figure ? " opt-fig" : "")} onClick={() => onChange({ ...ans, choice: o.key })}>
          <span className="opt-key" dir="ltr">{o.key}</span>
          <span className="opt-body">{o.figure ? <Figure id={o.figure} caption={false} /> : <Rich text={o.text ?? ""} />}</span>
        </button>
      ))}
    </div>
  );
}

/* ======================= فراغات ======================= */
function ClozeLine({ template, blanks, vals, setVal }: { template: string; blanks: ClozeBranch["blanks"]; vals: Record<string, string>; setVal: (id: string, v: string) => void }) {
  const parts = template.split(/(\[\[\w+\]\])/);
  return (
    <p className="cloze-line">
      {parts.map((p, i) => {
        const m = p.match(/^\[\[(\w+)\]\]$/);
        if (!m) return <Rich key={i} text={p} />;
        const bl = blanks.find((x) => x.id === m[1]);
        if (!bl) return null;
        return <RichSelect key={i} options={bl.options} value={vals[bl.id]} onChange={(v) => setVal(bl.id, v)} label="اختر الكلمة المناسبة" />;
      })}
    </p>
  );
}
function ClozeEditor({ b, ans, onChange }: { b: ClozeBranch; ans: BranchAnswer; onChange: Change }) {
  const vals = ans.b ?? {};
  const setVal = (id: string, v: string) => onChange({ ...ans, b: { ...vals, [id]: v } });
  const rows = b.layout === "rows" ? b.template.split("\n") : [b.template];
  return (
    <div className={"cloze" + (b.layout === "rows" ? " rows" : "")}>
      {rows.map((t, i) => <ClozeLine key={i} template={t} blanks={b.blanks} vals={vals} setVal={setVal} />)}
    </div>
  );
}

/* ======================= صح/غلط مع تصحيح ======================= */
function TfEditor({ b, ans, onChange }: { b: TfBranch; ans: BranchAnswer; onChange: Change }) {
  const s = ans.s ?? {};
  const upd = (id: string, patch: { t?: "T" | "F"; b?: Record<string, string> }) => onChange({ ...ans, s: { ...s, [id]: { ...(s[id] ?? {}), ...patch } } });
  return (
    <div className="tf">
      {b.statements.map((st, i) => {
        const cur = s[st.id];
        return (
          <div className="tf-item" key={st.id}>
            <div className="tf-text"><span className="tf-n">{i + 1}</span><Rich text={st.text} /></div>
            <div className="tf-choice" role="radiogroup" aria-label="صح أو غلط">
              <button type="button" role="radio" aria-checked={cur?.t === "T"} className={"seg" + (cur?.t === "T" ? " on" : "")} onClick={() => upd(st.id, { t: "T" })}>صح</button>
              <button type="button" role="radio" aria-checked={cur?.t === "F"} className={"seg" + (cur?.t === "F" ? " on" : "")} onClick={() => upd(st.id, { t: "F" })}>غلط</button>
            </div>
            {cur?.t === "F" && (
              <div className="tf-fix">
                <span className="tf-fix-label">التصحيح:</span>
                <ClozeLine template={st.correction.template} blanks={st.correction.blanks} vals={cur.b ?? {}} setVal={(id, v) => upd(st.id, { b: { ...(cur.b ?? {}), [id]: v } })} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ======================= ترتيب خطوات ======================= */
function OrderEditor({ b, ans, onChange }: { b: OrderBranch; ans: BranchAnswer; onChange: Change }) {
  const seq = ans.seq ?? b.items.map((x) => x.id);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= seq.length) return;
    const n = [...seq];
    [n[i], n[j]] = [n[j], n[i]];
    onChange({ ...ans, seq: n });
  };
  return (
    <div className="order">
      <ol>
        {seq.map((id, i) => (
          <li key={id}>
            <span className="ord-n">{i + 1}</span>
            <span className="ord-text">{b.items.find((x) => x.id === id)?.text}</span>
            <span className="ord-btns">
              <button type="button" aria-label="انقل للأعلى" disabled={i === 0} onClick={() => move(i, -1)}><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
              <button type="button" aria-label="انقل للأسفل" disabled={i === seq.length - 1} onClick={() => move(i, 1)}><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
            </span>
          </li>
        ))}
      </ol>
      <button type="button" className={"mini-btn" + (ans.seq ? " done" : "")} onClick={() => onChange({ ...ans, seq })}>
        {ans.seq ? "تم اعتماد الترتيب (يمكنك التعديل)" : "اعتماد الترتيب الحالي"}
      </button>
    </div>
  );
}

/* ======================= تحديد نقطة على شبكة ======================= */
function PointEditor({ b, ans, onChange }: { b: PointBranch; ans: BranchAnswer; onChange: Change }) {
  const target = useRef<HTMLInputElement | null>(null);
  return (
    <div className="point">
      <div className="pt-fig">
        <Grid10 picked={ans.pt ?? null} onPick={(p) => onChange({ ...ans, pt: p })} />
      </div>
      <div className="pt-read" aria-live="polite">
        {ans.pt ? (
          <>الرأس المحدد: <Tex>{`M\\,(${ans.pt[0]}\\,\\mathrm{cm},\\ ${ans.pt[1]}\\,\\mathrm{cm})`}</Tex> <button type="button" className="mini-btn" onClick={() => onChange({ ...ans, pt: null })}>مسح التحديد</button></>
        ) : "لم تحدد الرأس M بعد: المس نقطة على الشبكة."}
      </div>
      <ResultFields results={b.results} ans={ans} onChange={onChange} onFocus={(el) => { target.current = el; }} />
      <MathPad symbols={b.symbols} target={target} />
    </div>
  );
}

export function BranchEditor({ b, ans, onChange }: { b: Branch; ans: BranchAnswer; onChange: Change }) {
  switch (b.kind) {
    case "calc": return <CalcEditor b={b} ans={ans} onChange={onChange} />;
    case "mcq": return <McqEditor b={b} ans={ans} onChange={onChange} />;
    case "cloze": return <ClozeEditor b={b} ans={ans} onChange={onChange} />;
    case "tf": return <TfEditor b={b} ans={ans} onChange={onChange} />;
    case "order": return <OrderEditor b={b} ans={ans} onChange={onChange} />;
    case "point": return <PointEditor b={b} ans={ans} onChange={onChange} />;
  }
}
