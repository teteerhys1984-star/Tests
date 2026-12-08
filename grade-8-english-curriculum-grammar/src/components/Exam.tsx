import { useEffect, useMemo, useRef, useState } from "react";
import { QUESTION_BY_ID, SEQUENCE, type SubPart } from "../data/exam";
import type { AnswerMap } from "../lib/core";
import { ContactStrip, IconArrow, IconCheck, IconDash, IconSound } from "./common";

interface Props {
  index: number;
  answers: AnswerMap;
  muted: boolean;
  onToggleMute: () => void;
  onSetIndex: (i: number) => void;
  onAnswer: (subId: string, value: string | number | null) => void;
  onSubmit: () => void;
}

const OPT_LABELS = ["A", "B", "C", "D", "E", "F"];

export default function Exam({
  index,
  answers,
  muted,
  onToggleMute,
  onSetIndex,
  onAnswer,
  onSubmit,
}: Props) {
  const [reviewing, setReviewing] = useState(false);
  const q = QUESTION_BY_ID[SEQUENCE[index]];
  const headingRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(() => {
    let answered = 0;
    let total = 0;
    SEQUENCE.forEach((id) => {
      QUESTION_BY_ID[id].subparts.forEach((s) => {
        total += 1;
        const v = answers[s.id];
        if (v !== null && v !== undefined && String(v).trim() !== "") answered += 1;
      });
    });
    const perQuestion = SEQUENCE.map((id) =>
      QUESTION_BY_ID[id].subparts.every((s) => {
        const v = answers[s.id];
        return v !== null && v !== undefined && String(v).trim() !== "";
      })
    );
    return { answered, total, perQuestion };
  }, [answers]);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [index]);

  const pct = Math.round((stats.answered / stats.total) * 100);

  return (
    <div className="min-h-screen bg-navy-950">
      {/* ---------------- HUD ---------------- */}
      <header className="sticky top-0 z-30 border-b border-line bg-navy-950/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="live-dot h-2 w-2 shrink-0 rounded-full bg-grass" aria-hidden="true" />
            <div className="min-w-0">
              <div className="truncate font-display text-[13px] font-semibold tracking-wide text-fg sm:text-sm">
                Grade 8 English Curriculum &amp; Grammar
              </div>
              <div className="hidden font-mono text-[10.5px] tracking-wider text-dim sm:block">
                QUESTION {String(index + 1).padStart(2, "0")} / 15
              </div>
            </div>
          </div>

          <div className="mx-auto hidden max-w-md flex-1 items-center gap-3 sm:flex">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy-700">
              <div
                className="h-full rounded-full bg-sky transition-[width] duration-500 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="tnum font-mono text-[11px] text-dim">
              {stats.answered}/{stats.total} items
            </span>
          </div>

          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <span className="tnum hidden font-mono text-[11px] text-dim md:inline">
              {stats.answered} answered
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? "Unmute sounds" : "Mute sounds"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-navy-800 text-dim transition-colors hover:border-sky/50 hover:text-sky"
            >
              <IconSound on={!muted} />
            </button>
          </div>
        </div>
        {/* mobile progress */}
        <div className="h-1 w-full bg-navy-700 sm:hidden">
          <div className="h-full bg-sky transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8">
        {/* ---------------- Rail ---------------- */}
        <aside className="no-print shrink-0 lg:w-[188px]">
          <div className="mb-2 hidden items-center justify-between lg:flex">
            <span className="font-display text-[10.5px] font-semibold tracking-[0.18em] text-dim uppercase">
              Question index
            </span>
            <span className="tnum font-mono text-[10.5px] text-dim">{pct}%</span>
          </div>

          {/* mobile: horizontal chips */}
          <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 lg:hidden">
            {SEQUENCE.map((id, i) => {
              const done = stats.perQuestion[i];
              const current = i === index;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSetIndex(i)}
                  aria-current={current ? "true" : undefined}
                  aria-label={`Question ${i + 1}${done ? ", answered" : ", not answered"}`}
                  className={`tnum h-9 w-9 shrink-0 rounded-md border font-mono text-[12px] transition-colors ${
                    current
                      ? "border-amber bg-amber/15 text-amber"
                      : done
                        ? "border-sky/50 bg-sky/15 text-sky"
                        : "border-line bg-navy-800 text-dim"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {/* desktop: grid */}
          <div className="hidden grid-cols-4 gap-1.5 lg:grid xl:grid-cols-5">
            {SEQUENCE.map((id, i) => {
              const done = stats.perQuestion[i];
              const current = i === index;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSetIndex(i)}
                  aria-current={current ? "true" : undefined}
                  title={`Question ${i + 1} — ${done ? "answered" : "not answered"}`}
                  className={`tnum aspect-square rounded-md border font-mono text-[12.5px] transition-all ${
                    current
                      ? "border-amber bg-amber/15 text-amber shadow-[0_0_0_1px_rgba(245,185,66,0.35)]"
                      : done
                        ? "border-sky/45 bg-sky/12 text-sky hover:border-sky"
                        : "border-line bg-navy-800 text-dim hover:border-dim/60"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-1.5 border-t border-line pt-3 text-[11px] text-dim">
            <Legend color="border-sky/45 bg-sky/12" label="Answered" />
            <Legend color="border-line bg-navy-800" label="Not answered" />
            <Legend color="border-amber bg-amber/15" label="Current" />
          </div>

          <div className="mt-4 hidden rounded-lg border border-line bg-navy-800 p-3 lg:block">
            <div className="tnum font-display text-2xl font-bold text-fg">
              {stats.answered}
              <span className="text-dim">/{stats.total}</span>
            </div>
            <div className="mt-0.5 text-[10.5px] tracking-wide text-dim uppercase">items completed</div>
          </div>
        </aside>

        {/* ---------------- Question ---------------- */}
        <main className="min-w-0 flex-1">
          <div
            key={q.id}
            ref={headingRef}
            tabIndex={-1}
            className="rise rounded-xl border border-line bg-navy-800 outline-none"
          >
            {/* question header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
              <div className="flex items-baseline gap-3">
                <span className="tnum font-display text-[34px] leading-none font-bold text-sky">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-[11px] tracking-[0.16em] text-dim uppercase">
                  of 15 · {q.marks} {q.marks === 1 ? "mark" : "marks"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold tracking-wider uppercase ${
                    q.difficulty === "Challenging"
                      ? "border-amber/50 text-amber"
                      : q.difficulty === "Medium"
                        ? "border-sky/45 text-sky"
                        : "border-grass/45 text-grass"
                  }`}
                >
                  {q.difficulty}
                </span>
                <span className="tnum rounded-full border border-line px-2.5 py-0.5 font-mono text-[10.5px] text-dim">
                  {q.subparts.length} {q.subparts.length === 1 ? "item" : "items"}
                </span>
              </div>
            </div>

            <div className="px-5 py-5 sm:px-7 sm:py-6">
              <p className="max-w-3xl text-[15px] leading-relaxed text-dim">{q.instruction}</p>

              {/* passage */}
              {q.passage && (
                <figure className="mt-5 overflow-hidden rounded-lg border border-line bg-navy-900">
                  {q.passage.image && (
                    <div className="relative h-36 overflow-hidden sm:h-44">
                      <img
                        src={q.passage.image}
                        alt=""
                        className="h-full w-full object-cover opacity-75"
                        style={{ objectPosition: "center 55%" }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/35 to-transparent" />
                      <figcaption className="absolute bottom-3 left-5 right-5">
                        <span className="font-display text-[11px] font-semibold tracking-[0.2em] text-sky uppercase">
                          Reading passage
                        </span>
                        <span className="ml-2 font-display text-lg font-semibold text-fg">
                          {q.passage.title}
                        </span>
                      </figcaption>
                    </div>
                  )}
                  {!q.passage.image && (
                    <figcaption className="border-b border-line px-5 py-3 font-display text-lg font-semibold text-fg">
                      {q.passage.title}
                    </figcaption>
                  )}
                  <div className="space-y-3.5 px-5 py-5 text-[15.5px] leading-[1.75] text-fg/95 sm:px-7">
                    {q.passage.paragraphs.map((p, i) => (
                      <p key={i} className="[hyphens:auto]">
                        {p}
                      </p>
                    ))}
                  </div>
                </figure>
              )}

              {/* subparts */}
              <ol className="mt-6 space-y-4">
                {q.subparts.map((sub, i) => (
                  <li
                    key={sub.id}
                    className="rounded-lg border border-line bg-navy-900/70 px-4 py-4 sm:px-5"
                  >
                    <SubPartInput
                      sub={sub}
                      n={i + 1}
                      value={answers[sub.id] ?? null}
                      onChange={(v) => onAnswer(sub.id, v)}
                    />
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* ---------------- Navigation ---------------- */}
          <div className="no-print mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSetIndex(index - 1)}
              disabled={index === 0}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-navy-800 px-4 py-3 font-display text-[14px] font-medium text-dim transition-colors hover:border-dim/60 hover:text-fg disabled:cursor-not-allowed disabled:opacity-35"
            >
              <IconArrow dir="left" className="h-4 w-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={() => onSetIndex(index + 1)}
              disabled={index === SEQUENCE.length - 1}
              className="inline-flex items-center gap-2 rounded-md border border-line bg-navy-800 px-4 py-3 font-display text-[14px] font-medium text-fg transition-colors hover:border-sky/60 hover:text-sky disabled:cursor-not-allowed disabled:opacity-35"
            >
              Next
              <IconArrow className="h-4 w-4" />
            </button>

            <span className="ml-auto hidden font-mono text-[11.5px] text-dim sm:inline">
              {stats.answered === stats.total
                ? "All items completed — you can submit."
                : `${stats.total - stats.answered} item(s) still empty`}
            </span>
          </div>

          {/* ---------------- Submit ---------------- */}
          <div className="no-print mt-4 rounded-xl border border-line bg-navy-900 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-[13px] text-dim">
                Submitting takes you straight to your results. Your answers cannot be changed afterwards.
              </div>
              <button
                type="button"
                onClick={() => setReviewing(true)}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-grass px-7 py-3.5 font-display text-[16px] font-semibold text-navy-950 transition-all hover:bg-[#3ad46f] active:translate-y-px"
              >
                تسليم الاختبار
              </button>
            </div>
          </div>

          {reviewing && (
            <section className="mt-5 rounded-xl border border-line bg-navy-900 p-5" aria-label="Review answers">
              <h2 className="font-display text-xl text-fg">Review your answers before submitting</h2>
              {SEQUENCE.map((id, i) => {
                const question = QUESTION_BY_ID[id];
                return <div key={id} className="mt-4 border-t border-line pt-4">
                  <button type="button" className="text-sky underline" onClick={() => { onSetIndex(i); setReviewing(false); window.scrollTo({top: 0}); }}>Question {i + 1}: {question.instruction} — edit</button>
                  <ol className="mt-2 space-y-2 text-sm text-dim">{question.subparts.map((sub, j) => {
                    const value = answers[sub.id];
                    const display = value === undefined || value === null || value === "" ? "Not answered" : sub.kind === "mc" ? sub.options?.[Number(value)] : String(value);
                    return <li key={sub.id}>{j + 1}. {sub.prompt} <span className="text-fg">— {display}</span></li>;
                  })}</ol>
                </div>;
              })}
              <div className="mt-5 flex gap-3"><button type="button" className="rounded-md border border-line px-4 py-3 text-fg" onClick={() => setReviewing(false)}>Continue editing</button><button type="button" className="rounded-md bg-grass px-4 py-3 text-navy-950" onClick={onSubmit}>Confirm submission</button></div>
            </section>
          )}

          <ContactStrip />
        </main>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-3 w-3 rounded border ${color}`} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

/* ------------------------- input widgets ------------------------- */

function SubPartInput({
  sub,
  n,
  value,
  onChange,
}: {
  sub: SubPart;
  n: number;
  value: string | number | null;
  onChange: (v: string | number | null) => void;
}) {
  const stem = (
    <div className="flex gap-2.5">
      <span className="tnum mt-0.5 font-mono text-[12px] text-sky">{String(n).padStart(2, "0")}</span>
      <div className="min-w-0 flex-1">
        {sub.ar && (
          <div className="ar mb-2 inline-block rounded-md border border-line bg-navy-800 px-3 py-1.5 text-[17px] leading-normal font-medium text-amber">
            {sub.ar}
          </div>
        )}
        <p className="text-[15px] leading-relaxed text-fg [direction:ltr]">{sub.prompt}</p>
      </div>
    </div>
  );

  if (sub.kind === "mc") {
    const selected = value === null || value === undefined || value === "" ? null : Number(value);
    return (
      <div>
        {stem}
        <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={sub.prompt}>
          {sub.options!.map((opt, i) => {
            const active = selected === i;
            return (
              <label
                key={i}
                className={`mcq-label group flex cursor-pointer items-start gap-3 rounded-md border px-3.5 py-3 text-[14.5px] transition-colors ${
                  active
                    ? "border-sky bg-sky/10 text-fg"
                    : "border-line bg-navy-800 text-dim hover:border-dim/55 hover:text-fg"
                }`}
              >
                <input
                  type="radio"
                  name={sub.id}
                  value={i}
                  checked={active}
                  onChange={() => onChange(i)}
                  className="sr-only"
                />
                <span
                  className={`mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded border font-mono text-[11px] font-semibold ${
                    active ? "border-sky bg-sky text-navy-950" : "border-line text-dim group-hover:border-dim"
                  }`}
                  aria-hidden="true"
                >
                  {OPT_LABELS[i]}
                </span>
                <span className="min-w-0 flex-1 break-words">{opt}</span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }

  const text = value === null || value === undefined ? "" : String(value);
  return (
    <div>
      {stem}
      <div className="mt-3 flex items-center gap-3">
        <input
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          dir="ltr"
          value={text}
          placeholder="Type your answer"
          onChange={(e) => onChange(e.target.value)}
          aria-label={sub.prompt}
          className="w-full max-w-md rounded-md border border-line bg-navy-900 px-4 py-3 font-mono text-[15px] text-fg placeholder:text-dim/50 focus:border-sky focus:outline-none"
        />
        <span className="tnum hidden shrink-0 font-mono text-[11px] text-dim sm:inline">
          {sub.marks} {sub.marks === 1 ? "mark" : "marks"}
        </span>
      </div>
    </div>
  );
}

export function StatusIcon({ kind }: { kind: "ok" | "bad" | "none" }) {
  if (kind === "ok")
    return (
      <span className="text-grass">
        <IconCheck />
      </span>
    );
  if (kind === "bad")
    return (
      <span className="text-amber">
        <IconDash />
      </span>
    );
  return null;
}
