import { useState } from "react";
import { ORDINALS, QUESTIONS, TYPE_LABELS } from "../data/quiz";
import { isSubAnswered, studentAnswerText, type AnswerValue } from "../lib/grading";
import type { StoredAttempt } from "../lib/storage";
import { IconAlert, IconCheck, IconChevronBack, IconX } from "./icons";

/**
 * مراجعة الإجابات قبل التسليم — تعرض كل سؤال وفروعه وما أجاب به الطالب،
 * **دون كشف أي مفتاح أو شرح**، مع تنبيه بالفروع الناقصة وإمكانية العودة للتعديل.
 */
export function ReviewScreen({
  attempt,
  onBackToExam,
  onConfirmSubmit,
}: {
  attempt: StoredAttempt;
  onBackToExam: (index: number) => void;
  onConfirmSubmit: () => void;
}) {
  const [confirm, setConfirm] = useState(false);

  const totalSubs = QUESTIONS.reduce((s, q) => s + q.subParts.length, 0);
  const answeredSubs = QUESTIONS.reduce(
    (s, q) => s + q.subParts.filter((sp) => isSubAnswered(sp, attempt.answers[sp.id], attempt.touched)).length,
    0
  );
  const missing = totalSubs - answeredSubs;

  return (
    <main className="relative z-10 mx-auto w-full max-w-4xl flex-1 px-4 pb-16 pt-6 sm:px-6">
      <section className="anim-rise rounded-2xl bg-card p-5 shadow-card ring-1 ring-line sm:p-7">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary px-3.5 py-1.5 font-display text-xs font-bold text-white">
            مراجعة الإجابات
          </span>
          <span className="rounded-full bg-secondary-soft px-3 py-1.5 text-xs font-bold text-primary">
            قبل التسليم
          </span>
        </div>
        <h1 className="mb-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          راجع إجاباتك يا {attempt.studentName}
        </h1>
        <p className="text-sm leading-7 text-muted">
          هذه الصفحة تعرض كل ما أجبت عنه فقط، من دون كشف الحلول. يمكنك العودة إلى أي سؤال لتعديله، ثم
          التسليم عند اطمئنانك.
        </p>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl bg-helper-soft px-4 py-3 text-center ring-1 ring-helper/30">
            <p className="text-[11px] font-bold text-helper-deep">فروع مُجابة</p>
            <p className="font-display text-xl font-extrabold text-helper-deep">
              {answeredSubs} / {totalSubs}
            </p>
          </div>
          <div className={`rounded-xl px-4 py-3 text-center ring-1 ${missing ? "bg-accent-soft ring-accent/40" : "bg-canvas ring-line"}`}>
            <p className={`text-[11px] font-bold ${missing ? "text-accent-deep" : "text-muted"}`}>فروع ناقصة</p>
            <p className={`font-display text-xl font-extrabold ${missing ? "text-accent-deep" : "text-muted"}`}>{missing}</p>
          </div>
          <div className="rounded-xl bg-canvas px-4 py-3 text-center ring-1 ring-line">
            <p className="text-[11px] font-bold text-muted">الأسئلة الرئيسية</p>
            <p className="font-display text-xl font-extrabold text-primary">{QUESTIONS.length}</p>
          </div>
        </div>

        {missing > 0 && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-accent/40 bg-accent-soft p-3.5 text-xs leading-6 text-accent-deep">
            <IconAlert className="mt-0.5 shrink-0 text-base" />
            <span>
              لديك {missing} فرعًا غير مكتمل. يُسمح بالتسليم على أي حال، لكن الإجابة الكاملة أفضل. اضغط
              «تعديل السؤال» للعودة إليه.
            </span>
          </p>
        )}

        <div className="mt-5 space-y-3">
          {QUESTIONS.map((q, qi) => {
            const qAnswered = q.subParts.filter((sp) =>
              isSubAnswered(sp, attempt.answers[sp.id], attempt.touched)
            ).length;
            const allAnswered = qAnswered === q.subParts.length;
            return (
              <div key={q.id} className="overflow-hidden rounded-xl border border-line bg-canvas/50">
                <div className="flex flex-wrap items-center gap-2 border-b border-line bg-card/70 px-4 py-3">
                  <span className="grid size-8 place-items-center rounded-lg bg-primary font-display text-xs font-extrabold text-white">
                    {qi + 1}
                  </span>
                  <span className="me-auto min-w-0 font-display text-sm font-bold text-ink">
                    السؤال {ORDINALS[qi]}: {q.title}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      allAnswered ? "bg-helper-soft text-helper-deep" : "bg-accent-soft text-accent-deep"
                    }`}
                  >
                    {qAnswered} / {q.subParts.length}
                  </span>
                  <button
                    onClick={() => onBackToExam(qi)}
                    className="flex items-center gap-1 rounded-lg border border-line bg-card px-3 py-1.5 text-[11px] font-bold text-primary transition hover:border-secondary/50 hover:bg-secondary-soft"
                  >
                    <IconChevronBack className="text-sm" />
                    تعديل السؤال
                  </button>
                </div>
                <ul className="space-y-2 px-4 py-3">
                  {q.subParts.map((s) => {
                    const ok = isSubAnswered(s, attempt.answers[s.id], attempt.touched);
                    const value = (attempt.answers[s.id] ?? null) as AnswerValue;
                    return (
                      <li key={s.id} className="flex flex-wrap items-start gap-2 text-xs leading-6">
                        <span
                          className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
                            ok ? "bg-helper-soft text-helper-deep" : "bg-danger-soft text-danger"
                          }`}
                        >
                          {ok ? <IconCheck className="text-[11px]" /> : <IconX className="text-[11px]" />}
                        </span>
                        <span className="w-full text-muted sm:w-auto sm:min-w-16">
                          ({s.letter}) {TYPE_LABELS[s.type]}:
                        </span>
                        <span className={`flex-1 font-semibold ${ok ? "text-ink" : "text-danger"}`}>
                          {ok ? studentAnswerText(s, value) : "لم تُجب عن هذا الفرع"}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4">
          <button
            onClick={() => onBackToExam(attempt.current)}
            className="rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-bold text-ink transition hover:border-secondary/50 hover:text-primary"
          >
            العودة إلى الاختبار
          </button>
          {confirm ? (
            <span className="flex flex-wrap items-center gap-2 rounded-xl border border-accent/40 bg-accent-soft px-3 py-2">
              <span className="text-xs font-bold text-accent-deep">تأكيد التسليم النهائي؟ لا يمكن التعديل بعده.</span>
              <button
                onClick={onConfirmSubmit}
                className="rounded-lg bg-accent px-4 py-2 text-xs font-extrabold text-white transition hover:bg-accent-deep"
              >
                نعم، سلّم الآن
              </button>
              <button
                onClick={() => setConfirm(false)}
                className="rounded-lg border border-line bg-card px-3 py-2 text-xs font-bold text-muted transition hover:text-ink"
              >
                إلغاء
              </button>
            </span>
          ) : (
            <button
              onClick={() => setConfirm(true)}
              className="rounded-xl bg-accent px-6 py-2.5 font-display text-base font-extrabold text-white shadow-pop transition hover:-translate-y-0.5 hover:bg-accent-deep"
            >
              تأكيد التسليم
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
