import { useEffect } from "react";
import { BRANCH_LETTERS, QUESTIONS, TOTAL_BRANCHES } from "../data";
import type { Answers } from "../data/types";
import { anyInput, describeStudentAnswer, isAnswered } from "../lib/scoring";
import { cn } from "../utils/cn";
import { CheckIcon, PencilIcon } from "./Icons";

interface Props {
  name: string;
  answers: Answers;
  onEdit: (qIndex: number) => void;
  onBack: () => void;
  onConfirm: () => void;
}

export default function SubmitReview({ name, answers, onEdit, onBack, onConfirm }: Props) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  let complete = 0;
  let partial = 0;
  let blank = 0;

  for (const q of QUESTIONS) {
    for (const b of q.branches) {
      const a = answers[b.id];
      if (isAnswered(b, a)) complete++;
      else if (anyInput(b, a)) partial++;
      else blank++;
    }
  }

  const remaining = partial + blank;

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-32 pt-3 sm:px-4">
      <header className="rounded-3xl border-2 border-amber-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center gap-3">
          <PencilIcon className="h-11 w-11 shrink-0" />
          <div>
            <h1 className="text-xl font-extrabold text-slate-800 sm:text-2xl">
              مراجعة الإجابات قبل التسليم
            </h1>
            <p className="text-sm text-slate-500">
              الطالبة: <span className="font-bold text-slate-700">{name}</span>
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-100 px-3 py-2 text-center text-emerald-800">
            <div className="text-2xl font-extrabold">{complete}</div>
            <div className="text-xs font-bold sm:text-sm">مجاب بالكامل</div>
          </div>
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-100 px-3 py-2 text-center text-amber-800">
            <div className="text-2xl font-extrabold">{partial}</div>
            <div className="text-xs font-bold sm:text-sm">ناقص</div>
          </div>
          <div className="rounded-2xl border-2 border-slate-300 bg-slate-100 px-3 py-2 text-center text-slate-700">
            <div className="text-2xl font-extrabold">{blank}</div>
            <div className="text-xs font-bold sm:text-sm">غير مجاب</div>
          </div>
        </div>

        <p
          className={cn(
            "mt-3 rounded-2xl border px-3 py-2 text-sm font-semibold",
            remaining === 0
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-900"
          )}
        >
          {remaining === 0
            ? `أحسنتِ! أُجيب عن جميع الفروع (${TOTAL_BRANCHES} من ${TOTAL_BRANCHES}). يمكنكِ مراجعتها أو تأكيد التسليم.`
            : `يوجد ${remaining} فرعاً ناقصاً أو غير مجاب من أصل ${TOTAL_BRANCHES}. يمكنكِ الضغط على «تعديل» للعودة إلى أي سؤال قبل التسليم.`}
        </p>
      </header>

      <div className="mt-4 space-y-3">
        {QUESTIONS.map((q, qi) => (
          <section key={q.n} className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-slate-800">السؤال {q.n}</h2>
              <button
                type="button"
                onClick={() => onEdit(qi)}
                className="rounded-full border-2 border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
              >
                تعديل
              </button>
            </div>
            <ul className="divide-y divide-slate-100 text-sm sm:text-base">
              {q.branches.map((b, bi) => {
                const a = answers[b.id];
                const done = isAnswered(b, a);
                const part = !done && anyInput(b, a);
                return (
                  <li key={b.id} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-baseline sm:gap-3">
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700">
                        الفرع {BRANCH_LETTERS[bi]}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
                          done
                            ? "bg-emerald-100 text-emerald-700"
                            : part
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-500"
                        )}
                      >
                        {done && <CheckIcon className="h-3 w-3" />}
                        {done ? "مجاب" : part ? "ناقص" : "غير مجاب"}
                      </span>
                    </span>
                    <span className="text-slate-700">{describeStudentAnswer(b, a)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-amber-200 bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-3 sm:px-4">
          <button
            type="button"
            onClick={onBack}
            className="rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-base font-bold text-slate-700 transition hover:border-indigo-300"
          >
            العودة إلى الاختبار
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-2xl bg-gradient-to-l from-emerald-500 to-teal-500 px-4 py-3 text-base font-extrabold text-white shadow-md transition hover:from-emerald-600 hover:to-teal-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 sm:text-lg"
          >
            تأكيد التسليم وإرسال النتيجة
          </button>
        </div>
      </div>
    </div>
  );
}
