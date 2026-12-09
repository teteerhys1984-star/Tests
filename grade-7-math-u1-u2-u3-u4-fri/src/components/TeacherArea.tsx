import { useMemo, useState } from "react";
import type { Part, StoredAttempt } from "../types";
import { MathText, M } from "./MathText";
import { Figure, FIGURE_META } from "./figures";
import { Icons } from "./Icons";
import { ResultDetails } from "./ResultDetails";
import { MarksBreakdown } from "./MarksBreakdown";
import { EXAM_ID } from "../config";
import { QUESTIONS, QUESTION_ORDER, TOTAL_MARKS, TOTAL_PARTS, getOrderedQuestions } from "../data/questions";
import { buildUnitCoverage } from "../data/coverage";
import { LESSON_BY_ID } from "../data/lessons";
import { runVerification } from "../lib/verify";
import { ContactBar } from "./ContactBar";

type Tab = "overview" | "questions" | "coverage" | "figures" | "verification" | "attempts";

const TABS: { id: Tab; label: string; icon: keyof typeof Icons }[] = [
  { id: "overview", label: "نظرة عامة", icon: "grid" },
  { id: "questions", label: "الأسئلة والحلول", icon: "file" },
  { id: "coverage", label: "خريطة التغطية", icon: "book" },
  { id: "figures", label: "الرسومات والهندسة", icon: "shapes" },
  { id: "verification", label: "تقرير التحقق", icon: "shield" },
  { id: "attempts", label: "محاولات الطالبات", icon: "chart" },
];

export function TeacherArea({
  attempts,
  onLogout,
  onBack,
  onDownloadAttempt,
  onResendAttempt,
}: {
  attempts: StoredAttempt[];
  onLogout: () => void;
  onBack: () => void;
  onDownloadAttempt?: (attempt: StoredAttempt) => void;
  onResendAttempt?: (attempt: StoredAttempt) => Promise<boolean>;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [openAttempt, setOpenAttempt] = useState<string | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);
  const checks = useMemo(() => runVerification(), []);
  const failed = checks.filter((c) => !c.pass);
  const coverage = useMemo(() => buildUnitCoverage(QUESTION_ORDER), []);
  const ordered = getOrderedQuestions(QUESTION_ORDER);

  return (
    <div className="min-h-screen bg-[#F8F7FC]">
      <header className="no-print border-b border-[#E5E0EE] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0ECF8] text-[#7664A8]">
              <Icons.lock size={20} />
            </span>
            <div>
              <h1 className="font-bold text-[#302D40]">منطقة المعلم</h1>
              <p className="text-xs text-[#777286]">رياضيات الصف السابع — <span dir="ltr">{EXAM_ID}</span></p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-[#E5E0EE] px-3 py-2 text-sm text-[#777286] hover:border-[#B6A8D8]">
              <Icons.print size={16} /> طباعة
            </button>
            <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-xl border border-[#E5E0EE] px-3 py-2 text-sm text-[#777286] hover:border-[#B6A8D8]">
              <Icons.arrowRight size={16} /> واجهة الطالبة
            </button>
            <button type="button" onClick={onLogout} className="inline-flex items-center gap-2 rounded-xl bg-[#302D40] px-3 py-2 text-sm text-white hover:bg-[#49445E]">
              <Icons.logout size={16} /> خروج
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-3">
          {TABS.map((t) => {
            const Icon = Icons[t.icon];
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                  tab === t.id ? "bg-[#7664A8] text-white" : "text-[#777286] hover:bg-[#F0ECF8] hover:text-[#7664A8]"
                }`}
              >
                <Icon size={16} /> {t.label}
                {t.id === "verification" && failed.length > 0 && (
                  <span className="rounded-full bg-[#B0566C] px-1.5 text-[10px] text-white"><M tex={String(failed.length)} /></span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="mb-5 hidden rounded-xl bg-[#FBF4E5] p-3 text-xs leading-6 text-[#94712B] print:block">
          هذا القسم للمعلم. كلمة المرور حاجز واجهة فقط، والمحتوى موجود داخل تطبيق المتصفح دون حماية خادمية.
        </div>

        {tab === "overview" && (
          <div className="space-y-6">
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "أسئلة رئيسية", value: QUESTIONS.length, icon: "file" as const },
                { label: "فرعًا", value: TOTAL_PARTS, icon: "grid" as const },
                { label: "علامة", value: TOTAL_MARKS, icon: "chart" as const },
                { label: "دروس مغطاة", value: 16, icon: "book" as const },
              ].map((card) => {
                const Icon = Icons[card.icon];
                return (
                  <div key={card.label} className="rounded-2xl border border-[#E5E0EE] bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-[#777286]">{card.label}</span>
                      <span className="text-[#B6A8D8]"><Icon size={20} /></span>
                    </div>
                    <div className="mt-2 text-3xl font-extrabold text-[#7664A8]"><M tex={String(card.value)} /></div>
                  </div>
                );
              })}
            </section>

            <section className="rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-bold text-[#302D40]">توزيع العلامات</h2>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E0EE] text-[#777286]">
                      <th className="py-2 text-right">السؤال</th>
                      <th className="py-2 text-right">الفروع</th>
                      <th className="py-2 text-right">العلامات</th>
                      <th className="py-2 text-right">الدروس الداخلية</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordered.map((q, i) => (
                      <tr key={q.id} className="border-b border-[#F0ECF8]">
                        <td className="py-2.5"><M tex={String(i + 1)} /></td>
                        <td className="py-2.5"><M tex={String(q.parts.length)} /></td>
                        <td className="py-2.5"><M tex={String(q.parts.reduce((s, p) => s + p.marks, 0))} /></td>
                        <td className="py-2.5">
                          <span className="inline-flex flex-wrap gap-1">
                            {[...new Set(q.parts.map((p) => p.lessonId))].map((id) => (
                              <span key={id} className="rounded-md bg-[#F0ECF8] px-2 py-0.5 text-xs text-[#7664A8]">
                                D<M tex={String(id)} />
                              </span>
                            ))}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="font-bold text-[#302D40]">
                      <td className="py-3">المجموع</td>
                      <td><M tex={String(TOTAL_PARTS)} /></td>
                      <td><M tex={String(TOTAL_MARKS)} /></td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section className="rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm">
              <h2 className="mb-3 font-bold text-[#302D40]">الترتيب الفعلي المعروض للطالبة</h2>
              <p className="mb-3 text-sm leading-7 text-[#777286]">
                الترتيب ثابت ولا يتغير بعد التحديث أو استعادة المحاولة. الأرقام بين قوسين هي مراجع الدروس الداخلية، ولا تظهر في واجهة الطالبة.
              </p>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {ordered.map((q, i) => (
                  <div key={q.id} className="rounded-xl border border-[#E5E0EE] bg-[#F8F7FC] px-3 py-2 text-center">
                    <div className="text-sm font-bold text-[#7664A8]"><M tex={String(i + 1)} /></div>
                    <div className="mt-1 text-[10px] text-[#777286]">
                      {[...new Set(q.parts.map((p) => p.lessonId))].map((id) => `L${id}`).join("+")}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className={`rounded-3xl border p-5 ${
              failed.length === 0 ? "border-[#8FC8C1] bg-[#EAF5F3]" : "border-[#E5B4C9] bg-[#FCECEF]"
            }`}>
              <div className="flex items-center gap-3">
                <Icons.shield size={22} />
                <div>
                  <h2 className="font-bold text-[#302D40]">
                    {failed.length === 0 ? "نجحت جميع فحوص البنية والحساب والهندسة وKaTeX" : "توجد فحوص تحتاج إلى مراجعة"}
                  </h2>
                  <p className="text-sm text-[#5D5770]">
                    عدد الفحوص: <M tex={String(checks.length)} /> — غير الناجح: <M tex={String(failed.length)} />
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === "questions" && (
          <div className="space-y-6">
            {ordered.map((q, qi) => (
              <section key={q.id} className="overflow-hidden rounded-3xl border border-[#E5E0EE] bg-white shadow-sm">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0EE] bg-[#F8F7FC] px-5 py-4">
                  <h2 className="font-bold text-[#302D40]">السؤال <M tex={String(qi + 1)} /></h2>
                  <span className="text-sm text-[#7664A8]"><M tex={String(q.parts.reduce((s, p) => s + p.marks, 0))} /> علامات</span>
                </header>
                <div className="space-y-5 p-5">
                  {q.intro && <p className="text-sm leading-8"><MathText text={q.intro} /></p>}
                  {q.figure && <Figure id={q.figure} />}
                  {q.parts.map((part, pi) => (
                    <TeacherPart key={part.id} part={part} label={`${qi + 1}.${pi + 1}`} showFigure={!q.figure || part.figure !== q.figure} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {tab === "coverage" && (
          <div className="space-y-6">
            {coverage.map((unit) => (
              <section key={unit.id} className="rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm">
                <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-bold text-[#302D40]">{unit.title}</h2>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${unit.covered ? "bg-[#EAF5F3] text-[#28756D]" : "bg-[#FCECEF] text-[#B0566C]"}`}>
                    {unit.covered ? "مغطاة" : "ناقصة"} — <M tex={String(unit.refCount)} /> موضع
                  </span>
                </header>
                <div className="grid gap-3 lg:grid-cols-2">
                  {unit.lessons.map((lesson) => (
                    <article key={lesson.lessonId} className="rounded-2xl border border-[#E5E0EE] p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs text-[#7664A8]">الدرس <M tex={String(lesson.lessonId)} /> — ص <M tex={String(lesson.sourcePage)} /></p>
                          <h3 className="mt-1 font-semibold text-[#302D40]">{lesson.title}</h3>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#F0ECF8] px-2 py-1 text-[10px] text-[#7664A8]"><M tex={String(lesson.refs.length)} /> فروع</span>
                      </div>
                      <p className="mt-2 text-[11px] leading-5 text-[#777286]" dir="ltr">{lesson.contentRef} | {lesson.assessmentRef} | {lesson.practiceRef}</p>
                      <ul className="mt-3 space-y-2">
                        {lesson.refs.map((ref) => (
                          <li key={ref.partId} className="rounded-xl bg-[#F8F7FC] p-2.5 text-xs leading-6">
                            <span className="font-semibold text-[#7664A8]">س<M tex={String(ref.questionNumber)} /> / فرع <M tex={ref.partLabel} /></span>
                            <span className="mr-1 text-[#302D40]">{ref.skill}</span>
                            <span className="mr-1 text-[#777286]">(ص <M tex={String(ref.sourcePage)} />)</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {tab === "figures" && (
          <div className="space-y-6">
            {FIGURE_META.map((meta) => (
              <section key={meta.id} className="rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm">
                <h2 className="font-bold text-[#302D40]">{meta.title}</h2>
                <p className="mt-1 text-sm leading-7 text-[#777286]">{meta.description}</p>
                <p className="mt-1 text-xs text-[#777286]" dir="ltr">{meta.data}</p>
                <div className="mt-4"><Figure id={meta.id} /></div>
              </section>
            ))}
          </div>
        )}

        {tab === "verification" && (
          <section className="rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-[#302D40]">تقرير التحقق الحسابي والهندسي والبرمجي</h2>
                <p className="mt-1 text-sm text-[#777286]">تُشغّل الفحوص على بيانات الأسئلة والإحداثيات المستخدمة في الرسوم نفسها.</p>
              </div>
              <span className={`rounded-full px-4 py-2 text-sm font-semibold ${failed.length === 0 ? "bg-[#EAF5F3] text-[#28756D]" : "bg-[#FCECEF] text-[#B0566C]"}`}>
                ناجح <M tex={String(checks.length - failed.length)} /> / <M tex={String(checks.length)} />
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-[#E5E0EE] text-right text-[#777286]">
                    <th className="py-2">الحالة</th>
                    <th className="py-2">التصنيف</th>
                    <th className="py-2">الفحص</th>
                    <th className="py-2">التفاصيل</th>
                  </tr>
                </thead>
                <tbody>
                  {checks.map((check) => (
                    <tr key={check.id} className="border-b border-[#F0ECF8] align-top">
                      <td className="py-3">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${check.pass ? "bg-[#EAF5F3] text-[#28756D]" : "bg-[#FCECEF] text-[#B0566C]"}`}>
                          {check.pass ? <Icons.check size={12} /> : <Icons.x size={12} />}
                          {check.pass ? "ناجح" : "فاشل"}
                        </span>
                      </td>
                      <td className="py-3 text-[#777286]">{check.category}</td>
                      <td className="py-3 font-medium text-[#302D40]">{check.title}</td>
                      <td className="py-3 text-xs leading-6 text-[#777286]" dir="auto">{check.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === "attempts" && (
          <div className="space-y-4">
            {attempts.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#B6A8D8] bg-white p-10 text-center">
                <Icons.chart size={32} className="mx-auto text-[#B6A8D8]" />
                <p className="mt-3 font-semibold text-[#302D40]">لا توجد محاولات مسلّمة بعد</p>
                <p className="mt-1 text-sm text-[#777286]">تُحفظ النتائج على هذا الجهاز فقط بعد تسليم الاختبار.</p>
              </div>
            ) : (
              attempts.map((attempt, index) => (
                <section key={attempt.id} className="overflow-hidden rounded-3xl border border-[#E5E0EE] bg-white shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                      <p className="text-xs text-[#777286]">المحاولة <M tex={String(index + 1)} /></p>
                      <h2 className="mt-1 font-bold text-[#302D40]">{attempt.name}</h2>
                      <p className="mt-1 text-sm text-[#777286]">
                        صحيحة <M tex={String(attempt.result.correctCount)} /> | جزئية <M tex={String(attempt.result.partialCount)} /> | خاطئة <M tex={String(attempt.result.wrongCount)} /> | غير مجابة <M tex={String(attempt.result.unansweredCount)} />
                      </p>
                      <p className="mt-1 text-xs text-[#777286]" dir="ltr">
                        {attempt.submittedAt ?? attempt.id}
                      </p>
                      <span
                        className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          attempt.sheetsStatus === "success"
                            ? "bg-[#EAF5F3] text-[#28756D]"
                            : attempt.sheetsStatus === "failed"
                              ? "bg-[#FCECEF] text-[#B0566C]"
                              : "bg-[#F0EEF3] text-[#777286]"
                        }`}
                      >
                        {attempt.sheetsStatus === "success"
                          ? "أكّد الخادم الاستلام"
                          : attempt.sheetsStatus === "failed"
                            ? "معلقة لإعادة الإرسال (لم يصل تأكيد)"
                            : attempt.sheetsStatus === "sending"
                              ? "جارٍ الإرسال"
                              : "حالة الإرسال غير مسجلة على هذا الجهاز"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-left">
                        <p className="font-bold text-[#7664A8]"><M tex={`${attempt.result.total} / ${attempt.result.maxTotal}`} /></p>
                        <p className="text-sm text-[#777286]"><M tex={`${attempt.result.percentage}\\%`} /></p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenAttempt(openAttempt === attempt.id ? null : attempt.id)}
                        className="no-print rounded-xl border border-[#E5E0EE] px-4 py-2 text-sm text-[#7664A8] hover:border-[#B6A8D8]"
                      >
                        {openAttempt === attempt.id ? "إخفاء التفاصيل" : "عرض التفاصيل"}
                      </button>
                    </div>
                  </div>
                  {openAttempt === attempt.id && (
                    <div className="border-t border-[#E5E0EE] bg-[#F8F7FC] p-4">
                      <div className="no-print flex flex-wrap gap-2">
                        {onDownloadAttempt && (
                          <button
                            type="button"
                            onClick={() => onDownloadAttempt(attempt)}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#7664A8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#675595]"
                          >
                            <Icons.download size={15} /> تنزيل تقرير TXT
                          </button>
                        )}
                        {onResendAttempt && (
                          <button
                            type="button"
                            disabled={resendingId === attempt.id}
                            onClick={async () => {
                              setResendingId(attempt.id);
                              try {
                                await onResendAttempt(attempt);
                              } finally {
                                setResendingId(null);
                              }
                            }}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#B6A8D8] bg-white px-4 py-2 text-sm font-semibold text-[#7664A8] hover:bg-[#F0ECF8] disabled:opacity-60"
                          >
                            {resendingId === attempt.id ? "جارٍ إعادة الإرسال…" : "إعادة الإرسال بالمعرّف نفسه"}
                          </button>
                        )}
                      </div>
                      <MarksBreakdown result={attempt.result} order={attempt.order} />
                      <div className="mt-4">
                        <ResultDetails result={attempt.result} answers={attempt.answers} order={attempt.order} compact />
                      </div>
                    </div>
                  )}
                </section>
              ))
            )}
          </div>
        )}
      </main>
      <ContactBar />
    </div>
  );
}

function TeacherPart({ part, label, showFigure }: { part: Part; label: string; showFigure: boolean }) {
  const lesson = LESSON_BY_ID[part.lessonId];
  return (
    <article className="rounded-2xl border border-[#E5E0EE] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#7664A8]">الفرع <M tex={label} /></span>
          <span className="rounded-full bg-[#F0ECF8] px-2 py-0.5 text-[10px] text-[#777286]">
            {lesson?.title} — ص <M tex={String(part.sourcePage)} />
          </span>
        </div>
        <span className="text-xs text-[#777286]"><M tex={String(part.marks)} /> علامات</span>
      </div>
      <p className="text-sm leading-8"><MathText text={part.prompt} /></p>
      {showFigure && part.figure && <Figure id={part.figure} className="mt-3" />}
      {part.kind === "mcq" && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {part.options.map((option, oi) => (
            <div
              key={oi}
              className={`flex items-start gap-2 rounded-xl border p-2.5 text-sm ${
                oi === part.correct ? "border-[#8FC8C1] bg-[#EAF5F3]" : "border-[#E5E0EE]"
              }`}
            >
              <span dir="ltr" className="font-bold">{String.fromCharCode(65 + oi)}</span>
              <span className="flex-1"><MathText text={option} /></span>
              {oi === part.correct && <Icons.check size={14} className="mt-1 shrink-0 text-[#28756D]" />}
            </div>
          ))}
        </div>
      )}
      <div className="mt-3 rounded-xl bg-[#EAF5F3] p-3 text-sm">
        <span className="font-semibold text-[#28756D]">الإجابة النموذجية: </span>
        <MathText text={part.answerTex} />
      </div>
      <div className="mt-3 rounded-xl border border-[#E5E0EE] p-3">
        <p className="mb-2 text-sm font-semibold">خطوات الحل</p>
        <ol className="space-y-1.5">
          {part.steps.map((step, i) => (
            <li key={i} className="flex gap-2 text-sm leading-7 text-[#5D5770]">
              <span className="text-[#7664A8]"><M tex={String(i + 1)} />)</span>
              <span><MathText text={step} /></span>
            </li>
          ))}
        </ol>
        <p className="mt-2 border-t border-[#E5E0EE] pt-2 text-sm leading-7 text-[#5D5770]">
          <span className="font-semibold text-[#7664A8]">التفسير: </span><MathText text={part.explanation} />
        </p>
        <p className="mt-2 text-xs text-[#777286]">المهارة: {part.skill}</p>
      </div>
    </article>
  );
}