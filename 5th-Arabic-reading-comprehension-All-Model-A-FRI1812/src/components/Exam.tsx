import { useEffect, useRef } from "react";
import { QUESTIONS } from "../data/questions";
import { fillState } from "../lib/grade";
import { ar, marksLabel } from "../lib/render";
import type { Answers } from "../lib/types";
import { BranchBody } from "./BranchBody";
import { BookIcon, CheckIcon, ChevronLeft, ChevronRight, ContactBar, SoundOffIcon, SoundOnIcon } from "./ui";

interface Props {
  answers: Answers;
  q: number;
  muted: boolean;
  onMute: () => void;
  onAnswer: (branchId: number, blankIdx: number, v: string) => void;
  onGo: (q: number) => void;
  onSubmit: () => void;
}

const dot = { full: "bg-violet-500", partial: "bg-amber-400", empty: "bg-slate-300" } as const;
const stText = { full: "تمت الإجابة", partial: "إجابة ناقصة", empty: "لم تُجب بعد" } as const;
const stCls = {
  full: "bg-violet-100 text-violet-800",
  partial: "bg-amber-100 text-amber-800",
  empty: "bg-slate-100 text-slate-500",
} as const;

export function Exam({ answers, q, muted, onMute, onAnswer, onGo, onSubmit }: Props) {
  const question = QUESTIONS[q];
  const topRef = useRef<HTMLDivElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    const el = chipsRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [q]);

  const states = QUESTIONS.map((x) => x.branches.map((b) => fillState(b, answers[String(b.id)])));
  const answered = states.flat().filter((s) => s === "full").length;
  const pct = Math.round((answered / 45) * 100);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-violet-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2">
          <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 sm:flex">
            <BookIcon width={20} height={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-extrabold text-violet-900">اختبار اللغة العربية – الصف الخامس</div>
            <div className="text-xs font-bold text-slate-500">
              أُجيب عن {ar(answered)} من ٤٥ فرعاً
            </div>
          </div>
          <button
            onClick={onMute}
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-white text-violet-700 transition hover:bg-violet-50"
          >
            {muted ? <SoundOffIcon width={20} height={20} /> : <SoundOnIcon width={20} height={20} />}
          </button>
          <button
            onClick={onSubmit}
            className="shrink-0 rounded-full bg-gradient-to-l from-pink-500 to-fuchsia-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-md shadow-pink-200 transition hover:brightness-105 active:scale-95"
          >
            تسليم الاختبار
          </button>
        </div>
        <div className="h-1 w-full bg-violet-100">
          <div className="h-full bg-gradient-to-l from-teal-400 to-violet-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <nav aria-label="التنقل بين الأسئلة" ref={chipsRef} className="mx-auto flex max-w-3xl gap-1.5 overflow-x-auto px-3 py-2 [scrollbar-width:none]">
          {QUESTIONS.map((x, i) => {
            const active = i === q;
            return (
              <button
                key={x.id}
                onClick={() => onGo(i)}
                aria-current={active ? "true" : undefined}
                aria-label={`السؤال ${x.id}`}
                className={`flex h-[3.1rem] min-w-[2.9rem] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 text-sm font-extrabold transition ${
                  active ? "border-violet-600 bg-violet-600 text-white" : "border-violet-100 bg-white text-violet-800 hover:border-violet-300"
                }`}
              >
                <span className="leading-none">{ar(x.id)}</span>
                <span className="flex gap-0.5">
                  {states[i].map((s, k) => (
                    <span key={k} className={`h-1.5 w-1.5 rounded-full ${active ? (s === "empty" ? "bg-white/40" : "bg-white") : dot[s]}`} />
                  ))}
                </span>
              </button>
            );
          })}
        </nav>
      </header>

      <main ref={topRef} className="mx-auto w-full max-w-3xl flex-1 px-3 pb-4 pt-4 sm:px-4">
        <article key={q} className="fade-in rounded-[1.75rem] border border-violet-100 bg-white p-4 shadow-[0_10px_34px_-18px_rgba(107,79,192,.4)] sm:p-6">
          <div className="flex flex-wrap items-center gap-3 border-b border-dashed border-violet-100 pb-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xl font-black text-white shadow-md shadow-violet-200">
              {ar(question.id)}
            </span>
            <div>
              <h2 className="text-xl font-black text-violet-900">السؤال {ar(question.id)}</h2>
              <p className="text-xs font-bold text-slate-500">{marksLabel(question.branches.reduce((s, b) => s + b.marks, 0))}</p>
            </div>
            <div className="mr-auto flex gap-1.5">
              {question.branches.map((b, k) => (
                <a
                  key={b.id}
                  href={`#br-${b.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`br-${b.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  aria-label={`الانتقال إلى الفرع ${b.label}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${stCls[states[q][k]]}`}
                >
                  {states[q][k] === "full" ? <CheckIcon width={16} height={16} /> : b.label}
                </a>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {question.branches.map((b, k) => {
              const st = states[q][k];
              return (
                <section
                  key={b.id}
                  id={`br-${b.id}`}
                  className="scroll-mt-44 rounded-3xl border border-violet-100 bg-[#fcfaff] p-3.5 sm:p-5"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-sm font-extrabold text-white">{b.label}</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${stCls[st]}`}>{stText[st]}</span>
                    <span className="mr-auto rounded-full bg-pink-50 px-3 py-1 text-xs font-extrabold text-pink-700">{marksLabel(b.marks)}</span>
                  </div>
                  <BranchBody
                    lines={b.lines}
                    blanks={b.blanks}
                    idPrefix={`b${b.id}`}
                    mode="answer"
                    values={answers[String(b.id)]}
                    onChange={(i, v) => onAnswer(b.id, i, v)}
                  />
                </section>
              );
            })}
          </div>
        </article>

        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            onClick={() => onGo(q - 1)}
            disabled={q === 0}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-violet-200 bg-white px-5 py-3 font-extrabold text-violet-800 transition enabled:hover:bg-violet-50 disabled:opacity-40"
          >
            <ChevronRight width={20} height={20} />
            السابق
          </button>
          <span className="text-sm font-bold text-slate-500">
            السؤال {ar(q + 1)} من ١٥
          </span>
          <button
            onClick={() => onGo(q + 1)}
            disabled={q === QUESTIONS.length - 1}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-violet-600 px-5 py-3 font-extrabold text-white shadow-md shadow-violet-200 transition enabled:hover:bg-violet-700 disabled:opacity-40"
          >
            التالي
            <ChevronLeft width={20} height={20} />
          </button>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
