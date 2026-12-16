import { useMemo, useRef } from "react";
import type { Part } from "../data/types";
import { parseExpr, toTeX } from "../lib/mathExpr";
import { fmtMarks } from "../lib/grade";
import { MathText, Tex } from "./Tex";

const LETTERS = ["A", "B", "C", "D"];

interface KeyDef {
  label: string;
  insert: string;
  /** عدد الأحرف التي يتراجع بها المؤشر بعد الإدراج */
  back?: number;
  aria: string;
}

const KEYS: KeyDef[] = [
  { label: "^", insert: "^", aria: "أس" },
  { label: "√( )", insert: "√()", back: 1, aria: "جذر تربيعي" },
  { label: "/", insert: "/", aria: "خط الكسر" },
  { label: "×", insert: "×", aria: "ضرب" },
  { label: "×10^", insert: "×10^", aria: "ضرب في قوة للعدد عشرة" },
  { label: "( )", insert: "()", back: 1, aria: "قوسان" },
  { label: "−", insert: "-", aria: "ناقص" },
];

export function MarksPill({ marks }: { marks: number }) {
  return <span className="tag shrink-0 bg-sun-100 text-ink-900">{fmtMarks(marks)}</span>;
}

export function McqField({ part, value, onChange }: { part: Part; value: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" aria-label={part.label ?? "اختيار من متعدد"} className="mt-2 grid gap-2">
      {part.options!.map((opt, i) => {
        const L = LETTERS[i];
        const checked = value === L;
        return (
          <button
            key={L}
            type="button"
            role="radio"
            aria-checked={checked}
            className="opt"
            onClick={() => onChange(checked ? "" : L)}
          >
            <span className="letter" aria-label={`الخيار ${L}`}>
              {L}
            </span>
            <span className="min-w-0 flex-1 text-[1.02rem]">
              <MathText text={opt} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function TextField({ part, value, onChange }: { part: Part; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const symbolic = !!part.symbolic;

  const preview = useMemo(() => {
    if (!value.trim()) return null;
    const p = parseExpr(value, symbolic);
    return p.ok ? toTeX(p.ast) : "invalid";
  }, [value, symbolic]);

  const insert = (k: KeyDef) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + k.insert + value.slice(end);
    onChange(next);
    const pos = start + k.insert.length - (k.back ?? 0);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  };

  const keys = symbolic ? [...KEYS.filter((k) => k.label !== "×10^"), { label: "x", insert: "x", aria: "المتغير x" }] : KEYS;

  return (
    <div className="mt-2">
      <input
        ref={ref}
        className="answer-input"
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        dir="ltr"
        value={value}
        placeholder={part.placeholder ?? "اكتب إجابتك"}
        aria-label={part.label ? part.label.replace(/\$/g, "") : "إجابتك"}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="لوحة رموز">
        {keys.map((k) => (
          <button key={k.label} type="button" className="key-btn" aria-label={k.aria} onClick={() => insert(k)}>
            {k.label}
          </button>
        ))}
        {value && (
          <button type="button" className="key-btn text-coral-500" aria-label="مسح الإجابة" onClick={() => onChange("")}>
            مسح
          </button>
        )}
      </div>
      {preview && (
        <div className="mt-2 flex min-h-9 flex-wrap items-center gap-2 rounded-lg bg-ink-50 px-3 py-1.5 text-sm text-ink-700">
          <span className="shrink-0 text-xs">كما فُهمت كتابتك:</span>
          {preview === "invalid" ? (
            <span className="text-xs font-semibold text-[#b45309]">تعذّر فهم الكتابة، تحقق من الأقواس والرموز.</span>
          ) : (
            <Tex tex={preview} />
          )}
        </div>
      )}
    </div>
  );
}

export function PartField({ part, value, onChange }: { part: Part; value: string; onChange: (v: string) => void }) {
  return (
    <div className="rounded-xl border border-ink-100 bg-white/70 p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 font-semibold leading-8 text-ink-900">
          {part.label ? <MathText text={part.label} /> : <span>الإجابة</span>}
        </div>
        <MarksPill marks={part.marks} />
      </div>
      {part.kind === "mcq" ? <McqField part={part} value={value} onChange={onChange} /> : <TextField part={part} value={value} onChange={onChange} />}
    </div>
  );
}
