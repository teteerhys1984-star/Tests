import { useEffect, useRef, useState } from "react";
import type { AnswerValue, Answers } from "../data/types";
import { BRANCH_LETTERS, QUESTIONS, QUESTION_NAMES, TOTAL_BRANCHES } from "../data";
import { countAnswered, fillState, type Fill } from "../lib/grade";
import { cn } from "../utils/cn";
import { BranchInput } from "./BranchInput";
import { ContactBar } from "./ContactBar";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBook,
  IconList,
  IconSound,
  IconSoundOff,
} from "./Icons";
import { PassageView, Stem } from "./Passage";

interface Props {
  name: string;
  answers: Answers;
  qi: number;
  muted: boolean;
  onToggleMute: () => void;
  onAnswer: (id: string, v: AnswerValue) => void;
  onGoto: (qi: number) => void;
  onSubmit: () => void;
}

function Dot({ fill, className }: { fill: Fill; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block h-3 w-3 rounded-full border-2",
        fill === "full" && "border-violet-600 bg-violet-600",
        fill === "partial" && "border-violet-500 bg-gradient-to-l from-violet-500 from-50% to-white to-50%",
        fill === "none" && "border-slate-300 bg-white",
        className
      )}
    />
  );
}

const fillLabel: Record<Fill, string> = { none: "لم تُجب بعد", partial: "إجابة ناقصة", full: "تمت الإجابة" };

export function Quiz({ name, answers, qi, muted, onToggleMute, onAnswer, onGoto, onSubmit }: Props) {
  const [sheet, setSheet] = useState(false);
  const q = QUESTIONS[qi];
  const answered = countAnswered(answers);
  const topRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [qi]);

  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [sheet]);

  const goBranch = (id: string) => {
    document.getElementById(`branch-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const isLast = qi === QUESTIONS.length - 1;

  return (
    <div className="flex min-h-screen flex-col" ref={topRef}>
      {/* الرأس */}
      <header className="no-print sticky top-0 z-30 border-b-2 border-indigo-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-3xl px-3 pb-2 pt-2 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white">
                <IconBook width={20} height={20} />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-extrabold text-indigo-950">قواعد اللغة العربية</p>
                <p className="truncate text-xs text-slate-500">الصف الخامس · الطالبة: {name}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
                title={muted ? "تشغيل الصوت" : "كتم الصوت"}
                className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-indigo-100 bg-white text-indigo-700 hover:bg-indigo-50"
              >
                {muted ? <IconSoundOff width={18} height={18} /> : <IconSound width={18} height={18} />}
              </button>
              <button
                type="button"
                onClick={() => setSheet(true)}
                className="flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                <IconList width={18} height={18} />
                الأسئلة
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <div
              className="h-2.5 flex-1 overflow-hidden rounded-full bg-indigo-100"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={TOTAL_BRANCHES}
              aria-valuenow={answered}
              aria-label="عدد الفروع التي تمت الإجابة عنها"
            >
              <div
                className="h-full rounded-full bg-gradient-to-l from-violet-500 to-sky-400 transition-all"
                style={{ width: `${(answered / TOTAL_BRANCHES) * 100}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-bold text-indigo-700">
              {answered} من {TOTAL_BRANCHES}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-sm font-extrabold text-indigo-900">
              السؤال {QUESTION_NAMES[qi]} <span className="font-bold text-slate-400">({qi + 1} من {QUESTIONS.length})</span>
            </p>
            <div className="flex gap-1.5" role="navigation" aria-label="فروع السؤال">
              {q.branches.map((b, bi) => {
                const f = fillState(b, answers[b.id]);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => goBranch(b.id)}
                    aria-label={`الفرع ${BRANCH_LETTERS[bi]}: ${fillLabel[f]}`}
                    className="flex items-center gap-1.5 rounded-full border-2 border-indigo-100 bg-white px-2.5 py-0.5 text-sm font-extrabold text-indigo-800 hover:bg-indigo-50"
                  >
                    {BRANCH_LETTERS[bi]}
                    <Dot fill={f} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* المحتوى */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-4 sm:px-4" key={q.id}>
        <article className="pop space-y-4">
          <div className="flex items-start gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-300 text-xl font-extrabold text-amber-950 shadow">
              {qi + 1}
            </span>
            <div>
              <h2 className="text-xl font-extrabold text-indigo-950">السؤال {QUESTION_NAMES[qi]}</h2>
              <p className="text-sm text-slate-600">{q.intro}</p>
            </div>
          </div>

          {q.passage && <PassageView passage={q.passage} />}

          {q.branches.map((b, bi) => {
            const f = fillState(b, answers[b.id]);
            return (
              <section
                key={b.id}
                id={`branch-${b.id}`}
                className="scroll-mt-40 rounded-3xl border-2 border-white bg-white/95 p-4 shadow-md shadow-indigo-100 sm:p-5"
              >
                <div className="mb-3 flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-600 text-lg font-extrabold text-white">
                    {BRANCH_LETTERS[bi]}
                  </span>
                  <h3 className="flex-1 pt-1 text-base font-bold leading-relaxed text-indigo-950 sm:text-lg">{b.prompt}</h3>
                  <span
                    className={cn(
                      "mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold",
                      f === "none" ? "bg-slate-100 text-slate-500" : "bg-violet-100 text-violet-800"
                    )}
                  >
                    <Dot fill={f} className="h-2.5 w-2.5" />
                    {fillLabel[f]}
                  </span>
                </div>
                {b.stem && (
                  <div className="mb-3">
                    <Stem text={b.stem} tag={b.stemTag} />
                  </div>
                )}
                <BranchInput b={b} value={answers[b.id]} onChange={(v) => onAnswer(b.id, v)} />
              </section>
            );
          })}
        </article>
      </main>

      {/* التنقل السفلي */}
      <nav className="no-print sticky bottom-0 z-20 border-t-2 border-indigo-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2.5 sm:px-4">
          <button
            type="button"
            disabled={qi === 0}
            onClick={() => onGoto(qi - 1)}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-white px-3 py-2.5 font-bold text-indigo-800 transition enabled:hover:bg-indigo-50 disabled:opacity-40"
          >
            <IconArrowRight width={18} height={18} />
            السابق
          </button>
          <button
            type="button"
            onClick={() => setSheet(true)}
            className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-50 px-3 py-2.5 font-bold text-indigo-700 hover:bg-indigo-100"
            aria-label="فهرس الأسئلة"
          >
            <IconList width={18} height={18} />
          </button>
          {isLast ? (
            <button
              type="button"
              onClick={onSubmit}
              className="flex flex-[1.4] items-center justify-center rounded-2xl bg-gradient-to-l from-amber-400 to-orange-400 px-3 py-2.5 font-extrabold text-amber-950 shadow-md transition active:scale-[0.98] hover:brightness-105"
            >
              مراجعة وتسليم
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onGoto(qi + 1)}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-violet-600 to-indigo-600 px-3 py-2.5 font-bold text-white shadow-md transition active:scale-[0.98] hover:brightness-110"
            >
              التالي
              <IconArrowLeft width={18} height={18} />
            </button>
          )}
        </div>
      </nav>

      <ContactBar />

      {/* فهرس الأسئلة */}
      {sheet && (
        <div
          className="no-print fixed inset-0 z-50 flex items-end justify-center bg-indigo-950/40 sm:items-center"
          onClick={() => setSheet(false)}
          role="dialog"
          aria-modal="true"
          aria-label="فهرس الأسئلة"
        >
          <div
            className="pop max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-white p-4 shadow-2xl sm:rounded-[2rem] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-indigo-950">فهرس الأسئلة</h2>
              <button
                type="button"
                onClick={() => setSheet(false)}
                className="rounded-xl bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                إغلاق
              </button>
            </div>
            <p className="mb-3 text-sm text-slate-600">
              أجبتِ عن <b>{answered}</b> من {TOTAL_BRANCHES} فرعاً، وبقي <b>{TOTAL_BRANCHES - answered}</b> دون إجابة.
            </p>
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1"><Dot fill="full" /> تمت الإجابة</span>
              <span className="inline-flex items-center gap-1"><Dot fill="partial" /> ناقصة</span>
              <span className="inline-flex items-center gap-1"><Dot fill="none" /> لم تُجب</span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {QUESTIONS.map((qq, i) => (
                <button
                  key={qq.id}
                  type="button"
                  onClick={() => {
                    onGoto(i);
                    setSheet(false);
                  }}
                  aria-label={`السؤال ${QUESTION_NAMES[i]}`}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border-2 px-2 py-2.5 transition hover:bg-indigo-50",
                    i === qi ? "border-violet-500 bg-violet-50 ring-2 ring-violet-200" : "border-indigo-100 bg-white"
                  )}
                >
                  <span className="text-lg font-extrabold text-indigo-950">{i + 1}</span>
                  <span className="flex items-center gap-1">
                    {qq.branches.map((b) => (
                      <Dot key={b.id} fill={fillState(b, answers[b.id])} className="h-2.5 w-2.5" />
                    ))}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setSheet(false);
                onSubmit();
              }}
              className="mt-5 w-full rounded-2xl bg-gradient-to-l from-amber-400 to-orange-400 px-4 py-3 text-lg font-extrabold text-amber-950 shadow-md transition active:scale-[0.98] hover:brightness-105"
            >
              مراجعة وتسليم
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
