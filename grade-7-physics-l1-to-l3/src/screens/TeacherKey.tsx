/**
 * منطقة المعلّم — مفتاح الإجابة الكامل.
 * تنبيه صريح: هذه حماية على مستوى المتصفح فقط (كلمة مرور مخزّنة في الشيفرة)،
 * وليست تشفيرًا ولا مصادقة آمنة؛ كل من يستطيع فحص مصدر الصفحة يستطيع الوصول إلى المحتوى.
 */

import { useState } from "react";
import { Rich } from "../components/Rich";
import { EXAM_TITLE, LESSONS, QUESTIONS } from "../data/exam";

const PASSWORD = "somer173";

export function TeacherKey({ onClose }: { onClose: () => void }) {
  const [value, setValue] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState(false);

  const totalMarks = QUESTIONS.reduce((s, q) => s + q.marks, 0);
  const totalSubs = QUESTIONS.reduce((s, q) => s + q.subs.length, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#171024]/97 backdrop-blur">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="label-xs">منطقة المعلّم</div>
            <h2 className="mt-1 text-[1.5rem] font-semibold text-[#F5EFFA]">
              مفتاح الإجابة — {EXAM_TITLE}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl border border-[rgba(168,121,216,0.35)] bg-[#302044] px-4 py-2.5 text-[0.9rem] text-[#F5EFFA] transition-colors hover:border-[#C9A7EA]"
          >
            إغلاق
          </button>
        </div>

        {!unlocked && (
          <form
            className="sheet mt-6 rounded-2xl p-5 sm:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              if (value === PASSWORD) setUnlocked(true);
              else setError(true);
            }}
          >
            <label htmlFor="teacher-pass" className="label-xs block">
              كلمة مرور المعلّم
            </label>
            <input
              id="teacher-pass"
              type="password"
              autoComplete="off"
              dir="ltr"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError(false);
              }}
              className="text-field mt-2 min-h-12 max-w-sm"
              placeholder="••••••••"
            />
            {error && (
              <p className="mt-2 text-[0.85rem] text-[#FF8FA3]">كلمة المرور غير صحيحة.</p>
            )}
            <button
              type="submit"
              className="mt-4 min-h-12 rounded-xl bg-[#A879D8] px-6 py-3 font-semibold text-[#171024] transition-colors hover:bg-[#b98ee4]"
            >
              فتح مفتاح الإجابة
            </button>

            <div className="mt-6 rounded-xl border border-[rgba(245,200,107,0.4)] bg-[rgba(245,200,107,0.08)] p-4 text-[0.85rem] leading-7 text-[#e8d9ae]">
              <strong className="text-[#F5C86B]">تنبيه:</strong> هذه الحماية تُنفَّذ داخل المتصفح
              فقط وليست تشفيرًا أو مصادقة آمنة. كلمة المرور مخزّنة ضمن شيفرة الصفحة، ومن يستطيع
              فحص مصدر الصفحة يستطيع قراءة مفتاح الإجابة. لا تُعدّ هذه المنطقة حماية سرّية لأي
              بيانات حسّاسة.
            </div>
          </form>
        )}

        {unlocked && (
          <div className="mt-6 space-y-6">
            <div className="sheet rounded-2xl p-5">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  [String(QUESTIONS.length), "أسئلة رئيسية"],
                  [String(totalSubs), "جزءًا"],
                  [String(totalMarks), "الدرجة الكلية"],
                  ["3", "دروس مغطّاة"],
                ].map(([v, k]) => (
                  <div key={k} className="rounded-xl border border-[rgba(168,121,216,0.2)] bg-[#241735] p-3">
                    <div className="tnum text-xl font-light text-[#C9A7EA]">{v}</div>
                    <div className="text-[0.78rem] text-[#C3B5D0]">{k}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 grid gap-2 text-[0.85rem] text-[#C3B5D0] sm:grid-cols-3">
                {([1, 2, 3] as const).map((id) => (
                  <div key={id} className="rounded-lg border border-[rgba(168,121,216,0.2)] px-3 py-2">
                    <div className="font-semibold text-[#F5EFFA]">{LESSONS[id].short}</div>
                    <div className="tnum text-[0.78rem]">الكتاب ص {LESSONS[id].pages}</div>
                    <div className="tnum text-[0.78rem]">
                      درجات هذا الدرس في الاختبار:{" "}
                      {QUESTIONS.filter((q) => q.lesson === id).reduce((s, q) => s + q.marks, 0)}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-lg border border-[rgba(245,200,107,0.35)] bg-[rgba(245,200,107,0.07)] p-3 text-[0.82rem] leading-7 text-[#e8d9ae]">
                تنبيه: حماية على مستوى المتصفح فقط وليست تشفيرًا أو مصادقة آمنة.
              </p>
            </div>

            {QUESTIONS.map((q) => (
              <article key={q.id} className="sheet rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[rgba(168,121,216,0.2)] pb-3">
                  <h3 className="text-[1.15rem] font-semibold text-[#F5EFFA]">
                    <span className="tnum ms-2 text-[#C9A7EA]">{q.index}.</span> {q.title}
                  </h3>
                  <div className="tnum chip rounded-full px-3 py-1 text-[0.8rem]">{q.marks} درجات</div>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.8rem] text-[#9d8cb4]">
                  <span>{LESSONS[q.lesson].short}</span>
                  <span className="tnum">صفحات الكتاب: ص {q.pages}</span>
                  <span className="tnum">عدد الأجزاء: {q.subs.length}</span>
                </div>

                {q.stem && (
                  <p className="mt-3 rounded-lg bg-[#241735] p-3 text-[0.9rem] leading-7 text-[#C3B5D0]">
                    <Rich text={q.stem} />
                  </p>
                )}

                <div className="mt-4 space-y-4">
                  {q.subs.map((sub, i) => (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-[rgba(168,121,216,0.22)] bg-[#241735]/70 p-4"
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-md border border-[rgba(168,121,216,0.3)] bg-[#302044] px-2 py-0.5 text-[0.75rem] font-semibold text-[#C9A7EA]">
                          الجزء ({["أ", "ب", "ج", "د", "هـ", "و", "ز", "ح"][i] ?? i + 1})
                        </span>
                        <span className="tnum text-[0.78rem] text-[#C3B5D0]">
                          {sub.marks} درجات — {sub.kind}
                        </span>
                        <span className="tnum ms-auto text-[0.75rem] text-[#9d8cb4]">
                          {LESSONS[sub.lesson].short}، ص {sub.pages}
                        </span>
                      </div>

                      <p className="mt-3 text-[0.97rem] leading-8 text-[#F5EFFA]">
                        <Rich text={sub.prompt} />
                      </p>
                      {sub.statement && (
                        <p className="mt-2 text-[0.9rem] leading-7 text-[#C3B5D0]">
                          العبارة: <Rich text={sub.statement} />
                        </p>
                      )}

                      <div className="mt-3 rounded-lg border border-[rgba(111,227,176,0.35)] bg-[rgba(111,227,176,0.08)] p-3">
                        <div className="text-[0.72rem] font-semibold text-[#6FE3B0]">الإجابة النموذجية</div>
                        <div className="mt-1 text-[0.93rem] leading-7">
                          <Rich text={correctAnswerText(sub.id)} />
                        </div>
                      </div>

                      {sub.solution.length > 0 && (
                        <div className="mt-3">
                          <div className="text-[0.72rem] font-semibold text-[#C9A7EA]">الحل خطوة بخطوة</div>
                          <ol className="mt-1 space-y-1">
                            {sub.solution.map((step, k) => (
                              <li key={k} className="flex gap-2 text-[0.9rem] leading-7 text-[#C3B5D0]">
                                <span className="tnum text-[#9d8cb4]">{k + 1}.</span>
                                <span>
                                  <Rich text={step} />
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      <div className="mt-3 rounded-lg bg-[#302044]/70 p-3">
                        <div className="text-[0.72rem] font-semibold text-[#C9A7EA]">التوضيح</div>
                        <p className="mt-1 text-[0.9rem] leading-7 text-[#C3B5D0]">
                          <Rich text={sub.explanation} />
                        </p>
                      </div>

                      {(sub.rubric || sub.alternatives) && (
                        <div className="mt-3 rounded-lg border border-[rgba(245,200,107,0.3)] bg-[rgba(245,200,107,0.07)] p-3">
                          <div className="text-[0.72rem] font-semibold text-[#F5C86B]">
                            ملاحظات التصحيح والدرجة الجزئية
                          </div>
                          {sub.rubric && (
                            <ul className="mt-1 space-y-1">
                              {sub.rubric.map((r, k) => (
                                <li key={k} className="text-[0.86rem] leading-7 text-[#e8d9ae]">
                                  • <Rich text={r} />
                                </li>
                              ))}
                            </ul>
                          )}
                          {sub.alternatives && (
                            <p className="mt-1 text-[0.86rem] leading-7 text-[#e8d9ae]">
                              بدائل مقبولة: <Rich text={sub.alternatives} />
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            ))}

            <button
              type="button"
              onClick={onClose}
              className="min-h-12 w-full rounded-xl border border-[rgba(168,121,216,0.35)] bg-[#302044] px-5 py-3 font-semibold text-[#F5EFFA] transition-colors hover:border-[#C9A7EA]"
            >
              إغلاق مفتاح الإجابة
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function correctAnswerText(subId: string): string {
  for (const q of QUESTIONS) {
    const sub = q.subs.find((s) => s.id === subId);
    if (!sub) continue;
    const a = sub.answer;
    switch (a.type) {
      case "mcq":
        return sub.options?.[a.correct] ?? "—";
      case "multi":
        return a.correct.map((i) => sub.choices?.[i] ?? "?").join(" ، ");
      case "tf":
        return a.correct ? "صح" : "خطأ";
      case "tfc":
        return a.correct ? "صح" : `خطأ — التصحيح: ${a.correction[0]}`;
      case "match":
        return (sub.items ?? [])
          .map((item) => {
            const opt = sub.matchPool?.find((o) => o.id === a.correct[item.id]);
            return `${item.label} ← ${opt ? opt.label : "—"}`;
          })
          .join(" | ");
      case "number":
        return `${a.correct}${sub.unit ? ` ${sub.unit}` : ""}`;
      case "text":
        return a.accept.join(" أو ");
      case "calc":
        return a.fields
          .map((f) => `${f.label}: ${f.correct}${f.unit ? ` ${f.unit}` : ""}`)
          .join(" | ");
      default:
        return "—";
    }
  }
  return "—";
}
