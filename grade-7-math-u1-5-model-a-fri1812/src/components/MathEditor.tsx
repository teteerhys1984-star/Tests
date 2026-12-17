import { useRef, useState } from "react";
import type { MathAns } from "../lib/match";
import { toTex } from "../lib/mathEval";
import { Tex } from "./Tex";

type Btn = { label: string; ins: string; caret?: number; title: string; tex?: boolean };
const GROUPS: { name: string; btns: Btn[] }[] = [
  {
    name: "العمليات",
    btns: [
      { label: "+", ins: "+", title: "جمع" },
      { label: "−", ins: "-", title: "طرح" },
      { label: "×", ins: "×", title: "ضرب" },
      { label: "÷", ins: "÷", title: "قسمة" },
    ],
  },
  {
    name: "التركيب",
    btns: [
      { label: "\\frac{a}{b}", ins: "()/()", caret: 1, title: "كسر", tex: true },
      { label: "( )", ins: "()", caret: 1, title: "أقواس" },
      { label: "x^{n}", ins: "^()", caret: 2, title: "أس", tex: true },
    ],
  },
  {
    name: "المقارنة",
    btns: [
      { label: "=", ins: "=", title: "يساوي" },
      { label: "≠", ins: "≠", title: "لا يساوي" },
      { label: "<", ins: "<", title: "أصغر من" },
      { label: ">", ins: ">", title: "أكبر من" },
      { label: "≤", ins: "≤", title: "أصغر من أو يساوي" },
      { label: "≥", ins: "≥", title: "أكبر من أو يساوي" },
    ],
  },
  {
    name: "المتغيرات",
    btns: ["x", "y", "a", "b", "n"].map((v) => ({ label: v, ins: v, title: `المتغير ${v}` })),
  },
  {
    name: "رموز",
    btns: [
      { label: ".", ins: ".", title: "فاصلة عشرية" },
      { label: "°", ins: "°", title: "درجة" },
      { label: "%", ins: "%", title: "نسبة مئوية" },
    ],
  },
];

const empty = (): MathAns => ({ steps: [""], final: null });

export function MathEditor({ value, onChange }: { value?: MathAns; onChange: (v: MathAns) => void }) {
  const v = value ?? empty();
  const refs = useRef<Record<string, HTMLInputElement | null>>({});
  const [focus, setFocus] = useState<string>("s0");

  const setStep = (i: number, s: string) => onChange({ ...v, steps: v.steps.map((x, j) => (j === i ? s : x)) });
  const setFinal = (s: string) => onChange({ ...v, final: s });

  const insert = (b: Btn) => {
    const el = refs.current[focus] ?? refs.current["s0"];
    const key = refs.current[focus] ? focus : "s0";
    if (!el) return;
    const s = el.selectionStart ?? el.value.length;
    const e = el.selectionEnd ?? s;
    const nv = el.value.slice(0, s) + b.ins + el.value.slice(e);
    if (key === "f") setFinal(nv);
    else setStep(parseInt(key.slice(1), 10), nv);
    const pos = s + (b.caret ?? b.ins.length);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const addStep = () => {
    onChange({ ...v, steps: [...v.steps, ""] });
    setFocus(`s${v.steps.length}`);
    requestAnimationFrame(() => refs.current[`s${v.steps.length}`]?.focus());
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= v.steps.length) return;
    const st = [...v.steps];
    [st[i], st[j]] = [st[j], st[i]];
    onChange({ ...v, steps: st });
  };
  const del = (i: number) => onChange({ ...v, steps: v.steps.length > 1 ? v.steps.filter((_, j) => j !== i) : [""] });

  const row = (key: string, val: string, set: (s: string) => void, isFinal: boolean, i?: number) => {
    const tex = val.trim() ? toTex(val) : "";
    return (
      <div key={key} className={`step-row ${isFinal ? "final" : ""}`}>
        <div className="step-head">
          <span className="step-badge">{isFinal ? "النتيجة النهائية" : `الخطوة ${(i ?? 0) + 1}`}</span>
          <span className="step-actions">
            {!isFinal && (
              <>
                <button type="button" aria-label="نقل الخطوة للأعلى" className="x-btn" onClick={() => move(i!, -1)} disabled={i === 0}>▲</button>
                <button type="button" aria-label="نقل الخطوة للأسفل" className="x-btn" onClick={() => move(i!, 1)} disabled={i === v.steps.length - 1}>▼</button>
              </>
            )}
            <button type="button" aria-label="حذف" className="x-btn" onClick={() => (isFinal ? onChange({ ...v, final: null }) : del(i!))}>×</button>
          </span>
        </div>
        <input
          ref={(el) => {
            refs.current[key] = el;
          }}
          dir="ltr"
          className="field math-input"
          value={val}
          onChange={(e) => set(e.target.value)}
          onFocus={() => setFocus(key)}
          placeholder={isFinal ? "اكتبي النتيجة النهائية" : "اكتبي خطوة الحل هنا"}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label={isFinal ? "النتيجة النهائية" : `خطوة الحل ${(i ?? 0) + 1}`}
        />
        <div className="preview" aria-live="off">
          {tex ? <Tex tex={tex} /> : <span className="text-ink-soft text-xs">المعاينة الرياضية تظهر هنا</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="mathws">
      <div className="mathws-title">مساحة الحل</div>
      <div className="math-toolbar" role="toolbar" aria-label="أدوات الكتابة الرياضية">
        {GROUPS.map((g) => (
          <div key={g.name} className="tb-group" role="group" aria-label={g.name}>
            {g.btns.map((b) => (
              <button key={b.title} type="button" className="tb-btn" title={b.title} aria-label={b.title} onMouseDown={(e) => e.preventDefault()} onClick={() => insert(b)}>
                {b.tex ? <Tex tex={b.label} /> : <span dir="ltr">{b.label}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="steps">
        {v.steps.map((s, i) => row(`s${i}`, s, (x) => setStep(i, x), false, i))}
        {v.final !== null && row("f", v.final, setFinal, true)}
      </div>
      <div className="flex flex-wrap gap-2 mt-2">
        <button type="button" className="btn-sm" onClick={addStep}>＋ إضافة خطوة</button>
        <button type="button" className="btn-sm alt" disabled={v.final !== null} onClick={() => { onChange({ ...v, final: "" }); setFocus("f"); requestAnimationFrame(() => refs.current["f"]?.focus()); }}>
          ＋ إضافة النتيجة النهائية
        </button>
      </div>
      <p className="text-xs text-ink-soft mt-2">اكتبي خطواتك بترتيبك أنتِ. للكسر استعملي زر الكسر ثم املئي البسط والمقام داخل القوسين.</p>
    </div>
  );
}
