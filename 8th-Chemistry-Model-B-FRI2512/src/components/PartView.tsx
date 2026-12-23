import React from "react";
import type { Part } from "@/data/quiz";
import { PART_LABELS } from "@/data/quiz";
import type { PartAnswer, PartResult } from "@/lib/grading";
import { Chem, RichText } from "@/lib/sci";
import { playTick } from "@/lib/sound";
import { FigureView } from "./FigureView";
import { LewisAtom } from "./diagrams";
import { SciKeypad } from "./SciKeypad";

/* ------------------------------------------------------------------ helpers */

function seededShuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    h = (Math.imul(h, 48271) + 11) % 2147483647;
    const j = Math.abs(h) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const LETTERS = ["أ", "ب", "ج", "د"];

/* --------------------------------------------------------- dropdown blanks - */

const BlankTemplate: React.FC<{
  part: Part;
  answer: PartAnswer | undefined;
  onChange: (values: (string | null)[]) => void;
  disabled: boolean;
}> = ({ part, answer, onChange, disabled }) => {
  const chunks = (part.template ?? "").split(/(\[\[\d+\]\])/g);
  const current = answer?.blanks ?? [];
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 gap-y-2.5 text-[1.02rem] leading-[2.1] text-slate-100">
      {chunks.map((chunk, i) => {
        const m = /^\[\[(\d+)\]\]$/.exec(chunk);
        if (!m) {
          const text = chunk.trim();
          if (!text) return null;
          return (
            <span key={i} className="whitespace-pre-wrap">
              {chunk}
            </span>
          );
        }
        const idx = Number(m[1]);
        const blank = part.blanks?.[idx];
        if (!blank) return null;
        return (
          <select
            key={i}
            className="blank-select"
            value={current[idx] ?? ""}
            disabled={disabled}
            aria-label={`الفراغ رقم ${idx + 1}`}
            onChange={(e) => {
              const next = [...current];
              while (next.length < (part.blanks?.length ?? 0)) next.push(null);
              next[idx] = e.target.value || null;
              onChange(next);
              playTick();
            }}
          >
            <option value="">اختر...</option>
            {seededShuffle(blank.options, `${part.id}-${idx}`).map((opt) => (
              <option key={opt} value={opt}>
                {opt.replace(/[#@]/g, "")}
              </option>
            ))}
          </select>
        );
      })}
    </p>
  );
};

/* ------------------------------------------------------------------ match -- */

const MatchBlock: React.FC<{
  part: Part;
  answer: PartAnswer | undefined;
  onChange: (value: Record<string, string>) => void;
  disabled: boolean;
}> = ({ part, answer, onChange, disabled }) => {
  const rights = seededShuffle(
    (part.pairs ?? []).map((p) => p.right),
    `${part.id}-rights`,
  );
  const current = answer?.match ?? {};
  return (
    <div className="grid gap-2.5">
      {(part.pairs ?? []).map((pair, i) => (
        <div
          key={i}
          className="flex flex-col gap-2 rounded-xl border border-sky-200/12 bg-white/[0.03] p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="text-[0.98rem] font-medium text-slate-100">
            <RichText text={pair.left} />
          </div>
          <div className="sm:w-40">
            <select
              className="blank-select w-full"
              value={current[String(i)] ?? ""}
              disabled={disabled}
              aria-label={`مماثلة ${pair.left}`}
              onChange={(e) => {
                onChange({ ...current, [String(i)]: e.target.value });
                playTick();
              }}
            >
              <option value="">اختر...</option>
              {rights.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  );
};

/* --------------------------------------------------------------- classify -- */

const ClassifyBlock: React.FC<{
  part: Part;
  answer: PartAnswer | undefined;
  onChange: (value: Record<string, string>) => void;
  disabled: boolean;
}> = ({ part, answer, onChange, disabled }) => {
  const current = answer?.classify ?? {};
  return (
    <div className="grid gap-2.5">
      {(part.items ?? []).map((item, i) => (
        <div
          key={i}
          className="flex flex-col gap-2 rounded-xl border border-sky-200/12 bg-white/[0.03] p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="text-[0.98rem] font-medium text-slate-100">
            <RichText text={item.text} />
          </div>
          <div className="sm:w-56">
            <select
              className="blank-select w-full"
              value={current[String(i)] ?? ""}
              disabled={disabled}
              aria-label={`تصنيف ${item.text}`}
              onChange={(e) => {
                onChange({ ...current, [String(i)]: e.target.value });
                playTick();
              }}
            >
              <option value="">اختر التصنيف...</option>
              {(part.categories ?? []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ input -- */

const InputBlock: React.FC<{
  part: Part;
  answer: PartAnswer | undefined;
  onChange: (text: string) => void;
  disabled: boolean;
}> = ({ part, answer, onChange, disabled }) => {
  const spec = part.input!;
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const value = answer?.text ?? "";

  const insert = (token: string) => {
    if (disabled) return;
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + token + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      if (el) {
        const pos = start + token.length;
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  };

  const backspace = () => {
    if (disabled || !value) return;
    onChange(value.slice(0, -1));
  };

  const clear = () => {
    if (disabled) return;
    onChange("");
    inputRef.current?.focus();
  };

  const preview = value
    .replace(/_/g, "")
    .replace(/->/g, "→")
    .replace(/([A-Za-z\)])(\d+)/g, "$1\u0001$2")
    .replace(/\u0001/g, "_");

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start">
      <div className="grid gap-2">
        <input
          ref={inputRef}
          className="sci-input"
          dir="ltr"
          spellCheck={false}
          autoComplete="off"
          inputMode={spec.kind === "distribution" ? "numeric" : "text"}
          placeholder={spec.placeholder}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
        {value.trim() && (
          <div className="flex items-center gap-2 rounded-xl border border-aqua-400/20 bg-aqua-400/[0.07] px-3 py-2">
            <span className="text-[0.72rem] text-aqua-300/80">المعاينة العلمية:</span>
            <span className="sci-block text-[1.05rem] font-semibold text-slate-50">
              {spec.kind === "formula" ? <Chem>{preview}</Chem> : <span>{value}</span>}
            </span>
          </div>
        )}
      </div>
      {!disabled && (
        <SciKeypad variant={spec.kind} onInsert={insert} onBackspace={backspace} onClear={clear} />
      )}
    </div>
  );
};

/* --------------------------------------------------------------- MCQ / TF -- */

const McqBlock: React.FC<{
  part: Part;
  answer: PartAnswer | undefined;
  onChange: (id: string) => void;
  disabled: boolean;
}> = ({ part, answer, onChange, disabled }) => (
  <div className="grid gap-2.5">
    {(part.options ?? []).map((opt, i) => {
      const selected = answer?.mcq === opt.id;
      return (
        <button
          key={opt.id}
          type="button"
          className="opt"
          data-state={selected ? "selected" : "idle"}
          disabled={disabled}
          onClick={() => {
            onChange(opt.id);
            playTick();
          }}
        >
          <span className="opt-key">{LETTERS[i]}</span>
          {opt.lewis ? (
            <span className="flex flex-1 items-center gap-3">
              <span className="w-[5.5rem] shrink-0">
                <LewisAtom symbol={opt.lewis.symbol} sides={opt.lewis.sides} size={132} />
              </span>
              <span className="text-[0.85rem] text-slate-400">تمثيل لويس</span>
            </span>
          ) : (
            <span className="flex-1 text-right text-[1rem] leading-relaxed">
              <RichText text={opt.text} />
            </span>
          )}
        </button>
      );
    })}
  </div>
);

const TfBlock: React.FC<{
  answer: PartAnswer | undefined;
  onChange: (v: boolean) => void;
  disabled: boolean;
}> = ({ answer, onChange, disabled }) => {
  const opts: { v: boolean; label: string; icon: React.ReactNode }[] = [
    {
      v: true,
      label: "صحيح",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M4 12.5l5 5L20 6.5" />
        </svg>
      ),
    },
    {
      v: false,
      label: "خطأ",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      ),
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {opts.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          className="opt justify-center"
          data-state={answer?.tf === o.v ? "selected" : "idle"}
          disabled={disabled}
          onClick={() => {
            onChange(o.v);
            playTick();
          }}
        >
          <span className="text-aqua-300">{o.icon}</span>
          <span className="text-[1rem] font-semibold">{o.label}</span>
        </button>
      ))}
    </div>
  );
};

/* --------------------------------------------------------------- review ---- */

export const ReviewBlock: React.FC<{ part: Part; result: PartResult }> = ({ part, result }) => (
  <div className="grid gap-3 rounded-xl border border-sky-200/12 bg-slate-950/40 p-3.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="chip">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 11l3 3 8-8" />
          <path d="M21 12v6a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9" />
        </svg>
        العلامة: {result.score} من {part.marks}
      </span>
      <span className="text-[0.8rem] text-slate-400">{part.topic}</span>
    </div>

    <div className="grid gap-1.5">
      {result.details.map((d, i) => (
        <div
          key={i}
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-sky-200/8 bg-white/[0.03] px-3 py-2 text-[0.88rem]"
        >
          <span className="text-slate-400">
            <RichText text={d.label} />
          </span>
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-slate-200">
              <RichText text={d.student} />
            </span>
            <span className="text-slate-500">→</span>
            <span className="font-semibold text-slate-100">
              <RichText text={d.expected} />
            </span>
            <span className={d.ok ? "text-emerald-300" : "text-rose-300"}>{d.ok ? "✓" : "✗"}</span>
          </span>
        </div>
      ))}
    </div>

    <div className="rounded-lg border border-aqua-400/20 bg-aqua-400/[0.06] p-3">
      <div className="mb-1 text-[0.78rem] font-semibold text-aqua-300">الإجابة الصحيحة</div>
      <div className="text-[0.95rem] leading-relaxed text-slate-100">
        <RichText text={part.answerText} />
      </div>
    </div>

    <div className="rounded-lg border border-flask-400/20 bg-flask-400/[0.06] p-3">
      <div className="mb-1 text-[0.78rem] font-semibold text-flask-300">الشرح العلمي</div>
      <div className="text-[0.93rem] leading-[1.9] text-slate-200">
        <RichText text={part.explain} />
      </div>
    </div>

    <div className="rounded-lg border border-sky-200/10 bg-white/[0.02] p-3 text-[0.83rem] text-slate-400">
      <span className="font-semibold text-slate-300">معيار التصحيح: </span>
      <RichText text={part.criteria} />
    </div>
  </div>
);

/* ------------------------------------------------------------- part view --- */

export const PartView: React.FC<{
  qIndex: number;
  pIndex: number;
  part: Part;
  answer: PartAnswer | undefined;
  result?: PartResult;
  onChange: (next: PartAnswer) => void;
  reviewMode: boolean;
}> = ({ qIndex, pIndex, part, answer, result, onChange, reviewMode }) => {
  const set = (patch: Partial<PartAnswer>) => onChange({ ...(answer ?? {}), ...patch });

  return (
    <div className="surface-soft p-3.5 sm:p-4">
      <div className="mb-3 flex items-start gap-3">
        <span className="mt-0.5 flex h-8 min-w-9 shrink-0 items-center justify-center gap-0.5 rounded-xl border border-aqua-400/30 bg-aqua-400/10 px-1.5 text-[0.82rem] font-bold text-aqua-300">
          {qIndex + 1}
          <span className="text-[0.7rem] text-aqua-300/70">{PART_LABELS[pIndex]}</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[1.02rem] leading-[2] text-slate-100">
            <RichText text={part.prompt} />
          </p>
        </div>
        <span className="mt-0.5 shrink-0 rounded-lg border border-sky-200/12 bg-white/[0.04] px-2 py-1 text-[0.72rem] font-semibold text-slate-400">
          {part.marks} درجات
        </span>
      </div>

      {part.figure && (
        <div className="mb-4">
          <FigureView figure={part.figure} />
        </div>
      )}

      <div className="mb-3">
        {part.kind === "mcq" && <McqBlock part={part} answer={answer} onChange={(id) => set({ mcq: id })} disabled={reviewMode} />}
        {part.kind === "tf" && <TfBlock answer={answer} onChange={(v) => set({ tf: v })} disabled={reviewMode} />}
        {part.kind === "dropdown" && (
          <BlankTemplate part={part} answer={answer} onChange={(v) => set({ blanks: v })} disabled={reviewMode} />
        )}
        {part.kind === "match" && <MatchBlock part={part} answer={answer} onChange={(v) => set({ match: v })} disabled={reviewMode} />}
        {part.kind === "classify" && (
          <ClassifyBlock part={part} answer={answer} onChange={(v) => set({ classify: v })} disabled={reviewMode} />
        )}
        {part.kind === "input" && (
          <InputBlock part={part} answer={answer} onChange={(t) => set({ text: t })} disabled={reviewMode} />
        )}
      </div>

      {reviewMode && result && <ReviewBlock part={part} result={result} />}
    </div>
  );
};
