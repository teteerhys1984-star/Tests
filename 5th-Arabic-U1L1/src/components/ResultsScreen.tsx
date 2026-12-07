import { useEffect, useState } from "react";
import { ORDINALS, QUESTIONS, TYPE_LABELS, type SubPart } from "../data/quiz";
import type { GradeResult, SubResult, SubStatus } from "../lib/grading";
import { IconCheck, IconDownload, IconFish, IconLock, IconRefresh, IconX } from "./icons";

/* ───────────────────────── عناصر مشتركة (تُستخدم أيضاً في منطقة المعلم) ───────────────────────── */

export function StatusChip({ status }: { status: SubStatus }) {
  const map: Record<SubStatus, { label: string; cls: string }> = {
    full: { label: "صحيحة", cls: "bg-helper-soft text-helper-deep ring-helper/40" },
    partial: { label: "صحيحة جزئياً", cls: "bg-accent-soft text-accent-deep ring-accent/40" },
    wrong: { label: "خاطئة", cls: "bg-danger-soft text-danger ring-danger/30" },
    empty: { label: "غير مُجابة", cls: "bg-canvas text-muted ring-line" },
  };
  const m = map[status];
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ${m.cls}`}>{m.label}</span>;
}

export function SubDetailRow({ s, r }: { s: SubPart; r: SubResult }) {
  return (
    <div className="rounded-xl border border-line bg-canvas/50 p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-display text-xs font-bold text-primary">
          الفرع ({s.letter})
        </span>
        <span className="rounded-lg bg-card px-2.5 py-1 text-[11px] font-semibold text-muted ring-1 ring-line">
          {TYPE_LABELS[s.type]}
        </span>
        <StatusChip status={r.status} />
        <span
          className={`ms-auto rounded-lg px-2.5 py-1 font-display text-xs font-extrabold ${
            r.awarded >= r.max ? "bg-helper-soft text-helper-deep" : r.awarded > 0 ? "bg-accent-soft text-accent-deep" : "bg-danger-soft text-danger"
          }`}
        >
          {r.awarded} / {r.max}
        </span>
      </div>

      <p className="mb-3 text-sm font-bold leading-7 text-ink">{s.prompt}</p>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-lg border border-line bg-card p-3">
          <p className="mb-1 text-[11px] font-bold text-muted">إجابة الطالب</p>
          <p className="text-sm leading-7 text-ink">{r.studentText}</p>
        </div>
        <div className="rounded-lg border border-helper/30 bg-helper-soft/60 p-3">
          <p className="mb-1 text-[11px] font-bold text-helper-deep">الإجابة الصحيحة</p>
          <p className="text-sm leading-7 text-ink">{r.correctText}</p>
        </div>
      </div>

      {r.criteriaReport && r.criteriaReport.length > 0 && (
        <div className="mt-2.5 rounded-lg border border-line bg-card p-3">
          <p className="mb-1.5 text-[11px] font-bold text-muted">معايير التصحيح</p>
          <ul className="space-y-1">
            {r.criteriaReport.map((c) => (
              <li key={c.id} className="flex items-start gap-2 text-sm leading-6">
                {c.ok ? (
                  <IconCheck className="mt-1 shrink-0 text-sm text-helper-deep" />
                ) : (
                  <IconX className="mt-1 shrink-0 text-sm text-danger" />
                )}
                <span className={c.ok ? "text-ink" : "text-muted"}>
                  {c.label}{" "}
                  <strong className="text-xs">
                    ({c.ok ? c.points : 0}/{c.points})
                  </strong>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-2.5 rounded-lg border border-secondary/25 bg-secondary-soft/60 p-3">
        <p className="mb-1 text-[11px] font-bold text-primary">التفسير والحل</p>
        <p className="text-sm leading-7 text-ink/90">{s.explanation}</p>
        {r.note && <p className="mt-2 text-xs leading-6 text-muted">ملاحظة التصحيح: {r.note}</p>}
      </div>
    </div>
  );
}

/* ───────────────────────── حلقة النتيجة ───────────────────────── */

function ScoreRing({ percent, total, max }: { percent: number; total: number; max: number }) {
  const [offset, setOffset] = useState(351.86);
  const R = 56;
  const C = 2 * Math.PI * R;

  useEffect(() => {
    const t = setTimeout(() => setOffset(C - (C * Math.min(100, Math.max(0, percent))) / 100), 80);
    return () => clearTimeout(t);
  }, [percent, C]);

  const color = percent >= 80 ? "var(--color-helper-deep)" : percent >= 50 ? "var(--color-accent)" : "var(--color-danger)";

  return (
    <div className="score-ring relative grid size-40 place-items-center sm:size-44">
      <svg viewBox="0 0 128 128" className="absolute inset-0 -rotate-90">
        <circle cx="64" cy="64" r={R} fill="none" stroke="var(--color-line)" strokeWidth="11" />
        <circle
          className="ring-fg"
          cx="64"
          cy="64"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="text-center">
        <p className="font-display text-4xl font-extrabold leading-none text-ink">{Math.round(total)}</p>
        <p className="mt-1 text-xs font-semibold text-muted">من {max}</p>
        <p className="font-display text-sm font-bold" style={{ color }}>
          {percent}%
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── شاشة النتائج ───────────────────────── */

interface Props {
  name: string;
  result: GradeResult;
  onDownload: () => void;
  onNewAttempt: () => void;
  onTeacher: () => void;
}

export function ResultsScreen({ name, result, onDownload, onNewAttempt, onTeacher }: Props) {
  const [open, setOpen] = useState<number>(0);

  const message =
    result.percent >= 90
      ? "أداء ممتاز يلمع كالسمكة الذهبية! أحسنت."
      : result.percent >= 75
        ? "عمل رائع! خطوة صغيرة تفصلك عن القمة."
        : result.percent >= 50
          ? "جهد جيد، وبالتعاون والمثابرة — كما تعلمنا القصة — ستصل إلى ما تريد."
          : "لا بأس! تذكّر درس السمكة الذهبية: النجاح ثمرة الصبر والعمل، وحاول من جديد.";

  const chips = [
    { label: "صحيحة بالكامل", n: result.counts.full, cls: "bg-helper-soft text-helper-deep" },
    { label: "صحيحة جزئياً", n: result.counts.partial, cls: "bg-accent-soft text-accent-deep" },
    { label: "خاطئة", n: result.counts.wrong, cls: "bg-danger-soft text-danger" },
    { label: "غير مُجابة", n: result.counts.empty, cls: "bg-canvas text-muted ring-1 ring-line" },
  ];

  return (
    <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 pt-8 sm:px-6">
      {/* بطاقة النتيجة */}
      <section className="anim-rise mb-6 overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-line">
        <div className="h-2 bg-accent" />
        <div className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
          <ScoreRing percent={result.percent} total={result.total} max={result.max} />
          <div className="flex-1 text-center sm:text-start">
            <p className="mb-1 flex items-center justify-center gap-2 text-sm font-bold text-secondary sm:justify-start">
              <IconFish className="text-xl" />
              نتيجة اختبار السمكة الذهبية
            </p>
            <h1 className="mb-2 font-display text-3xl font-extrabold text-primary">{name}</h1>
            <p className="mb-4 text-sm leading-7 text-muted">{message}</p>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              {chips.map((c) => (
                <span key={c.label} className={`rounded-full px-3 py-1.5 text-xs font-bold ${c.cls}`}>
                  {c.label}: <span className="font-display">{c.n}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-line bg-canvas/60 px-6 py-4 sm:px-8">
          <button
            onClick={onDownload}
            className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-accent-deep"
          >
            <IconDownload className="text-base" />
            تنزيل تقرير النتيجة (TXT)
          </button>
          <button
            onClick={onNewAttempt}
            className="flex items-center gap-2 rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-bold text-ink transition hover:border-secondary/50 hover:text-primary"
          >
            <IconRefresh className="text-base" />
            محاولة جديدة
          </button>
          <button
            onClick={onTeacher}
            className="ms-auto flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-muted transition hover:text-primary"
          >
            <IconLock className="text-sm" />
            منطقة المعلم
          </button>
        </div>
      </section>

      {/* تفاصيل الأسئلة */}
      <h2 className="anim-rise anim-rise-1 mb-3 font-display text-xl font-extrabold text-ink">
        تفصيل الإجابات والحلول
      </h2>
      <div className="space-y-3 pb-4">
        {QUESTIONS.map((q, qi) => {
          const awarded = q.subParts.reduce((s, p) => s + (result.subs[p.id]?.awarded ?? 0), 0);
          const qMax = q.subParts.reduce((s, p) => s + p.points, 0);
          const full = awarded >= qMax;
          const zero = awarded === 0;
          const isOpen = open === qi;
          return (
            <div key={q.id} className="anim-rise overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-line">
              <button
                onClick={() => setOpen(isOpen ? -1 : qi)}
                className="flex w-full items-center gap-3 p-4 text-start transition hover:bg-canvas/60 sm:p-5"
                aria-expanded={isOpen}
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary font-display text-sm font-extrabold text-white">
                  {qi + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-base font-bold text-ink">
                    السؤال {ORDINALS[qi]}: {q.title}
                  </span>
                  <span className="block text-[11px] text-muted">{q.axis}</span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-3 py-1.5 font-display text-sm font-extrabold ${
                    full
                      ? "bg-helper-soft text-helper-deep"
                      : zero
                        ? "bg-danger-soft text-danger"
                        : "bg-accent-soft text-accent-deep"
                  }`}
                >
                  {awarded} / {qMax}
                </span>
                <IconChevronToggle open={isOpen} />
              </button>
              {isOpen && (
                <div className="anim-rise space-y-3 border-t border-line bg-canvas/40 p-4 sm:p-5">
                  {q.subParts.map((s) => (
                    <SubDetailRow key={s.id} s={s} r={result.subs[s.id]} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}

function IconChevronToggle({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1.2em"
      height="1.2em"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
