import { useEffect, useState } from "react";
import { QUESTIONS, type Question } from "../data/exam";
import type { Passage } from "../data/passages";
import { questionAnsweredCount, isAnswered, totalAnswered, type AnswerValue, type Answers } from "../lib/grading";
import BranchInput from "./Inputs";
import { CheckIcon, SoundIcon } from "./Illustrations";

type Props = {
  name: string;
  current: number;
  answers: Answers;
  muted: boolean;
  restored: boolean;
  onDismissRestored: () => void;
  onAnswer: (id: string, v: AnswerValue) => void;
  onGoto: (i: number) => void;
  onSubmit: () => void;
  onToggleMute: () => void;
};

export function PassageCard({ passage }: { passage: Passage }) {
  return (
    <article className="rounded-3xl border-2 border-amber-200 bg-amber-50 p-4 shadow-[0_5px_0_0_rgba(180,83,9,0.12)] sm:p-6">
      <h3 className="mb-3 text-xl font-extrabold text-amber-950 sm:text-2xl">{passage.title}</h3>
      <div className="space-y-3 text-[17px] leading-relaxed text-amber-950/90">
        {passage.paragraphs.map((p, i) =>
          passage.headings.includes(i) ? (
            <h4 key={i} className="pt-1 text-lg font-extrabold text-amber-800">
              {p}
            </h4>
          ) : (
            <p key={i}>{p}</p>
          ),
        )}
      </div>
    </article>
  );
}

function NavGrid({
  answers,
  current,
  onPick,
}: {
  answers: Answers;
  current: number;
  onPick: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {QUESTIONS.map((q, i) => {
        const n = questionAnsweredCount(q, answers);
        const isCurrent = i === current;
        const state = n === 3 ? "complete" : n > 0 ? "started" : "empty";
        const label = `Question ${q.number}: ${n} of 3 parts answered${isCurrent ? " (current)" : ""}`;
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => onPick(i)}
            aria-label={label}
            aria-current={isCurrent ? "step" : undefined}
            data-state={state}
            className={`btn-press relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 text-base font-extrabold transition ${
              isCurrent
                ? "border-indigo-700 bg-indigo-600 text-white shadow-[0_4px_0_0_rgba(49,46,129,0.6)]"
                : state === "complete"
                  ? "border-indigo-300 bg-indigo-100 text-indigo-900"
                  : state === "started"
                    ? "border-cyan-300 bg-cyan-50 text-indigo-900"
                    : "border-dashed border-indigo-200 bg-white text-indigo-400 hover:bg-indigo-50"
            }`}
          >
            <span>{q.number}</span>
            <span className="mt-0.5 flex gap-0.5" aria-hidden="true">
              {q.branches.map((b) => (
                <span
                  key={b.id}
                  className={`h-1.5 w-1.5 rounded-full ${
                    isAnswered(b, answers[b.id])
                      ? isCurrent
                        ? "bg-cyan-300"
                        : "bg-indigo-600"
                      : isCurrent
                        ? "bg-white/40"
                        : "bg-indigo-200"
                  }`}
                />
              ))}
            </span>
            {state === "complete" && !isCurrent && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                <CheckIcon className="h-3 w-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function Legend() {
  return (
    <ul className="grid gap-1.5 text-xs font-bold text-indigo-500">
      <li className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-md border-2 border-indigo-300 bg-indigo-100" /> All 3 parts answered
      </li>
      <li className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-md border-2 border-cyan-300 bg-cyan-50" /> Some parts answered
      </li>
      <li className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-md border-2 border-dashed border-indigo-200 bg-white" /> Not started
      </li>
    </ul>
  );
}

function SubmitButton({ onSubmit, className = "" }: { onSubmit: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onSubmit}
      className={`btn-press w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-5 py-3.5 text-lg font-extrabold text-indigo-950 shadow-[0_5px_0_0_rgba(154,52,18,0.55)] hover:brightness-105 ${className}`}
    >
      Submit Exam
    </button>
  );
}

export default function Exam(p: Props) {
  const [sheet, setSheet] = useState(false);
  const q: Question = QUESTIONS[p.current];
  const answered = totalAnswered(p.answers);
  const pct = Math.round((answered / (QUESTIONS.length * 3)) * 100);
  const isLast = p.current === QUESTIONS.length - 1;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [p.current]);

  useEffect(() => {
    document.body.style.overflow = sheet ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [sheet]);

  return (
    <div className="min-h-screen bg-grid">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-900/20">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-extrabold leading-tight sm:text-lg">English Exam – Grade 8</h1>
            <p className="truncate text-xs font-semibold text-indigo-100 sm:text-sm">Student: {p.name}</p>
          </div>
          <div className="hidden items-center gap-2 text-xs font-bold text-indigo-100 sm:flex">
            <CheckIcon className="h-4 w-4 text-cyan-300" /> Answers are saved automatically
          </div>
          <button
            type="button"
            onClick={p.onToggleMute}
            aria-pressed={p.muted}
            aria-label={p.muted ? "Unmute sounds" : "Mute sounds"}
            className="btn-press inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-extrabold ring-1 ring-white/25 hover:bg-white/25"
          >
            <SoundIcon muted={p.muted} className="h-4 w-4" />
            <span>{p.muted ? "Sound off" : "Sound on"}</span>
          </button>
        </div>
        <div className="mx-auto max-w-6xl px-4 pb-3">
          <div className="flex items-center gap-3">
            <div
              className="h-3 flex-1 overflow-hidden rounded-full bg-indigo-900/50"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={45}
              aria-valuenow={answered}
              aria-label="Parts answered"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-lime-300 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs font-extrabold tabular-nums text-indigo-50">{answered} / 45 answered</span>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-28 pt-5 lg:grid-cols-[300px_1fr] lg:pb-8">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="chunky sticky top-28 space-y-4 rounded-3xl border-2 border-indigo-100 bg-white p-5">
            <h2 className="text-lg font-extrabold text-indigo-950">Questions</h2>
            <NavGrid answers={p.answers} current={p.current} onPick={p.onGoto} />
            <Legend />
            <p className="text-sm font-semibold text-indigo-600">
              {answered} of 45 parts answered
            </p>
            <SubmitButton onSubmit={p.onSubmit} />
          </div>
        </aside>

        <main className="min-w-0 space-y-5">
          {p.restored && (
            <div className="flex items-start gap-3 rounded-2xl border-2 border-cyan-200 bg-cyan-50 p-4 text-sm font-semibold text-cyan-900" role="status">
              <span className="flex-1">Welcome back, {p.name}! Your saved answers have been restored.</span>
              <button
                type="button"
                onClick={p.onDismissRestored}
                className="rounded-lg bg-cyan-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-cyan-700"
              >
                OK
              </button>
            </div>
          )}

          <div key={q.id} className="animate-rise space-y-5">
            <div className="chunky rounded-3xl border-2 border-indigo-100 bg-white p-4 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-xl font-extrabold text-white shadow-[0_4px_0_0_rgba(49,46,129,0.5)]">
                  {q.number}
                </span>
                <div>
                  <h2 className="text-xl font-extrabold text-indigo-950 sm:text-2xl">Question {q.number}</h2>
                  <p className="text-sm font-bold text-indigo-400">of {QUESTIONS.length}</p>
                </div>
              </div>
              {q.direction && <p className="mb-2 text-[15px] font-bold text-indigo-600">{q.direction}</p>}
              {q.passage && (
                <div className="mb-5 mt-3">
                  <PassageCard passage={q.passage} />
                </div>
              )}
              <div className="space-y-4">
                {q.branches.map((b) => (
                  <div
                    key={b.id}
                    data-branch={b.id}
                    className={`rounded-2xl border-2 p-4 transition ${
                      isAnswered(b, p.answers[b.id]) ? "border-indigo-200 bg-indigo-50/50" : "border-indigo-100 bg-white"
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-indigo-950 px-2 text-sm font-extrabold text-white">
                        {b.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                          isAnswered(b, p.answers[b.id]) ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-500"
                        }`}
                      >
                        {isAnswered(b, p.answers[b.id]) ? (
                          <>
                            <CheckIcon className="h-3 w-3" /> Answered
                          </>
                        ) : (
                          "Not answered"
                        )}
                      </span>
                    </div>
                    <BranchInput branch={b} value={p.answers[b.id]} onChange={(v) => p.onAnswer(b.id, v)} />
                  </div>
                ))}
              </div>
            </div>

            {/* Prev / Next (desktop & tablet) */}
            <div className="hidden items-center justify-between gap-3 lg:flex">
              <button
                type="button"
                disabled={p.current === 0}
                onClick={() => p.onGoto(p.current - 1)}
                className="btn-press rounded-2xl border-2 border-indigo-200 bg-white px-6 py-3 text-base font-extrabold text-indigo-800 shadow-[0_4px_0_0_rgba(49,46,129,0.14)] hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ← Previous
              </button>
              {!isLast ? (
                <button
                  type="button"
                  onClick={() => p.onGoto(p.current + 1)}
                  className="btn-press rounded-2xl bg-indigo-600 px-8 py-3 text-base font-extrabold text-white shadow-[0_4px_0_0_rgba(49,46,129,0.6)] hover:bg-indigo-500"
                >
                  Next →
                </button>
              ) : (
                <span className="text-sm font-bold text-indigo-500">This is the last question.</span>
              )}
            </div>

            {isLast && (
              <div className="chunky rounded-3xl border-2 border-orange-200 bg-orange-50 p-5">
                <p className="mb-3 font-bold text-orange-900">
                  Finished? Check the question numbers to see which parts are still empty, then submit.
                </p>
                <SubmitButton onSubmit={p.onSubmit} />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile bottom bar */}
      <nav
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t-2 border-indigo-100 bg-white/95 px-3 py-2 backdrop-blur lg:hidden"
        aria-label="Question navigation"
      >
        <div className="mx-auto flex max-w-xl items-center gap-2">
          <button
            type="button"
            disabled={p.current === 0}
            onClick={() => p.onGoto(p.current - 1)}
            aria-label="Previous question"
            className="btn-press h-12 w-14 rounded-2xl border-2 border-indigo-200 bg-white text-xl font-extrabold text-indigo-800 disabled:opacity-35"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="btn-press flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-indigo-100 px-3 text-sm font-extrabold text-indigo-900"
            aria-haspopup="dialog"
          >
            <span>
              Question {q.number} of {QUESTIONS.length}
            </span>
            <span aria-hidden="true">▴</span>
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={() => p.onGoto(p.current + 1)}
            aria-label="Next question"
            className="btn-press h-12 w-14 rounded-2xl bg-indigo-600 text-xl font-extrabold text-white shadow-[0_3px_0_0_rgba(49,46,129,0.6)] disabled:opacity-35"
          >
            →
          </button>
        </div>
      </nav>

      {/* Mobile question sheet */}
      {sheet && (
        <div className="fixed inset-0 z-50 flex items-end bg-indigo-950/60 lg:hidden" role="dialog" aria-modal="true" aria-label="All questions">
          <button type="button" className="absolute inset-0 cursor-default" aria-label="Close question list" onClick={() => setSheet(false)} />
          <div className="animate-rise relative max-h-[88vh] w-full space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 pb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-indigo-950">Questions</h2>
              <button
                type="button"
                onClick={() => setSheet(false)}
                className="rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-extrabold text-indigo-800"
              >
                Close
              </button>
            </div>
            <NavGrid
              answers={p.answers}
              current={p.current}
              onPick={(i) => {
                p.onGoto(i);
                setSheet(false);
              }}
            />
            <Legend />
            <p className="text-sm font-semibold text-indigo-600">{answered} of 45 parts answered</p>
            <SubmitButton onSubmit={p.onSubmit} />
          </div>
        </div>
      )}
    </div>
  );
}
