import { useRef, useState } from "react";
import type {
  ArrowAnswer, ArrowPart, CalcAnswer, CalcPart, ClozePart, McqPart, MatchPart, Part, TfAnswer, TfPart,
} from "../lib/types";
import { Rich, Tex } from "./Rich";
import { ArrowCanvas, ScaleBadge } from "./Figures";
import { toTex } from "../lib/mathText";

const LETTERS = ["A", "B", "C", "D", "E"];

/* ───────── اختيار من متعدد ───────── */
function McqInput({ part, value, onChange }: { part: McqPart; value: number | undefined; onChange: (v: number) => void }) {
  return (
    <div className="mcq" role="radiogroup">
      {part.options.map((o, i) => (
        <button
          key={i} type="button" role="radio" aria-checked={value === i}
          className={`mcq-opt ${value === i ? "on" : ""}`} onClick={() => onChange(i)}
        >
          <span className="mcq-letter" dir="ltr">{LETTERS[i]}</span>
          <span className="mcq-text"><Rich text={o} /></span>
        </button>
      ))}
    </div>
  );
}

/* ───────── فراغات ───────── */
function ClozeInput({ part, value, onChange }: { part: ClozePart; value: number[] | undefined; onChange: (v: number[]) => void }) {
  const blanks = part.parts.map((p, i) => ({ p, i })).filter((x) => typeof x.p !== "string");
  const vals = value ?? blanks.map(() => -1);
  const [active, setActive] = useState<number>(0);
  let bi = -1;
  const set = (k: number, v: number) => {
    const n = [...vals];
    while (n.length < blanks.length) n.push(-1);
    n[k] = v;
    onChange(n);
    // الانتقال إلى أول فراغ فارغ تالٍ
    const nxt = n.findIndex((x, idx) => x < 0 && idx !== k);
    if (nxt >= 0) setActive(nxt);
  };
  const cur = blanks[active]?.p as { opts: string[]; correct: number } | undefined;
  return (
    <div className="cloze">
      <p className="cloze-text">
        {part.parts.map((p, i) => {
          if (typeof p === "string") return <Rich key={i} text={p} />;
          bi++;
          const k = bi;
          const v = vals[k] ?? -1;
          return (
            <button
              key={i} type="button" className={`blank ${active === k ? "active" : ""} ${v >= 0 ? "filled" : ""}`}
              onClick={() => setActive(k)} aria-label={`الفراغ ${k + 1}`}
            >
              {v >= 0 ? <Rich text={p.opts[v]} /> : <span className="blank-n">{k + 1}</span>}
            </button>
          );
        })}
      </p>
      {cur && (
        <div className="bank" aria-label={`اختر إجابة الفراغ ${active + 1}`}>
          <span className="bank-n">{active + 1}</span>
          {cur.opts.map((o, j) => (
            <button key={j} type="button" className={`chip ${vals[active] === j ? "on" : ""}`} onClick={() => set(active, j)}>
              <Rich text={o} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── مطابقة ───────── */
function MatchInput({ part, value, onChange }: { part: MatchPart; value: number[] | undefined; onChange: (v: number[]) => void }) {
  const vals = value ?? part.rows.map(() => -1);
  return (
    <div className="match">
      {part.rows.map((r, i) => (
        <div key={i} className="match-row">
          <div className="match-text"><Rich text={r.text} /></div>
          <div className="match-opts" role="radiogroup">
            {part.opts.map((o, j) => (
              <button
                key={j} type="button" role="radio" aria-checked={vals[i] === j}
                className={`chip ${vals[i] === j ? "on" : ""}`}
                onClick={() => { const n = [...vals]; while (n.length < part.rows.length) n.push(-1); n[i] = j; onChange(n); }}
              >
                <Rich text={o} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────── صح / خطأ مع تصحيح ───────── */
function TfInput({ part, value, onChange }: { part: TfPart; value: TfAnswer[] | undefined; onChange: (v: TfAnswer[]) => void }) {
  const vals: TfAnswer[] = part.items.map((_, i) => value?.[i] ?? { v: null, fix: null });
  const upd = (i: number, patch: Partial<TfAnswer>) => {
    const n = vals.map((x) => ({ ...x }));
    n[i] = { ...n[i], ...patch };
    if (patch.v === true) n[i].fix = null;
    onChange(n);
  };
  return (
    <div className="tf">
      {part.items.map((it, i) => (
        <div key={i} className="tf-item">
          <div className="tf-text"><span className="tf-n">{i + 1}</span><Rich text={it.text} /></div>
          <div className="tf-btns" role="radiogroup">
            <button type="button" role="radio" aria-checked={vals[i].v === true} className={`chip ${vals[i].v === true ? "on" : ""}`} onClick={() => upd(i, { v: true })}>صح</button>
            <button type="button" role="radio" aria-checked={vals[i].v === false} className={`chip ${vals[i].v === false ? "on" : ""}`} onClick={() => upd(i, { v: false })}>خطأ</button>
          </div>
          {vals[i].v === false && it.fix && (
            <div className="tf-fix">
              <div className="tf-fix-p"><Rich text={it.fix.prompt} /></div>
              <div className="bank">
                {it.fix.opts.map((o, j) => (
                  <button key={j} type="button" className={`chip ${vals[i].fix === j ? "on" : ""}`} onClick={() => upd(i, { fix: j })}>
                    <Rich text={o} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ───────── لوحة الأزرار الرياضية ───────── */
interface Key { show: string; ins: string; tex?: boolean; wide?: boolean }
const PALETTE: { id: string; name: string; keys: Key[] }[] = [
  {
    id: "sym", name: "الرموز",
    keys: ([
      "w", "m", "g", "F", "d", "t", "v", "W", "P", "R",
    ].map((s) => ({ show: s, ins: s, tex: true })) as Key[]).concat([
      { show: "F₁", ins: "F₁", tex: false }, { show: "F₂", ins: "F₂", tex: false },
      { show: "W₁", ins: "W₁", tex: false }, { show: "W₂", ins: "W₂", tex: false },
      { show: "₁", ins: "₁", tex: false }, { show: "₂", ins: "₂", tex: false },
      { show: "v_{avg}", ins: "v_avg", tex: true, wide: true },
    ]),
  },
  {
    id: "ops", name: "العمليات",
    keys: [
      { show: "=", ins: " = " }, { show: "+", ins: " + " }, { show: "−", ins: " − " }, { show: "×", ins: " × " }, { show: "÷", ins: " ÷ " },
      { show: "/", ins: "/" }, { show: "( )", ins: "()" }, { show: ".", ins: "." }, { show: "x²", ins: "²" }, { show: "√", ins: "√" },
    ],
  },
  {
    id: "units", name: "الوحدات",
    keys: [
      "N", "J", "W", "kg", "m", "s", "cm", "km", "min", "h", "m/s", "km/h", "N/kg",
    ].map((u) => ({ show: `\\text{${u}}`, ins: ` ${u}`, tex: true })),
  },
];

/* ───────── ورقة الحل ───────── */
function CalcInput({ part, value, onChange }: { part: CalcPart; value: CalcAnswer | undefined; onChange: (v: CalcAnswer) => void }) {
  const ans: CalcAnswer = {
    lines: value?.lines?.length ? value.lines : part.sheet ? ["", "", ""] : [],
    finals: part.steps.map((_, i) => value?.finals?.[i] ?? ""),
    dir: value?.dir ?? null,
  };
  const refs = useRef<Record<string, HTMLInputElement | null>>({});
  const focused = useRef<string>(part.sheet ? "l0" : "f0");
  const [tab, setTab] = useState("sym");

  const setLine = (i: number, v: string) => { const l = [...ans.lines]; l[i] = v; onChange({ ...ans, lines: l }); };
  const setFinal = (i: number, v: string) => { const f = [...ans.finals]; f[i] = v; onChange({ ...ans, finals: f }); };
  const set = (key: string, v: string) => (key[0] === "l" ? setLine(Number(key.slice(1)), v) : setFinal(Number(key.slice(1)), v));
  const getVal = (key: string) => (key[0] === "l" ? ans.lines[Number(key.slice(1))] : ans.finals[Number(key.slice(1))]) ?? "";

  const insert = (text: string) => {
    const key = refs.current[focused.current] ? focused.current : part.sheet ? "l0" : "f0";
    const el = refs.current[key];
    const cur = getVal(key);
    const s = el?.selectionStart ?? cur.length;
    const e = el?.selectionEnd ?? cur.length;
    const nv = cur.slice(0, s) + text + cur.slice(e);
    set(key, nv);
    let caret = s + text.length;
    if (text === "()") caret = s + 1;
    requestAnimationFrame(() => { const x = refs.current[key]; if (x && x.value === nv) { x.focus(); x.setSelectionRange(caret, caret); } });
  };

  const addLine = () => { if (ans.lines.length < 8) { onChange({ ...ans, lines: [...ans.lines, ""] }); setTimeout(() => refs.current["l" + ans.lines.length]?.focus(), 0); } };
  const delLine = () => { if (ans.lines.length > 1) onChange({ ...ans, lines: ans.lines.slice(0, -1) }); };

  const field = (key: string, val: string, ph: string, onVal: (v: string) => void) => (
    <div className="mline">
      <input
        ref={(el) => { refs.current[key] = el; }}
        className="math-input" dir="ltr" value={val} placeholder={ph}
        onFocus={() => { focused.current = key; }}
        onChange={(e) => onVal(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && key[0] === "l") { e.preventDefault(); if (Number(key.slice(1)) === ans.lines.length - 1) addLine(); else refs.current["l" + (Number(key.slice(1)) + 1)]?.focus(); } }}
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        aria-label={key[0] === "l" ? `سطر الحل ${Number(key.slice(1)) + 1}` : "النتيجة النهائية"}
      />
      {val.trim() && <div className="mprev" aria-hidden><Tex tex={toTex(val)} /></div>}
    </div>
  );

  return (
    <div className="calc">
      <div className="palette">
        <div className="palette-tabs" role="tablist">
          {PALETTE.map((g) => (
            <button key={g.id} type="button" role="tab" aria-selected={tab === g.id} className={`ptab ${tab === g.id ? "on" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={() => setTab(g.id)}>{g.name}</button>
          ))}
        </div>
        <div className="palette-keys" dir="ltr">
          {PALETTE.find((g) => g.id === tab)!.keys.map((k, i) => (
            <button key={i} type="button" className={`pkey ${k.wide ? "wide" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(k.ins)}>
              {k.tex ? <Tex tex={k.show} /> : <span>{k.show}</span>}
            </button>
          ))}
        </div>
      </div>

      {part.sheet && (
        <div className="sheet">
          <div className="sheet-h">ورقة الحل: القانون ← التعويض ← النتيجة مع الوحدة</div>
          {ans.lines.map((l, i) => (
            <div key={i} className="sheet-line"><span className="ln">{i + 1}</span>{field("l" + i, l, "", (v) => setLine(i, v))}</div>
          ))}
          <div className="sheet-ctl">
            <button type="button" className="mini" onClick={addLine} disabled={ans.lines.length >= 8}>＋ سطر</button>
            <button type="button" className="mini" onClick={delLine} disabled={ans.lines.length <= 1}>− سطر</button>
          </div>
        </div>
      )}

      <div className="finals">
        <div className="sheet-h">{part.steps.length > 1 ? "النتائج النهائية (رقم + وحدة)" : "النتيجة النهائية (رقم + وحدة)"}</div>
        {part.steps.map((s, i) => (
          <div key={i} className="final-row">
            <span className="final-sym" dir="ltr"><Tex tex={`${s.sym} =`} /></span>
            {field("f" + i, ans.finals[i], "", (v) => setFinal(i, v))}
          </div>
        ))}
      </div>

      {part.dir && (
        <div className="dirq">
          <div className="dirq-p"><Rich text={part.dir.prompt} /></div>
          <div className="bank">
            {part.dir.opts.map((o, j) => (
              <button key={j} type="button" className={`chip ${ans.dir === j ? "on" : ""}`} onClick={() => onChange({ ...ans, dir: j })}>{o}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── رسم سهم القوة ───────── */
const DIRS: { k: "L" | "R" | "U" | "D"; name: string; d: string }[] = [
  { k: "U", name: "نحو الأعلى", d: "M12 20V6M6 12l6-6 6 6" },
  { k: "L", name: "نحو اليسار", d: "M20 12H6M12 6l-6 6 6 6" },
  { k: "R", name: "نحو اليمين", d: "M4 12h14M12 6l6 6-6 6" },
  { k: "D", name: "نحو الأسفل", d: "M12 4v14M6 12l6 6 6-6" },
];
function ArrowInput({ part, value, onChange }: { part: ArrowPart; value: ArrowAnswer | undefined; onChange: (v: ArrowAnswer) => void }) {
  const a: ArrowAnswer = value ?? { dir: null, len: 0 };
  const max = Math.min(part.grid.w, part.grid.h) - 0.5;
  const setLen = (d: number) => onChange({ ...a, len: Math.max(0, Math.min(max, Math.round((a.len + d) * 2) / 2)) });
  return (
    <div className="arrow-in">
      <ArrowCanvas grid={part.grid} origin={part.origin} arrow={a} bodyLabel={part.bodyLabel} scaleText={part.scaleText} />
      <ScaleBadge text={part.scaleText} />
      <div className="arrow-ctl">
        <div className="dir-pad" role="radiogroup" aria-label="جهة السهم">
          {DIRS.map((d) => (
            <button key={d.k} type="button" role="radio" aria-checked={a.dir === d.k} aria-label={d.name} className={`dirbtn ${a.dir === d.k ? "on" : ""}`} onClick={() => onChange({ ...a, dir: d.k })}>
              <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={d.d} /></svg>
            </button>
          ))}
        </div>
        <div className="len-ctl" dir="ltr">
          <button type="button" className="step" onClick={() => setLen(-0.5)} aria-label="إنقاص الطول" disabled={a.len <= 0}>−</button>
          <div className="len-val"><b>{a.len.toFixed(1)}</b><span>cm</span></div>
          <button type="button" className="step" onClick={() => setLen(0.5)} aria-label="زيادة الطول" disabled={a.len >= max}>+</button>
        </div>
      </div>
    </div>
  );
}

export function PartInput({ part, value, onChange }: { part: Part; value: unknown; onChange: (v: unknown) => void }) {
  switch (part.kind) {
    case "mcq": return <McqInput part={part} value={value as number | undefined} onChange={onChange} />;
    case "cloze": return <ClozeInput part={part} value={value as number[] | undefined} onChange={onChange} />;
    case "match": return <MatchInput part={part} value={value as number[] | undefined} onChange={onChange} />;
    case "tf": return <TfInput part={part} value={value as TfAnswer[] | undefined} onChange={onChange} />;
    case "calc": return <CalcInput part={part} value={value as CalcAnswer | undefined} onChange={onChange} />;
    case "arrow": return <ArrowInput part={part} value={value as ArrowAnswer | undefined} onChange={onChange} />;
  }
}
