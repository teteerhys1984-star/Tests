import { useEffect, useState } from "react";
import { OPTION_LETTERS, ORDINALS, QUESTIONS, QUIZ_META, TYPE_LABELS, type SubPart } from "../data/quiz";
import type { AnswerValue } from "../lib/grading";
import { isSubAnswered } from "../lib/grading";
import type { StoredAttempt } from "../lib/storage";
import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconChevronBack,
  IconChevronNext,
  IconFish,
  IconInfo,
  IconVolume,
  IconVolumeOff,
} from "./icons";

interface Props {
  attempt: StoredAttempt;
  muted: boolean;
  onToggleMute: () => void;
  onAnswer: (subId: string, value: AnswerValue, touch?: boolean) => void;
  onNavigate: (index: number) => void;
  /** يفتح شاشة مراجعة الإجابات قبل التسليم (لا تسليم مباشر من هنا). */
  onReview: () => void;
  onExit: () => void;
}

export function TestScreen({ attempt, muted, onToggleMute, onAnswer, onNavigate, onReview, onExit }: Props) {
  const [current, setCurrent] = useState(attempt.current);
  const q = QUESTIONS[current];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    onNavigate(current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const answeredCount = QUESTIONS.filter((qq) =>
    qq.subParts.every((s) => isSubAnswered(s, attempt.answers[s.id], attempt.touched))
  ).length;
  const progress = (answeredCount / QUESTIONS.length) * 100;

  const go = (dir: 1 | -1) => setCurrent((c) => Math.min(QUESTIONS.length - 1, Math.max(0, c + dir)));

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* الشريط العلوي */}
      <header className="sticky top-0 z-40 border-b border-line bg-card/92 shadow-[0_1px_0_rgba(232,230,239,0.9)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <button onClick={onExit} className="flex items-center gap-2.5 text-start" title="العودة لصفحة البداية (يُحفظ تقدمك)">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-2xl shadow-card">
              <IconFish />
            </span>
            <span className="hidden sm:block">
              <span className="block font-display text-sm font-bold leading-tight text-primary">
                اختبار السمكة الذهبية
              </span>
              <span className="block text-[11px] leading-tight text-muted">
                {QUIZ_META.grade} · {QUIZ_META.unit}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-1.5 rounded-full bg-helper-soft px-3 py-1.5 text-[11px] font-semibold text-helper-deep md:flex">
              <IconCheck className="anim-pulse-soft text-sm" />
              يُحفَظ تلقائياً
            </span>
            <span className="rounded-full bg-secondary-soft px-3 py-1.5 text-xs font-bold text-primary">
              {attempt.studentName}
            </span>
            <button
              onClick={onToggleMute}
              className="grid size-9 place-items-center rounded-full border border-line bg-card text-muted transition hover:border-secondary/50 hover:text-primary"
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              title={muted ? "تشغيل الصوت" : "كتم الصوت"}
            >
              {muted ? <IconVolumeOff className="text-lg" /> : <IconVolume className="text-lg" />}
            </button>
          </div>
        </div>
        {/* شريط التقدم */}
        <div className="h-1 w-full bg-line">
          <div
            className="h-full bg-accent transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pb-40 pt-6 sm:px-6">
        {/* تنقل الأسئلة */}
        <nav className="mb-5 flex items-center justify-center gap-1.5 sm:gap-2" aria-label="التنقل بين الأسئلة">
          {QUESTIONS.map((qq, i) => {
            const answered = qq.subParts.every((s) => isSubAnswered(s, attempt.answers[s.id], attempt.touched));
            const isCurrent = i === current;
            return (
              <button
                key={qq.id}
                onClick={() => setCurrent(i)}
                className={`grid size-9 place-items-center rounded-xl text-sm font-bold transition-all sm:size-10 ${
                  isCurrent
                    ? "scale-110 bg-primary text-white shadow-pop"
                    : answered
                      ? "bg-helper-soft text-helper-deep ring-1 ring-helper/40 hover:bg-helper hover:text-white"
                      : "bg-card text-muted ring-1 ring-line hover:ring-secondary/50 hover:text-primary"
                }`}
                aria-label={`السؤال ${ORDINALS[i]}${answered ? " (مُجاب)" : ""}`}
                title={`السؤال ${ORDINALS[i]}`}
              >
                {i + 1}
              </button>
            );
          })}
        </nav>

        {/* بطاقة السؤال */}
        <div key={q.id} className="anim-rise">
          <div className="rounded-2xl bg-card p-5 shadow-card ring-1 ring-line sm:p-7">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary px-3.5 py-1.5 font-display text-xs font-bold text-white">
                السؤال {ORDINALS[current]} · {current + 1} من {QUESTIONS.length}
              </span>
              <span className="rounded-full bg-secondary-soft px-3 py-1.5 text-xs font-bold text-primary">
                المحور: {q.axis}
              </span>
            </div>

            <h2 className="mb-1 font-display text-2xl font-extrabold text-ink sm:text-[1.7rem]">{q.title}</h2>
            {q.intro && (
              <p className="mb-5 flex items-start gap-2 rounded-xl bg-canvas px-4 py-3 text-sm leading-7 text-muted ring-1 ring-line">
                <IconInfo className="mt-1 shrink-0 text-base text-secondary" />
                <span>{q.intro}</span>
              </p>
            )}

            <div className="space-y-5">
              {q.subParts.map((s) => (
                <SubPartCard
                  key={s.id}
                  s={s}
                  value={attempt.answers[s.id]}
                  touched={attempt.touched}
                  onChange={(v, touch) => onAnswer(s.id, v, touch)}
                />
              ))}
            </div>
          </div>

          {/* أزرار التنقل */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              onClick={() => go(-1)}
              disabled={current === 0}
              className="flex items-center gap-1.5 rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-bold text-ink transition enabled:hover:border-secondary/50 enabled:hover:text-primary disabled:opacity-40"
            >
              <IconChevronBack className="text-base" />
              السابق
            </button>
            {current < QUESTIONS.length - 1 ? (
              <button
                onClick={() => go(1)}
                className="flex items-center gap-1.5 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-primary-deep"
              >
                التالي
                <IconChevronNext className="text-base" />
              </button>
            ) : (
              <span className="text-xs text-muted">هذا آخر سؤال — يمكنك مراجعة إجاباتك ثم التسليم من الشريط السفلي</span>
            )}
          </div>
        </div>
      </main>

      {/* شريط التسليم الثابت */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-muted">
              أجبت عن <span className="font-display text-sm font-extrabold text-primary">{answeredCount}</span> من{" "}
              {QUESTIONS.length} أسئلة
            </p>
            <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-line sm:w-40">
              <div className="h-full rounded-full bg-helper transition-all duration-700" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <button
            onClick={onReview}
            className="shrink-0 rounded-xl bg-accent px-6 py-3 font-display text-base font-extrabold text-white shadow-pop transition hover:-translate-y-0.5 hover:bg-accent-deep active:translate-y-0 sm:px-8 sm:text-lg"
          >
            مراجعة الإجابات قبل التسليم
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── بطاقة فرع ───────────────────────── */

function SubPartCard({
  s,
  value,
  touched,
  onChange,
}: {
  s: SubPart;
  value: AnswerValue | undefined;
  touched: Record<string, boolean>;
  onChange: (v: AnswerValue, touch?: boolean) => void;
}) {
  const answered = isSubAnswered(s, value ?? null, touched);

  return (
    <section className="rounded-xl border border-line bg-canvas/60 p-4 transition hover:border-secondary/40 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-primary/10 px-2.5 py-1 font-display text-xs font-bold text-primary">
          الفرع ({s.letter})
        </span>
        <span className="rounded-lg bg-card px-2.5 py-1 text-[11px] font-semibold text-muted ring-1 ring-line">
          {TYPE_LABELS[s.type]}
        </span>
        {answered && (
          <span className="ms-auto flex items-center gap-1 rounded-full bg-helper-soft px-2.5 py-1 text-[11px] font-bold text-helper-deep">
            <IconCheck className="text-xs" /> تمت الإجابة
          </span>
        )}
      </div>

      <p className="mb-4 text-[15px] font-bold leading-8 text-ink">{s.prompt}</p>

      {s.type === "mcq" && (
        <div className="space-y-2.5" role="radiogroup" aria-label={s.prompt}>
          {s.options?.map((opt, i) => {
            const selected = value === i;
            return (
              <button
                key={i}
                role="radio"
                aria-checked={selected}
                onClick={() => onChange(i)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-start transition-all sm:p-4 ${
                  selected
                    ? "border-primary bg-primary/[0.06] shadow-card"
                    : "border-line bg-card hover:-translate-y-0.5 hover:border-secondary/50 hover:shadow-card"
                }`}
              >
                <span
                  className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border text-xs font-extrabold transition ${
                    selected ? "border-accent bg-accent text-white" : "border-line bg-canvas text-muted"
                  }`}
                >
                  {OPTION_LETTERS[i]}
                </span>
                <span className={`text-sm leading-7 ${selected ? "font-semibold text-ink" : "text-ink/85"}`}>{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {s.type === "match" && (
        <div className="space-y-3">
          {s.left?.map((term, i) => {
            const arr = Array.isArray(value) ? (value as number[]) : [];
            const sel = typeof arr[i] === "number" ? (arr[i] as number) : -1;
            return (
              <div key={i} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                <span className="inline-flex w-fit min-w-24 justify-center rounded-lg bg-primary px-4 py-2 font-display text-sm font-bold text-white shadow-card">
                  {term}
                </span>
                <div className="relative flex-1">
                  <select
                    value={sel}
                    onChange={(e) => {
                      const next = (s.left ?? []).map((_, j) => (j === i ? Number(e.target.value) : (arr[j] ?? -1)));
                      onChange(next, true);
                    }}
                    className={`w-full appearance-none rounded-xl border bg-card px-4 py-2.5 pe-9 text-sm transition focus:outline-none focus:ring-2 focus:ring-accent/50 ${
                      sel >= 0 ? "border-primary/40 text-ink" : "border-line text-muted"
                    }`}
                  >
                    <option value={-1}>اختر المعنى الصحيح…</option>
                    {s.right?.map((r, j) => (
                      <option key={j} value={j}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <IconChevronNext className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 rotate-90 text-muted" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {s.type === "order" && (
        <div className="space-y-2.5">
          {(Array.isArray(value) ? (value as number[]) : []).map((itemIdx, pos) => {
            const seq = value as number[];
            return (
              <div
                key={pos}
                className="flex items-center gap-3 rounded-xl border border-line bg-card p-3 transition hover:border-secondary/40 sm:p-3.5"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary-soft font-display text-sm font-extrabold text-primary">
                  {pos + 1}
                </span>
                <p className="flex-1 text-sm font-semibold leading-7 text-ink">{s.items?.[itemIdx]}</p>
                <div className="flex shrink-0 flex-col gap-1">
                  <button
                    onClick={() => {
                      if (pos === 0) return;
                      const next = [...seq];
                      [next[pos - 1], next[pos]] = [next[pos], next[pos - 1]];
                      onChange(next, true);
                    }}
                    disabled={pos === 0}
                    className="grid size-7 place-items-center rounded-lg border border-line bg-canvas text-muted transition enabled:hover:border-primary/40 enabled:hover:text-primary disabled:opacity-30"
                    aria-label="تحريك لأعلى"
                  >
                    <IconArrowUp className="text-sm" />
                  </button>
                  <button
                    onClick={() => {
                      if (pos === seq.length - 1) return;
                      const next = [...seq];
                      [next[pos + 1], next[pos]] = [next[pos], next[pos + 1]];
                      onChange(next, true);
                    }}
                    disabled={pos === seq.length - 1}
                    className="grid size-7 place-items-center rounded-lg border border-line bg-canvas text-muted transition enabled:hover:border-primary/40 enabled:hover:text-primary disabled:opacity-30"
                    aria-label="تحريك لأسفل"
                  >
                    <IconArrowDown className="text-sm" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {s.type === "classify" && (
        <div className="space-y-2.5">
          {s.items?.map((item, i) => {
            const arr = Array.isArray(value) ? (value as (number | null)[]) : [];
            const cat = arr[i] === 0 || arr[i] === 1 ? (arr[i] as 0 | 1) : null;
            return (
              <div
                key={i}
                className="flex flex-col gap-2.5 rounded-xl border border-line bg-card p-3.5 sm:flex-row sm:items-center sm:gap-4"
              >
                <p className="flex-1 text-sm font-bold leading-7 text-ink">{item}</p>
                <div className="flex shrink-0 gap-2">
                  {s.categories?.map((catName, ci) => {
                    const selected = cat === ci;
                    const activeCls =
                      ci === 0
                        ? "border-primary bg-primary text-white shadow-card"
                        : "border-helper-deep bg-helper-deep text-white shadow-card";
                    return (
                      <button
                        key={ci}
                        onClick={() => {
                          const next = (s.items ?? []).map((_, j) => (j === i ? ci : (arr[j] ?? null)));
                          onChange(next, true);
                        }}
                        className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                          selected ? activeCls : "border-line bg-canvas text-muted hover:border-secondary/50 hover:text-primary"
                        }`}
                        aria-pressed={selected}
                      >
                        {catName}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {s.type === "text" && (
        <div>
          <textarea
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value, true)}
            rows={4}
            placeholder="اكتب إجابتك هنا بأسلوبك…"
            className="w-full resize-y rounded-xl border border-line bg-card p-4 text-sm leading-8 text-ink placeholder:text-muted/60 transition focus:border-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
          <p className="mt-1 text-end text-[11px] text-muted">
            {(typeof value === "string" ? value.trim().length : 0)} حرفاً
          </p>
        </div>
      )}
    </section>
  );
}
