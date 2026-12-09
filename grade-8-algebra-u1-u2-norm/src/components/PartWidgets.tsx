import MathText from "./MathText";
import { IconChevronDown, IconChevronUp } from "./icons";
import type { Part } from "../lib/types";

export const PART_LABELS = ["أ", "ب", "ج", "د", "هـ"];

/* ---------- إدخال كسر (بسط فوق مقام) ---------- */

export function FractionInput({
  num,
  den,
  onNum,
  onDen,
  small = false,
}: {
  num: string;
  den: string;
  onNum: (v: string) => void;
  onDen: (v: string) => void;
  small?: boolean;
}) {
  const w = small ? "w-12" : "w-16 sm:w-20";
  const txt = small ? "text-base" : "text-lg";
  return (
    <span
      dir="ltr"
      className="mx-1 inline-flex flex-col items-center align-middle rounded-xl border border-line bg-canvas px-2 py-1.5 transition-colors focus-within:border-primary focus-within:bg-primary-soft/50"
      style={{ direction: "ltr", unicodeBidi: "isolate" }}
    >
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label="البسط"
        placeholder="?"
        value={num}
        onChange={(e) => onNum(e.target.value.replace(/[^\d-]/g, "").slice(0, 5))}
        className={`num-input ${w} ${txt} bg-transparent text-center font-semibold text-ink outline-none`}
      />
      <span className="my-1 h-0.5 w-full rounded bg-ink/70" />
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label="المقام"
        placeholder="?"
        value={den}
        onChange={(e) => onDen(e.target.value.replace(/[^\d-]/g, "").slice(0, 5))}
        className={`num-input ${w} ${txt} bg-transparent text-center font-semibold text-ink outline-none`}
      />
    </span>
  );
}

/* ---------- إدخال عدد ---------- */

export function NumberInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <span dir="ltr" className="inline-block" style={{ direction: "ltr", unicodeBidi: "isolate" }}>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        aria-label="الإجابة العددية"
        placeholder="?"
        dir="ltr"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.,-]/g, "").slice(0, 10))}
        className="num-input w-28 rounded-xl border border-line bg-canvas px-3 py-2 text-center text-lg font-semibold text-ink outline-none transition-colors focus:border-primary focus:bg-primary-soft/50 sm:w-36"
      />
    </span>
  );
}

/* ---------- خيارات MCQ بأحرف إنجليزية كبيرة ---------- */

export function McqOptions({
  options,
  choice,
  onPick,
}: {
  options: string[];
  choice: number | null;
  onPick: (i: number) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {options.map((op, i) => {
        const letter = String.fromCharCode(65 + i);
        const active = choice === i;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onPick(i)}
            aria-pressed={active}
            className={`group flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-start transition-all duration-150 ${
              active
                ? "border-primary bg-primary-soft shadow-[inset_0_0_0_1px_var(--color-primary)]"
                : "border-line bg-card hover:border-secondary hover:bg-canvas-2"
            }`}
          >
            <span
              dir="ltr"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[13px] font-bold transition-colors ${
                active ? "bg-primary text-white" : "bg-canvas-2 text-muted group-hover:bg-line"
              }`}
              style={{ direction: "ltr", unicodeBidi: "isolate" }}
            >
              {letter}
            </span>
            <MathText text={op} className="text-[15px] leading-relaxed text-ink" />
          </button>
        );
      })}
    </div>
  );
}

/* ---------- ترتيب الخطوات ---------- */

export function OrderingInput({
  steps,
  order,
  onReorder,
}: {
  steps: string[];
  order: number[];
  onReorder: (next: number[]) => void;
}) {
  const move = (pos: number, dir: -1 | 1) => {
    const target = pos + dir;
    if (target < 0 || target >= order.length) return;
    const next = order.slice();
    [next[pos], next[target]] = [next[target], next[pos]];
    onReorder(next);
  };
  return (
    <ol className="grid gap-2">
      {order.map((stepIdx, pos) => (
        <li
          key={stepIdx}
          className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
            pos === 0 ? "border-secondary/50 bg-canvas-2/60" : "border-line bg-card"
          }`}
        >
          <span
            dir="ltr"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-[13px] font-bold text-primary"
            style={{ direction: "ltr", unicodeBidi: "isolate" }}
          >
            {pos + 1}
          </span>
          <MathText text={steps[stepIdx]} className="flex-1 text-[14.5px] leading-relaxed" />
          <span className="flex shrink-0 flex-col gap-1">
            <button
              type="button"
              onClick={() => move(pos, -1)}
              disabled={pos === 0}
              aria-label="نقل لأعلى"
              className="rounded-md border border-line bg-card p-1 text-muted transition-colors hover:border-primary hover:text-primary disabled:opacity-30"
            >
              <IconChevronUp size={14} />
            </button>
            <button
              type="button"
              onClick={() => move(pos, 1)}
              disabled={pos === order.length - 1}
              aria-label="نقل لأسفل"
              className="rounded-md border border-line bg-card p-1 text-muted transition-colors hover:border-primary hover:text-primary disabled:opacity-30"
            >
              <IconChevronDown size={14} />
            </button>
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------- إكمال الفراغات (كسور داخل سلسلة حسابية) ---------- */

export function FillBlanks({
  part,
  blanks,
  onBlank,
}: {
  part: Extract<Part, { type: "fill" }>;
  blanks: { num: string; den: string }[];
  onBlank: (i: number, field: "num" | "den", v: string) => void;
}) {
  return (
    <div
      dir="ltr"
      style={{ direction: "ltr", unicodeBidi: "isolate" }}
      className="flex flex-wrap items-center justify-center gap-y-3 rounded-xl border border-line bg-canvas px-4 py-3.5 text-lg leading-loose"
    >
      {part.segments.map((seg, i) => (
        <span key={i} className="flex flex-wrap items-center">
          {seg && <MathText text={seg} />}
          {i < part.blanks.length && (
            <FractionInput
              small
              num={blanks[i]?.num ?? ""}
              den={blanks[i]?.den ?? ""}
              onNum={(v) => onBlank(i, "num", v)}
              onDen={(v) => onBlank(i, "den", v)}
            />
          )}
        </span>
      ))}
    </div>
  );
}
