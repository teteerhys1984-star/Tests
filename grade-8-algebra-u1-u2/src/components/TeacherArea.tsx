import { useState } from "react";
import { QUESTIONS, UNITS } from "../data/exam";
import { Math as Tex, Rich } from "./Math";

interface Props {
  open: boolean;
  onClose: () => void;
}

/** Client-side barrier only — not authentication, not encryption. */
const PASSWORD = "somer173";

const KIND_LABEL: Record<string, string> = {
  mc: "اختيار من متعدد",
  input: "إجابة عددية/كسر",
  match: "مطابقة",
  order: "ترتيب",
};

const CREDIT_RULES = [
  "كل بند مستقل بدرجته، ولا توجد درجات سالبة في أي بند.",
  "الإجابة النهائية الصحيحة وحدها تمنح درجة البند كاملاً.",
  "تُمنح درجات الخطوات الوسيطة عندما تكون الخطوات بنودًا مستقلة (مثل: الخطوة الأولى والنهائية في السؤال 3، وخطوات السؤال 9).",
  "تُقبل الكسور المكافئة المبسّطة (‎4/8‎ تساوي ‎1/2‎) والمقارنة تتم حسابيًا بالعدد النسبي لا نصيًا.",
  "المطابقة تمنح درجة لكل زوج صحيح (4 أزواج = 4 درجات في السؤال 2)، والترتيب يمنح درجة لكل موضع صحيح (4 مراكز = 4 درجات في السؤالين 6 و9).",
  "لا يُخصم أي شيء عن الإجابة الخاطئة، ولا تُحتسب الإجابة الفارغة.",
  "الأس السالب لا يُعامل كعدد سالب، والجذر التربيبي لعدد سالب يُرفض في هذا المستوى.",
];

export function TeacherArea({ open, onClose }: Props) {
  const [pw, setPw] = useState("");
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState(false);

  if (!open) return null;

  const unlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw === PASSWORD) {
      setOk(true);
      setErr(false);
    } else {
      setErr(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] overflow-y-auto bg-bench/92 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="لوحة المعلم"
    >
      <div className="mx-auto w-full max-w-5xl px-3 py-6 sm:px-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <span className="micro text-mint">TEACHER AREA</span>
            <h2 className="text-lg font-semibold text-ink">لوحة المعلم — مفتاح الإجابة</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-raise text-lg text-muted hover:text-ink"
            aria-label="إغلاق لوحة المعلم"
          >
            ✕
          </button>
        </div>

        {!ok ? (
          <form
            onSubmit={unlock}
            className="rounded-xl border border-line bg-panel p-5 sm:p-7"
          >
            <p className="text-[14px] leading-8 text-muted">
              هذه المنطقة مخصّصة للمعلم وتحتوي على مفتاح الإجابة والحلول والدرجات.
            </p>
            <label htmlFor="teacher-pw" className="mt-4 block text-[13px] font-semibold text-mint">
              كلمة المرور
            </label>
            <input
              id="teacher-pw"
              type="password"
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                setErr(false);
              }}
              dir="ltr"
              autoComplete="current-password"
              className="mt-2 h-13 w-full max-w-sm rounded-lg border-2 border-line bg-bench px-4 font-mono text-lg text-ink outline-none focus:border-mint"
            />
            {err && (
              <p className="mt-2 text-[13px] text-brass">كلمة المرور غير صحيحة.</p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="submit"
                className="h-13 rounded-lg bg-mint px-8 text-[15px] font-bold text-bench"
              >
                دخول
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-13 rounded-lg border border-line px-6 text-[15px] font-semibold text-muted"
              >
                إلغاء
              </button>
            </div>
            <p className="mt-5 rounded-lg border border-brass/30 bg-brass/10 p-3 text-[12.5px] leading-7 text-brass">
              تنبيه: كلمة المرور هذه حاجز على مستوى المتصفح فقط (تخزين محلي في كود
              الصفحة)، وليست تشفيرًا ولا مصادقة حقيقية.
            </p>
          </form>
        ) : (
          <div className="space-y-5">
            <p className="rounded-xl border border-brass/30 bg-brass/10 p-3.5 text-[12.5px] leading-7 text-brass">
              تنبيه: كلمة المرور حاجز على مستوى المتصفح فقط (تخزين محلي في كود الصفحة)،
              وليست تشفيرًا ولا مصادقة حقيقية.
            </p>

            <section className="rounded-xl border border-line bg-panel p-4 sm:p-6">
              <h3 className="text-[15px] font-semibold text-mint">
                قواعد منح الدرجات الجزئية
              </h3>
              <ul className="mt-3 space-y-2">
                {CREDIT_RULES.map((r, i) => (
                  <li key={i} className="flex gap-3 text-[13.5px] leading-7 text-muted">
                    <span className="font-mono text-mintdim">{i + 1}.</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-line bg-panel p-4 sm:p-6">
              <h3 className="text-[15px] font-semibold text-mint">المراجع المنهجية</h3>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {UNITS.map((u) => (
                  <div key={u.title} className="rounded-lg bg-raise/70 p-3">
                    <p className="text-[13.5px] font-semibold text-ink">{u.title}</p>
                    <ul className="mt-1.5 space-y-1">
                      {u.lessons.map((l) => (
                        <li key={l} className="text-[12.5px] leading-6 text-muted">
                          {l}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] leading-6 text-muted">
                لا يحتوي الاختبار على أي مادة من الوحدتين الثالثة أو الرابعة.
              </p>
            </section>

            {QUESTIONS.map((q) => (
              <section key={q.id} className="overflow-hidden rounded-xl border border-line bg-panel">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-3">
                  <span className="font-mono text-[12px] tracking-widest text-mintdim">
                    Q{String(q.id).padStart(2, "0")}
                  </span>
                  <h3 className="text-[15px] font-semibold text-ink">{q.tag}</h3>
                  <span className="ms-auto font-mono text-[13px] tabular text-brass">
                    10 / 10
                  </span>
                </div>

                <div className="px-4 py-3 text-[12.5px] leading-6 text-muted">
                  {q.ref.unit} — {q.ref.lesson} · {q.ref.pages}
                  <br />
                  المهارة: {q.ref.skill}
                </div>

                {q.subparts.map((sp) => (
                  <div key={sp.id} className="border-t border-line px-4 py-3">
                    <p className="text-[13px] font-semibold text-mint">
                      {sp.letter}) <Rich text={sp.intro ?? ""} />
                    </p>

                    {sp.items.map((it) => (
                      <div key={it.id} className="mt-3 rounded-lg bg-raise/60 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[12.5px] font-semibold text-ink">
                            <Rich text={it.label ?? KIND_LABEL[it.kind]} />
                            {it.tex && (
                              <span className="mx-2 inline-block align-middle">
                                <Tex tex={it.tex} />
                              </span>
                            )}
                          </p>
                          <span className="rounded-full bg-brass/15 px-2.5 py-1 font-mono text-[12px] font-bold tabular text-brass">
                            {it.points} درجات
                          </span>
                        </div>

                        <dl className="mt-2.5 space-y-2 text-[13.5px] leading-7">
                          <div>
                            <dt className="float-start me-2 font-bold text-mintdim">
                              الإجابة الصحيحة:
                            </dt>
                            <dd className="text-ink">
                              {it.kind === "input" ? (
                                <span className="flex flex-wrap items-center gap-2">
                                  <Tex tex={it.correctTex ?? ""} />
                                  <span dir="ltr" className="font-mono text-[12.5px] text-muted">
                                    {(it.accept ?? []).join(" | ")}
                                  </span>
                                </span>
                              ) : it.kind === "mc" ? (
                                <span>
                                  {it.options?.find((o) => o.id === it.correctOption)?.tex ? (
                                    <Tex
                                      tex={
                                        it.options!.find((o) => o.id === it.correctOption)!
                                          .tex as string
                                      }
                                    />
                                  ) : (
                                    it.options?.find((o) => o.id === it.correctOption)?.text
                                  )}
                                </span>
                              ) : it.kind === "match" ? (
                                <span className="flex flex-wrap gap-x-4 gap-y-1">
                                  {(it.left ?? []).map((l) => (
                                    <span key={l.id} className="flex items-center gap-1.5">
                                      <Tex tex={l.tex} />
                                      <span className="text-muted">←</span>
                                      <Tex
                                        tex={
                                          it.right?.find(
                                            (r) => r.id === it.pairs?.[l.id],
                                          )?.tex ?? ""
                                        }
                                      />
                                    </span>
                                  ))}
                                </span>
                              ) : (
                                <span className="flex flex-wrap items-center gap-2">
                                  {(it.sequence ?? []).map((id, i) => (
                                    <span key={id} className="flex items-center gap-2">
                                      {i > 0 && <span className="text-muted">‹</span>}
                                      <Tex
                                        tex={
                                          it.options?.find((o) => o.id === id)?.tex ?? ""
                                        }
                                      />
                                    </span>
                                  ))}
                                </span>
                              )}
                            </dd>
                          </div>

                          <div>
                            <dt className="float-start me-2 font-bold text-mintdim">
                              الحل:
                            </dt>
                            <dd className="text-muted">
                              <Rich text={it.solution} />
                            </dd>
                          </div>

                          <div>
                            <dt className="float-start me-2 font-bold text-mintdim">
                              القاعدة:
                            </dt>
                            <dd className="text-muted">
                              <Rich text={it.rule} />
                            </dd>
                          </div>

                          {it.common && (
                            <div>
                              <dt className="float-start me-2 font-bold text-brass">
                                الخطأ الشائع:
                              </dt>
                              <dd className="text-muted">
                                <Rich text={it.common} />
                              </dd>
                            </div>
                          )}
                        </dl>
                      </div>
                    ))}
                  </div>
                ))}
              </section>
            ))}

            <div className="flex justify-end pb-6">
              <button
                type="button"
                onClick={onClose}
                className="h-13 rounded-lg border border-line px-6 text-[15px] font-semibold text-muted"
              >
                إغلاق اللوحة
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
