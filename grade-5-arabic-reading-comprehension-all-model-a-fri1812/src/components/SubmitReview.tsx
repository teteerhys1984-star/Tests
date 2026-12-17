import { QUESTIONS } from "../data/questions";
import { fillState } from "../lib/grade";
import { lessonOf } from "../lib/meta";
import { ar, marksLabel, plainLines } from "../lib/render";
import type { Answers } from "../lib/types";
import { BookIcon, CheckIcon, ChevronRight, ContactBar, PencilIcon } from "./ui";

interface Props {
  answers: Answers;
  onEdit: (qIndex: number) => void;
  onBack: () => void;
  onSubmit: () => void;
}

const stText = { full: "تمت الإجابة", partial: "إجابة ناقصة", empty: "لم تُجب بعد" } as const;
const stCls = {
  full: "bg-teal-50 text-teal-700",
  partial: "bg-amber-100 text-amber-800",
  empty: "bg-slate-100 text-slate-500",
} as const;

/**
 * مراجعة الإجابات قبل التسليم النهائي: تعرض إجابات الطالبة كما كتبتها فقط،
 * دون كشف الاعتماد ولا التفسيرات — تظهر صفحة النتيجة بعد التسليم.
 */
export function SubmitReview({ answers, onEdit, onBack, onSubmit }: Props) {
  const states = QUESTIONS.map((q) => q.branches.map((b) => fillState(b, answers[String(b.id)])));
  const flat = states.flat();
  const full = flat.filter((s) => s === "full").length;
  const partial = flat.filter((s) => s === "partial").length;
  const empty = flat.filter((s) => s === "empty").length;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-violet-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
            <CheckIcon width={20} height={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-extrabold text-violet-900">مراجعة الإجابات قبل التسليم</div>
            <div className="text-xs font-bold text-slate-500">
              {ar(full)} تامة · {ar(partial)} ناقصة · {ar(empty)} غير مجبوبة (من ٤٥ فرعاً)
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-3 pb-4 pt-4 sm:px-4">
        <div className="fade-in rounded-[1.75rem] border border-violet-100 bg-white p-4 shadow-[0_10px_34px_-18px_rgba(107,79,192,.4)] sm:p-6">
          <p className="text-sm leading-7 text-slate-600">
            راجعي إجاباتك كما كتبتِها أدناه. يمكنك العودة والتعديل قبل التسليم النهائي.
          </p>
          {empty + partial > 0 && (
            <p className="mt-2 rounded-2xl bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800">
              لديك {ar(empty + partial)} فرعاً غير مكتمل. يمكنك العودة وتعديل أي سؤال.
            </p>
          )}

          <div className="mt-4 space-y-3">
            {QUESTIONS.map((q, qi) => {
              const st = states[qi];
              const done = st.every((s) => s === "full");
              return (
                <section key={q.id} className="rounded-3xl border border-violet-100 bg-[#fcfaff] p-3.5 sm:p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black text-white shadow-md shadow-violet-200">
                      {ar(q.id)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-violet-900">السؤال {ar(q.id)}</div>
                      <div className="truncate text-xs font-bold text-slate-500">{lessonOf(q.slug).title}</div>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${done ? "bg-teal-50 text-teal-700" : "bg-amber-100 text-amber-800"}`}
                    >
                      {done ? "مكتمل" : st.some((s) => s === "full") ? "ناقص" : "فارغ"}
                    </span>
                    <button
                      onClick={() => onEdit(qi)}
                      className="mr-auto inline-flex items-center gap-1 rounded-full border-2 border-violet-200 bg-white px-3.5 py-1.5 text-xs font-extrabold text-violet-800 transition hover:bg-violet-50"
                    >
                      <PencilIcon width={14} height={14} />
                      تعديل
                    </button>
                  </div>

                  <div className="space-y-2">
                    {q.branches.map((b, k) => {
                      const vals = answers[String(b.id)] ?? [];
                      const s = st[k];
                      return (
                        <div key={b.id} className="rounded-2xl border border-violet-100 bg-white p-2.5">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-xs font-extrabold text-white">
                              {b.label}
                            </span>
                            <span className={`rounded-full px-2.5 py-0.5 text-[0.7rem] font-extrabold ${stCls[s]}`}>
                              {stText[s]}
                            </span>
                            <span className="mr-auto text-[0.7rem] font-bold text-slate-400">{marksLabel(b.marks)}</span>
                          </div>
                          <div className="ar rounded-xl bg-slate-50 px-3 py-2 text-[0.95rem] leading-8 text-slate-700">
                            {plainLines(b.lines, (i) => {
                              const v = (vals[i] ?? "").trim();
                              return v ? `[${v}]` : "……";
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:justify-between">
            <button
              onClick={onBack}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-violet-200 bg-white px-5 py-3 font-extrabold text-violet-800 transition hover:bg-violet-50"
            >
              <ChevronRight width={20} height={20} />
              العودة إلى الاختبار
            </button>
            <button
              onClick={onSubmit}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-pink-500 to-fuchsia-600 px-6 py-3 font-extrabold text-white shadow-lg shadow-pink-200 transition hover:brightness-105 active:scale-[.99]"
            >
              <BookIcon width={20} height={20} />
              تأكيد التسليم وإرسال النتيجة
            </button>
          </div>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
