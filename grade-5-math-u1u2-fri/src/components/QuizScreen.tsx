import { useEffect, useMemo, useState } from "react";
import { QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "../data/questions";
import type { Part } from "../data/types";
import { isAnswered } from "../lib/grading";
import type { Answers, AnswerValue } from "../lib/store";
import { Rich } from "../lib/rich";
import { playClick } from "../lib/sound";
import { Figure } from "./figures";

export function marksWord(n: number): string {
  if (n === 1) return "علامة واحدة";
  if (n === 2) return "علامتان";
  return `${n} علامات`;
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M3 10v4a1 1 0 0 0 1 1h3l3.29 3.29A1 1 0 0 0 12 17.59V6.41a1 1 0 0 0-1.71-.7L7 9H4a1 1 0 0 0-1 1Z" />
      {muted ? (
        <path d="m16.24 9.17 5.66 5.66-1.41 1.41-5.66-5.66-2.83 2.83-1.41-1.41 2.83-2.83-2.83-2.83 1.41-1.41 2.83 2.83 2.83-2.83 1.41 1.41-2.83 2.83Z" transform="translate(1.5 1.5) scale(0.85)" />
      ) : (
        <path d="M14 8.83a4 4 0 0 1 0 6.34v-1.9a2.5 2.5 0 0 0 0-2.53v-1.91Zm2.5-2.5a8 8 0 0 1 0 11.34l-1.06-1.06a6.5 6.5 0 0 0 0-9.22L16.5 6.33Z" />
      )}
    </svg>
  );
}

interface QuizScreenProps {
  studentName: string;
  answers: Answers;
  onAnswer: (partId: string, value: AnswerValue) => void;
  onReview: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

function McqPart({
  part,
  value,
  muted,
  onAnswer,
}: {
  part: Part;
  value?: AnswerValue;
  muted: boolean;
  onAnswer: QuizScreenProps["onAnswer"];
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={`خيارات الفرع ${part.label}`}>
      {(part.options ?? []).map((opt) => {
        const selected = value?.choice === opt.key;
        return (
          <button
            key={opt.key}
            role="radio"
            aria-checked={selected}
            onClick={() => {
              playClick(muted);
              onAnswer(part.id, { choice: opt.key });
            }}
            className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-right transition-all duration-150 ${
              selected
                ? "border-navy bg-goldlight/50 shadow-sm"
                : "border-line bg-card hover:-translate-y-px hover:border-navy2/60 hover:bg-cream"
            }`}
          >
            <span
              dir="ltr"
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-md font-display text-sm font-bold ${
                selected ? "bg-navy text-cream" : "bg-cream2 text-navy2"
              }`}
            >
              {opt.key}
            </span>
            <span className="flex-1 text-sm leading-relaxed sm:text-[15px]">
              <Rich text={opt.text} />
            </span>
            <span
              className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                selected ? "border-navy" : "border-line"
              }`}
            >
              {selected && <span className="h-2 w-2 rounded-full bg-navy" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function FieldsPart({
  part,
  value,
  onAnswer,
}: {
  part: Part;
  value?: AnswerValue;
  onAnswer: QuizScreenProps["onAnswer"];
}) {
  const setField = (key: string, raw: string) => {
    onAnswer(part.id, { fields: { ...(value?.fields ?? {}), [key]: raw } });
  };
  return (
    /* حاوية LTR حتى يُعرض الإحداثي الأفقي x على اليسار دائماً كما في الزوج المرتب (x, y) */
    <div dir="ltr" className="flex flex-wrap items-end justify-end gap-3">
      {(part.fields ?? []).map((f) => (
        <div key={f.key}>
          {f.label && (
            <label className="mb-1 block text-center text-xs font-bold text-ink2" htmlFor={`${part.id}-${f.key}`}>
              {f.label}
            </label>
          )}
          <input
            id={`${part.id}-${f.key}`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={value?.fields?.[f.key] ?? ""}
            onChange={(e) => setField(f.key, e.target.value)}
            placeholder={f.placeholder ?? "?"}
            className={`num-input h-11 rounded-xl border border-line bg-card px-2 text-lg text-ink outline-none transition-colors placeholder:text-ink2/50 focus:border-gold focus:bg-goldlight/20 ${
              f.wide ? "w-36" : "w-24"
            }`}
          />
        </div>
      ))}
    </div>
  );
}

export function QuizScreen({ studentName, answers, onAnswer, onReview, muted, onToggleMute }: QuizScreenProps) {
  const [current, setCurrent] = useState(0);
  const question = QUESTIONS[current];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [current]);

  const answeredCount = useMemo(() => {
    let n = 0;
    for (const q of QUESTIONS) for (const p of q.parts) if (isAnswered(p, answers[p.id])) n++;
    return n;
  }, [answers]);

  const questionAnswered = (qIndex: number) =>
    QUESTIONS[qIndex].parts.every((p) => isAnswered(p, answers[p.id]));

  const qMarks = question.parts.reduce((s, p) => s + p.marks, 0);
  const progressPct = Math.round((answeredCount / TOTAL_PARTS) * 100);

  return (
    <div className="flex min-h-screen flex-col">
      {/* الترويسة */}
      <header className="no-print sticky top-0 z-20 border-b border-line bg-cream/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-navy sm:text-base">
              اختبار الرياضيات — الخامس الأساسي
            </p>
            <p className="truncate text-xs text-ink2">الطالب: {studentName}</p>
          </div>
          <div className="ms-auto flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <div className="h-2 w-28 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-gold transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="num-input text-xs font-bold text-ink2">
                {answeredCount}/{TOTAL_PARTS}
              </span>
            </div>
            <button
              onClick={onToggleMute}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
              className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors ${
                muted ? "border-line bg-cream2 text-ink2" : "border-gold bg-goldlight text-navy"
              }`}
            >
              <SoundIcon muted={muted} />
            </button>
            <button
              onClick={onReview}
              className="rounded-lg bg-gold px-4 py-2 font-display text-sm font-bold text-navy shadow-sm transition-all hover:-translate-y-px hover:bg-navy hover:text-cream"
            >
              مراجعة الإجابات
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        {/* لوحة الأسئلة */}
        <nav className="thin-scroll no-print mb-5 flex gap-1.5 overflow-x-auto pb-2" aria-label="الانتقال بين الأسئلة">
          {QUESTIONS.map((q, i) => {
            const done = questionAnswered(i);
            const active = i === current;
            return (
              <button
                key={q.id}
                onClick={() => setCurrent(i)}
                aria-label={`السؤال ${q.id}${done ? " (مجاب)" : ""}`}
                aria-current={active ? "true" : undefined}
                className={`num-input grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-sm font-bold transition-all ${
                  active
                    ? "border-navy bg-navy text-cream ring-2 ring-gold ring-offset-1 ring-offset-cream"
                    : done
                      ? "border-gold bg-goldlight text-navy"
                      : "border-line bg-card text-ink2 hover:border-navy2"
                }`}
              >
                {q.id}
              </button>
            );
          })}
        </nav>

        {/* بطاقة السؤال */}
        <article key={question.id} className="anim-rise rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
            <h2 className="font-display text-xl font-extrabold text-navy sm:text-2xl">
              السؤال {question.ordinal}
            </h2>
            <span className="rounded-full bg-cream2 px-3 py-1 text-xs font-bold text-navy2">
              {marksWord(qMarks)}
            </span>
            <span className="ms-auto num-input text-xs font-bold text-ink2">
              {current + 1} / {QUESTIONS.length}
            </span>
          </div>

          {question.intro && (
            <p className="mt-4 rounded-xl border border-gold/40 bg-goldlight/30 p-4 text-[15px] leading-relaxed text-ink">
              <Rich text={question.intro} />
            </p>
          )}

          {question.figure && <Figure id={question.figure} />}

          <div className="mt-5 space-y-5">
            {question.parts.map((part) => (
              <section key={part.id} className="rounded-xl border border-line bg-cream2/40 p-4 sm:p-5">
                <div className="flex flex-wrap items-start gap-2.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy font-display text-sm font-bold text-cream">
                    {part.label}
                  </span>
                  <p className="min-w-0 flex-1 text-[15px] font-medium leading-relaxed text-ink sm:text-base">
                    <Rich text={part.prompt} />
                  </p>
                  <span className="rounded-md border border-line bg-card px-2 py-0.5 text-[11px] font-bold text-ink2">
                    {marksWord(part.marks)}
                  </span>
                </div>
                <div className="mt-3.5 ps-0 sm:ps-9">
                  {part.figure && <Figure id={part.figure} />}
                  {part.kind === "mcq" ? (
                    <McqPart part={part} value={answers[part.id]} muted={muted} onAnswer={onAnswer} />
                  ) : (
                    <FieldsPart part={part} value={answers[part.id]} onAnswer={onAnswer} />
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>

        {/* التنقل */}
        <div className="no-print mt-5 flex items-center justify-between gap-3">
          <button
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            className="rounded-xl border border-line bg-card px-5 py-2.5 font-display text-sm font-bold text-navy transition-colors hover:border-navy disabled:cursor-not-allowed disabled:opacity-40"
          >
            → السابق
          </button>
          {current < QUESTIONS.length - 1 ? (
            <button
              onClick={() => setCurrent((c) => Math.min(QUESTIONS.length - 1, c + 1))}
              className="rounded-xl bg-navy px-6 py-2.5 font-display text-sm font-bold text-cream transition-all hover:-translate-y-px hover:bg-navy2"
            >
              التالي ←
            </button>
          ) : (
            <button
              onClick={onReview}
              className="rounded-xl bg-gold px-6 py-3 font-display text-base font-extrabold text-navy shadow-md transition-all hover:-translate-y-px hover:shadow-lg"
            >
              مراجعة الإجابات
            </button>
          )}
        </div>

        {current === QUESTIONS.length - 1 && (
          <p className="mt-4 rounded-xl border border-line bg-card p-4 text-center text-sm leading-relaxed text-ink2">
            أجبت حتى الآن عن <b className="text-navy">{answeredCount}</b> من أصل{" "}
            <b className="text-navy">{TOTAL_PARTS}</b> فرعاً. يمكنك مراجعة الإجابات في أي وقت من الأعلى،
            والعلامة النهائية من <b className="text-gold">{TOTAL_MARKS}</b>.
          </p>
        )}
      </main>
    </div>
  );
}
