import { useEffect, useState } from "react";
import { problems } from "../data/questions";
import { grade } from "../data/grading";
import { lessonTotals } from "../data/syllabus";
import { LETTERS } from "../data/types";
import type { AnswersMap, SendStatus } from "../lib/storage";
import { downloadReport } from "../lib/report";
import { Rich } from "../lib/math";
import { figures } from "../figures";
import { CheckIcon, XIcon, DashIcon, DownloadIcon, ChevronIcon } from "./icons";

function ScoreRing({ pct, color }: { pct: number; color: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setShown(pct), 120);
    return () => clearTimeout(t);
  }, [pct]);
  const r = 56;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-36 w-36 place-items-center">
      <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#E6EAF1" strokeWidth="11" />
        <circle
          cx="70"
          cy="70"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * shown) / 100}
          className="ring-anim"
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-3xl font-extrabold text-ink" dir="ltr">
          {Math.round(pct)}%
        </div>
        <div className="text-[10px] font-bold text-soft">النسبة المئوية</div>
      </div>
    </div>
  );
}

function verdict(pct: number) {
  if (pct >= 85) return { t: "ممتاز — تملّك هندسي راسخ", c: "text-teal-deep" };
  if (pct >= 70) return { t: "جيد جداً — فهم متين للمفاهيم", c: "text-teal-deep" };
  if (pct >= 50) return { t: "جيد — راجع الفقرات الخاطئة في الأسفل", c: "text-accent-deep" };
  return { t: "يحتاج مراجعة — الحلول الكاملة موضّحة أسفل كل فقرة", c: "text-bad" };
}

export function ResultsScreen({
  name,
  answers,
  onNewAttempt,
  sendStatus = "idle",
  onResend,
}: {
  name: string;
  answers: AnswersMap;
  onNewAttempt: () => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const g = grade(answers);
  const pct = (g.correct / g.total) * 100;
  const ringColor = pct >= 70 ? "#4E8B83" : pct >= 50 ? "#E5A85B" : "#B95C5C";
  const v = verdict(pct);
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* summary */}
      <section className="anim-rise rounded-xl border border-line bg-surface p-6 shadow-card">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <ScoreRing pct={pct} color={ringColor} />
          <div className="flex-1 text-center sm:text-start">
            <p className="text-xs font-bold text-soft">نتيجة اختبار الهندسة – الصف الثامن</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-ink">{name}</h2>
            <p className={`mt-1 text-sm font-bold ${v.c}`}>{v.t}</p>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-line bg-canvas p-2.5 text-center">
                <div className="font-display text-xl font-extrabold text-primary" dir="ltr">
                  {g.correct}/{g.total}
                </div>
                <div className="text-[10px] font-bold text-soft">العلامة النهائية</div>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-2.5 text-center">
                <div className="font-display text-xl font-extrabold text-ok" dir="ltr">{g.correct}</div>
                <div className="text-[10px] font-bold text-soft">إجابات صحيحة</div>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-2.5 text-center">
                <div className="font-display text-xl font-extrabold text-bad" dir="ltr">{g.wrong}</div>
                <div className="text-[10px] font-bold text-soft">إجابات خاطئة</div>
              </div>
              <div className="rounded-lg border border-line bg-canvas p-2.5 text-center">
                <div className="font-display text-xl font-extrabold text-soft" dir="ltr">{g.skipped}</div>
                <div className="text-[10px] font-bold text-soft">غير مجابة</div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start">
              <button
                onClick={() => downloadReport(name, answers)}
                className="flex h-11 items-center gap-2 rounded-lg bg-primary px-5 font-display text-xs font-bold text-white shadow-card transition-all hover:bg-primary-deep hover:shadow-lift active:scale-[0.97]"
              >
                <DownloadIcon />
                تنزيل التقرير (TXT)
              </button>
              <button
                onClick={onNewAttempt}
                className="h-11 rounded-lg border-2 border-line bg-surface px-5 font-display text-xs font-bold text-soft transition-all hover:border-secondary hover:text-primary active:scale-[0.97]"
              >
                محاولة جديدة
              </button>
            </div>

            {sendStatus !== "idle" && (
              <div className="mt-3 text-[11.5px] font-semibold" aria-live="polite">
                {sendStatus === "sending" && <span className="text-soft">جارٍ إرسال النتيجة إلى المعلّم…</span>}
                {sendStatus === "success" && <span className="text-ok">تم تأكيد استلام النتيجة بنجاح.</span>}
                {sendStatus === "failed" && (
                  <span className="text-bad">
                    لم يؤكّد الخادم الاستلام؛ حُفظت المحاولة محلياً لإعادة الإرسال بنفس المعرّف.{" "}
                    {onResend && (
                      <button onClick={onResend} className="font-display font-extrabold underline underline-offset-2">
                        إعادة الإرسال
                      </button>
                    )}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* per-problem strip */}
      <section className="anim-rise mt-6" style={{ animationDelay: "0.1s" }}>
        <h3 className="mb-3 font-display text-sm font-extrabold text-ink">نتيجة كل مسألة</h3>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {problems.map((p, i) => (
            <button
              key={p.n}
              onClick={() => {
                setOpen(open === i ? null : i);
                document.getElementById(`review-${i}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="group rounded-xl border border-line bg-surface p-3 text-center shadow-card transition-all hover:-translate-y-0.5 hover:border-secondary hover:shadow-lift"
            >
              <div className="font-display text-xs font-extrabold text-soft" dir="ltr">#{p.n}</div>
              <div className="mx-auto mt-2 flex justify-center gap-1">
                {p.items.map((it) => {
                  const st = g.itemStatus[it.id];
                  return (
                    <span
                      key={it.id}
                      className={`h-2 w-4 rounded-full ${
                        st === "correct" ? "bg-ok" : st === "wrong" ? "bg-bad" : "bg-line"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="mt-2 font-display text-sm font-extrabold text-ink" dir="ltr">
                {g.perProblem[i]}/4
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* lesson distribution: shared questions appear in each referenced lesson, but the final total is counted once. */}
      <section className="anim-rise mt-6 rounded-xl border border-line bg-surface p-4 shadow-card">
        <h3 className="font-display text-sm font-extrabold text-ink">توزيع العلامات حسب الدروس</h3>
        <p className="mt-1 text-[10.5px] leading-5 text-soft">
          المسألتان 9 و10 مشتركتان بين الدروس؛ تظهر علاماتهما في كل مرجع هنا، ولا تُحتسب مرتين في العلامة النهائية.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {lessonTotals(answers).map((lesson) => (
            <div key={lesson.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-canvas px-3 py-2 text-[11.5px]">
              <span className="text-ink">{lesson.title}</span>
              <span className="shrink-0 font-display font-extrabold text-primary" dir="ltr">{lesson.awarded}/{lesson.max}</span>
            </div>
          ))}
        </div>
      </section>

      {/* detailed review */}
      <section className="mt-8">
        <h3 className="mb-3 font-display text-sm font-extrabold text-ink">المراجعة التفصيلية والحلول</h3>
        <div className="flex flex-col gap-3">
          {problems.map((p, i) => {
            const Fig = figures[p.figureId];
            const expanded = open === i;
            return (
              <article key={p.n} id={`review-${i}`} className="overflow-hidden rounded-xl border border-line bg-surface shadow-card print-block">
                <button
                  onClick={() => setOpen(expanded ? null : i)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-start transition-colors hover:bg-canvas"
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg font-display text-sm font-extrabold text-white ${
                      g.perProblem[i] === 4 ? "bg-ok" : g.perProblem[i] >= 2 ? "bg-accent" : "bg-bad"
                    }`}
                    dir="ltr"
                  >
                    {p.n}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[13px] font-bold text-ink">
                      المسألة {p.n}: {p.title}
                    </span>
                    <span className="text-[10.5px] text-soft">{p.level}</span>
                  </span>
                  <span className="font-display text-sm font-extrabold text-soft" dir="ltr">
                    {g.perProblem[i]}/4
                  </span>
                  <ChevronIcon dir={expanded ? "down" : "start"} className="h-4 w-4 text-soft" />
                </button>

                {expanded && (
                  <div className="border-t border-line px-4 py-4 sm:px-5">
                    <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
                      <div>
                        <Fig />
                        <div className="mt-3 rounded-lg border border-line bg-canvas p-3">
                          <p className="mb-1 font-display text-[10.5px] font-bold text-primary">المعطيات</p>
                          <p className="text-[12px] leading-6 text-ink">
                            <Rich text={p.context} />
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-3">
                        {p.items.map((it) => {
                          const a = answers[it.id];
                          const st = g.itemStatus[it.id];
                          return (
                            <div key={it.id} className="rounded-lg border border-line bg-canvas/60 p-3.5">
                              <div className="flex items-start gap-2">
                                <span
                                  className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-white ${
                                    st === "correct" ? "bg-ok" : st === "wrong" ? "bg-bad" : "bg-soft"
                                  }`}
                                >
                                  {st === "correct" ? <CheckIcon className="h-3.5 w-3.5" /> : st === "wrong" ? <XIcon className="h-3.5 w-3.5" /> : <DashIcon className="h-3.5 w-3.5" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[12.5px] font-bold leading-6 text-ink">
                                    <span className="text-soft">الفقرة {it.label} · </span>
                                    <Rich text={it.prompt} />
                                  </p>
                                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-bold">
                                    <span className={`rounded-md px-2 py-1 ${a === undefined ? "bg-line text-soft" : a === it.correct ? "bg-[#E4F0E8] text-ok" : "bg-[#F7E9E7] text-bad"}`}>
                                      إجابتك: <span dir="ltr">{a === undefined ? "—" : LETTERS[a]}</span>
                                    </span>
                                    <span className="rounded-md bg-[#E4F0E8] px-2 py-1 text-ok">
                                      الصحيحة: <span dir="ltr">{LETTERS[it.correct]}</span>
                                    </span>
                                  </div>
                                  <div className="mt-2.5 rounded-md border border-line bg-surface p-2.5">
                                    <p className="text-[11.5px] leading-6 text-ink">
                                      <span className="font-display font-bold text-primary">الحل: </span>
                                      <Rich text={it.explanation} />
                                    </p>
                                    <p className="mt-1.5 border-t border-line pt-1.5 text-[11px] leading-6 text-soft">
                                      <span className="font-display font-bold text-teal-deep">القاعدة: </span>
                                      <Rich text={it.theorem} />
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
