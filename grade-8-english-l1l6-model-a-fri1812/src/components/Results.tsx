import { useMemo } from "react";
import { QUESTIONS, type Branch } from "../data/exam";
import { branchPrompt, fmtMarks, markExam, type Answers, type Status } from "../lib/grading";
import { downloadReport } from "../lib/report";
import { PassageCard } from "./Exam";
import { Star, Trophy } from "./Illustrations";
import { Stem } from "./Inputs";

const STATUS_STYLE: Record<Status, { chip: string; box: string; text: string }> = {
  correct: { chip: "bg-emerald-600 text-white", box: "border-emerald-200 bg-emerald-50/60", text: "Correct" },
  partial: { chip: "bg-amber-500 text-amber-950", box: "border-amber-200 bg-amber-50/70", text: "Partly correct" },
  incorrect: { chip: "bg-rose-600 text-white", box: "border-rose-200 bg-rose-50/60", text: "Incorrect" },
  unanswered: { chip: "bg-slate-500 text-white", box: "border-slate-200 bg-slate-50", text: "Unanswered" },
};

function PromptView({ b }: { b: Branch }) {
  if (b.kind === "translate")
    return (
      <p className="font-bold text-indigo-950">
        Translate: <span className="ar mx-1 text-2xl" lang="ar">{b.arabic}</span>
      </p>
    );
  if (b.kind === "tf") return <p className="font-bold text-indigo-950">{b.statement}</p>;
  if (b.kind === "match")
    return (
      <div className="font-bold text-indigo-950">
        <p>{b.stem}</p>
        <ul className="mt-1 list-inside list-disc font-semibold text-indigo-800">
          {b.left.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
    );
  if (b.kind === "order")
    return (
      <div className="font-bold text-indigo-950">
        <p>{b.stem}</p>
        <p className="mt-1 font-semibold text-indigo-700">Words: {b.words.join(" / ")}</p>
      </div>
    );
  return <Stem text={branchPrompt(b)} className="font-bold text-indigo-950" />;
}

export function ResultsDetail({ name, answers }: { name: string; answers: Answers }) {
  const r = useMemo(() => markExam(answers), [answers]);
  return (
    <div className="space-y-4">
      {QUESTIONS.map((q) => (
        <article key={q.id} className="chunky print-break rounded-3xl border-2 border-indigo-100 bg-white p-4 sm:p-5">
          <header className="mb-3 flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-3 text-lg font-extrabold text-indigo-950">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">{q.number}</span>
              Question {q.number}
            </h3>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-extrabold text-indigo-800">
              {fmtMarks(r.perQuestion[q.id] ?? 0)} / 3
            </span>
          </header>
          {q.passage && (
            <details className="mb-3 rounded-2xl bg-amber-50 p-3 ring-1 ring-amber-200">
              <summary className="cursor-pointer text-sm font-extrabold text-amber-900">Show the text</summary>
              <div className="mt-3">
                <PassageCard passage={q.passage} />
              </div>
            </details>
          )}
          <div className="space-y-3">
            {q.branches.map((b) => {
              const br = r.branches[b.id];
              const st = STATUS_STYLE[br.status];
              return (
                <div key={b.id} className={`rounded-2xl border-2 p-3 sm:p-4 ${st.box}`} data-status={br.status}>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-indigo-950 px-2 text-sm font-extrabold text-white">
                      {b.label}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${st.chip}`}>{st.text}</span>
                    <span className="ml-auto text-sm font-extrabold text-indigo-900">{fmtMarks(br.score)} / 1</span>
                  </div>
                  <PromptView b={b} />
                  <dl className="mt-3 grid gap-2 text-[15px]">
                    <div>
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-indigo-500">
                        {name ? `${name}'s answer` : "Submitted answer"}
                      </dt>
                      <dd className="whitespace-pre-line font-semibold text-indigo-950">
                        {br.submitted || <em className="font-medium text-slate-500">No answer given</em>}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">Correct answer</dt>
                      <dd className="whitespace-pre-line font-semibold text-indigo-950">{br.correct}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-indigo-500">Explanation</dt>
                      <dd className="text-indigo-900">{b.explanation}</dd>
                    </div>
                  </dl>
                </div>
              );
            })}
          </div>
        </article>
      ))}
    </div>
  );
}

export function ScoreSummary({ name, answers }: { name: string; answers: Answers }) {
  const r = useMemo(() => markExam(answers), [answers]);
  const tiles: { label: string; value: number; cls: string }[] = [
    { label: "Correct answers", value: r.counts.correct, cls: "bg-emerald-100 text-emerald-900 border-emerald-200" },
    { label: "Partly correct", value: r.counts.partial, cls: "bg-amber-100 text-amber-900 border-amber-200" },
    { label: "Incorrect answers", value: r.counts.incorrect, cls: "bg-rose-100 text-rose-900 border-rose-200" },
    { label: "Unanswered branches", value: r.counts.unanswered, cls: "bg-slate-100 text-slate-800 border-slate-200" },
  ];
  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-[0_8px_0_0_rgba(30,27,75,0.35)] sm:p-8">
        <Star className="absolute right-8 top-6 h-6 w-6 animate-float text-yellow-300" />
        <Star className="absolute bottom-6 right-1/3 h-4 w-4 animate-float-slow text-cyan-300" />
        <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <Trophy className="h-28 w-28 shrink-0 animate-wiggle sm:h-36 sm:w-36" />
          <div className="flex-1">
            <p className="text-sm font-extrabold uppercase tracking-widest text-indigo-200">Student name</p>
            <p className="text-2xl font-black sm:text-3xl" data-testid="result-name">{name}</p>
            <div className="mt-3 flex flex-wrap items-end justify-center gap-x-6 gap-y-2 sm:justify-start">
              <div>
                <p className="text-sm font-bold text-indigo-200">Total score</p>
                <p className="text-5xl font-black leading-none text-yellow-300" data-testid="total-score">
                  {fmtMarks(r.score)}
                  <span className="text-2xl text-indigo-100"> / {r.total}</span>
                </p>
              </div>
              <div>
                <p className="text-sm font-bold text-indigo-200">Percentage</p>
                <p className="text-4xl font-black leading-none" data-testid="percentage">{r.percent}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={`rounded-2xl border-2 p-4 text-center ${t.cls}`}>
            <p className="text-3xl font-black">{t.value}</p>
            <p className="text-sm font-extrabold">{t.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Results({
  name,
  answers,
  onRestart,
}: {
  name: string;
  answers: Answers;
  onRestart: () => void;
}) {
  return (
    <div className="min-h-screen bg-grid">
      <header className="bg-gradient-to-r from-indigo-700 to-violet-600 text-white">
        <div className="mx-auto max-w-4xl px-4 py-4">
          <h1 className="text-lg font-extrabold">English Exam – Grade 8</h1>
          <p className="text-sm font-semibold text-indigo-100">Results</p>
        </div>
      </header>
      <main className="mx-auto max-w-4xl space-y-6 px-4 pb-10 pt-6">
        <ScoreSummary name={name} answers={answers} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => downloadReport(name, answers)}
            className="btn-press flex-1 rounded-2xl bg-indigo-600 px-5 py-3.5 text-base font-extrabold text-white shadow-[0_5px_0_0_rgba(49,46,129,0.6)] hover:bg-indigo-500"
          >
            Download TXT Report
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="btn-press flex-1 rounded-2xl border-2 border-indigo-200 bg-white px-5 py-3.5 text-base font-extrabold text-indigo-800 shadow-[0_5px_0_0_rgba(49,46,129,0.14)] hover:bg-indigo-50"
          >
            Start a New Attempt
          </button>
        </div>
        <h2 className="pt-2 text-2xl font-black text-indigo-950">Detailed results</h2>
        <ResultsDetail name={name} answers={answers} />
      </main>
    </div>
  );
}
