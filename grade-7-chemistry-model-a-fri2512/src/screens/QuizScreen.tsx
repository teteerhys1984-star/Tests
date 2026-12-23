import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { allBranches, questions } from "../data/questions";
import { isAnswered } from "../lib/grading";
import { fmt } from "../lib/grading";
import { BranchView } from "../components/Branch";
import { IconArrow, IconSound, StatusDot } from "../components/Icons";
import { AtomMark } from "./Welcome";
import { ContactBar } from "../components/ContactBar";
import { playTick } from "../lib/sound";
import { loadTab, saveTab } from "../lib/store";

interface Props {
  name: string;
  answers: Record<string, unknown>;
  setAnswer: (id: string, v: unknown) => void;
  muted: boolean;
  onToggleMute: () => void;
  onSubmit: () => void;
}

export function QuizScreen({ name, answers, setAnswer, muted, onToggleMute, onSubmit }: Props) {
  const [tab, setTab] = useState(() => loadTab());
  const reduce = useReducedMotion();
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    saveTab(tab);
  }, [tab]);

  const answeredCount = useMemo(
    () => allBranches.filter((b) => isAnswered(b, answers[b.id])).length,
    [answers],
  );

  const go = (i: number) => {
    const next = Math.max(0, Math.min(questions.length - 1, i));
    if (next === tab) return;
    setTab(next);
    if (!muted) playTick(false);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") go(tab + 1);
      if (e.key === "ArrowRight") go(tab - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const q = questions[tab];
  const qMarks = q.branches.reduce((s, b) => s + b.weight, 0);

  return (
    <div className="min-h-[100svh]">
      <div ref={topRef} />

      {/* ── الرأس اللاصق: العلامة + التبويبات + التقدّم ── */}
      <div className="sticky top-0 z-30 border-b border-ink/15 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <AtomMark className="h-7 w-7 shrink-0 text-ink" />
            <span className="hidden truncate text-[13.5px] font-semibold text-ink sm:block">
              اختبار الدرس الأول: الذرّة
            </span>
            <span className="truncate text-[13px] text-mute">{name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-[12.5px] text-mute sm:inline">
              أُجيب عن <span dir="ltr" className="tnum text-ink">{answeredCount}</span> من{" "}
              <span dir="ltr" className="tnum text-ink">{allBranches.length}</span> فرعاً
            </span>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 bg-white/70 text-ink transition-colors hover:border-copper"
            >
              <IconSound on={!muted} size={16} />
            </button>
          </div>
        </div>

        {/* التبويبات */}
        <div className="mx-auto max-w-6xl overflow-x-auto px-2">
          <div className="flex min-w-max items-stretch gap-0.5 border-t border-ink/10">
            {questions.map((qq, i) => {
              const active = i === tab;
              const done = qq.branches.every((b) => isAnswered(b, answers[b.id]));
              return (
                <button
                  key={qq.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active ? "step" : undefined}
                  className={
                    "relative flex flex-col items-center gap-1 px-3.5 py-2 transition-colors sm:px-5 " +
                    (active ? "text-ink" : "text-mute hover:text-ink-2")
                  }
                >
                  <span dir="ltr" className="tnum text-[15px] font-semibold">
                    {qq.number}
                  </span>
                  <span className="flex gap-[3px]" aria-hidden="true">
                    {qq.branches.map((b) => (
                      <span
                        key={b.id}
                        className={
                          "h-[5px] w-[5px] rounded-[1px] " +
                          (isAnswered(b, answers[b.id]) ? "bg-copper" : "bg-ink/20")
                        }
                      />
                    ))}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="tab-indicator"
                      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 38 }}
                      className="absolute inset-x-1 -bottom-px h-[3px] bg-copper"
                    />
                  )}
                  <span className="sr-only">{done ? "مكتمل" : ""}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* شريط التقدّم */}
        <div className="h-[3px] w-full bg-ink/10">
          <div
            className="h-full bg-copper transition-[width] duration-500"
            style={{ width: `${(answeredCount / allBranches.length) * 100}%` }}
          />
        </div>
      </div>

      {/* ── المحتوى ── */}
      <div className="mx-auto flex max-w-6xl gap-8 px-4 pt-6">
        {/* ── الرصيف الجانبي (شاشة كبيرة) — يمين المحتوى في الاتجاه العربي ── */}
        <aside className="hidden w-52 shrink-0 lg:block">
          <div className="sticky top-32 rounded-md border border-ink/15 bg-white/60 p-3">
            <h2 className="mb-2.5 border-b border-ink/12 pb-2 text-[12px] tracking-[0.14em] text-mute">
              حالة الفروع
            </h2>
            <ol className="grid gap-1">
              {questions.map((qq, i) => (
                <li key={qq.id}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    className={
                      "flex w-full items-center gap-2.5 rounded px-2 py-1.5 text-start transition-colors " +
                      (i === tab ? "bg-copper/10 text-ink" : "text-mute hover:bg-paper-2 hover:text-ink")
                    }
                  >
                    <span dir="ltr" className="tnum w-4 text-[13px] font-semibold">
                      {qq.number}
                    </span>
                    <span className="flex gap-1.5">
                      {qq.branches.map((b) => (
                        <StatusDot
                          key={b.id}
                          filled={isAnswered(b, answers[b.id])}
                          className={isAnswered(b, answers[b.id]) ? "text-copper" : "text-ink/30"}
                        />
                      ))}
                    </span>
                    <span dir="ltr" className="tnum ms-auto text-[11.5px] text-mute-2">
                      {fmt(qq.branches.reduce((s, b) => s + b.weight, 0))}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={onSubmit}
              className="mt-3 h-10 w-full rounded-md bg-ink text-[14px] font-semibold text-paper transition-colors hover:bg-ink-2"
            >
              تسليم الاختبار
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <motion.section
            key={q.id}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
            <header className="flex items-end justify-between gap-4 border-b-2 border-ink/25 pb-3">
              <div className="flex items-baseline gap-3">
                <span
                  className="font-display leading-none text-copper"
                  style={{ fontSize: "clamp(2.6rem, 7vw, 3.6rem)" }}
                  dir="ltr"
                >
                  {q.number}
                </span>
                <span className="text-[12.5px] tracking-[0.16em] text-mute">
                  سؤال {q.number} من {questions.length}
                </span>
              </div>
              <span className="text-[12.5px] text-mute">
                علامة السؤال{" "}
                <span dir="ltr" className="tnum font-semibold text-ink">
                  {fmt(qMarks)}
                </span>
              </span>
            </header>

            {q.branches.map((b, i) => (
              <div key={b.id} className={i > 0 ? "mt-6 border-t border-dashed border-ink/20" : ""}>
                <BranchView
                  branch={b}
                  seq={`${q.number}.${i + 1}`}
                  value={answers[b.id]}
                  onChange={(v) => setAnswer(b.id, v)}
                />
              </div>
            ))}
          </motion.section>

          {/* التنقل */}
          <nav className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-4">
            <button
              type="button"
              onClick={() => go(tab - 1)}
              disabled={tab === 0}
              className="flex h-11 items-center gap-2 rounded-md border border-ink/20 bg-white/80 px-4 text-[14.5px] font-medium text-ink transition-colors hover:border-copper disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconArrow dir="prev" size={16} />
              السابق
            </button>

            <div className="order-3 flex w-full items-center gap-3 sm:order-none sm:w-auto">
              <div className="h-[3px] flex-1 bg-ink/10 sm:w-40 sm:flex-none">
                <div
                  className="h-full bg-ink/60 transition-[width] duration-300"
                  style={{ width: `${((tab + 1) / questions.length) * 100}%` }}
                />
              </div>
              <span dir="ltr" className="tnum text-[13px] text-mute">
                {tab + 1} / {questions.length}
              </span>
            </div>

            {tab < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => go(tab + 1)}
                className="flex h-11 items-center gap-2 rounded-md border border-ink/20 bg-white/80 px-4 text-[14.5px] font-medium text-ink transition-colors hover:border-copper"
              >
                التالي
                <IconArrow dir="next" size={16} />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSubmit}
                className="flex h-11 items-center gap-2 rounded-md bg-copper px-6 text-[15px] font-semibold text-white transition-colors hover:bg-copper-2"
              >
                تسليم الاختبار
              </button>
            )}
          </nav>

          {tab === questions.length - 1 && (
            <div className="mt-6 rounded-md border border-ink/20 bg-paper-2/70 p-4 text-center">
              <p className="mb-3 text-[14.5px] text-ink-2">
                بعد التسليم تظهر النتيجة والشرح الصحيح لكل فرع مباشرة.
              </p>
              <button
                type="button"
                onClick={onSubmit}
                className="h-12 w-full rounded-md bg-ink px-6 text-[16px] font-semibold text-paper transition-colors hover:bg-ink-2 sm:w-auto sm:px-10"
              >
                تسليم الاختبار
              </button>
            </div>
          )}
        </main>


      </div>

      <ContactBar />
    </div>
  );
}
