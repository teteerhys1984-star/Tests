import { useMemo } from "react";
import { QUESTIONS, TOTAL_MARKS, marksOf } from "../data/exam";
import { isAnswered, type AnswerMap } from "../lib/core";
import { Tex } from "../lib/tex";
import { ContactBar } from "./ContactBar";
import { IconArrow } from "./graphics";

/**
 * شاشة مراجعة قبل التسليم — بنفس هوية تصميم المصدر (نفس الأصناف والخطوط
 * والألوان)، ولا تكشف أي إجابة صحيحة قبل التسليم.
 */
export function ReviewScreen({
  name,
  answers,
  onBack,
  onConfirm,
}: {
  name: string;
  answers: AnswerMap;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const rows = useMemo(
    () =>
      QUESTIONS.map((q, qi) => {
        const parts = q.parts.map((p) => ({
          part: p,
          done: isAnswered(p, answers[p.id]),
        }));
        const done = parts.filter((p) => p.done).length;
        return {
          question: q,
          index: qi,
          parts,
          done,
          total: parts.length,
          marks: q.parts.reduce((s, p) => s + marksOf(p), 0),
        };
      }),
    [answers],
  );

  const totalParts = rows.reduce((s, r) => s + r.total, 0);
  const doneParts = rows.reduce((s, r) => s + r.done, 0);
  const missing = totalParts - doneParts;

  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div>
            <div className="font-display text-[17px] font-semibold text-navy">
              مراجعة الإجابات قبل التسليم
            </div>
            <div className="text-[12px] text-muted">
              الطالب: <span className="font-medium text-ink">{name}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 text-[13px] font-medium text-navy transition-colors hover:border-teal hover:bg-teal/10"
            >
              <IconArrow className="h-4.5 w-4.5" />
              العودة إلى الأسئلة
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="rounded-xl bg-navy px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-navy-deep"
            >
              تأكيد التسليم والتصحيح
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <section className="panel p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-[20px] font-semibold text-navy">
                حالة الإجابات
              </h2>
              <p className="mt-1.5 text-[14px] leading-8 text-muted">
                أُجيب عن {doneParts} من {totalParts} فرعاً · مجموع العلامات{" "}
                <span className="tnum font-semibold text-navy">{TOTAL_MARKS}</span>
              </p>
            </div>
            <span
              className={`tnum rounded-full px-4 py-2 text-[13px] font-semibold ${
                missing === 0
                  ? "bg-teal/15 text-teal"
                  : "bg-gold/20 text-[#8c6220]"
              }`}
            >
              {missing === 0 ? "كل الفروع مجابة" : `${missing} فرعاً بلا إجابة`}
            </span>
          </div>

          {missing > 0 && (
            <div className="mt-4 rounded-xl border border-gold/50 bg-gold/10 p-4 text-[13px] leading-7 text-[#7d5a1f]">
              الفروع غير المجابة ستُحتسب صفراً عند التسليم. يمكنك العودة وتعديل أي
              سؤال قبل التأكيد.
            </div>
          )}

          <div className="mt-6 grid gap-3">
            {rows.map((r) => (
              <div
                key={r.question.id}
                className="rounded-2xl border border-line bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="numeral flex h-8 w-8 items-center justify-center rounded-lg bg-paper2 text-[13px] font-semibold text-navy">
                      {r.index + 1}
                    </span>
                    <p className="max-w-[54ch] text-[14px] leading-[1.9] text-ink">
                      <Tex>{r.question.stem}</Tex>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="tnum rounded-full bg-paper2 px-3 py-1 text-[12px] font-semibold text-navy">
                      {r.marks} علامة
                    </span>
                    <span
                      className={`tnum rounded-full px-3 py-1 text-[12px] font-semibold ${
                        r.done === r.total
                          ? "bg-teal/15 text-teal"
                          : "bg-gold/15 text-[#9a6b1f]"
                      }`}
                    >
                      {r.done}/{r.total}
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {r.parts.map((p) => (
                    <span
                      key={p.part.id}
                      className={`tnum rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                        p.done
                          ? "border-teal/40 bg-teal/[0.08] text-teal"
                          : "border-line bg-paper2 text-muted"
                      }`}
                    >
                      {p.part.id}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <ContactBar />
    </div>
  );
}
