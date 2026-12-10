import { useMemo } from "react";
import { EXAM_TITLE, TOTAL_MARKS } from "../config";
import { QUESTIONS, SUB_COUNT } from "../data/testC";
import { displayGiven, isSubAnswered } from "../lib/grading";
import type { Answers, Sub } from "../lib/types";
import ContactBar from "./ContactBar";
import { IconArrowLeft, IconCheck, IconClipboard, IconPencil } from "./Icons";

type Props = {
  name: string;
  answers: Answers;
  onEdit: () => void;
  onConfirm: () => void;
};

function promptFor(sub: Sub): string {
  return sub.prompt;
}

export default function ReviewScreen({ name, answers, onEdit, onConfirm }: Props) {
  const answered = useMemo(
    () => QUESTIONS.reduce((count, question) => count + question.subs.filter((sub) => isSubAnswered(sub, answers[sub.id] ?? null)).length, 0),
    [answers],
  );
  const missing = SUB_COUNT - answered;

  return (
    <div className="min-h-dvh flex flex-col" dir="ltr">
      <header className="no-print mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 pt-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary text-white"><IconClipboard size={21} /></span>
          <div className="min-w-0">
            <div className="truncate font-display text-lg font-extrabold text-ink">Review your answers</div>
            <div className="truncate text-xs font-bold text-inksoft">{EXAM_TITLE} · {name}</div>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-lilac-soft px-3 py-1.5 text-sm font-extrabold text-primary-deep" dir="ltr">
          {answered} / {SUB_COUNT} answered
        </span>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-8 pt-6">
        <section className="card anim-rise mb-5 p-5 sm:p-6">
          <h1 className="font-display text-xl font-extrabold text-ink">Check every response before submission</h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-inksoft">
            Correct answers and explanations are not shown here. You can return to edit any response. The exam is worth {TOTAL_MARKS} marks.
          </p>
          {missing > 0 && (
            <div className="mt-4 rounded-xl border border-sun bg-sun-soft px-4 py-3 text-sm font-bold text-sun-deep" role="status">
              {missing} {missing === 1 ? "part has" : "parts have"} no response yet. You may still submit if you choose.
            </div>
          )}
        </section>

        <div className="space-y-4">
          {QUESTIONS.map((question) => (
            <section key={question.id} className="card overflow-hidden">
              <header className="flex flex-wrap items-center gap-3 border-b border-line bg-canvas2/70 px-5 py-4 sm:px-6">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary font-en-display text-base font-extrabold text-white">{question.number}</span>
                <h2 className="min-w-0 flex-1 font-display text-base font-extrabold text-ink">{question.titleEn}</h2>
                <span className="rounded-full bg-sun-soft px-3 py-1 text-xs font-extrabold text-sun-deep">{question.points} marks</span>
              </header>
              <div className="divide-y divide-dashed divide-line px-5 sm:px-6">
                {question.subs.map((sub, index) => {
                  const value = answers[sub.id] ?? null;
                  const complete = isSubAnswered(sub, value);
                  return (
                    <div key={sub.id} className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_minmax(180px,0.8fr)] sm:items-center">
                      <div className="min-w-0">
                        <div className="flex items-start gap-2">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-lilac-soft font-en-display text-xs font-extrabold text-primary" aria-label={`Part ${index + 1}`}>
                            {String.fromCharCode(97 + index)}
                          </span>
                          <p className="min-w-0 text-sm font-bold leading-relaxed text-ink" dir="auto">{promptFor(sub)}</p>
                        </div>
                      </div>
                      <div className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold ${complete ? "border-teal bg-teal-soft/60 text-ink" : "border-line bg-canvas2/50 text-inksoft"}`}>
                        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${complete ? "bg-teal text-white" : "border border-line bg-surface"}`}>
                          {complete && <IconCheck size={13} />}
                        </span>
                        <span className="min-w-0 break-words" dir="auto">{displayGiven(sub, value)}</span>
                        <span className="ml-auto shrink-0 text-[11px] font-extrabold uppercase tracking-wide">{complete ? "Answered" : "Empty"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="no-print mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <button onClick={onEdit} className="flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-line bg-surface px-5 py-3 text-sm font-extrabold text-ink transition-all hover:border-lilac hover:text-primary">
            <IconPencil size={17} /> Edit answers
          </button>
          <button onClick={onConfirm} className="flex items-center justify-center gap-2 rounded-xl bg-teal px-6 py-3 text-sm font-extrabold text-white shadow-[0_12px_24px_-12px_rgba(71,147,138,0.9)] transition-all hover:-translate-y-0.5 hover:bg-teal-deep">
            <IconClipboard size={18} /> Submit exam <IconArrowLeft size={16} />
          </button>
        </div>
      </main>
      <ContactBar compact />
    </div>
  );
}
