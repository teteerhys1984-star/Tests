import { useEffect, useLayoutEffect, useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Calculator, ChevronDown, Delete, PenLine, Undo2 } from "lucide-react";
import { normalize, parse, toTex } from "./exam/mathparse";
import type { Branch } from "./exam/types";
import { LET } from "./exam/grade";

/* ------------------------------ math rendering ------------------------------ */
function renderTex(tex: string) {
  return katex.renderToString(tex, { strict: "ignore", throwOnError: false, output: "html" });
}
export function MathText({ s }: { s: string }) {
  let html: string | null = null;
  try {
    html = renderTex(toTex(parse(s, false)));
  } catch {
    html = null;
  }
  if (html === null)
    return <bdi dir="ltr">{normalize(s, false).replace(/[$\\{}]/g, "")}</bdi>;
  return <bdi dir="ltr" className="m" dangerouslySetInnerHTML={{ __html: html }} />;
}
/** Arabic text with |math| segments rendered in isolated LTR */
export function Text({ s }: { s: string }) {
  return <>{s.split("|").map((t, i) => (i % 2 ? <MathText s={t} key={i} /> : t))}</>;
}
export function Lines({ s }: { s: string }) {
  return (
    <>
      {s.split("\n").map((l, i) => (
        <div key={i} className="ln">
          <Text s={l} />
        </div>
      ))}
    </>
  );
}
export function Written({ s = "" }: { s?: string }) {
  return !s.trim() ? <>—</> : <MathText s={s} />;
}

/* ------------------------------ scientific panel ------------------------------ */
const NUMS = ["7", "8", "9", "÷", "(", ")", "4", "5", "6", "×", "+", "−", "1", "2", "3", "=", "<", ">", "0", ".", "a/b", "xⁿ"];
const SYMS = ["a/b", "xⁿ", "²", "√", "≤", "≥", "≠", "%", "x", "y", "a", "b", "c", "P", "A", "B", "S", "T", "D", "E"];
const INS: Record<string, string> = { "a/b": "()/()", "xⁿ": "^()", "√": "√()", "²": "^2" };

function KeyFace({ k }: { k: string }) {
  if (k === "a/b") return <MathText s="a/b" />;
  if (k === "xⁿ") return <MathText s="x^n" />;
  if (k === "²") return <MathText s="x^2" />;
  if (k === "√") return <MathText s="√x" />;
  return <>{k}</>;
}

export function Editor({
  b,
  a,
  set,
}: {
  b: Branch;
  a: string[];
  set: (v: string[]) => void;
}) {
  if (b.spec.k !== "blanks") return null;
  const fields = b.spec.fields;
  const panel = !!b.spec.panel;
  const [active, focus] = useState(0);
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState(() => typeof window === "undefined" || window.innerWidth > 760);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const history = useRef<{ i: number; v: string }[]>([]);
  const caret = useRef<{ i: number; pos: number } | null>(null);
  useLayoutEffect(() => {
    const c = caret.current;
    if (c) {
      caret.current = null;
      const el = inputs.current[c.i];
      if (el) {
        el.focus();
        el.setSelectionRange(c.pos, c.pos);
      }
    }
  });

  const val = (i: number) => a[i] || "";
  function change(i: number, v: string, save = true) {
    if (save) history.current.push({ i, v: val(i) });
    const next = fields.map((_, k) => (k === i ? v : val(k)));
    set(next);
  }
  function put(k: string) {
    if (k === "undo") {
      const h = history.current.pop();
      if (h) {
        change(h.i, h.v, false);
        inputs.current[h.i]?.focus();
        focus(h.i);
      }
      return;
    }
    const el = inputs.current[active];
    if (!el) return;
    let p = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? p;
    if (k === "←" || k === "→") {
      el.focus();
      const nx = Math.max(0, Math.min(el.value.length, p + (k === "←" ? -1 : 1)));
      el.setSelectionRange(nx, nx);
      return;
    }
    let v = INS[k] ?? k;
    if (k === "del") {
      if (end === p) p = Math.max(0, p - 1);
      v = "";
    }
    const pos =
      k === "del"
        ? p
        : k === "a/b"
          ? p + 1
          : k === "xⁿ" || k === "√"
            ? p + v.length - 1
            : p + v.length;
    caret.current = { i: active, pos };
    change(active, el.value.slice(0, p) + v + el.value.slice(end));
  }
  return (
    <div className={panel ? "editor with-panel" : "editor"}>
      <div className="fields">
        <strong>
          <PenLine size={18} /> مساحة الحل
        </strong>
        {fields.map((f, i) => (
          <label key={i}>
            <span className="flabel">
              <Text s={f.label} />
            </span>
            <input
              ref={(el) => {
                inputs.current[i] = el;
              }}
              dir="ltr"
              autoComplete="off"
              spellCheck={false}
              maxLength={160}
              aria-label={`إجابة الفرع ${b.id} الحقل ${i + 1}`}
              value={val(i)}
              onFocus={() => focus(i)}
              onChange={(e) => change(i, e.target.value.replace(/[$\\]/g, ""))}
              placeholder="…"
            />
            {val(i) && (
              <div className="preview">
                <Written s={val(i)} />
              </div>
            )}
          </label>
        ))}
      </div>
      {panel && (
        <div className="keyboard" onMouseDown={(e) => e.preventDefault()}>
          <button
            type="button"
            className="ktoggle"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Calculator size={18} /> اللوحة العلمية
            <ChevronDown size={18} className={open ? "flip" : ""} />
          </button>
          {open && (
            <>
              <div className="tabs">
                {["الأعداد والعمليات", "الكسور والرموز"].map((l, k) => (
                  <button type="button" key={k} className={tab === k ? "selected" : ""} onClick={() => setTab(k)}>
                    {l}
                  </button>
                ))}
              </div>
              <div className="keys" dir="ltr">
                {(tab ? SYMS : NUMS).map((k) => (
                  <button type="button" aria-label={k} key={k} onClick={() => put(k)}>
                    <KeyFace k={k} />
                  </button>
                ))}
              </div>
              <div className="tabs ctl">
                <button type="button" aria-label="تحريك لليمين" onClick={() => put("→")}>
                  →
                </button>
                <button type="button" onClick={() => put("undo")}>
                  <Undo2 size={16} />
                  تراجع
                </button>
                <button type="button" onClick={() => put("del")}>
                  <Delete size={17} />
                  حذف
                </button>
                <button type="button" aria-label="تحريك لليسار" onClick={() => put("←")}>
                  ←
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* --------------------------- non-writing answer types --------------------------- */
interface PickProps {
  b: Branch;
  a: string[];
  set: (v: string[]) => void;
}
export function Choices({ b, a, set }: PickProps) {
  const s = b.spec;
  if (s.k === "mcq")
    return (
      <div className="choices" role="radiogroup">
        {s.opts.map((o, k) => (
          <button
            type="button"
            role="radio"
            aria-checked={a[0] === String(k)}
            className={a[0] === String(k) ? "choice picked" : "choice"}
            key={k}
            onClick={() => set([String(k)])}
          >
            <span className="let" dir="ltr">{LET[k]}</span>
            <span className="ctext"><Text s={o} /></span>
          </button>
        ))}
      </div>
    );
  if (s.k === "multi") {
    const sel = (a[0] || "").split(",").filter(Boolean);
    return (
      <div className="choices">
        <small className="hint">يمكن اختيار أكثر من إجابة</small>
        {s.opts.map((o, k) => {
          const on = sel.includes(String(k));
          return (
            <button
              type="button"
              role="checkbox"
              aria-checked={on}
              className={on ? "choice picked" : "choice"}
              key={k}
              onClick={() => {
                const n = on ? sel.filter((x) => x !== String(k)) : [...sel, String(k)];
                set([n.sort().join(",")]);
              }}
            >
              <span className="let" dir="ltr">{LET[k]}</span>
              <span className="ctext"><Text s={o} /></span>
            </button>
          );
        })}
      </div>
    );
  }
  return null;
}

function TF({ v, onPick, name }: { v?: string; onPick: (x: string) => void; name: string }) {
  return (
    <div className="tf" role="radiogroup" aria-label={name}>
      {[
        ["T", "صح"],
        ["F", "خطأ"],
      ].map(([k, l]) => (
        <button
          type="button"
          role="radio"
          aria-checked={v === k}
          key={k}
          className={v === k ? "picked" : ""}
          onClick={() => onPick(k)}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export function Structured({ b, a, set }: PickProps) {
  const s = b.spec;
  const upd = (i: number, v: string, len: number) => {
    const n = Array.from({ length: len }, (_, k) => (k === i ? v : a[k] || ""));
    set(n);
  };
  if (s.k === "tfs")
    return (
      <div className="rows">
        {s.items.map((it, i) => (
          <div className="row2" key={i}>
            <div className="rtext">
              <span className="num">{i + 1}</span>
              <span><Text s={it.t} /></span>
            </div>
            <TF v={a[i]} name={`جملة ${i + 1}`} onPick={(x) => upd(i, x, s.items.length)} />
          </div>
        ))}
      </div>
    );
  if (s.k === "tfj")
    return (
      <div className="rows">
        <div className="statement">
          <Text s={s.t} />
        </div>
        <div className="row2">
          <div className="rtext"><b>الحكم</b></div>
          <TF v={a[0]} name="الحكم" onPick={(x) => set([x, a[1] || ""])} />
        </div>
        <div className="choices">
          <small className="hint">التعليل المناسب</small>
          {s.reasons.map((o, k) => (
            <button
              type="button"
              role="radio"
              aria-checked={a[1] === String(k)}
              key={k}
              className={a[1] === String(k) ? "choice picked" : "choice"}
              onClick={() => set([a[0] || "", String(k)])}
            >
              <span className="let" dir="ltr">{LET[k]}</span>
              <span className="ctext"><Text s={o} /></span>
            </button>
          ))}
        </div>
      </div>
    );
  if (s.k === "match")
    return (
      <div className="rows">
        <div className="optbox" dir="rtl">
          {s.right.map((o, k) => (
            <span className="opt" key={k}>
              <b dir="ltr">{LET[k]}</b> <Text s={o} />
            </span>
          ))}
        </div>
        {s.left.map((l, i) => (
          <div className="row2" key={i}>
            <div className="rtext">
              <span className="num">{i + 1}</span>
              <span><Text s={l} /></span>
            </div>
            <select
              aria-label={`مطابقة ${i + 1}`}
              dir="ltr"
              value={a[i] ?? ""}
              onChange={(e) => upd(i, e.target.value, s.left.length)}
            >
              <option value="">اختر</option>
              {s.right.map((_, k) => (
                <option key={k} value={k}>{LET[k]}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    );
  if (s.k === "order")
    return (
      <div className="rows">
        {s.items.map((l, i) => (
          <div className="row2" key={i}>
            <div className="rtext order">
              <span><Text s={l} /></span>
            </div>
            <select
              aria-label={`موضع السطر ${i + 1}`}
              dir="ltr"
              value={a[i] ?? ""}
              onChange={(e) => upd(i, e.target.value, s.items.length)}
            >
              <option value="">الموضع</option>
              {s.items.map((_, k) => (
                <option key={k} value={k + 1}>{k + 1}</option>
              ))}
            </select>
          </div>
        ))}
        <small className="hint">لكل سطر موضع واحد مختلف عن بقية الأسطر.</small>
      </div>
    );
  return null;
}

export function AnswerArea(p: PickProps) {
  const k = p.b.spec.k;
  if (k === "blanks") return <Editor {...p} />;
  if (k === "mcq" || k === "multi") return <Choices {...p} />;
  return <Structured {...p} />;
}

/** keep the preview hook-free helper for effects elsewhere */
export function useDebounced<T>(v: T, ms = 200) {
  const [x, setX] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setX(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return x;
}
