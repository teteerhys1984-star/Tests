import { useState } from "react";
import type { Question } from "../data/questions";
import { BRANCH_LETTER } from "../data/questions";
import { branchLabel, branchStudentText, isBranchAnswered } from "../lib/grade";
import { kindLabel } from "../lib/report";
import { CheckIcon, CrossIcon, DotIcon, KeyIcon, SparkMark } from "./art";

/**
 * مراجعة الإجابات قبل التسليم — تعرض كل سؤال وفروعه وما أجاب به الطالب،
 * **دون كشف أي مفتاح أو شرح** قبل التسليم، مع تنبيه بالفروع الناقصة وإمكانية
 * العودة للتعديل. التصميم نفسه المستخدم في واجهة المصدر (ورقة وشرائط وردية
 * وبنفسجية والنصوص بالخط العربي).
 */
interface Props {
  studentName: string;
  questions: Question[];
  answers: Record<string, any>;
  current: number;
  onBackToExam: (index: number) => void;
  onConfirmSubmit: () => void;
}

export default function ReviewScreen({
  studentName,
  questions,
  answers,
  current,
  onBackToExam,
  onConfirmSubmit,
}: Props) {
  const [confirm, setConfirm] = useState(false);

  const totalBranches = questions.reduce((s, q) => s + q.branches.length, 0);
  const answeredBranches = questions.reduce(
    (s, q) =>
      s +
      q.branches.filter((b) => isBranchAnswered(b, answers[q.id])).length,
    0
  );
  const missing = totalBranches - answeredBranches;

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-4">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-edge bg-white px-4 py-2 text-[13px] font-medium text-ink2">
          <SparkMark className="h-3.5 w-3.5 text-butter" />
          مراجعة الإجابات قبل التسليم
        </span>
      </div>

      <section className="sheet anim-unfold rounded-[24px] border border-edge bg-white p-5 sm:p-7">
        <h1 className="font-display text-[24px] font-extrabold text-ink sm:text-[28px]">
          راجعي إجاباتكِ يا {studentName}
        </h1>
        <p className="mt-2 text-[15px] leading-8 text-ink2">
          هذه الصفحة تعرض كل ما أجبتِ عنه فقط، من دون كشف الحلول. يمكنكِ العودة
          إلى أي سؤال لتعديله، ثم التسليم عند اطمئنانكِ.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-mint/40 px-4 py-3.5 text-center">
            <div className="text-[12.5px] font-bold text-ink2">فروع مُجابة</div>
            <div className="ltr tnum font-display text-[26px] font-extrabold text-mintdeep">
              {answeredBranches} / {totalBranches}
            </div>
          </div>
          <div
            className={
              "rounded-2xl px-4 py-3.5 text-center " +
              (missing > 0 ? "bg-rose/30" : "bg-lilac")
            }
          >
            <div className="text-[12.5px] font-bold text-ink2">فروع ناقصة</div>
            <div
              className={
                "ltr tnum font-display text-[26px] font-extrabold " +
                (missing > 0 ? "text-rosedeep" : "text-violetdeep")
              }
            >
              {missing}
            </div>
          </div>
          <div className="rounded-2xl bg-lilac px-4 py-3.5 text-center">
            <div className="text-[12.5px] font-bold text-ink2">الأسئلة الرئيسية</div>
            <div className="ltr tnum font-display text-[26px] font-extrabold text-violetdeep">
              {questions.length}
            </div>
          </div>
        </div>

        {missing > 0 && (
          <p className="mt-4 rounded-2xl border border-rose/50 bg-rose/15 px-4 py-3 text-[14px] leading-7 text-rosedeep">
            لديكِ {missing} فرعًا غير مكتمل. يُسمح بالتسليم على أي حال، لكن الإجابة
            الكاملة أفضل. اضغطي «تعديل السؤال» للعودة إليه.
          </p>
        )}

        <div className="mt-6 space-y-4">
          {questions.map((q, qi) => {
            const done = q.branches.filter((b) =>
              isBranchAnswered(b, answers[q.id])
            ).length;
            const all = done === q.branches.length;
            return (
              <article
                key={q.id}
                className="overflow-hidden rounded-2xl border border-edge bg-paper/60"
              >
                <div className="flex flex-wrap items-center gap-2.5 border-b border-edge bg-white px-4 py-3">
                  <span
                    className={
                      "ltr tnum flex h-8 w-8 items-center justify-center rounded-lg font-display text-[14px] font-bold " +
                      (all ? "bg-mint text-ink" : "bg-butter text-ink")
                    }
                  >
                    {qi + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-bold text-violetdeep">
                      {kindLabel(q.kind)}
                    </span>
                    <span className="block truncate text-[13.5px] font-semibold text-ink">
                      {q.instruction}
                    </span>
                  </span>
                  <span
                    className={
                      "rounded-full px-2.5 py-1 text-[12.5px] font-bold " +
                      (all ? "bg-mint/40 text-ink" : "bg-rose/30 text-rosedeep")
                    }
                  >
                    <span className="ltr tnum">
                      {done} / {q.branches.length}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onBackToExam(qi)}
                    className="rounded-full border border-violet bg-lilac px-3.5 py-1.5 text-[12.5px] font-bold text-ink transition hover:border-violetdeep"
                  >
                    تعديل السؤال
                  </button>
                </div>

                {q.sentence && (
                  <p className="border-b border-edge bg-lilac/50 px-4 py-2.5 text-center font-arabic text-[21px] font-bold text-ink">
                    {q.sentence}
                  </p>
                )}

                <ul className="space-y-2 px-4 py-3.5">
                  {q.branches.map((b) => {
                    const ok = isBranchAnswered(b, answers[q.id]);
                    const value = answers[q.id];
                    return (
                      <li
                        key={b.key}
                        className="flex flex-wrap items-start gap-2.5 rounded-xl border border-edge bg-white px-3.5 py-2.5"
                      >
                        <span
                          className={
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full " +
                            (ok ? "bg-mint/50 text-mintdeep" : "bg-rose/25 text-rosedeep")
                          }
                        >
                          {ok ? (
                            <CheckIcon className="h-3.5 w-3.5" />
                          ) : (
                            <CrossIcon className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violetdeep font-display text-[11px] font-bold text-white">
                          {BRANCH_LETTER[b.key]}
                        </span>
                        <span className="w-full text-[13px] text-ink2 sm:w-auto sm:min-w-[7rem]">
                          {kindLabel(b.kind)}:
                        </span>
                        <span
                          className={
                            "min-w-0 flex-1 font-arabic text-[17px] leading-8 " +
                            (ok ? "text-ink" : "text-rosedeep")
                          }
                        >
                          {ok
                            ? branchStudentText(b, value)
                            : "لم تُجيبي عن هذا الفرع"}
                        </span>
                        <span className="hidden w-full text-[12.5px] text-ink2 sm:block sm:w-auto">
                          {branchLabel(b)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="no-print mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-edge pt-5">
          <button
            type="button"
            onClick={() => onBackToExam(current)}
            className="rounded-full border border-edge bg-white px-5 py-3 text-[15px] font-semibold text-ink transition hover:border-violet"
          >
            العودة إلى الاختبار
          </button>
          {confirm ? (
            <span className="flex flex-wrap items-center gap-2.5 rounded-full border border-rose/60 bg-rose/15 px-4 py-2.5">
              <span className="text-[13.5px] font-bold text-rosedeep">
                تأكيد التسليم النهائي؟ لا يمكن التعديل بعده.
              </span>
              <button
                type="button"
                onClick={onConfirmSubmit}
                className="rounded-full bg-rose px-5 py-2.5 font-display text-[15px] font-bold text-white transition hover:bg-rosedeep"
              >
                نعم، سلّمي الآن
              </button>
              <button
                type="button"
                onClick={() => setConfirm(false)}
                className="rounded-full border border-edge bg-white px-4 py-2.5 text-[13.5px] font-semibold text-ink2 transition hover:text-ink"
              >
                إلغاء
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirm(true)}
              className="inline-flex items-center gap-2 rounded-full bg-rose px-7 py-3.5 font-display text-[17px] font-bold text-white transition hover:bg-rosedeep"
            >
              <KeyIcon className="h-4 w-4" />
              تأكيد التسليم
            </button>
          )}
        </div>
      </section>

      <p className="no-print mt-3 flex items-center justify-center gap-2 text-center text-[13px] text-ink2">
        <DotIcon className="h-4 w-4 text-rose/70" />
        لا يُعرض أي تصحيح أو شرح قبل التسليم إطلاقاً.
      </p>
    </main>
  );
}
