import { useMemo, useState } from "react";
import { QUESTIONS, TOTAL_MARKS, marksOf, type Part } from "../data/exam";
import {
  emptyAnswer,
  isAnswered,
  type Answer,
  type AnswerMap,
} from "../lib/core";
import { Tex } from "../lib/tex";
import { ContactBar } from "./ContactBar";
import { IconArrow, IconSound, LewisSvg } from "./graphics";

const LETTERS = ["A", "B", "C", "D"];

function MarksChip({ n }: { n: number }) {
  return (
    <span className="tnum shrink-0 rounded-full border border-line bg-paper2 px-2.5 py-1 text-[11px] font-semibold text-navy">
      {n} {n === 1 ? "علامة" : n === 2 ? "علامتان" : "علامات"}
    </span>
  );
}

function PartShell({
  part,
  children,
}: {
  part: Part;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] leading-[2.1] text-ink">
          <Tex>{part.prompt}</Tex>
        </p>
        <MarksChip n={marksOf(part)} />
      </div>
      {children}
    </section>
  );
}

function McqPart({
  part,
  value,
  onChange,
}: {
  part: Part;
  value: Answer | undefined;
  onChange: (a: Answer) => void;
}) {
  const selected = value?.kind === "mcq" ? value.value : null;
  return (
    <PartShell part={part}>
      <div className="mt-4 grid gap-2.5">
        {part.choices!.map((c) => {
          const active = selected === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onChange({ kind: "mcq", value: c.key })}
              aria-pressed={active}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-start transition-colors ${
                active
                  ? "border-navy bg-navy/[0.06]"
                  : "border-line bg-white hover:border-teal hover:bg-teal/[0.05]"
              }`}
            >
              <span
                className={`numeral flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[14px] font-semibold ${
                  active ? "bg-navy text-white" : "bg-paper2 text-navy"
                }`}
                dir="ltr"
              >
                {c.key}
              </span>
              <span className="flex-1">
                <span className="block text-[15px] leading-[2] text-ink">
                  <Tex>{c.text}</Tex>
                </span>
                {c.diagram && (
                  <span className="mt-2 block rounded-lg border border-line bg-paper p-2">
                    <LewisSvg d={c.diagram} />
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </PartShell>
  );
}

function TfPart({
  part,
  value,
  onChange,
}: {
  part: Part;
  value: Answer | undefined;
  onChange: (a: Answer) => void;
}) {
  const v =
    value?.kind === "tf"
      ? value
      : { kind: "tf" as const, judgment: null, correction: null };
  return (
    <PartShell part={part}>
      <div className="mt-4 rounded-xl border-r-4 border-blue bg-paper2 p-4">
        <p className="text-[15px] leading-[2.1] text-ink">
          <Tex>{part.statement!}</Tex>
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        {(["true", "false"] as const).map((j) => {
          const active = v.judgment === j;
          return (
            <button
              key={j}
              type="button"
              onClick={() => onChange({ ...v, judgment: j })}
              aria-pressed={active}
              className={`min-w-[104px] rounded-xl border px-5 py-2.5 text-[14px] font-semibold transition-colors ${
                active
                  ? "border-navy bg-navy text-white"
                  : "border-line bg-white text-navy hover:border-teal hover:bg-teal/10"
              }`}
            >
              {j === "true" ? "صحيح" : "خطأ"}
            </button>
          );
        })}
      </div>

      {v.judgment === "false" && part.correctionOptions && (
        <div className="rise mt-4 rounded-xl border border-line bg-paper p-4">
          <p className="mb-3 text-[13px] font-semibold text-muted">
            اختر التصحيح الصحيح للعبارة:
          </p>
          <div className="grid gap-2.5">
            {part.correctionOptions.map((o, i) => {
              const active = v.correction === o;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onChange({ ...v, correction: o })}
                  aria-pressed={active}
                  className={`flex items-start gap-3 rounded-lg border p-3 text-start transition-colors ${
                    active
                      ? "border-navy bg-white"
                      : "border-line bg-white/70 hover:border-teal"
                  }`}
                >
                  <span
                    className={`numeral flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[13px] font-semibold ${
                      active ? "bg-navy text-white" : "bg-paper2 text-navy"
                    }`}
                    dir="ltr"
                  >
                    {LETTERS[i]}
                  </span>
                  <span className="flex-1 text-[14px] leading-[2] text-ink">
                    <Tex>{o}</Tex>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </PartShell>
  );
}

function FillPart({
  part,
  value,
  onChange,
}: {
  part: Part;
  value: Answer | undefined;
  onChange: (a: Answer) => void;
}) {
  const values =
    value?.kind === "fill"
      ? value.values
      : part.blanks!.map(() => "");
  return (
    <PartShell part={part}>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {part.blanks!.map((b, i) => (
          <label key={i} className="block">
            <span className="mb-1.5 block text-[13px] leading-6 text-muted">
              <Tex>{b.label}</Tex>
            </span>
            <input
              type="text"
              value={values[i] ?? ""}
              onChange={(e) => {
                const next = [...values];
                next[i] = e.target.value;
                onChange({ kind: "fill", values: next });
              }}
              className="w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-[16px] text-ink outline-none transition-colors focus:border-teal focus:bg-white"
              placeholder="اكتب الإجابة"
            />
          </label>
        ))}
      </div>
    </PartShell>
  );
}

function MatchPart({
  part,
  value,
  onChange,
}: {
  part: Part;
  value: Answer | undefined;
  onChange: (a: Answer) => void;
}) {
  const values =
    value?.kind === "match" ? value.values : part.rows!.map(() => "");
  const options = part.rows![0].options;
  return (
    <PartShell part={part}>
      <div className="mt-4 rounded-xl border border-line bg-paper p-4">
        <p className="mb-3 text-[13px] font-semibold text-muted">
          بنود المطابقة:
        </p>
        <ol className="grid gap-2.5">
          {options.map((o, i) => (
            <li key={i} className="flex items-start gap-3">
              <span
                className="numeral flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-paper2 text-[13px] font-semibold text-navy"
                dir="ltr"
              >
                {LETTERS[i]}
              </span>
              <span className="flex-1 text-[14px] leading-[2] text-ink">
                <Tex>{o}</Tex>
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4 grid gap-2.5">
        {part.rows!.map((r, ri) => (
          <div
            key={ri}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-3"
          >
            <span className="min-w-[86px] text-[15px] font-semibold text-navy">
              <Tex>{r.left}</Tex>
            </span>
            <span className="text-muted">←</span>
            <div className="flex flex-wrap gap-2">
              {options.map((_, oi) => {
                const key = LETTERS[oi];
                const active = values[ri] === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      const next = [...values];
                      next[ri] = key;
                      onChange({ kind: "match", values: next });
                    }}
                    aria-pressed={active}
                    className={`numeral h-9 w-9 rounded-lg border text-[14px] font-semibold transition-colors ${
                      active
                        ? "border-navy bg-navy text-white"
                        : "border-line bg-paper text-navy hover:border-teal hover:bg-teal/10"
                    }`}
                    dir="ltr"
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </PartShell>
  );
}

function PartView({
  part,
  answer,
  onChange,
}: {
  part: Part;
  answer: Answer | undefined;
  onChange: (a: Answer) => void;
}) {
  switch (part.kind) {
    case "mcq":
      return <McqPart part={part} value={answer} onChange={onChange} />;
    case "tf":
      return <TfPart part={part} value={answer} onChange={onChange} />;
    case "fill":
      return <FillPart part={part} value={answer} onChange={onChange} />;
    case "match":
      return <MatchPart part={part} value={answer} onChange={onChange} />;
    default:
      return null;
  }
}

export function QuizScreen({
  name,
  answers,
  setAnswer,
  onSubmit,
  onRestart,
  muted,
  onToggleMute,
}: {
  name: string;
  answers: AnswerMap;
  setAnswer: (partId: string, a: Answer) => void;
  onSubmit: () => void;
  onRestart: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const question = QUESTIONS[index];

  const progress = useMemo(() => {
    const perQuestion = QUESTIONS.map((q) => {
      const done = q.parts.filter((p) => isAnswered(p, answers[p.id])).length;
      return { done, total: q.parts.length };
    });
    const done = perQuestion.reduce((s, p) => s + p.done, 0);
    const total = perQuestion.reduce((s, p) => s + p.total, 0);
    return { perQuestion, done, total };
  }, [answers]);

  const qMarks = question.parts.reduce((s, p) => s + marksOf(p), 0);

  return (
    <div className="min-h-screen">
      {/* ── header ───────────────────────────────────────────── */}
      <header className="no-print sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <div>
              <div
                dir="ltr"
                className="font-display text-[15px] font-semibold leading-tight text-navy"
              >
                Grade 8 – Chemistry Examination
              </div>
              <div className="text-[12px] text-muted">
                الطالب: <span className="font-medium text-ink">{name}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2.5 rounded-xl border border-line bg-paper2 px-3.5 py-2 sm:flex">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-teal transition-all duration-300"
                  style={{
                    width: `${Math.round((progress.done / progress.total) * 100)}%`,
                  }}
                />
              </div>
              <span className="tnum text-[12px] font-medium text-muted">
                {progress.done}/{progress.total}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              className="rounded-xl border border-line bg-white p-2.5 text-navy transition-colors hover:border-teal hover:bg-teal/10"
            >
              <IconSound muted={muted} className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (confirmRestart) onRestart();
                else {
                  setConfirmRestart(true);
                  window.setTimeout(() => setConfirmRestart(false), 4000);
                }
              }}
              className="rounded-xl border border-line bg-white px-3.5 py-2.5 text-[13px] font-medium text-muted transition-colors hover:border-navy hover:text-navy"
            >
              {confirmRestart ? "اضغط للتأكيد" : "محاولة جديدة"}
            </button>

            <button
              type="button"
              onClick={onSubmit}
              className="rounded-xl bg-navy px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-navy-deep"
            >
              تسليم الاختبار
            </button>
          </div>
        </div>

        {/* mobile question strip */}
        <div className="flex gap-2 overflow-x-auto border-t border-line px-5 py-2.5 lg:hidden">
          {QUESTIONS.map((q, i) => {
            const done = q.parts.filter((p) => isAnswered(p, answers[p.id])).length;
            const isDone = done === q.parts.length;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setIndex(i)}
                className={`numeral flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[13px] font-semibold transition-colors ${
                  i === index
                    ? "border-navy bg-navy text-white"
                    : isDone
                      ? "border-teal/50 bg-teal/15 text-navy"
                      : "border-line bg-white text-muted"
                }`}
                dir="ltr"
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </header>

      {/* ── body ─────────────────────────────────────────────── */}
      <main className="mx-auto grid max-w-6xl gap-8 px-5 py-8 lg:grid-cols-[224px_1fr]">
        {/* ledger rail */}
        <aside className="no-print hidden lg:block">
          <div className="sticky top-28">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="font-display text-[13px] font-semibold uppercase tracking-[0.16em] text-muted">
                الأسئلة
              </h2>
              <span className="tnum text-[12px] text-muted">
                {progress.done}/{progress.total}
              </span>
            </div>

            <ol className="overflow-hidden rounded-2xl border border-line bg-surface">
              {QUESTIONS.map((q, i) => {
                const p = progress.perQuestion[i];
                const active = i === index;
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      className={`flex w-full items-center gap-3 border-b border-line px-3.5 py-3 text-start transition-colors last:border-0 ${
                        active ? "bg-navy text-white" : "hover:bg-paper2"
                      }`}
                    >
                      <span
                        className={`numeral flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-semibold ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-paper2 text-navy"
                        }`}
                        dir="ltr"
                      >
                        {i + 1}
                      </span>
                      <span className="flex-1">
                        <span className="flex items-center justify-between">
                          <span
                            className={`text-[11px] ${active ? "text-white/75" : "text-muted"}`}
                          >
                            {p.done}/{p.total} فرع
                          </span>
                          <span
                            className={`tnum text-[11px] ${active ? "text-white/75" : "text-muted"}`}
                          >
                            {q.parts.reduce((s, x) => s + marksOf(x), 0)}
                          </span>
                        </span>
                        <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-line/70">
                          <span
                            className="block h-full rounded-full bg-teal transition-all duration-300"
                            style={{
                              width: `${(p.done / p.total) * 100}%`,
                            }}
                          />
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-4 rounded-2xl border border-line bg-paper2 p-4">
              <div className="text-[12px] text-muted">مجموع العلامات</div>
              <div className="numeral mt-1 text-[26px] font-semibold text-navy">
                {TOTAL_MARKS}
              </div>
              <div className="mt-2 text-[11px] leading-6 text-muted">
                لا يوجد مؤقّت في هذا الاختبار. تُحفظ إجاباتك تلقائياً.
              </div>
            </div>
          </div>
        </aside>

        {/* question stream */}
        <div>
          <article key={question.id} className="rise">
            <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="h-[3px] w-full bg-navy" />
              <div
                aria-hidden="true"
                className="numeral pointer-events-none absolute -top-4 left-4 select-none text-[clamp(72px,13vw,120px)] font-semibold leading-none text-paper2"
              >
                {String(index + 1).padStart(2, "0")}
              </div>

              <div className="relative p-6 sm:p-8">
                <div className="mb-3 flex items-center gap-3">
                  <span className="tnum rounded-lg bg-navy px-3 py-1.5 text-[12px] font-semibold text-white">
                    السؤال {index + 1} من {QUESTIONS.length}
                  </span>
                  <MarksChip n={qMarks} />
                </div>

                <p className="max-w-[62ch] text-[17px] leading-[2.15] text-ink">
                  <Tex>{question.stem}</Tex>
                </p>

                <div className="mt-6 grid gap-4">
                  {question.parts.map((part) => (
                    <PartView
                      key={part.id}
                      part={part}
                      answer={answers[part.id] ?? emptyAnswer(part)}
                      onChange={(a) => setAnswer(part.id, a)}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* navigation */}
            <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-[14px] font-medium text-navy transition-colors hover:border-teal hover:bg-teal/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <IconArrow className="h-4.5 w-4.5" />
                السؤال السابق
              </button>

              {index < QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setIndex((i) => Math.min(QUESTIONS.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-navy-deep"
                >
                  السؤال التالي
                  <IconArrow className="h-4.5 w-4.5" flip />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-gold px-7 py-3 text-[15px] font-semibold text-navy-deep transition-colors hover:brightness-95"
                >
                  تسليم الاختبار
                </button>
              )}
            </div>
          </article>
        </div>
      </main>

      <ContactBar />
    </div>
  );
}
