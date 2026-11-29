import { useEffect, useRef, useState } from "react";
import { QUESTIONS, TOTAL_PARTS } from "../exam/bank";
import { answeredCount, canSubmit, isAnswered, questionComplete, remainingCount } from "../exam/grading";
import { formatElapsed } from "../exam/time";
import type { Answer, Attempt } from "../exam/types";
import { AppIcon, CheckIcon, Cloud, Mascot, SpeakerIcon, Star } from "./Art";
import { Footer } from "./Footer";
import { PartInput } from "./PartInput";

interface Props {
  attempt: Attempt;
  elapsed: number;
  muted: boolean;
  onToggleMute: () => void;
  onAnswer: (partId: string, a: Answer) => void;
  onGo: (index: number) => void;
  onSubmit: () => void;
  onRestart: () => void;
}

export function ExamScreen({ attempt, elapsed, muted, onToggleMute, onAnswer, onGo, onSubmit, onRestart }: Props) {
  const qi = attempt.currentQuestion;
  const q = QUESTIONS[qi];
  const answers = attempt.answers;
  const done = answeredCount(answers);
  const left = remainingCount(answers);
  const ready = canSubmit(answers);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ block: "start" });
  }, [qi]);

  const goFirstMissing = () => {
    const idx = QUESTIONS.findIndex((x) => !questionComplete(x.id, answers));
    if (idx >= 0) onGo(idx);
  };

  return (
    <div className="min-h-screen pb-32">
      {/* Sticky top bar: heading, stopwatch, sound */}
      <header className="sticky top-0 z-30 border-b-2 border-sky-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2 sm:px-4">
          <Mascot size={40} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-extrabold leading-tight sm:text-xl">English Foundation Exam</h1>
            <p className="truncate text-xs font-bold text-slate-600 sm:text-sm">{attempt.name}</p>
          </div>
          <div
            className="shrink-0 rounded-2xl bg-sky-500 px-3 py-1.5 text-center text-white shadow-[0_3px_0_#0369a1]"
            role="timer"
            aria-label="Time used"
          >
            <span className="block text-xs font-extrabold uppercase leading-none tracking-wider text-sky-100">Time</span>
            <span className="block font-mono text-lg font-extrabold leading-tight tabular-nums sm:text-xl">{formatElapsed(elapsed)}</span>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Sound is off. Tap to turn sound on." : "Sound is on. Tap to turn sound off."}
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border-2 border-sky-200 bg-white text-sky-800 active:scale-95"
          >
            <SpeakerIcon muted={muted} />
          </button>
        </div>
        <div className="mx-auto max-w-3xl px-3 pb-2 sm:px-4">
          <div className="flex items-center gap-2">
            <div
              className="h-3 flex-1 overflow-hidden rounded-full bg-sky-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={TOTAL_PARTS}
              aria-valuenow={done}
              aria-label="Answers completed"
            >
              <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all" style={{ width: `${(done / TOTAL_PARTS) * 100}%` }} />
            </div>
            <span className="shrink-0 text-xs font-extrabold text-slate-700 sm:text-sm">
              {done} / {TOTAL_PARTS} answered
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-3 pt-4 sm:px-4" ref={topRef}>
        {/* Question map */}
        <nav aria-label="Questions" className="rounded-3xl bg-white/85 p-3 card-shadow">
          <ol className="grid grid-cols-4 gap-2 min-[360px]:grid-cols-6 sm:grid-cols-12">
            {QUESTIONS.map((x, i) => {
              const complete = questionComplete(x.id, answers);
              const current = i === qi;
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => onGo(i)}
                    aria-current={current ? "step" : undefined}
                    aria-label={`Question ${x.id}, ${complete ? "finished" : "not finished"}`}
                    className={`relative grid h-12 w-full min-w-0 place-items-center rounded-2xl border-2 text-base font-extrabold active:scale-95 ${
                      current
                        ? "border-orange-500 bg-orange-400 text-white shadow-[0_3px_0_#c2410c]"
                        : complete
                          ? "border-emerald-400 bg-emerald-100 text-emerald-900"
                          : "border-sky-200 bg-white text-ink"
                    }`}
                  >
                    {x.id}
                    {complete && !current && (
                      <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-white">
                        <CheckIcon size={12} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Question card */}
        <section key={q.id} className="pop mt-4 overflow-hidden rounded-3xl bg-white card-shadow" aria-labelledby="qtitle">
          <div className="relative overflow-hidden bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-400 px-4 py-4 text-white">
            <Cloud className="absolute -right-2 top-1 w-24 opacity-40" />
            <Star className="twinkle absolute right-6 top-3" size={22} />
            <p className="text-sm font-extrabold uppercase tracking-wider text-sky-50">
              Question {q.id} of {QUESTIONS.length}
            </p>
            <h2 id="qtitle" className="mt-1 flex items-center gap-2 text-2xl font-extrabold leading-tight">
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/90 text-sky-600">
                <AppIcon name={q.icon} size={26} />
              </span>
              <span className="min-w-0 break-words">{q.title}</span>
            </h2>
            <p className="mt-2 inline-block rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold text-sky-900">{q.marks} marks</p>
          </div>
          <div className="px-3 py-4 sm:px-5">
            <p className="mb-4 rounded-2xl bg-amber-50 px-3 py-2 text-base font-bold text-amber-900 ring-2 ring-amber-200">{q.instructions}</p>
            <ol className="space-y-4">
              {q.parts.map((p) => (
                <li key={p.id} className="rounded-3xl border-2 border-sky-100 bg-sky-50/50 p-3 sm:p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-400 text-lg font-extrabold uppercase text-white">{p.label}</span>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-slate-700 ring-2 ring-sky-100">
                      {p.marks} {p.marks === 1 ? "mark" : "marks"}
                    </span>
                    <span className="sr-only">{isAnswered(p, answers[p.id]) ? "Answered" : "Not answered yet"}</span>
                  </div>
                  <PartInput part={p} answer={answers[p.id]} onChange={(a) => onAnswer(p.id, a)} />
                </li>
              ))}
            </ol>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={qi === 0}
                onClick={() => onGo(qi - 1)}
                className="min-h-14 rounded-2xl border-2 border-sky-300 bg-white px-4 text-lg font-extrabold text-sky-900 active:scale-95 disabled:opacity-40"
              >
                ‹ Back
              </button>
              <button
                type="button"
                disabled={qi === QUESTIONS.length - 1}
                onClick={() => onGo(qi + 1)}
                className="min-h-14 rounded-2xl bg-orange-400 px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#c2410c] active:translate-y-0.5 active:shadow-none disabled:bg-slate-300 disabled:shadow-none"
              >
                Next ›
              </button>
            </div>
          </div>
        </section>

        <div className="mt-6 text-center">
          {confirmRestart ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/90 p-3 text-sm font-bold">
              <span>Start again? Your answers will be erased.</span>
              <button type="button" onClick={onRestart} className="min-h-11 rounded-xl bg-rose-500 px-4 font-extrabold text-white">
                Yes, restart
              </button>
              <button type="button" onClick={() => setConfirmRestart(false)} className="min-h-11 rounded-xl border-2 border-sky-300 bg-white px-4 font-extrabold">
                Keep going
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmRestart(true)} className="min-h-11 rounded-full px-4 text-sm font-bold text-slate-600 underline underline-offset-4">
              Restart exam
            </button>
          )}
        </div>
        <Footer />
      </main>

      {/* Sticky submit bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-sky-200 bg-white/95 backdrop-blur" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-3 py-2 sm:px-4">
          <div className="min-w-0 flex-1 text-sm font-bold leading-tight text-slate-700">
            {ready ? (
              <span className="text-emerald-700">All answers are complete.</span>
            ) : (
              <>
                <span className="block">
                  {left} {left === 1 ? "answer" : "answers"} left
                </span>
                <button type="button" onClick={goFirstMissing} className="min-h-11 text-left text-sky-800 underline underline-offset-2">
                  Go to the next missing one
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            disabled={!ready}
            onClick={onSubmit}
            className="min-h-14 shrink-0 rounded-2xl bg-emerald-500 px-5 text-lg font-extrabold text-white shadow-[0_4px_0_#047857] active:translate-y-0.5 active:shadow-none disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none"
          >
            Submit Exam
          </button>
        </div>
      </div>
    </div>
  );
}
