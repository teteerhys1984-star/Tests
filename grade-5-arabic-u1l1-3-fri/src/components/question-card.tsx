"use client";

import { SectionIcon } from "./icons";
import { partMarks } from "@/lib/exam/data";
import { fmt } from "@/lib/exam/grade";
import { SECTION_LABEL, type Answer, type Field, type Passage, type Question } from "@/lib/exam/types";

export const LETTERS = ["أ", "ب", "ج", "د", "هـ", "و"];

export function PassageView({ passage }: { passage: Passage }) {
  if (passage.kind === "verses") {
    return (
      <div className="rounded-xl border border-line bg-paper2 px-3 py-4 sm:px-6">
        <div className="poem mx-auto grid max-w-2xl gap-x-8 gap-y-1 text-center text-green sm:grid-cols-2">
          {passage.verses?.map(([a, b], i) => (
            <div key={i} className="contents">
              <span>{a}</span>
              <span>{b}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-line bg-paper2 px-4 py-4 text-[1.05rem] leading-9 sm:px-6">
      {passage.lines.map((l, i) => (
        <p key={i} className="m-0">
          {l}
        </p>
      ))}
    </div>
  );
}

export function FieldControl({
  field,
  value,
  onChange,
  idPrefix,
}: {
  field: Field;
  value: Answer;
  onChange: (v: Answer) => void;
  idPrefix: string;
}) {
  const id = `${idPrefix}-${field.id}`;
  if (field.kind === "mcq") {
    return (
      <div role="radiogroup" aria-label="الخيارات" className="grid gap-2">
        {field.options?.map((o, i) => {
          const on = value === i;
          return (
            <label
              key={i}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                on ? "border-green bg-[#e8efea]" : "border-line bg-card hover:bg-paper"
              }`}
            >
              <input
                type="radio"
                name={id}
                checked={on}
                onChange={() => onChange(i)}
                className="sr-only"
              />
              <span
                className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sm font-semibold ${
                  on ? "border-green bg-green text-white" : "border-line bg-paper2 text-green"
                }`}
              >
                {LETTERS[i]}
              </span>
              <span className="pt-0.5">{o}</span>
            </label>
          );
        })}
      </div>
    );
  }
  if (field.kind === "multi") {
    const sel = Array.isArray(value) ? value : [];
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {field.options?.map((o, i) => {
          const on = sel.includes(i);
          return (
            <label
              key={i}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${
                on ? "border-green bg-[#e8efea]" : "border-line bg-card hover:bg-paper"
              }`}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() => onChange(on ? sel.filter((x) => x !== i) : [...sel, i])}
                className="sr-only"
              />
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border ${
                  on ? "border-green bg-green text-white" : "border-line bg-paper2"
                }`}
              >
                {on && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                )}
              </span>
              <span>{o}</span>
            </label>
          );
        })}
      </div>
    );
  }
  if (field.kind === "select") {
    return (
      <select
        id={id}
        value={typeof value === "number" ? String(value) : ""}
        onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))}
        className="field-input"
        aria-label={field.label ?? "اختر الإجابة"}
      >
        <option value="">اختر الإجابة…</option>
        {field.options?.map((o, i) => (
          <option key={i} value={i}>
            {o}
          </option>
        ))}
      </select>
    );
  }
  const text = typeof value === "string" ? value : "";
  return field.multiline ? (
    <textarea
      id={id}
      rows={3}
      value={text}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder ?? "اكتب إجابتك هنا"}
      className="field-input resize-y leading-8"
      aria-label={field.label ?? "إجابتك"}
      autoComplete="off"
      spellCheck={false}
    />
  ) : (
    <input
      id={id}
      type="text"
      value={text}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder ?? "اكتب إجابتك هنا"}
      className="field-input"
      aria-label={field.label ?? "إجابتك"}
      autoComplete="off"
      spellCheck={false}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.preventDefault();
      }}
    />
  );
}

export function QuestionCard({
  q,
  number,
  answers,
  onChange,
}: {
  q: Question;
  number: number;
  answers: Record<string, Answer>;
  onChange: (fieldId: string, v: Answer) => void;
}) {
  return (
    <article className={`sec-${q.section} card overflow-hidden`}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6" style={{ background: "var(--sec-bg)" }}>
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-card text-lg font-bold" style={{ color: "var(--sec)" }}>
            {number}
          </span>
          <h2 className="m-0 text-lg font-bold" style={{ color: "var(--sec)" }}>
            السؤال {number}
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-sm font-semibold" style={{ color: "var(--sec)" }}>
          <SectionIcon section={q.section} width={18} height={18} />
          {SECTION_LABEL[q.section]}
        </span>
      </header>
      <div className="grid gap-5 px-4 py-5 sm:px-6">
        {q.intro && <p className="m-0 font-medium text-ink">{q.intro}</p>}
        {q.passage && <PassageView passage={q.passage} />}
        {q.parts.map((p) => (
          <section key={p.id} id={`part-${p.id}`} className="scroll-mt-28 rounded-xl border border-line bg-paper/60 p-4">
            <div className="mb-3 flex items-start justify-between gap-3">
              <h3 className="m-0 flex items-start gap-2 text-base font-semibold leading-8">
                <span className="mt-0.5 grid h-7 min-w-7 shrink-0 place-items-center rounded-lg bg-card px-1 text-sm font-bold" style={{ color: "var(--sec)", border: "1px solid var(--color-line)" }}>
                  {p.label}
                </span>
                <span className="whitespace-pre-line">{p.prompt}</span>
              </h3>
              <span className="shrink-0 rounded-full bg-goldlight px-2.5 py-0.5 text-xs font-semibold text-[#8a6430]">
                العلامة: {fmt(partMarks(p))}
              </span>
            </div>
            <div className="grid gap-3">
              {p.fields.map((f) => (
                <div key={f.id} className={f.kind === "select" || (f.kind === "text" && !f.multiline) ? "grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:items-center" : "grid gap-2"}>
                  {f.label && <div className="font-medium leading-7">{f.label}</div>}
                  <FieldControl field={f} value={answers[f.id]} onChange={(v) => onChange(f.id, v)} idPrefix={`s-${q.id}`} />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
