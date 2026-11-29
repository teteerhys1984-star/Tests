import { useEffect, useRef, useState } from "react";
import { EXAM_TITLE } from "../config";
import { QUESTIONS, TOTAL_PARTS } from "../exam/bank";
import {
  answeredCount,
  canSubmit,
  formatSubmitted,
  isAnswered,
  questionAnsweredCount,
  questionComplete,
  remainingCount,
} from "../exam/grading";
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
  const completedQuestions = QUESTIONS.filter((x) => questionComplete(x.id, answers)).length;

  const [reviewOpen, setReviewOpen] = useState(false);
  const [onlyUnanswered, setOnlyUnanswered] = useState(false);
  const [confirmIncomplete, setConfirmIncomplete] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [focusPartId, setFocusPartId] = useState<string | null>(null);

  const topRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (focusPartId) return;
    if (typeof topRef.current?.scrollIntoView === "function") {
      try {
        topRef.current.scrollIntoView({ block: "start" });
      } catch {
        /* ignore in non-browser test runners */
      }
    }
  }, [qi, focusPartId]);

  useEffect(() => {
    if (!focusPartId || reviewOpen) return;
    const el = document.getElementById(`part-${focusPartId}`);
    if (el) {
      if (typeof el.scrollIntoView === "function") {
        try {
          el.scrollIntoView({ block: "center" });
        } catch {
          /* ignore */
        }
      }
      const focusable = el.querySelector<HTMLElement>("input, button");
      focusable?.focus();
    }
    setFocusPartId(null);
  }, [focusPartId, reviewOpen, qi]);

  const jumpToQuestion = (index: number) => {
    setReviewOpen(false);
    setConfirmIncomplete(false);
    onGo(index);
  };

  const jumpToPart = (questionIndex: number, partId: string) => {
    setReviewOpen(false);
    setConfirmIncomplete(false);
    setFocusPartId(partId);
    onGo(questionIndex);
  };

  const goFirstMissing = () => {
    for (let i = 0; i < QUESTIONS.length; i++) {
      const missingPart = QUESTIONS[i].parts.find((p) => !isAnswered(p, answers[p.id]));
      if (missingPart) {
        jumpToPart(i, missingPart.id);
        return;
      }
    }
  };

  const handleAttemptSubmit = () => {
    if (ready) {
      setConfirmIncomplete(false);
      onSubmit();
      return;
    }
    setConfirmIncomplete(true);
  };

  const handleConfirmIncompleteSubmit = () => {
    setConfirmIncomplete(false);
    setReviewOpen(false);
    onSubmit();
  };

  return (
    <div className="min-h-screen pb-32">
      {/* Sticky top bar: heading, stopwatch, sound */}
      <header className="sticky top-0 z-30 border-b-2 border-sky-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2 sm:px-4">
          <Mascot size={40} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-extrabold leading-tight sm:text-xl">{EXAM_TITLE}</h1>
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
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all"
                style={{ width: `${(done / TOTAL_PARTS) * 100}%` }}
              />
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
              const qDone = questionAnsweredCount(x.id, answers);
              const current = !reviewOpen && i === qi;
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => jumpToQuestion(i)}
                    aria-current={current ? "step" : undefined}
                    aria-label={`Question ${x.id}, ${complete ? "finished" : `${qDone} of ${x.parts.length} answered`}`}
                    className={`relative grid h-12 w-full min-w-0 place-items-center rounded-2xl border-2 text-base font-extrabold active:scale-95 ${
                      current
                        ? "border-orange-500 bg-orange-400 text-white shadow-[0_3px_0_#c2410c]"
                        : complete
                          ? "border-emerald-400 bg-emerald-100 text-emerald-900"
                          : qDone > 0
                            ? "border-amber-300 bg-amber-50 text-amber-950"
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

        {reviewOpen ? (
          /* Pre-submit Review Screen */
          <section className="pop mt-4 overflow-hidden rounded-3xl bg-white card-shadow" aria-labelledby="review-title">
            <div className="relative overflow-hidden bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-400 px-4 py-4 text-white">
              <Cloud className="absolute -right-2 top-1 w-24 opacity-40" />
              <Star className="twinkle absolute right-6 top-3" size={22} />
              <p className="text-sm font-extrabold uppercase tracking-wider text-sky-50">Pre-Submit Review</p>
              <h2 id="review-title" className="mt-1 text-2xl font-extrabold leading-tight">
                Review Your Answers
              </h2>
              <div className="mt-3 flex flex-wrap gap-2 text-sm font-extrabold">
                <span className="rounded-full bg-white/95 px-3 py-1 text-emerald-900">
                  {done} answered
                </span>
                <span className={`rounded-full px-3 py-1 ${left === 0 ? "bg-emerald-200 text-emerald-950" : "bg-amber-300 text-amber-950"}`}>
                  {left} unanswered
                </span>
                <span className="rounded-full bg-white/90 px-3 py-1 text-sky-900">
                  {completedQuestions} / {QUESTIONS.length} questions complete
                </span>
              </div>
            </div>

            <div className="px-3 py-4 sm:px-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setReviewOpen(false)}
                  className="min-h-12 rounded-2xl border-2 border-sky-300 bg-white px-4 text-base font-extrabold text-sky-900 active:scale-95"
                >
                  ‹ Back to Question {q.id}
                </button>
                <button
                  type="button"
                  aria-pressed={onlyUnanswered}
                  onClick={() => setOnlyUnanswered((v) => !v)}
                  className={`min-h-12 rounded-2xl border-2 px-4 text-base font-extrabold active:scale-95 ${
                    onlyUnanswered ? "border-sky-600 bg-sky-500 text-white" : "border-sky-300 bg-white text-sky-900"
                  }`}
                >
                  {onlyUnanswered ? "Showing unanswered only" : "Show unanswered only"}
                </button>
              </div>

              <p className="mb-4 rounded-2xl bg-sky-50 px-3 py-2 text-base font-bold text-sky-950 ring-2 ring-sky-100">
                Tap any question or branch below to jump straight to it and edit your answer.
              </p>

              {onlyUnanswered && left === 0 ? (
                <p className="rounded-2xl bg-emerald-100 p-4 text-center text-lg font-extrabold text-emerald-900">
                  All {TOTAL_PARTS} branches are answered! You are ready to submit.
                </p>
              ) : (
                <ol className="space-y-4">
                  {QUESTIONS.map((xq, idx) => {
                    const visibleParts = onlyUnanswered ? xq.parts.filter((p) => !isAnswered(p, answers[p.id])) : xq.parts;
                    if (visibleParts.length === 0) return null;
                    const qDone = questionAnsweredCount(xq.id, answers);
                    const qAllDone = qDone === xq.parts.length;
                    return (
                      <li key={xq.id} className="rounded-3xl border-2 border-sky-100 bg-sky-50/50 p-3 sm:p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => jumpToQuestion(idx)}
                            className="flex min-w-0 items-center gap-2 text-left text-lg font-extrabold text-ink hover:text-sky-700"
                          >
                            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-sky-600 ring-2 ring-sky-100">
                              <AppIcon name={xq.icon} size={20} />
                            </span>
                            <span className="break-words">
                              Question {xq.id}: {xq.title}
                            </span>
                          </button>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-extrabold ring-2 ${
                              qAllDone ? "bg-emerald-100 text-emerald-900 ring-emerald-300" : "bg-amber-100 text-amber-900 ring-amber-300"
                            }`}
                          >
                            {qDone} / {xq.parts.length} answered
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {visibleParts.map((p) => {
                            const answered = isAnswered(p, answers[p.id]);
                            const preview = answered ? formatSubmitted(p, answers[p.id]) : "Unanswered";
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => jumpToPart(idx, p.id)}
                                aria-label={`Jump to question ${xq.id} branch ${p.label}, ${answered ? `answered: ${preview}` : "unanswered"}`}
                                className={`inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 text-sm font-extrabold active:scale-95 ${
                                  answered
                                    ? "border-emerald-400 bg-emerald-50 text-emerald-950"
                                    : "border-dashed border-amber-400 bg-white text-amber-950"
                                }`}
                              >
                                <span
                                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-extrabold uppercase text-white ${
                                    answered ? "bg-emerald-500" : "bg-orange-400"
                                  }`}
                                >
                                  {p.label}
                                </span>
                                <span className="truncate max-w-[11rem]">{answered ? preview : "Not answered"}</span>
                              </button>
                            );
                          })}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}

              <div className="mt-6 rounded-3xl border-2 border-sky-200 bg-sky-50/70 p-4 text-center">
                {ready ? (
                  <p className="text-base font-extrabold text-emerald-800">
                    All {TOTAL_PARTS} branches are complete. Press Submit Exam when you are ready!
                  </p>
                ) : (
                  <p className="text-base font-extrabold text-amber-900">
                    You still have {left} unanswered {left === 1 ? "branch" : "branches"} out of {TOTAL_PARTS}.
                  </p>
                )}
                <div className="mt-3 flex flex-wrap justify-center gap-3">
                  {!ready && (
                    <button
                      type="button"
                      onClick={goFirstMissing}
                      className="min-h-14 rounded-2xl border-2 border-sky-400 bg-white px-5 text-base font-extrabold text-sky-900 active:scale-95"
                    >
                      Go to Next Unanswered
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleAttemptSubmit}
                    className="min-h-14 rounded-2xl bg-emerald-500 px-6 text-lg font-extrabold text-white shadow-[0_4px_0_#047857] active:translate-y-0.5 active:shadow-none"
                  >
                    Submit Exam
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          /* Question card */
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
                {q.parts.map((p) => {
                  const answered = isAnswered(p, answers[p.id]);
                  return (
                    <li
                      key={p.id}
                      id={`part-${p.id}`}
                      className="scroll-mt-28 rounded-3xl border-2 border-sky-100 bg-sky-50/50 p-3 sm:p-4"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-orange-400 text-lg font-extrabold uppercase text-white">
                          {p.label}
                        </span>
                        <div className="flex items-center gap-2">
                          {answered && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900 ring-1 ring-emerald-300">
                              <CheckIcon size={12} />
                              Saved
                            </span>
                          )}
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-slate-700 ring-2 ring-sky-100">
                            {p.marks} {p.marks === 1 ? "mark" : "marks"}
                          </span>
                        </div>
                        <span className="sr-only">{answered ? "Answered" : "Not answered yet"}</span>
                      </div>
                      <PartInput part={p} answer={answers[p.id]} onChange={(a) => onAnswer(p.id, a)} />
                    </li>
                  );
                })}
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
                {qi < QUESTIONS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => onGo(qi + 1)}
                    className="min-h-14 rounded-2xl bg-orange-400 px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#c2410c] active:translate-y-0.5 active:shadow-none"
                  >
                    Next ›
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setReviewOpen(true)}
                    className="min-h-14 rounded-2xl bg-orange-400 px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#c2410c] active:translate-y-0.5 active:shadow-none"
                  >
                    Review Answers ›
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Incomplete exam confirmation dialog */}
        {confirmIncomplete && !ready && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="incomplete-confirm-title"
            className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md rounded-3xl bg-white p-5 text-center card-shadow ring-2 ring-amber-300">
              <Mascot size={72} mood="think" className="mx-auto" />
              <h3 id="incomplete-confirm-title" className="mt-2 text-2xl font-extrabold text-ink">
                Your exam is not complete yet!
              </h3>
              <p className="mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-base font-bold text-amber-950 ring-2 ring-amber-200">
                You still have <b>{left}</b> unanswered {left === 1 ? "part" : "parts"} out of <b>{TOTAL_PARTS}</b>. Unanswered parts receive 0 marks.
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmIncomplete(false);
                    setReviewOpen(true);
                  }}
                  className="min-h-12 w-full rounded-2xl bg-sky-500 px-4 text-base font-extrabold text-white shadow-[0_3px_0_#0369a1] active:translate-y-0.5 active:shadow-none"
                >
                  Review Unanswered Parts
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmIncomplete(false)}
                  className="min-h-12 w-full rounded-2xl border-2 border-sky-300 bg-white px-4 text-base font-extrabold text-sky-900 active:scale-95"
                >
                  Keep Answering
                </button>
                <button
                  type="button"
                  onClick={handleConfirmIncompleteSubmit}
                  className="min-h-12 w-full rounded-2xl bg-rose-500 px-4 text-base font-extrabold text-white shadow-[0_3px_0_#be123c] active:translate-y-0.5 active:shadow-none"
                >
                  Yes, Submit Incomplete Exam
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          {confirmRestart ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/90 p-3 text-sm font-bold">
              <span>Start again? Your answers will be erased.</span>
              <button type="button" onClick={onRestart} className="min-h-11 rounded-xl bg-rose-500 px-4 font-extrabold text-white">
                Yes, restart
              </button>
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="min-h-11 rounded-xl border-2 border-sky-300 bg-white px-4 font-extrabold"
              >
                Keep going
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmRestart(true)}
              className="min-h-11 rounded-full px-4 text-sm font-bold text-slate-600 underline underline-offset-4"
            >
              Restart exam
            </button>
          )}
        </div>
        <Footer />
      </main>

      {/* Sticky submit bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-sky-200 bg-white/95 backdrop-blur"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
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
            aria-pressed={reviewOpen}
            onClick={() => setReviewOpen((v) => !v)}
            className={`min-h-14 shrink-0 rounded-2xl border-2 px-3.5 text-base font-extrabold active:scale-95 sm:px-4 ${
              reviewOpen ? "border-sky-600 bg-sky-500 text-white" : "border-sky-300 bg-white text-sky-900"
            }`}
          >
            Review
          </button>
          <button
            type="button"
            onClick={handleAttemptSubmit}
            className="min-h-14 shrink-0 rounded-2xl bg-emerald-500 px-4 text-base font-extrabold text-white shadow-[0_4px_0_#047857] active:translate-y-0.5 active:shadow-none sm:px-5 sm:text-lg"
          >
            Submit Exam
          </button>
        </div>
      </div>
    </div>
  );
}
