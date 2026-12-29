import { useRef, useState } from "react";
import { M, Tx } from "../lib/tx";

const GROUPS: { label: string; keys: [string, string][] }[] = [
  {
    label: "كسور وقوى",
    keys: [
      ["a/b", "\\frac{}{}"], ["xⁿ", "^{}"], ["√", "\\sqrt{}"], ["10ⁿ", "10^{}"],
      ["×", "\\times "], ["÷", "\\div "], ["−", "-"], ["+", "+"], ["=", "="], ["( )", "()"],
    ],
  },
  {
    label: "هندسة",
    keys: [
      ["∥", "\\parallel "], ["⟂", "\\perp "], ["≅", "\\cong "], ["∠", "\\widehat{}"], ["°", "^{\\circ}"],
      ["[ ]", "[]"], ["∈", "\\in "], ["⇒", "\\Rightarrow "], ["≠", "\\neq "], ["¹⁄₂", "\\dfrac{1}{2}"],
    ],
  },
  {
    label: "أرقام",
    keys: ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", ",", "x", "A", "B", "C", "$ $"].map(
      (k) => [k, k === "$ $" ? "$$" : k] as [string, string]
    ),
  },
];

const hasAr = (s: string) => /[\u0600-\u06FF]/.test(s);

export function AnswerBox({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  const [pad, setPad] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);

  const insert = (snip: string) => {
    const el = ref.current;
    const s = el ? el.selectionStart : value.length;
    const e = el ? el.selectionEnd : value.length;
    const next = value.slice(0, s) + snip + value.slice(e);
    onChange(next);
    const brace = snip.indexOf("{}");
    const paren = snip.indexOf("()");
    const bracket = snip.indexOf("[]");
    const dollar = snip === "$$" ? 1 : -1;
    const off = brace >= 0 ? brace + 1 : paren >= 0 ? paren + 1 : bracket >= 0 ? bracket + 1 : dollar >= 0 ? 1 : snip.length;
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(s + off, s + off);
    });
  };

  return (
    <div className="ans">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <small>اكتب إجابتك (يمكنك استخدام لوحة الرموز لكتابة الكسور والقوى والجذور)</small>
        <button type="button" className="btn sm padtoggle" onClick={() => setPad((p) => !p)} aria-expanded={pad}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="3" />
            <path d="M7 9h2M11 9h2M15 9h2M7 13h2M11 13h6M7 16.500h10" />
          </svg>
          {pad ? "إخفاء لوحة الرموز" : "لوحة الرموز"}
        </button>
      </div>
      <textarea
        ref={ref}
        rows={rows}
        value={value}
        className={hasAr(value) ? "rtl" : ""}
        placeholder={placeholder ?? "اكتب الحل هنا…"}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        aria-label="إجابتك"
      />
      {pad && (
        <div className="pad">
          <div className="padh">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3l2.500 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z" />
            </svg>
            لوحة الكتابة الرياضية — للنص العربي الممزوج بالرموز ضع الرموز بين <span dir="ltr">$ $</span>
          </div>
          {GROUPS.map((g) => (
            <div className="padrow" key={g.label}>
              <small>{g.label}</small>
              <div className="keys">
                {g.keys.map(([lab, snip]) => (
                  <button type="button" key={lab} onClick={() => insert(snip)}>
                    {lab}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {value.trim() && (
        <div className="preview" aria-label="معاينة">
          <small>المعاينة:</small>
          {hasAr(value) ? <Tx s={value} /> : <M t={value} />}
        </div>
      )}
    </div>
  );
}
