import { useMemo, useState } from "react";
import { QUIZ_META, READING_PASSAGE } from "../data/questions";
import type { Question, SubQuestion } from "../data/questions";
import { isQuestionAnswered, QUESTIONS } from "../lib/grading";
import { ACCENTS } from "./accents";
import {
  IconBook,
  IconCheck,
  IconMuted,
  IconSpeaker,
  IconArrowNext,
  IconArrowBack,
  IconClipboard,
} from "./icons";

interface Props {
  studentName: string;
  answers: Record<string, string>;
  current: number;
  muted: boolean;
  onAnswer: (subId: string, value: string) => void;
  onNavigate: (index: number) => void;
  onSubmit: () => void;
  onToggleMute: () => void;
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function OptionList({
  sub,
  value,
  onPick,
}: {
  sub: SubQuestion;
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div dir="ltr" className="en mt-3 grid gap-2">
      {(sub.options ?? []).map((opt, i) => {
        const selected = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onPick(opt)}
            aria-pressed={selected}
            className={`group flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[15px] font-semibold transition ${
              selected
                ? "border-primary bg-primary/10 text-deep shadow-soft"
                : "border-line bg-card text-ink hover:border-lilac hover:bg-bg2/60"
            }`}
          >
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold transition ${
                selected ? "bg-primary text-white" : "bg-bg2 text-soft group-hover:bg-lilac/40"
              }`}
            >
              {selected ? <IconCheck className="h-3.5 w-3.5" /> : LETTERS[i]}
            </span>
            <span>{opt}</span>
          </button>
        );
      })}
    </div>
  );
}

function ClassifyRow({
  sub,
  value,
  onPick,
}: {
  sub: SubQuestion;
  value: string;
  onPick: (v: string) => void;
}) {
  return (
    <div dir="ltr" className="en mt-2 flex flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-1.5 rounded-lg bg-bg2 px-3 py-1.5 text-[15px] font-extrabold text-ink">
        {sub.prompt}
      </span>
      {(sub.options ?? []).map((opt) => {
        const selected = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onPick(opt)}
            aria-pressed={selected}
            className={`rounded-xl border px-4 py-1.5 text-sm font-bold transition ${
              selected
                ? "border-teal bg-teal/25 text-[#2c6f66] shadow-soft"
                : "border-line bg-card text-soft hover:border-teal/60 hover:text-ink"
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function SubBlock({
  sub,
  index,
  value,
  onAnswer,
}: {
  sub: SubQuestion;
  index: number;
  value: string;
  onAnswer: (v: string) => void;
}) {
  const letter = String.fromCharCode(97 + index);

  if (sub.kind === "text") {
    return (
      <div className="rounded-xl border border-line bg-bg/60 p-3.5 transition hover:border-lilac/70">
        <div className="flex flex-wrap items-center gap-2">
          <span className="en grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lilac/40 text-xs font-extrabold text-deep">
            {letter}
          </span>
          <p dir="ltr" className="en flex-1 text-[15px] font-semibold leading-relaxed text-ink">
            {sub.prompt}
          </p>
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onAnswer(e.target.value)}
          placeholder="Write here…"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="en-input mt-2.5 w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-[15px] font-semibold text-ink outline-none transition placeholder:text-soft/50 focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-bg/60 p-3.5 transition hover:border-lilac/70">
      <div className="flex flex-wrap items-center gap-2">
        <span className="en grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lilac/40 text-xs font-extrabold text-deep">
          {letter}
        </span>
        <p dir="ltr" className="en flex-1 text-[15px] font-semibold leading-relaxed text-ink">
          {sub.prompt}
        </p>
      </div>
      {sub.kind === "mcq" ? (
        <OptionList sub={sub} value={value} onPick={onAnswer} />
      ) : (
        <ClassifyRow sub={sub} value={value} onPick={onAnswer} />
      )}
    </div>
  );
}

export function QuizScreen({
  studentName,
  answers,
  current,
  muted,
  onAnswer,
  onNavigate,
  onSubmit,
  onToggleMute,
}: Props) {
  const question: Question = QUESTIONS[current];
  const accent = ACCENTS[question.accent];
  const [reviewOpen, setReviewOpen] = useState(false);

  const totalSubs = useMemo(() => QUESTIONS.reduce((s, q) => s + q.subs.length, 0), []);
  const answeredSubs = useMemo(
    () =>
      QUESTIONS.reduce(
        (s, q) => s + q.subs.filter((sub) => (answers[sub.id] ?? "").trim() !== "").length,
        0
      ),
    [answers]
  );
  const answeredQuestions = QUESTIONS.filter((q) => isQuestionAnswered(q, answers)).length;
  const qPoints = question.subs.reduce((s, sub) => s + sub.points, 0);
  const progressPct = Math.round((answeredSubs / totalSubs) * 100);

  const go = (i: number) => {
    onNavigate(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openReview = () => setReviewOpen(true);

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pb-4 pt-4">
      {/* ── الشريط العلوي ── */}
      <header className="no-print sticky top-0 z-30 -mx-4 mb-4 border-b border-line/70 bg-bg/85 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-extrabold text-ink">
              {QUIZ_META.model}
              <span className="mx-1.5 text-line">|</span>
              <span className="font-bold text-soft">{studentName}</span>
            </p>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-1.5 w-28 overflow-hidden rounded-full bg-bg2 sm:w-40">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="en text-[11px] font-extrabold text-soft" dir="ltr">
                {answeredSubs}/{totalSubs}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={onToggleMute}
              className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-card text-soft transition hover:border-lilac hover:text-deep"
              title={muted ? "تفعيل الصوت" : "كتم الصوت"}
            >
              {muted ? <IconMuted className="h-4.5 w-4.5" /> : <IconSpeaker className="h-4.5 w-4.5" />}
            </button>
            <button
              onClick={openReview}
              className="rounded-xl bg-primary px-4 py-2 text-[13px] font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-deep hover:shadow-lift active:translate-y-0"
            >
              تسليم الاختبار
            </button>
          </div>
        </div>
        {/* تنقل الأسئلة */}
        <nav className="scroll-soft -mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-1" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((q, i) => {
            const done = isQuestionAnswered(q, answers);
            const isCur = i === current;
            return (
              <button
                key={q.id}
                onClick={() => go(i)}
                aria-current={isCur ? "step" : undefined}
                title={`السؤال ${i + 1}`}
                className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border text-xs font-extrabold transition ${
                  isCur
                    ? "border-primary bg-primary text-white shadow-soft"
                    : done
                      ? "border-lilac bg-lilac/40 text-deep hover:bg-lilac/60"
                      : "border-line bg-card text-soft hover:border-lilac hover:text-deep"
                }`}
              >
                {i + 1}
                {done && !isCur && (
                  <span className="absolute -bottom-0.5 -left-0.5 grid h-3.5 w-3.5 place-items-center rounded-full bg-teal text-white ring-2 ring-bg">
                    <IconCheck className="h-2 w-2" />
                  </span>
                )}
              </button>
            );
          })}
          <span className="ms-2 self-center whitespace-nowrap text-[11px] font-bold text-soft">
            {answeredQuestions}/10 أسئلة مكتملة
          </span>
        </nav>
      </header>

      {/* ── بطاقة السؤال ── */}
      <main key={question.id} className="anim-fade-up">
        <article className="overflow-hidden rounded-3xl border border-line bg-card shadow-soft">
          <div className={`h-1.5 w-full ${accent.top}`} />
          <div className="p-5 sm:p-7">
            {/* رأس السؤال */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-lg font-extrabold shadow-soft ${accent.badge}`}
                >
                  {current + 1}
                </span>
                <div>
                  <span
                    dir="ltr"
                    className={`en inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${accent.chip}`}
                  >
                    Question {current + 1} · {question.skillEn}
                  </span>
                  <h2 className="mt-1 text-xl font-extrabold text-ink">{question.titleAr}</h2>
                </div>
              </div>
              <span className="rounded-full bg-bg2 px-3 py-1 text-xs font-extrabold text-soft">
                {qPoints} علامة
              </span>
            </div>

            {/* التعليمات */}
            <div className="mt-4 rounded-2xl border border-line bg-bg/70 px-4 py-3">
              <p dir="ltr" className="en text-sm font-bold text-ink">
                {question.instruction}
              </p>
              <p className="mt-1 text-[13px] font-medium text-soft">{question.instructionAr}</p>
            </div>

            {/* نص القراءة للسؤال الخامس */}
            {question.id === "q5" && (
              <div dir="ltr" className="en mt-4 rounded-2xl border border-primary/25 bg-primary/5 p-4 sm:p-5">
                <p className="mb-2 flex items-center gap-2 text-sm font-extrabold text-deep">
                  <IconBook className="h-4.5 w-4.5" />
                  {READING_PASSAGE.title}
                </p>
                {READING_PASSAGE.paragraphs.map((p, i) => (
                  <p key={i} className="mt-2 text-[15px] font-semibold leading-relaxed text-ink">
                    {p}
                  </p>
                ))}
              </div>
            )}

            {/* المفردات: شبكة 12 فرعاً */}
            {question.id === "q1" ? (
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {question.subs.map((sub, i) => (
                  <div
                    key={sub.id}
                    className="flex items-center gap-2.5 rounded-xl border border-line bg-bg/60 px-3 py-2.5 transition hover:border-lilac/70"
                  >
                    <span className="en grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lilac/40 text-xs font-extrabold text-deep">
                      {i + 1}
                    </span>
                    <span className="w-24 shrink-0 text-[15px] font-extrabold text-ink sm:w-28">
                      {sub.arabic}
                    </span>
                    <input
                      type="text"
                      value={answers[sub.id] ?? ""}
                      onChange={(e) => onAnswer(sub.id, e.target.value)}
                      placeholder="English…"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      className="en-input min-w-0 flex-1 rounded-lg border border-line bg-card px-2.5 py-1.5 text-sm font-semibold text-ink outline-none transition placeholder:text-soft/50 focus:border-primary focus:ring-2 focus:ring-primary/15"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 grid gap-2.5">
                {question.subs.map((sub, i) => (
                  <SubBlock
                    key={sub.id}
                    sub={sub}
                    index={i}
                    value={answers[sub.id] ?? ""}
                    onAnswer={(v) => onAnswer(sub.id, v)}
                  />
                ))}
              </div>
            )}
          </div>
        </article>

        {/* ── تنقل سفلي ── */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            onClick={() => go(Math.max(0, current - 1))}
            disabled={current === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2.5 text-sm font-extrabold text-soft transition enabled:hover:border-lilac enabled:hover:text-deep disabled:opacity-40"
          >
            <IconArrowBack className="h-4 w-4" />
            السابق
          </button>

          {current < QUESTIONS.length - 1 ? (
            <button
              onClick={() => go(Math.min(QUESTIONS.length - 1, current + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-deep px-5 py-2.5 text-sm font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-primary hover:shadow-lift"
            >
              التالي
              <IconArrowNext className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={openReview}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-base font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-deep hover:shadow-lift active:translate-y-0"
            >
              <IconClipboard className="h-5 w-5" />
              تسليم الاختبار
            </button>
          )}
        </div>

        <p className="mt-3 pb-2 text-center text-[11px] leading-relaxed text-soft">
          إجاباتك تُحفظ تلقائياً بعد كل تغيير — يمكنك إغلاق الصفحة والعودة لاحقاً دون فقدان شيء.
        </p>
      </main>

      {reviewOpen && (
        <div className="no-print fixed inset-0 z-50 grid place-items-center bg-[#241a32]/55 p-3 sm:p-6" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-line bg-card p-5 shadow-lift sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="review-title" className="text-xl font-extrabold text-ink">مراجعة الإجابات قبل التسليم</h2>
                <p className="mt-1 text-sm text-soft">راجعي الفروع غير المجابة أو عودي إلى أي سؤال لتعديل إجابتك.</p>
                <p className="mt-2 text-xs font-extrabold text-deep">{answeredSubs} / {totalSubs} فروع تمت الإجابة عنها</p>
              </div>
              <button type="button" onClick={() => setReviewOpen(false)} className="rounded-lg border border-line px-3 py-1.5 text-sm font-bold text-soft hover:text-deep">متابعة الحل</button>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {QUESTIONS.map((q, i) => {
                const filled = q.subs.filter((sub) => (answers[sub.id] ?? "").trim() !== "").length;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => { go(i); setReviewOpen(false); }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-bg/60 px-3.5 py-3 text-left transition hover:border-lilac hover:bg-lilac/10"
                  >
                    <span><span className="font-extrabold text-ink">السؤال {i + 1}</span><span className="ms-2 text-xs text-soft">{q.skillEn}</span></span>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ${filled === q.subs.length ? "bg-teal/20 text-[#2c6f66]" : "bg-sun/30 text-[#7c601a]"}`}>
                      {filled}/{q.subs.length} مجاب
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-5 flex flex-col-reverse justify-end gap-2 sm:flex-row">
              <button type="button" onClick={() => setReviewOpen(false)} className="rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-extrabold text-soft hover:text-deep">العودة للاختبار</button>
              <button type="button" onClick={onSubmit} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-extrabold text-white shadow-soft hover:bg-deep">تسليم نهائي</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
