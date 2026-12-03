/**
 * شاشة المراجعة قبل التسليم: تعرض حالة كل سؤال وكل جزء،
 * وتوضّح الأسئلة أو الفروع غير المُجابة مع إمكانية العودة إليها.
 * لا تظهر فيها أي إجابات صحيحة أو درجات — مراجعة اكتمال فقط.
 */

import { LESSONS, QUESTIONS } from "../data/exam";
import { isSubAnswered } from "../lib/grading";
import type { StudentAnswers } from "../lib/types";

const SUB_LETTERS = ["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح", "ط", "ي"];

export function Review({
  name,
  answers,
  elapsed,
  onBack,
  onJump,
  onConfirm,
}: {
  name: string;
  answers: StudentAnswers;
  elapsed: number;
  onBack: () => void;
  onJump: (questionIndex: number) => void;
  onConfirm: () => void;
}) {
  const total = QUESTIONS.reduce((s, q) => s + q.subs.length, 0);
  const answered = QUESTIONS.reduce(
    (s, q) => s + q.subs.filter((sub) => isSubAnswered(sub, answers)).length,
    0
  );
  const missing = total - answered;
  const elapsedSec = Math.max(0, Math.floor(elapsed / 1000));
  const hh = String(Math.floor(elapsedSec / 3600)).padStart(2, "0");
  const mm = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");

  return (
    <div className="min-h-screen pb-16">
      <div className="mx-auto w-full max-w-4xl px-4 pt-8 sm:px-6">
        <header className="sheet rounded-2xl p-5 sm:p-7">
          <div className="label-xs">مراجعة قبل التسليم</div>
          <h1 className="mt-1 text-[1.6rem] font-semibold leading-tight text-[#F5EFFA] sm:text-[2rem]">
            {name}
          </h1>
          <p className="mt-1 text-[0.85rem] text-[#C3B5D0]">
            اختبار الفيزياء – الصف السابع — الوحدة الأولى: الحركة والتحريك
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="chip tnum rounded-full px-3 py-1 text-[0.8rem]">
              أُجيب عن {answered} من {total} جزءًا
            </span>
            <span className="chip tnum rounded-full px-3 py-1 text-[0.8rem]">
              الزمن المنقضي: {hh}:{mm}:{ss}
            </span>
            {missing === 0 ? (
              <span
                className="rounded-full px-3 py-1 text-[0.8rem] font-semibold"
                style={{
                  color: "#6FE3B0",
                  background: "rgba(111,227,176,0.12)",
                  border: "1px solid rgba(111,227,176,0.45)",
                }}
              >
                جميع الأجزاء مُجابة ✓
              </span>
            ) : (
              <span
                className="rounded-full px-3 py-1 text-[0.8rem] font-semibold"
                style={{
                  color: "#F5C86B",
                  background: "rgba(245,200,107,0.12)",
                  border: "1px solid rgba(245,200,107,0.45)",
                }}
              >
                تبقّى {missing} جزءًا بلا إجابة — ستُحسب صفرًا عند التسليم
              </span>
            )}
          </div>
          <p className="mt-4 text-[0.85rem] leading-7 text-[#C3B5D0]">
            راجع القائمة أدناه. اضغط «العودة إلى السؤال» للانتقال إلى أي سؤال ناقص وإكماله،
            أو اضغط «تأكيد التسليم» الآن. لا يمكن التراجع بعد التسليم.
          </p>
        </header>

        <section className="mt-8">
          <h2 className="label-xs">حالة الأسئلة العشرة</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {QUESTIONS.map((q, qi) => {
              const done = q.subs.filter((sub) => isSubAnswered(sub, answers)).length;
              const complete = done === q.subs.length;
              const color = complete ? "#6FE3B0" : done > 0 ? "#F5C86B" : "#FF8FA3";
              return (
                <div key={q.id} className="sheet rounded-xl p-4">
                  <div className="flex items-baseline gap-3">
                    <span className="tnum text-lg font-light text-[#C9A7EA]">{q.index}</span>
                    <span className="flex-1 text-[0.92rem] font-semibold text-[#F5EFFA]">
                      {q.title}
                    </span>
                    <span className="tnum text-[0.85rem]" style={{ color }}>
                      {done}/{q.subs.length}
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[rgba(168,121,216,0.18)]">
                    <div
                      className="h-full rounded-full transition-[width] duration-500"
                      style={{
                        width: `${q.subs.length === 0 ? 0 : Math.round((done / q.subs.length) * 100)}%`,
                        background: color,
                      }}
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[0.72rem] text-[#9d8cb4]">
                      {LESSONS[q.lesson].short} — ص {q.pages} — {q.marks} درجات
                    </span>
                    {!complete && (
                      <button
                        type="button"
                        onClick={() => onJump(qi)}
                        className="rounded-lg border border-[rgba(168,121,216,0.4)] bg-[#302044] px-3 py-1.5 text-[0.78rem] font-semibold text-[#F5EFFA] transition-colors hover:border-[#C9A7EA]"
                      >
                        العودة إلى السؤال
                      </button>
                    )}
                  </div>
                  {!complete && (
                    <ul className="mt-2 space-y-1">
                      {q.subs.map((sub, i) => {
                        if (isSubAnswered(sub, answers)) return null;
                        return (
                          <li key={sub.id} className="text-[0.78rem] leading-6 text-[#F5C86B]">
                            • الجزء ({SUB_LETTERS[i] ?? i + 1}) لم يُجب عنه بعد
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-12 flex-1 rounded-xl bg-[#A879D8] px-5 py-3 text-[0.95rem] font-semibold text-[#171024] transition-colors hover:bg-[#b98ee4] sm:flex-none sm:px-8"
          >
            تأكيد التسليم
          </button>
          <button
            type="button"
            onClick={onBack}
            className="min-h-12 flex-1 rounded-xl border border-[rgba(168,121,216,0.4)] bg-[#302044] px-5 py-3 text-[0.95rem] font-semibold text-[#F5EFFA] transition-colors hover:border-[#C9A7EA] sm:flex-none sm:px-8"
          >
            العودة إلى الاختبار
          </button>
        </div>
        <p className="mt-4 text-center text-[0.75rem] leading-6 text-[#9d8cb4]">
          عند تأكيد التسليم تُصحَّح الإجابات فورًا وتُرسَل النتيجة إلى المعلّم،
          ويُنزَّل تقرير TXT من جهازك.
        </p>
      </div>
    </div>
  );
}
