import { useMemo, useState } from "react";
import { EXAM_TITLE } from "../config";
import { LESSON_TITLES } from "../exam/bank";
import { gradeExam, scoreMessage } from "../exam/grading";
import { buildBackupReport, buildReport, downloadText, reportFileName } from "../exam/report";
import type { SendStatus } from "../exam/submit";
import { elapsedMs, formatElapsed } from "../exam/time";
import type { Attempt, PartResult } from "../exam/types";
import { AppIcon, CheckIcon, CrossIcon, Mascot, Star } from "./Art";
import { Footer } from "./Footer";

const STATUS = {
  correct: { text: "Correct", cls: "bg-emerald-100 text-emerald-900 ring-emerald-300", bar: "border-emerald-400" },
  partial: { text: "Partly correct", cls: "bg-amber-100 text-amber-900 ring-amber-300", bar: "border-amber-400" },
  incorrect: { text: "Incorrect", cls: "bg-rose-100 text-rose-900 ring-rose-300", bar: "border-rose-400" },
  unanswered: { text: "Unanswered", cls: "bg-slate-100 text-slate-800 ring-slate-300", bar: "border-slate-400" },
} as const;

function Row({ r }: { r: PartResult }) {
  const s = STATUS[r.status];
  const p = r.part;
  return (
    <li className={`rounded-2xl border-l-8 bg-white p-3 ring-2 ring-sky-100 ${s.bar}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-base font-extrabold">
          {r.questionId}
          {p.label}
        </span>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold ring-2 ${s.cls}`}>
          {r.status === "correct" ? (
            <CheckIcon size={14} />
          ) : r.status === "incorrect" ? (
            <CrossIcon size={14} />
          ) : r.status === "partial" ? (
            <span aria-hidden="true">≈</span>
          ) : (
            <span aria-hidden="true">—</span>
          )}
          {s.text}: {r.earned} / {r.max}
        </span>
      </div>
      <p className="mt-1 text-sm font-bold text-slate-600">
        Lesson {p.lesson} · {p.skill}
      </p>
      <p className="mt-2 break-words text-base font-bold">
        {p.sentence ? <span className="mr-2 rounded-lg bg-amber-50 px-2 py-0.5">{p.sentence}</span> : null}
        {p.prompt}
      </p>
      <dl className="mt-2 space-y-1 text-base">
        <div className="flex flex-wrap gap-x-2">
          <dt className="font-extrabold text-slate-700">Your answer:</dt>
          <dd className="min-w-0 break-words font-bold">{r.submitted}</dd>
        </div>
        <div className="flex flex-wrap gap-x-2">
          <dt className="font-extrabold text-emerald-800">Correct answer:</dt>
          <dd className="min-w-0 break-words font-bold text-emerald-900">{r.correctText}</dd>
        </div>
      </dl>
      <p className="mt-2 rounded-xl bg-sky-50 px-3 py-2 text-base font-semibold leading-snug">
        <span className="font-extrabold">Why? </span>
        {p.explanation}
      </p>
    </li>
  );
}

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  if (status === "idle") return null;
  const styles = {
    sending: "bg-sky-50 text-sky-900 ring-sky-200",
    success: "bg-emerald-50 text-emerald-900 ring-emerald-300",
    failed: "bg-rose-50 text-rose-900 ring-rose-300",
  } as const;
  const messages = {
    sending: "Sending your result to your teacher...",
    success: "Your result has been sent to your teacher.",
    failed: "Could not send your result automatically. Your score is saved on this device — tap Retry Sending or download your TXT report below.",
  } as const;

  return (
    <div
      role="status"
      aria-live="polite"
      data-send-status={status}
      className={`mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-base font-bold ring-2 ${styles[status]}`}
    >
      <span className="min-w-0 flex-1">{messages[status]}</span>
      {status === "failed" && (
        <button
          type="button"
          onClick={onResend}
          className="min-h-11 shrink-0 rounded-xl bg-rose-600 px-4 text-sm font-extrabold text-white active:scale-95"
        >
          Retry Sending
        </button>
      )}
    </div>
  );
}

export function Results({
  attempt,
  sendStatus,
  onResend,
  onRestart,
}: {
  attempt: Attempt;
  sendStatus: SendStatus;
  onResend: () => void;
  onRestart: () => void;
}) {
  const result = useMemo(() => gradeExam(attempt.answers), [attempt.answers]);
  const finishedAt = attempt.submittedAt ?? attempt.startedAt;
  const elapsed = elapsedMs(attempt.startedAt, attempt.submittedAt, finishedAt);
  const [onlyMistakes, setOnlyMistakes] = useState(false);

  const download = (backup: boolean) => {
    const content = backup
      ? buildBackupReport(attempt.name, result, elapsed, finishedAt)
      : buildReport(attempt.name, result, elapsed, finishedAt);
    downloadText(reportFileName(attempt.name, backup), content);
  };

  return (
    <div className="mx-auto max-w-3xl px-3 pb-6 pt-4 sm:px-4">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-400 px-4 py-6 text-center text-white card-shadow">
        <Star className="twinkle absolute left-5 top-5" size={28} />
        <Star className="twinkle absolute right-6 top-10" size={22} color="#fde68a" />
        <Star className="twinkle absolute bottom-6 left-10" size={18} color="#fde68a" />
        <Mascot size={96} mood="cheer" className="bob mx-auto" />
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{EXAM_TITLE}</h1>
        <p className="text-lg font-extrabold text-sky-50">Results</p>
        <p className="mt-2 break-words text-xl font-extrabold">Student: {attempt.name}</p>
        <div className="mx-auto mt-4 w-fit rounded-3xl bg-white px-8 py-4 text-ink shadow-lg">
          <p className="text-sm font-extrabold uppercase tracking-wider text-slate-600">Final score</p>
          <p className="text-6xl font-extrabold leading-none text-sky-600" aria-label={`${result.total} out of ${result.max}`}>
            {result.total}
            <span className="text-3xl text-slate-500"> / {result.max}</span>
          </p>
          <p className="mt-1 text-lg font-extrabold text-orange-600">{result.percent}%</p>
        </div>
        <p className="mx-auto mt-4 max-w-md text-lg font-bold">{scoreMessage(result.percent)}</p>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3 min-[480px]:grid-cols-3 sm:grid-cols-5" aria-label="Summary">
        {[
          { label: "Correct", value: result.counts.correct, cls: "bg-emerald-100 text-emerald-900 ring-emerald-300" },
          { label: "Partly correct", value: result.counts.partial, cls: "bg-amber-100 text-amber-900 ring-amber-300" },
          { label: "Incorrect", value: result.counts.incorrect, cls: "bg-rose-100 text-rose-900 ring-rose-300" },
          { label: "Unanswered", value: result.counts.unanswered, cls: "bg-slate-100 text-slate-800 ring-slate-300" },
          { label: "Time taken", value: formatElapsed(elapsed), cls: "bg-sky-100 text-sky-900 ring-sky-300 col-span-2 min-[480px]:col-span-1" },
        ].map((c) => (
          <div key={c.label} className={`rounded-2xl p-3 text-center ring-2 ${c.cls}`}>
            <p className="text-2xl font-extrabold tabular-nums">{c.value}</p>
            <p className="text-sm font-extrabold">{c.label}</p>
          </div>
        ))}
      </section>
      <p className="mt-2 text-center text-sm font-bold text-slate-600">
        The exam has {result.counts.parts} parts (branches). Each part is marked on its own.
      </p>

      <section className="mt-4 rounded-3xl bg-white p-4 card-shadow" aria-labelledby="dl-title">
        <h2 id="dl-title" className="mb-3 text-xl font-extrabold">
          Your report
        </h2>
        <SendBanner status={sendStatus} onResend={onResend} />
        <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
          <button
            type="button"
            onClick={() => download(false)}
            className="min-h-14 rounded-2xl bg-orange-400 px-4 text-lg font-extrabold text-white shadow-[0_4px_0_#c2410c] active:translate-y-0.5 active:shadow-none"
          >
            Download Report (TXT)
          </button>
          <button
            type="button"
            onClick={() => download(true)}
            className="min-h-14 rounded-2xl border-2 border-sky-400 bg-white px-4 text-lg font-extrabold text-sky-900 active:scale-95"
          >
            Download Backup Report
          </button>
        </div>
      </section>

      <section className="mt-4 rounded-3xl bg-white p-4 card-shadow" aria-labelledby="marks-title">
        <h2 id="marks-title" className="text-xl font-extrabold">
          Marks for each question
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 min-[560px]:grid-cols-2">
          {result.byQuestion.map((q) => (
            <li key={q.question.id}>
              <a
                href={`#result-q${q.question.id}`}
                className="flex min-h-12 items-center gap-3 rounded-2xl bg-sky-50 px-3 py-2 ring-2 ring-sky-100"
              >
                <span aria-hidden="true" className="text-sky-600">
                  <AppIcon name={q.question.icon} size={26} />
                </span>
                <span className="min-w-0 flex-1 text-base font-bold leading-tight">
                  Q{q.question.id}. {q.question.title}
                </span>
                <span className="shrink-0 rounded-full bg-white px-3 py-1 text-base font-extrabold tabular-nums ring-2 ring-sky-200">
                  {q.earned} / {q.max}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-4 rounded-3xl bg-white p-4 card-shadow" aria-labelledby="lessons-title">
        <h2 id="lessons-title" className="text-xl font-extrabold">
          Marks by lesson
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 min-[560px]:grid-cols-2">
          {result.byLesson.map((l) => (
            <li key={l.lesson} className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-sky-50 px-3 py-2 ring-2 ring-sky-100">
              <span className="min-w-0 flex-1 text-base font-bold leading-tight">{l.title}</span>
              <span className="shrink-0 rounded-full bg-white px-3 py-1 text-base font-extrabold tabular-nums ring-2 ring-sky-200">
                {l.earned} / {l.max}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold">Your answers</h2>
        <button
          type="button"
          aria-pressed={onlyMistakes}
          onClick={() => setOnlyMistakes((v) => !v)}
          className={`min-h-12 rounded-2xl border-2 px-4 text-base font-extrabold active:scale-95 ${
            onlyMistakes ? "border-sky-600 bg-sky-500 text-white" : "border-sky-300 bg-white text-sky-900"
          }`}
        >
          {onlyMistakes ? "Showing mistakes only" : "Show mistakes only"}
        </button>
      </div>

      <div className="mt-3 space-y-5">
        {result.byQuestion.map((q) => {
          const rows = onlyMistakes ? q.parts.filter((r) => r.status !== "correct") : q.parts;
          if (rows.length === 0) return null;
          const lessons = q.question.lessons.map((n) => `Lesson ${n}`).join(", ");
          return (
            <section key={q.question.id} id={`result-q${q.question.id}`} className="scroll-mt-4 overflow-hidden rounded-3xl bg-white card-shadow">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-sky-100 px-4 py-3">
                <h3 className="min-w-0 text-lg font-extrabold">
                  <AppIcon name={q.question.icon} size={22} className="mr-1.5 inline-block align-text-bottom text-sky-600" />
                  Question {q.question.id}: {q.question.title}
                </h3>
                <span className="rounded-full bg-white px-3 py-1 text-base font-extrabold tabular-nums ring-2 ring-sky-200">
                  {q.earned} / {q.max} marks
                </span>
                <p className="w-full text-sm font-bold text-slate-600">
                  {lessons} · {q.question.skills}
                </p>
              </div>
              <ul className="space-y-3 p-3">
                {rows.map((r) => (
                  <Row key={r.part.id} r={r} />
                ))}
              </ul>
            </section>
          );
        })}
        {onlyMistakes && result.counts.correct === result.counts.parts && (
          <p className="rounded-2xl bg-emerald-100 p-4 text-center text-lg font-extrabold text-emerald-900">No mistakes. Perfect score!</p>
        )}
      </div>

      <section className="mt-6 rounded-3xl bg-white p-4 card-shadow" aria-labelledby="new-title">
        <h2 id="new-title" className="text-xl font-extrabold">
          Want to try again?
        </h2>
        <p className="mt-1 text-base font-semibold">
          A new attempt starts with a new name screen. Your old results will be removed from this device.
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="mt-3 min-h-14 w-full rounded-2xl border-2 border-sky-400 bg-white px-4 text-lg font-extrabold text-sky-900 active:scale-95 min-[480px]:w-auto"
        >
          Start a New Attempt
        </button>
        <p className="mt-3 text-sm font-semibold text-slate-600">
          Lessons in this exam: {Object.entries(LESSON_TITLES).map(([n, t]) => `${n} (${t})`).join("; ")}.
        </p>
      </section>

      <Footer showTeacherLink />
    </div>
  );
}
