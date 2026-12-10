import { useMemo, useState } from "react";
import { EXAM_TITLE, TOTAL_MARKS } from "../config";
import { QUESTIONS } from "../data/testC";
import { lessonTotals } from "../data/lessons";
import { gradeTest } from "../lib/grading";
import { downloadReport, gradeLabel, STATUS_LABEL } from "../lib/report";
import type { Answers, SubStatus } from "../lib/types";
import type { SendStatus } from "../lib/submission";
import ContactBar from "./ContactBar";
import {
  IconArrowLeft, IconCheck, IconDownload, IconPrinter, IconRefresh, IconSparkle, IconStar,
} from "./Icons";

type Props = {
  name: string;
  answers: Answers;
  startAt: string;
  submitAt: string;
  sendStatus: SendStatus;
  onResend: () => void;
  onNewTest: () => void;
  onTeacher: () => void;
};

const STATUS_STYLE: Record<SubStatus, { chip: string; dot: string }> = {
  full: { chip: "bg-teal-soft text-teal-deep", dot: "bg-teal" },
  partial: { chip: "bg-sun-soft text-sun-deep", dot: "bg-sun" },
  wrong: { chip: "bg-blush-soft text-[#a4567c]", dot: "bg-blush" },
  empty: { chip: "bg-canvas2 text-inksoft", dot: "bg-line" },
};

const SEND_COPY: Record<SendStatus, string> = {
  idle: "No server acknowledgement is available yet.",
  sending: "Sending the report to the configured endpoint…",
  success: "The endpoint returned an acknowledgement (ok/duplicate). This UI does not independently verify a row in Google Sheets.",
  failed: "No acknowledgement was received. The report is saved locally for automatic retry.",
};

function ScoreRing({ value, max }: { value: number; max: number }) {
  const radius = 47;
  const circumference = 2 * Math.PI * radius;
  const percent = max ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeWidth="9" className="text-line" />
        <circle
          cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={circumference * (1 - percent / 100)}
          className="ring-anim text-primary"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-en-display text-3xl font-extrabold leading-none text-ink">{value}</span>
        <span className="mt-1 text-xs font-bold text-inksoft">out of {max}</span>
      </div>
    </div>
  );
}

function formatDuration(startAt: string, submitAt: string): string {
  const start = Date.parse(startAt);
  const submit = Date.parse(submitAt);
  if (!Number.isFinite(start) || !Number.isFinite(submit)) return "Not recorded";
  const seconds = Math.max(0, Math.floor((submit - start) / 1000));
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min ${seconds % 60} sec`;
}

export default function ResultsScreen({ name, answers, startAt, submitAt, sendStatus, onResend, onNewTest, onTeacher }: Props) {
  const result = useMemo(() => gradeTest(answers), [answers]);
  const lessons = useMemo(() => lessonTotals(result), [result]);
  const [open, setOpen] = useState<string | null>(result.questions[0]?.id ?? null);
  const elapsed = formatDuration(startAt, submitAt);
  const fullQuestions = result.questions.filter((question) => question.awarded === question.points).length;
  const partialQuestions = result.questions.filter((question) => question.awarded > 0 && question.awarded < question.points).length;
  const wrongQuestions = result.questions.filter((question) => question.awarded === 0).length;

  return (
    <div className="min-h-dvh flex flex-col" dir="ltr">
      <header className="no-print mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal text-white"><IconStar size={22} /></span>
          <div>
            <div className="font-display text-lg font-extrabold leading-tight text-ink">Exam results</div>
            <div className="text-xs font-bold text-inksoft">{EXAM_TITLE}</div>
          </div>
        </div>
        <button onClick={onNewTest} className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-extrabold text-ink transition-all hover:border-lilac hover:text-primary">
          <IconRefresh size={15} /> New attempt
        </button>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-8 pt-6">
        <section className="card anim-rise overflow-hidden">
          <div className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
            <ScoreRing value={result.total} max={TOTAL_MARKS} />
            <div className="flex-1 text-center sm:text-left">
              <div className="mb-1 text-sm font-extrabold text-inksoft">Final result for</div>
              <h1 className="font-display text-3xl font-extrabold text-ink" dir="auto">{name}</h1>
              <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-canvas2 px-4 py-1.5 text-sm font-extrabold text-primary-deep">
                <IconSparkle size={16} /> {gradeLabel(result.percent)}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <span className="rounded-xl bg-lilac-soft px-4 py-2 font-en-display text-lg font-extrabold text-primary-deep">{result.percent}%</span>
                <span className="rounded-xl bg-teal-soft px-3.5 py-2 text-sm font-extrabold text-teal-deep">Correct: {result.counts.full}</span>
                <span className="rounded-xl bg-sun-soft px-3.5 py-2 text-sm font-extrabold text-sun-deep">Partial: {result.counts.partial}</span>
                <span className="rounded-xl bg-blush-soft px-3.5 py-2 text-sm font-extrabold text-[#a4567c]">Incorrect: {result.counts.wrong}</span>
                <span className="rounded-xl bg-canvas2 px-3.5 py-2 text-sm font-extrabold text-inksoft">Unanswered: {result.counts.empty}</span>
              </div>
              <p className="mt-3 text-xs font-bold text-inksoft">Elapsed time: {elapsed}</p>
              <p className="mt-1 text-xs font-bold text-inksoft">Questions — full: {fullQuestions} · partial: {partialQuestions} · no marks: {wrongQuestions}</p>
            </div>
          </div>

          <div className="no-print flex flex-wrap items-center gap-3 border-t border-line bg-canvas2/60 px-6 py-4">
            <button onClick={() => downloadReport(name, answers, result, {
              startAt: new Date(startAt), submitAt: new Date(submitAt),
            })} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-primary-deep">
              <IconDownload size={17} /> Download TXT report
            </button>
            <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-surface px-5 py-2.5 text-sm font-extrabold text-ink transition-all hover:border-lilac hover:text-primary">
              <IconPrinter size={17} /> Print
            </button>
            <button onClick={onResend} disabled={sendStatus === "sending"} className="flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-surface px-5 py-2.5 text-sm font-extrabold text-ink transition-all hover:border-teal hover:text-teal-deep disabled:cursor-wait disabled:opacity-60">
              <IconRefresh size={16} /> Resend same attempt
            </button>
            <button onClick={onTeacher} className="ml-auto text-xs font-bold text-inksoft underline decoration-line underline-offset-4 hover:text-primary">Teacher area</button>
          </div>

          <div className="border-t border-line px-6 py-4">
            <div className={`rounded-xl px-4 py-3 text-sm font-bold leading-relaxed ${sendStatus === "success" ? "bg-teal-soft text-teal-deep" : sendStatus === "failed" ? "bg-sun-soft text-sun-deep" : "bg-canvas2 text-inksoft"}`} role="status" aria-live="polite">
              {SEND_COPY[sendStatus]}
            </div>
          </div>
        </section>

        <section className="card mt-5 p-5 sm:p-6">
          <h2 className="font-display text-lg font-extrabold text-ink">Lesson breakdown</h2>
          <p className="mt-1 text-xs font-semibold text-inksoft">Each vocabulary part is assigned to its source lesson; no mark is counted twice.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {lessons.map((lesson) => (
              <div key={lesson.title} className="rounded-xl border border-line bg-canvas2/60 p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-extrabold text-ink">{lesson.title}</span>
                  <span className="font-en-display text-sm font-extrabold text-primary-deep">{lesson.awarded} / {lesson.max}</span>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-teal" style={{ width: `${lesson.max ? (lesson.awarded / lesson.max) * 100 : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-6 space-y-4">
          {result.questions.map((questionResult) => {
            const source = QUESTIONS.find((question) => question.id === questionResult.id);
            const isOpen = open === questionResult.id;
            const complete = questionResult.awarded === questionResult.points;
            return (
              <section key={questionResult.id} className="card overflow-hidden">
                <button onClick={() => setOpen(isOpen ? null : questionResult.id)} className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-canvas2/60 sm:px-6" aria-expanded={isOpen}>
                  <span className={`grid h-10 w-10 place-items-center rounded-xl font-en-display text-base font-extrabold text-white ${complete ? "bg-teal" : questionResult.awarded > 0 ? "bg-sun" : "bg-blush"}`}>
                    {questionResult.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-base font-extrabold text-ink">{questionResult.titleEn}</span>
                    <span className="block text-xs font-bold text-inksoft">{source?.subs.length ?? 0} parts</span>
                  </span>
                  <span className="rounded-full bg-canvas2 px-3.5 py-1.5 text-sm font-extrabold text-ink">{questionResult.awarded} / {questionResult.points}</span>
                  <IconArrowLeft size={17} className={`text-inksoft transition-transform duration-200 ${isOpen ? "-rotate-90" : "rotate-180"}`} />
                </button>

                <div className={`${isOpen ? "block" : "hidden"} border-t border-line`}>
                  <div className="space-y-4 px-5 py-5 sm:px-6">
                    {questionResult.subs.map((subResult) => {
                      const statusStyle = STATUS_STYLE[subResult.status];
                      return (
                        <div key={subResult.id} className="rounded-xl border border-line bg-canvas2/40 p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`h-2.5 w-2.5 rounded-full ${statusStyle.dot}`} aria-hidden="true" />
                            <span className="min-w-0 flex-1 text-sm font-extrabold text-ink" dir="auto">{subResult.label}</span>
                            <span className={`rounded-full px-3 py-1 text-[11.5px] font-extrabold ${statusStyle.chip}`}>
                              {STATUS_LABEL[subResult.status]} · {subResult.awarded}/{subResult.points}
                            </span>
                          </div>
                          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5">
                              <div className="mb-1 text-[11px] font-extrabold text-inksoft">Your answer</div>
                              <div dir="auto" className="break-words text-left font-en text-[14px] font-bold text-ink">{subResult.given}</div>
                            </div>
                            <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5">
                              <div className="mb-1 text-[11px] font-extrabold text-inksoft">Expected answer</div>
                              <div dir="auto" className="break-words text-left font-en text-[14px] font-bold text-teal-deep">{subResult.model}</div>
                            </div>
                          </div>
                          <p className="mt-2.5 flex items-start gap-1.5 text-[13px] font-bold leading-relaxed text-inksoft" dir="auto">
                            <span className="mt-0.5 shrink-0 text-primary"><IconCheck size={14} /></span>
                            <span>
                              <span className="font-extrabold">Explanation: </span>{subResult.explanation}
                              {subResult.note && <span className="mt-1 block text-warn">Marking note: {subResult.note}</span>}
                            </span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
      <ContactBar compact />
    </div>
  );
}
