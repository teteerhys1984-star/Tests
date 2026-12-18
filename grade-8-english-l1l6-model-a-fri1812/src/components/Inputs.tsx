import type { ReactNode } from "react";
import type { Branch } from "../data/exam";
import type { AnswerValue } from "../lib/grading";

/** Turns the “______” gap in a stem into a visible blank. */
export function Stem({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split("______");
  const nodes: ReactNode[] = [];
  parts.forEach((p, i) => {
    nodes.push(<span key={`t${i}`}>{p}</span>);
    if (i < parts.length - 1)
      nodes.push(
        <span
          key={`b${i}`}
          aria-label="blank"
          className="mx-1 inline-block h-5 w-16 translate-y-1 rounded-sm border-b-4 border-indigo-400 align-baseline"
        />,
      );
  });
  return <p className={className}>{nodes}</p>;
}

type Props = {
  branch: Branch;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
};

const choiceBase =
  "btn-press flex w-full cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition";
const choiceOff = "border-indigo-100 bg-white text-indigo-950 hover:border-indigo-300 hover:bg-indigo-50";
const choiceOn = "border-indigo-600 bg-indigo-600 text-white shadow-[0_4px_0_0_rgba(49,46,129,0.55)]";

export default function BranchInput({ branch, value, onChange }: Props) {
  switch (branch.kind) {
    case "translate":
      return (
        <div className="space-y-3">
          <p className="ar text-center text-4xl font-bold leading-snug text-indigo-950 sm:text-start" lang="ar">
            {branch.arabic}
          </p>
          <input
            type="text"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Type the English word"
            aria-label={`English translation, part ${branch.label}`}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            dir="ltr"
            className="w-full rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-3 text-lg font-semibold text-indigo-950 placeholder:font-normal placeholder:text-indigo-300 focus:border-indigo-500 focus:bg-white"
          />
        </div>
      );

    case "tf":
      return (
        <div className="space-y-3">
          <p className="text-lg font-semibold leading-snug text-indigo-950">{branch.statement}</p>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={`True or False, part ${branch.label}`}>
            {[true, false].map((opt) => (
              <button
                key={String(opt)}
                type="button"
                role="radio"
                aria-checked={value === opt}
                onClick={() => onChange(opt)}
                className={`${choiceBase} justify-center text-lg ${value === opt ? choiceOn : choiceOff}`}
              >
                {opt ? "True" : "False"}
              </button>
            ))}
          </div>
        </div>
      );

    case "mcq":
      return (
        <div className="space-y-3">
          <Stem text={branch.stem} className="text-lg font-semibold leading-relaxed text-indigo-950" />
          <div className="grid gap-2" role="radiogroup" aria-label={`Choices, part ${branch.label}`}>
            {branch.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={value === i}
                onClick={() => onChange(i)}
                className={`${choiceBase} ${value === i ? choiceOn : choiceOff}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                    value === i ? "bg-white text-indigo-700" : "bg-indigo-100 text-indigo-700"
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        </div>
      );

    case "text":
      return (
        <div className="space-y-3">
          <Stem text={branch.stem} className="text-lg font-semibold leading-relaxed text-indigo-950" />
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-indigo-500">{branch.ask}</span>
            <input
              type="text"
              value={typeof value === "string" ? value : ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Type your answer"
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              dir="ltr"
              className="w-full rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-3 text-lg font-semibold text-indigo-950 placeholder:font-normal placeholder:text-indigo-300 focus:border-indigo-500 focus:bg-white"
            />
          </label>
        </div>
      );

    case "match": {
      const arr: (number | null)[] = Array.isArray(value)
        ? (value as (number | null)[])
        : branch.left.map(() => null);
      const set = (i: number, v: number | null) => {
        const next = branch.left.map((_, k) => (typeof arr[k] === "number" ? (arr[k] as number) : null));
        next[i] = v;
        onChange(next);
      };
      return (
        <div className="space-y-3">
          <p className="text-lg font-semibold text-indigo-950">{branch.stem}</p>
          <div className="space-y-3">
            {branch.left.map((l, i) => (
              <div key={i} className="rounded-2xl bg-indigo-50/70 p-3 ring-1 ring-indigo-100">
                <p className="mb-2 flex gap-2 font-bold text-indigo-950">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-extrabold text-white">
                    {i + 1}
                  </span>
                  <span>{l}</span>
                </p>
                <select
                  value={typeof arr[i] === "number" ? String(arr[i]) : ""}
                  onChange={(e) => set(i, e.target.value === "" ? null : Number(e.target.value))}
                  aria-label={`Choose the ending for: ${l}`}
                  className="w-full rounded-xl border-2 border-indigo-100 bg-white px-3 py-2.5 text-base font-semibold text-indigo-950 focus:border-indigo-500"
                >
                  <option value="">Choose…</option>
                  {branch.options.map((o, k) => (
                    <option key={k} value={k}>
                      {o}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "order": {
      const chosen: number[] = Array.isArray(value) ? (value as number[]) : [];
      const remaining = branch.words.map((_, i) => i).filter((i) => !chosen.includes(i));
      return (
        <div className="space-y-3">
          <p className="text-lg font-semibold text-indigo-950">{branch.stem}</p>
          <div
            className="flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-indigo-300 bg-white p-3"
            aria-label="Your sentence"
          >
            {chosen.length === 0 && <span className="text-sm font-semibold text-indigo-300">Tap the words below to build your sentence</span>}
            {chosen.map((wi, pos) => (
              <button
                key={`${wi}-${pos}`}
                type="button"
                onClick={() => onChange(chosen.filter((_, p) => p !== pos))}
                aria-label={`Remove ${branch.words[wi]}`}
                className="btn-press rounded-xl bg-indigo-600 px-3 py-2 text-base font-bold text-white shadow-[0_3px_0_0_rgba(49,46,129,0.55)]"
              >
                {branch.words[wi]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Available words">
            {remaining.map((wi) => (
              <button
                key={wi}
                type="button"
                onClick={() => onChange([...chosen, wi])}
                className="btn-press rounded-xl border-2 border-indigo-200 bg-white px-3 py-2 text-base font-bold text-indigo-900 shadow-[0_3px_0_0_rgba(49,46,129,0.15)] hover:bg-indigo-50"
              >
                {branch.words[wi]}
              </button>
            ))}
          </div>
          {chosen.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-sm font-bold text-indigo-500 underline underline-offset-4 hover:text-indigo-700"
            >
              Clear sentence
            </button>
          )}
        </div>
      );
    }
  }
}
