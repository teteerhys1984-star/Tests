import { useMemo, useState } from "react";
import type { AnswerMap, ExamSummary, PartStatus } from "../lib/types";
import { QUESTIONS } from "../data/questions";
import { fmtScore } from "../lib/grading";
import { buildReportText, downloadTextFile, safeFileName } from "../lib/report";
import MathText from "../components/MathText";
import { PART_LABELS } from "../components/PartWidgets";
import {
  IconCheck,
  IconX,
  IconMinus,
  IconTarget,
  IconDownload,
  IconRefresh,
  IconChevronDown,
  IconSpeaker,
  IconSpeakerOff,
  LogoMark,
  IconUser,
} from "../components/icons";

const STATUS_META: Record<PartStatus, { label: string; cls: string; icon: React.ReactNode }> = {
  correct: { label: "إجابة صحيحة", cls: "bg-teal-soft text-teal-deep", icon: <IconCheck size={12} /> },
  partial: { label: "علامة جزئية", cls: "bg-accent-soft text-accent-deep", icon: <IconTarget size={12} /> },
  wrong: { label: "إجابة خاطئة", cls: "bg-wrong-soft text-wrong", icon: <IconX size={12} /> },
  blank: { label: "غير مجابة", cls: "bg-canvas-2 text-muted", icon: <IconMinus size={12} /> },
};

export default function ResultsScreen({
  name,
  answers,
  summary,
  onRetry,
  muted,
  onToggleMute,
}: {
  name: string;
  answers: AnswerMap;
  summary: ExamSummary;
  onRetry: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const allOpen = open.size === QUESTIONS.length;

  const toggle = (id: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAll = () =>
    setOpen(allOpen ? new Set() : new Set(QUESTIONS.map((q) => q.id)));

  const download = () =>
    downloadTextFile(
      `تقرير-اختبار-الجبر-${safeFileName(name)}.txt`,
      buildReportText(name, summary)
    );

  const ring = useMemo(() => {
    const r = 52;
    const c = 2 * Math.PI * r;
    return { c, off: c - (summary.percent / 100) * c, r };
  }, [summary.percent]);

  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <LogoMark size={32} />
            <div className="leading-tight">
              <p className="font-display text-[13.5px] font-bold text-ink">نتيجة الاختبار</p>
              <p className="text-[11px] text-muted">اختبار الجبر — الصف الثامن</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex max-w-40 items-center gap-1.5 rounded-lg bg-canvas-2 px-3 py-1.5 text-[12.5px] font-semibold text-ink">
              <IconUser size={13} className="shrink-0 text-secondary" />
              <span className="truncate">{name}</span>
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
              className="rounded-lg border border-line bg-card p-2 text-muted transition-colors hover:border-primary hover:text-primary"
            >
              {muted ? <IconSpeakerOff size={16} /> : <IconSpeaker size={16} />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-5 sm:px-6">
        {/* ملخص النتيجة */}
        <section className="anim-rise rounded-2xl border border-line bg-card p-6 shadow-(--shadow-card) sm:p-7">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
            {/* حلقة النسبة */}
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r={ring.r} fill="none" stroke="var(--color-canvas-2)" strokeWidth="10" />
                <circle
                  cx="60"
                  cy="60"
                  r={ring.r}
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ring.c}
                  strokeDashoffset={ring.off}
                  style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(0.22,0.9,0.35,1)" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span dir="ltr" className="font-display text-2xl font-extrabold text-ink">
                  {summary.percent}%
                </span>
                <span className="text-[10.5px] text-muted">النسبة المئوية</span>
              </div>
            </div>

            <div className="flex-1 text-center sm:text-start">
              <p className="text-[13px] font-semibold text-muted">الطالب</p>
              <h1 className="font-display text-xl font-bold text-ink sm:text-2xl">{name}</h1>
              <p className="mt-3 font-display text-3xl font-extrabold text-primary sm:text-4xl">
                {fmtScore(summary.total)}
                <span className="text-lg font-semibold text-muted"> / {summary.max}</span>
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="flex items-center gap-1.5 rounded-lg bg-teal-soft px-3 py-1.5 text-[12.5px] font-bold text-teal-deep">
                  <IconCheck size={13} /> {summary.correct} صحيحة
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-wrong-soft px-3 py-1.5 text-[12.5px] font-bold text-wrong">
                  <IconX size={13} /> {summary.wrong} خاطئة
                </span>
                <span className="flex items-center gap-1.5 rounded-lg bg-canvas-2 px-3 py-1.5 text-[12.5px] font-bold text-muted">
                  <IconMinus size={13} /> {summary.blank} غير مجابة
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-line pt-5 sm:flex-row">
            <button
              type="button"
              onClick={download}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-[14px] font-bold text-white shadow-(--shadow-card) transition-all hover:bg-primary-deep active:scale-[0.985]"
            >
              <IconDownload size={16} />
              تنزيل التقرير الكامل (TXT)
            </button>
            <button
              type="button"
              onClick={onRetry}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-5 py-3 text-[14px] font-bold text-ink transition-colors hover:border-secondary hover:bg-canvas-2"
            >
              <IconRefresh size={16} />
              محاولة جديدة
            </button>
          </div>
        </section>

        {/* تفاصيل الأسئلة */}
        <div className="mt-5 mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">التصحيح التفصيلي والحلول</h2>
          <button
            type="button"
            onClick={toggleAll}
            className="rounded-lg border border-line bg-card px-3 py-1.5 text-[12px] font-semibold text-muted transition-colors hover:border-primary hover:text-primary"
          >
            {allOpen ? "طيّ الكل" : "توسيع الكل"}
          </button>
        </div>

        <div className="space-y-3">
          {QUESTIONS.map((q, qi) => {
            const qg = summary.questions[qi];
            const isOpen = open.has(q.id);
            return (
              <section
                key={q.id}
                className="anim-rise overflow-hidden rounded-2xl border border-line bg-card shadow-(--shadow-card)"
                style={{ animationDelay: `${qi * 0.04}s` }}
              >
                <button
                  type="button"
                  onClick={() => toggle(q.id)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-start transition-colors hover:bg-canvas/70"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft font-display text-[15px] font-bold text-primary">
                      {q.id}
                    </span>
                    <div>
                      <p className="font-display text-[15px] font-bold text-ink">السؤال {q.id}</p>
                      <p className="text-[11.5px] text-muted">{q.parts.length} فقرات</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-lg px-3 py-1.5 font-display text-[13.5px] font-bold ${
                        qg.earned >= qg.max - 1e-9
                          ? "bg-teal-soft text-teal-deep"
                          : qg.earned > 0
                            ? "bg-accent-soft text-accent-deep"
                            : "bg-canvas-2 text-muted"
                      }`}
                      dir="ltr"
                    >
                      {fmtScore(qg.earned)} / {qg.max}
                    </span>
                    <IconChevronDown
                      size={17}
                      className={`text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="anim-pop space-y-4 border-t border-line bg-canvas/50 px-5 py-4">
                    {qg.parts.map((r, pi) => {
                      const part = q.parts[pi];
                      const meta = STATUS_META[r.status];
                      const rawAns = answers[r.partId];
                      const ordAns = rawAns && rawAns.kind === "ordering" ? rawAns : null;
                      return (
                        <article key={r.partId} className="rounded-xl border border-line bg-card p-4">
                          <header className="mb-2.5 flex flex-wrap items-center gap-2">
                            <span className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-bold ${meta.cls}`}>
                              {meta.icon}
                              {meta.label}
                            </span>
                            <span className="text-[12.5px] font-bold text-ink">الفقرة {PART_LABELS[pi]}</span>
                            <span className="text-[11px] text-muted">{part.skill}</span>
                            <span className="mr-auto rounded-lg bg-canvas-2 px-2.5 py-1 text-[11px] font-bold text-muted" dir="ltr">
                              {fmtScore(r.earned)} / {r.max}
                            </span>
                          </header>

                          <MathText
                            block
                            text={part.prompt}
                            className="mb-3 border-b border-line pb-3 text-[14.5px] font-medium leading-loose text-ink"
                          />

                          <div className="mb-3 grid gap-2 sm:grid-cols-2">
                            <div className="rounded-lg bg-canvas-2/70 p-3">
                              <p className="mb-1 text-[11px] font-bold text-muted">إجابتك</p>
                              {part.type === "ordering" ? (
                                <OrderedList
                                  steps={part.steps}
                                  order={ordAns ? ordAns.order : part.shuffled.slice()}
                                  touched={ordAns ? ordAns.touched : false}
                                />
                              ) : (
                                <MathText
                                  text={r.studentTex ?? r.studentPlain}
                                  className="text-[14px] font-semibold text-ink"
                                />
                              )}
                            </div>
                            <div className="rounded-lg bg-teal-soft/70 p-3">
                              <p className="mb-1 text-[11px] font-bold text-teal-deep">الإجابة الصحيحة</p>
                              {part.type === "ordering" ? (
                                <OrderedList steps={part.steps} order={part.steps.map((_, i) => i)} touched />
                              ) : (
                                <MathText text={r.correctTex} className="text-[14px] font-semibold text-ink" />
                              )}
                            </div>
                          </div>

                          <div className="mb-3">
                            <p className="mb-1.5 text-[11.5px] font-bold text-primary">الحل المفصل</p>
                            <ol className="space-y-1.5">
                              {part.solution.map((st, si) => (
                                <li key={si} className="flex gap-2 text-[13.5px] leading-relaxed text-ink">
                                  <span dir="ltr" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-primary-soft text-[11px] font-bold text-primary">
                                    {si + 1}
                                  </span>
                                  <MathText text={st} className="leading-loose" />
                                </li>
                              ))}
                            </ol>
                          </div>

                          <div className="rounded-lg border-r-4 border-accent bg-accent-soft/60 p-3">
                            <p className="text-[11px] font-bold text-accent-deep">القاعدة المستخدمة</p>
                            <MathText text={part.rule} className="text-[13px] leading-relaxed text-ink" />
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function OrderedList({
  steps,
  order,
  touched,
}: {
  steps: string[];
  order: number[];
  touched: boolean;
}) {
  if (!touched) return <p className="text-[13px] text-muted">(لم تُرتَّب الخطوات)</p>;
  return (
    <ol className="space-y-1">
      {order.map((s, i) => (
        <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink">
          <span dir="ltr" className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded bg-line text-[10px] font-bold text-muted">
            {i + 1}
          </span>
          <MathText text={steps[s]} />
        </li>
      ))}
    </ol>
  );
}
