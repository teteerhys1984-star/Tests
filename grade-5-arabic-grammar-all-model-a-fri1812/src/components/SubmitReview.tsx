import type { Answers } from "../data/types";
import { BRANCH_LETTERS, QUESTIONS, QUESTION_NAMES, TOTAL_BRANCHES } from "../data";
import { describeStudentAnswer, fillState, type Fill } from "../lib/grade";
import { cn } from "../utils/cn";
import { ContactBar } from "./ContactBar";
import { IconArrowRight, IconCheck, IconPencil } from "./Icons";

interface Props {
  name: string;
  answers: Answers;
  onEdit: (qi: number) => void;
  onBack: () => void;
  onConfirm: () => void;
}

const fillText: Record<Fill, string> = {
  full: "تمت الإجابة",
  partial: "إجابة ناقصة",
  none: "لم تُجب بعد",
};

const fillStyle: Record<Fill, string> = {
  full: "bg-violet-100 text-violet-800",
  partial: "bg-amber-100 text-amber-800",
  none: "bg-slate-100 text-slate-500",
};

/**
 * شاشة مراجعة الإجابات قبل التسليم النهائي:
 * تعرض إجابات الطالبة كما اختارتها فقط، دون أي تصحيح أو إجابة نموذجية أو شرح أو تلميح.
 */
export function SubmitReview({ name, answers, onEdit, onBack, onConfirm }: Props) {
  const matrix = QUESTIONS.map((q) => q.branches.map((b) => fillState(b, answers[b.id])));
  const flat = matrix.flat();
  const full = flat.filter((s) => s === "full").length;
  const partial = flat.filter((s) => s === "partial").length;
  const blank = flat.filter((s) => s === "none").length;
  const incomplete = partial + blank;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="no-print sticky top-0 z-30 border-b-2 border-indigo-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5 px-3 py-2.5 sm:px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white">
            <IconCheck width={20} height={20} />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <h1 className="truncate text-sm font-extrabold text-indigo-950 sm:text-base">
              مراجعة الإجابات قبل التسليم
            </h1>
            <p className="truncate text-xs text-slate-500">
              الطالبة: {name} · {full} تامة · {partial} ناقصة · {blank} غير مجابة (من {TOTAL_BRANCHES})
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border-2 border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-50 sm:text-sm"
          >
            <IconArrowRight width={16} height={16} />
            عودة
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-4 sm:px-4">
        <section className="pop rounded-[2rem] border-2 border-white bg-white/95 p-4 shadow-xl shadow-indigo-100 sm:p-6">
          <p className="text-sm leading-relaxed text-slate-600">
            راجعي إجاباتك كما اخترتِها أدناه قبل التسليم النهائي. يمكنك العودة إلى أي سؤال لتعديله.
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border-2 border-violet-200 bg-violet-50 px-3 py-2 text-center">
              <p className="text-xl font-extrabold text-violet-900">{full}</p>
              <p className="text-xs font-bold text-violet-700">تمت الإجابة</p>
            </div>
            <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 px-3 py-2 text-center">
              <p className="text-xl font-extrabold text-amber-900">{partial}</p>
              <p className="text-xs font-bold text-amber-700">إجابة ناقصة</p>
            </div>
            <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 px-3 py-2 text-center">
              <p className="text-xl font-extrabold text-slate-700">{blank}</p>
              <p className="text-xs font-bold text-slate-500">غير مجابة</p>
            </div>
          </div>

          {incomplete > 0 && (
            <p className="mt-3 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-900">
              لديك {incomplete} من أصل {TOTAL_BRANCHES} فرعاً غير مكتمل. يمكنك الضغط على «تعديل» بجانب أي سؤال لإكماله.
            </p>
          )}

          <div className="mt-4 space-y-3">
            {QUESTIONS.map((q, qi) => {
              const states = matrix[qi];
              const done = states.every((s) => s === "full");
              const any = states.some((s) => s !== "none");
              return (
                <article
                  key={q.id}
                  className="rounded-3xl border-2 border-indigo-100 bg-indigo-50/30 p-3.5 sm:p-4"
                >
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-300 text-base font-extrabold text-amber-950 shadow-sm">
                      {qi + 1}
                    </span>
                    <h2 className="text-base font-extrabold text-indigo-950">السؤال {QUESTION_NAMES[qi]}</h2>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-bold",
                        done ? fillStyle.full : any ? fillStyle.partial : fillStyle.none
                      )}
                    >
                      {done ? "مكتمل" : any ? "ناقص" : "غير مجاب"}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEdit(qi)}
                      className="mr-auto inline-flex items-center gap-1 rounded-full border-2 border-violet-200 bg-white px-3 py-1 text-xs font-bold text-violet-800 transition hover:bg-violet-50"
                    >
                      <IconPencil width={14} height={14} />
                      تعديل
                    </button>
                  </div>

                  <ul className="space-y-2">
                    {q.branches.map((b, bi) => {
                      const st = states[bi];
                      const chosen = describeStudentAnswer(b, answers[b.id]);
                      return (
                        <li
                          key={b.id}
                          className="rounded-2xl border border-indigo-100 bg-white px-3 py-2 text-sm"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-600 text-xs font-extrabold text-white">
                              {BRANCH_LETTERS[bi]}
                            </span>
                            <span className="min-w-0 flex-1 font-bold text-indigo-950">{b.prompt}</span>
                            <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-xs font-bold", fillStyle[st])}>
                              {fillText[st]}
                            </span>
                          </div>
                          <p
                            className={cn(
                              "font-naskh mt-1 pr-9 text-base",
                              st === "none" ? "text-slate-400" : "text-indigo-900"
                            )}
                          >
                            {chosen}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <nav className="no-print sticky bottom-0 z-20 border-t-2 border-indigo-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2.5 sm:px-4">
          <button
            type="button"
            onClick={onBack}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-white px-3 py-2.5 font-bold text-indigo-800 transition hover:bg-indigo-50"
          >
            <IconArrowRight width={18} height={18} />
            العودة للاختبار
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex flex-[1.5] items-center justify-center rounded-2xl bg-gradient-to-l from-amber-400 to-orange-400 px-3 py-2.5 font-extrabold text-amber-950 shadow-md transition active:scale-[0.98] hover:brightness-105"
          >
            تأكيد التسليم وإرسال النتيجة
          </button>
        </div>
      </nav>

      <ContactBar />
    </div>
  );
}
