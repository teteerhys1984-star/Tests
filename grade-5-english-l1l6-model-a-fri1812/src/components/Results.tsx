import { useMemo } from "react";
import { EXAM_TITLE } from "../data/exam";
import { gradeAll, type Answers } from "../lib/grading";
import { downloadReport } from "../lib/report";
import { lessonTotals } from "../lib/lessons";
import Review from "./Review";
import { Heart, Star, Sparkle } from "./Decor";

type Props = {
  name: string;
  answers: Answers;
  onRestart: () => void;
  sheetsStatus: "idle" | "sending" | "success" | "failed";
  onResend: () => void;
};

function message(percent: number): string {
  if (percent >= 90) return "Fantastic work! You are an English star!";
  if (percent >= 75) return "Great job! You should be very proud!";
  if (percent >= 50) return "Good effort! Keep practising and you will get even better!";
  return "Well done for finishing! Read the explanations below and try again soon.";
}

export default function Results({ name, answers, onRestart, sheetsStatus, onResend }: Props) {
  const summary = useMemo(() => gradeAll(answers), [answers]);

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-3 pb-4 pt-4 sm:px-4 sm:pt-6" data-testid="results-page">
      <section className="relative animate-pop overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 p-5 text-white shadow-[0_20px_60px_rgba(167,139,250,0.5)] sm:p-8">
        <Star className="absolute right-4 top-4 h-9 w-9 animate-wiggle" />
        <Sparkle className="absolute bottom-6 right-10 h-7 w-7 animate-float" color="#fde68a" />
        <Heart className="absolute left-3 top-3 h-6 w-6 animate-float-slow" color="#fbcfe8" />
        <p className="text-sm font-extrabold uppercase tracking-wider text-white/80">{EXAM_TITLE} · Results</p>
        <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight sm:text-4xl" data-testid="result-name">
          {name}
        </h1>
        <p className="mt-1 font-bold text-white/90">{message(summary.percent)}</p>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <div className="rounded-3xl bg-white px-6 py-3 text-center text-violet-700 shadow-lg">
            <p className="text-xs font-extrabold uppercase tracking-wide text-violet-400">Final Score</p>
            <p className="font-display text-5xl font-extrabold leading-none" data-testid="result-score">
              {summary.score} / {summary.total}
            </p>
          </div>
          <div className="rounded-3xl bg-white px-6 py-3 text-center text-pink-600 shadow-lg">
            <p className="text-xs font-extrabold uppercase tracking-wide text-pink-400">Percentage</p>
            <p className="font-display text-5xl font-extrabold leading-none" data-testid="result-percent">
              {summary.percent}%
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-white/95 px-2 py-3 text-emerald-700">
            <p className="font-display text-3xl font-extrabold" data-testid="result-correct">
              {summary.correct}
            </p>
            <p className="text-xs font-extrabold sm:text-sm">Correct</p>
          </div>
          <div className="rounded-2xl bg-white/95 px-2 py-3 text-rose-600">
            <p className="font-display text-3xl font-extrabold" data-testid="result-incorrect">
              {summary.incorrect}
            </p>
            <p className="text-xs font-extrabold sm:text-sm">Incorrect</p>
          </div>
          <div className="rounded-2xl bg-white/95 px-2 py-3 text-amber-600">
            <p className="font-display text-3xl font-extrabold" data-testid="result-unanswered">
              {summary.unanswered}
            </p>
            <p className="text-xs font-extrabold sm:text-sm">Unanswered</p>
          </div>
        </div>

        <p role="status" className="mt-4 rounded-xl bg-white/15 px-3 py-2 text-sm font-bold">Google Sheets: {sheetsStatus === "success" ? "Sent" : sheetsStatus === "failed" ? "Pending — not confirmed" : sheetsStatus === "sending" ? "Sending…" : "Not sent"}</p>
        {sheetsStatus !== "success" && <button type="button" onClick={onResend} disabled={sheetsStatus === "sending"} className="mt-2 rounded-full bg-white/20 px-4 py-2 text-sm font-extrabold text-white disabled:opacity-60">Retry Sheets submission</button>}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => downloadReport(name, summary)}
            data-testid="download-report"
            className="flex-1 rounded-full bg-white px-5 py-3.5 font-display text-lg font-extrabold text-violet-700 shadow-lg transition hover:scale-[1.02] active:scale-95"
          >
            Download TXT Report
          </button>
          <button
            type="button"
            onClick={onRestart}
            data-testid="restart-button"
            className="flex-1 rounded-full border-4 border-white/70 bg-white/10 px-5 py-3 font-display text-lg font-extrabold text-white transition hover:bg-white/20 active:scale-95"
          >
            Start a New Exam
          </button>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5"><h2 className="font-display text-xl font-extrabold text-violet-800">Lesson marks</h2><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{lessonTotals(summary).map((lesson)=><div key={lesson.title} className="rounded-2xl bg-violet-50 p-3 text-center font-bold text-violet-800"><span className="block text-sm">{lesson.title}</span><span>{lesson.awarded} / {lesson.max}</span></div>)}</div><p className="mt-2 text-xs font-semibold text-violet-700">Lesson marks are attributed per item; overlap is 0.</p></section>

      <h2 className="mb-3 mt-8 flex items-center gap-2 font-display text-2xl font-extrabold text-violet-800">
        <Star className="h-7 w-7" /> Your Answers and Explanations
      </h2>
      <Review mains={summary.mains} />
    </div>
  );
}
