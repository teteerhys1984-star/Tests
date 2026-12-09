import { useMemo, useState } from "react";
import type { AttemptRecord } from "../lib/types";
import { TEACHER_PASSWORD } from "../lib/types";
import { QUESTIONS, TOTAL_PARTS, TOTAL_POINTS } from "../data/questions";
import { loadAttempts, saveAttempts } from "../lib/storage";
import { fmtScore } from "../lib/grading";
import MathText from "../components/MathText";
import { PART_LABELS } from "../components/PartWidgets";
import { fracTex } from "../lib/markup";
import {
  IconLock,
  IconCheck,
  IconPrinter,
  IconTrash,
  IconChevronDown,
  IconArrowRight,
  IconBook,
  IconMap,
  IconClipboard,
  IconEye,
  LogoMark,
} from "../components/icons";

type Tab = "questions" | "coverage" | "attempts";
type PrintMode = "exam" | "key" | "attempts";

export default function TeacherArea({ onExit }: { onExit: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pass, setPass] = useState("");
  const [bad, setBad] = useState(false);

  if (!unlocked) {
    return (
      <Gate
        pass={pass}
        bad={bad}
        onPass={(v) => {
          setPass(v);
          if (bad) setBad(false);
        }}
        onSubmit={() => {
          if (pass === TEACHER_PASSWORD) {
            setUnlocked(true);
            setBad(false);
          } else setBad(true);
        }}
        onExit={onExit}
      />
    );
  }
  return <TeacherPanel onExit={onExit} />;
}

function Gate({
  pass,
  bad,
  onPass,
  onSubmit,
  onExit,
}: {
  pass: string;
  bad: boolean;
  onPass: (v: string) => void;
  onSubmit: () => void;
  onExit: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 pb-24">
      <div className={`w-full max-w-sm rounded-2xl border border-line bg-card p-7 shadow-(--shadow-pop) ${bad ? "anim-shake" : "anim-pop"}`}>
        <div className="mb-5 flex flex-col items-center text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <IconLock size={26} />
          </span>
          <h1 className="font-display text-xl font-bold text-ink">منطقة المعلم</h1>
          <p className="mt-1 text-[12.5px] text-muted">أدخل كلمة المرور للوصول إلى مفاتيح الإجابة والحلول</p>
        </div>
        <input
          type="password"
          dir="ltr"
          value={pass}
          onChange={(e) => onPass(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSubmit()}
          placeholder="••••••••"
          aria-label="كلمة مرور المعلم"
          className={`w-full rounded-xl border bg-canvas px-4 py-3 text-center text-[16px] font-semibold tracking-widest text-ink outline-none transition-colors ${
            bad ? "border-wrong bg-wrong-soft" : "border-line focus:border-primary focus:bg-primary-soft/40"
          }`}
        />
        {bad && <p className="mt-2 text-center text-[12px] font-medium text-wrong">كلمة المرور غير صحيحة</p>}
        <button
          type="button"
          onClick={onSubmit}
          className="mt-4 w-full rounded-xl bg-primary px-6 py-3 font-display text-[15px] font-bold text-white transition-colors hover:bg-primary-deep"
        >
          دخول
        </button>
        <p className="mt-4 rounded-lg bg-canvas-2/70 p-3 text-center text-[11px] leading-relaxed text-muted">
          ملاحظة أمنية: كلمة المرور الثابتة داخل المتصفح حاجز واجهة فقط، وليست حماية خادمية حقيقية أو تشفيراً.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-3 flex w-full items-center justify-center gap-1.5 text-[12.5px] font-medium text-muted transition-colors hover:text-primary"
        >
          <IconArrowRight size={14} />
          العودة إلى واجهة الطالب
        </button>
      </div>
    </div>
  );
}

export function TeacherPanel({ onExit }: { onExit: () => void }) {
  const [tab, setTab] = useState<Tab>("questions");
  const [printMode, setPrintMode] = useState<PrintMode | null>(null);
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() => loadAttempts());
  const [openAttempt, setOpenAttempt] = useState<string | null>(null);

  const doPrint = (mode: PrintMode) => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
      setPrintMode(null);
    }, 60);
  };

  const removeAttempt = (id: string) => {
    const next = attempts.filter((a) => a.id !== id);
    setAttempts(next);
    saveAttempts(next);
  };

  const coverage = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const q of QUESTIONS)
      q.parts.forEach((p, pi) => {
        const label = `س${q.id} – فقرة ${PART_LABELS[pi]}`;
        for (const t of p.topics) {
          if (!map.has(t)) map.set(t, []);
          map.get(t)!.push(label);
        }
      });
    return Array.from(map.entries());
  }, []);

  /* ---------- المنطقة الرئيسية ---------- */
  return (
    <div className={`min-h-screen pb-24 ${printMode ? `printing-${printMode}` : ""}`}>
      <header className="no-print sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <LogoMark size={32} />
            <div className="leading-tight">
              <p className="font-display text-[14px] font-bold text-ink">منطقة المعلم</p>
              <p className="text-[11px] text-muted">اختبار الجبر — الصف الثامن</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => doPrint("exam")} className="flex items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11.5px] font-semibold text-muted transition-colors hover:border-primary hover:text-primary">
              <IconPrinter size={13} /> طباعة الاختبار
            </button>
            <button type="button" onClick={() => doPrint("key")} className="flex items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11.5px] font-semibold text-muted transition-colors hover:border-primary hover:text-primary">
              <IconPrinter size={13} /> طباعة مفتاح الإجابة
            </button>
            <button type="button" onClick={() => doPrint("attempts")} className="flex items-center gap-1 rounded-lg border border-line bg-card px-2.5 py-1.5 text-[11.5px] font-semibold text-muted transition-colors hover:border-primary hover:text-primary">
              <IconPrinter size={13} /> طباعة المحاولات
            </button>
            <button type="button" onClick={onExit} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-[11.5px] font-bold text-white transition-colors hover:bg-primary-deep">
              <IconArrowRight size={13} /> خروج
            </button>
          </div>
        </div>
        {/* التبويبات */}
        <div className="mx-auto flex max-w-4xl gap-1 px-4 pb-2 sm:px-6">
          {(
            [
              { id: "questions", label: "الأسئلة والحلول", icon: <IconBook size={14} /> },
              { id: "coverage", label: "التغطية ومعايير التصحيح", icon: <IconMap size={14} /> },
              { id: "attempts", label: `محاولات الطلاب (${attempts.length})`, icon: <IconEye size={14} /> },
            ] as { id: Tab; label: string; icon: React.ReactNode }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-bold transition-colors ${
                tab === t.id ? "bg-primary-soft text-primary" : "text-muted hover:bg-canvas-2 hover:text-ink"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-5 sm:px-6">
        {/* ======= تبويب الأسئلة والحلول ======= */}
        <div className={`qa-section space-y-5 ${tab !== "questions" ? "hidden print:block" : ""}`}>
            <div className="key-only mb-4 rounded-xl border border-teal/40 bg-teal-soft p-4 text-[12.5px] leading-relaxed text-teal-deep">
              <b>مفتاح الإجابة والحلول التفصيلية</b> — مجموع علامات الاختبار {TOTAL_POINTS} علامة موزعة على {TOTAL_PARTS} فقرة
              ضمن 10 أسئلة رئيسية. الفقرات بعلامة كاملة (اختيار/كسر/عدد) تُصحح كلياً، وفقرة الترتيب تمنح علامة جزئية بحسب
              عدد المواضع الصحيحة، وفقرة إكمال الفراغات تمنح علامة لكل فراغ صحيح. يُقبل أي كسر مكافئ للكسر النموذجي.
            </div>

            {QUESTIONS.map((q, qi) => (
              <section key={q.id} className="print-card anim-rise rounded-2xl border border-line bg-card p-5 shadow-(--shadow-card) sm:p-6" style={{ animationDelay: `${qi * 0.03}s` }}>
                <header className="mb-4 border-b border-line pb-3">
                  <h2 className="font-display text-lg font-bold text-ink">السؤال {q.id}</h2>
                  <p className="mt-0.5 text-[13px] text-muted">{q.intro}</p>
                </header>

                <div className="space-y-5">
                  {q.parts.map((part, pi) => (
                    <article key={part.id} className="rounded-xl bg-canvas/60 p-4">
                      <div className="mb-2 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-primary px-2 py-0.5 text-[11.5px] font-bold text-white">فقرة {PART_LABELS[pi]}</span>
                        <span className="rounded-md border border-line bg-card px-2 py-0.5 text-[10.5px] font-semibold text-muted">{part.skill}</span>
                        <span className="rounded-md bg-accent-soft px-2 py-0.5 text-[10.5px] font-bold text-accent-deep" dir="ltr">
                          {part.points} {part.points === 1 ? "علامة" : "علامات"}
                        </span>
                      </div>

                      <MathText block text={part.prompt} className="mb-3 text-[14.5px] font-medium leading-loose text-ink" />

                      {part.type === "mcq" && (
                        <ul className="mb-3 grid gap-1.5 sm:grid-cols-2">
                          {part.options.map((op, oi) => (
                            <li
                              key={oi}
                              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[13.5px] ${
                                oi === part.correct
                                  ? "border-teal bg-teal-soft font-bold text-teal-deep"
                                  : "border-line bg-card text-ink"
                              }`}
                            >
                              <span dir="ltr" className="font-bold">{String.fromCharCode(65 + oi)})</span>
                              <MathText text={op} />
                              {oi === part.correct && <IconCheck size={14} className="mr-auto shrink-0" />}
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="key-only space-y-3">
                        {part.type !== "mcq" && (
                          <p className="flex flex-wrap items-center gap-2 rounded-lg bg-teal-soft px-3 py-2 text-[13.5px] font-bold text-teal-deep">
                            الإجابة النموذجية:
                            {part.type === "fraction" && <MathText text={`{{${fracTex(part.answer.n, part.answer.d)}}}`} />}
                            {part.type === "number" && <span dir="ltr">{part.answer}</span>}
                            {part.type === "fill" && (
                              <span className="flex flex-wrap items-center gap-1">
                                {part.blanks.map((b, bi) => (
                                  <span key={bi} className="rounded bg-card px-2 py-0.5">
                                    فراغ {bi + 1}: <MathText text={`{{${fracTex(b.n, b.d)}}}`} />
                                  </span>
                                ))}
                              </span>
                            )}
                            {part.type === "ordering" && (
                              <span>الترتيب الصحيح هو ترتيب الخطوات كما وردت في الحل أدناه (1 ← 2 ← 3 ← 4)</span>
                            )}
                          </p>
                        )}

                        {part.type === "mcq" && (
                          <p className="rounded-lg bg-teal-soft px-3 py-2 text-[13px] font-bold text-teal-deep">
                            الإجابة الصحيحة: الخيار {String.fromCharCode(65 + part.correct)}
                          </p>
                        )}

                        <div>
                          <p className="mb-1 text-[11.5px] font-bold text-primary">الحل الرياضي التفصيلي</p>
                          <ol className="space-y-1">
                            {part.solution.map((st, si) => (
                              <li key={si} className="flex gap-2 text-[13px] leading-relaxed text-ink">
                                <span dir="ltr" className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded bg-primary-soft text-[10.5px] font-bold text-primary">{si + 1}</span>
                                <MathText text={st} className="leading-loose" />
                              </li>
                            ))}
                          </ol>
                        </div>

                        <p className="rounded-lg border-r-4 border-accent bg-accent-soft/60 px-3 py-2 text-[12.5px] leading-relaxed text-ink">
                          <b className="text-accent-deep">القاعدة: </b>
                          <MathText text={part.rule} />
                        </p>

                        <p className="text-[11px] leading-relaxed text-muted">
                          <b>المرجع:</b> {part.ref.unit} — {part.ref.lesson}
                          <span dir="ltr" className="num-input mx-1 rounded bg-canvas-2 px-1.5 py-0.5 text-[10px]">{part.ref.file}</span>
                          (مستودع Interactive-Algebra-Grade8)
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
        </div>

        {/* ======= تبويب التغطية ومعايير التصحيح ======= */}
        <div className={`key-only space-y-5 ${tab !== "coverage" ? "hidden print:block" : ""}`}>
            <section className="print-card anim-rise rounded-2xl border border-line bg-card p-5 shadow-(--shadow-card) sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent-deep"><IconClipboard size={16} /></span>
                معايير توزيع العلامات والعلامات الجزئية
              </h2>
              <ul className="grid gap-2 text-[13px] leading-relaxed text-ink sm:grid-cols-2">
                <li className="rounded-lg bg-canvas-2/70 p-3">العلامة الكلية <b className="text-primary">{TOTAL_POINTS}</b> موزعة على <b className="text-primary">{TOTAL_PARTS}</b> فقرة في 10 أسئلة.</li>
                <li className="rounded-lg bg-canvas-2/70 p-3">الفقرات الأساسية بعلامة <b>1</b>، والفقرات متعددة الخطوات بعلامتَين <b>2</b>.</li>
                <li className="rounded-lg bg-canvas-2/70 p-3">فقرة ترتيب الخطوات ({`س8 – ج`}) تمنح <b className="text-accent-deep">علامة جزئية</b>: (عدد المواضع الصحيحة ÷ 4) × 2.</li>
                <li className="rounded-lg bg-canvas-2/70 p-3">فقرة إكمال الفراغات ({`س5 – ب`}) تمنح علامة واحدة لكل فراغ صحيح من فراغَين.</li>
                <li className="rounded-lg bg-canvas-2/70 p-3">إجابات الكسور تُقبل بأي صيغة مكافئة (مثل 2/4 = 1/2) بعد الاختصار الآلي وتوحيد الإشارة.</li>
                <li className="rounded-lg bg-canvas-2/70 p-3">الاختيار من متعدد والعدد والكسر الكامل: علامة كاملة أو صفر لكل فقرة. الفقرات غير المجابة تُحسب صفراً وتُعرض منفصلة.</li>
              </ul>
            </section>

            <section className="print-card anim-rise rounded-2xl border border-line bg-card p-5 shadow-(--shadow-card) sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-soft text-teal-deep"><IconMap size={16} /></span>
                خريطة تغطية موضوعات الوحدتين
              </h2>
              <div className="overflow-hidden rounded-xl border border-line">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="bg-canvas-2 text-start">
                      <th className="px-3 py-2 text-start font-bold text-ink">الموضوع</th>
                      <th className="px-3 py-2 text-start font-bold text-ink">الفقرات التي تغطيه</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coverage.map(([topic, refs], i) => (
                      <tr key={topic} className={i % 2 ? "bg-canvas/60" : "bg-card"}>
                        <td className="px-3 py-2 font-medium text-ink">{topic}</td>
                        <td className="px-3 py-2 text-muted">{refs.join(" ، ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                تغطي الفقرات الوحدتين الأولى والثانية كاملتين بمزيج غير متسلسل: الأسئلة 1 و 3 و 5 من الوحدة الأولى،
                والأسئلة 2 و 4 و 6 و 8 من الوحدة الثانية، والأسئلة 7 و 9 و 10 مندمجة بين الوحدتين.
                ملفات المصدر في مستودع Interactive-Algebra-Grade8 ضمن src/data/unit1 و src/data/unit2.
              </p>
            </section>
        </div>

        {/* ======= تبويب محاولات الطلاب ======= */}
        <div className={`attempts-only space-y-3 ${tab !== "attempts" ? "hidden print:block" : ""}`}>
            <section className="print-card anim-rise rounded-2xl border border-line bg-card p-5 shadow-(--shadow-card)">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary"><IconEye size={16} /></span>
                محاولات الطلاب المسلّمة
              </h2>
              <p className="mt-1 text-[12px] text-muted">
                تُحفظ المحاولات في متصفح هذا الجهاز (localStorage) — عددها: {attempts.length}
              </p>
            </section>

            {attempts.length === 0 && (
              <p className="rounded-xl border border-dashed border-line bg-card p-8 text-center text-[13px] text-muted">
                لا توجد محاولات مسلّمة بعد. عندما يسلّم طالب اختبارَه من هذا المتصفح ستظهر محاولته هنا.
              </p>
            )}

            {attempts.map((a) => (
              <section key={a.id} className="print-card anim-rise overflow-hidden rounded-2xl border border-line bg-card shadow-(--shadow-card)">
                <div className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[15px] font-bold text-ink">{a.name}</p>
                    <p className="text-[11px] text-muted">{a.date}</p>
                  </div>
                  <span className="rounded-lg bg-primary-soft px-3 py-1.5 font-display text-[13.5px] font-bold text-primary" dir="ltr">
                    {fmtScore(a.total)} / {a.max}
                  </span>
                  <span className="rounded-lg bg-canvas-2 px-2.5 py-1.5 text-[12px] font-bold text-muted" dir="ltr">{a.percent}%</span>
                  <span className="rounded-lg bg-teal-soft px-2.5 py-1.5 text-[11.5px] font-bold text-teal-deep">{a.correct} صحيحة</span>
                  <span className="rounded-lg bg-wrong-soft px-2.5 py-1.5 text-[11.5px] font-bold text-wrong">{a.wrong} خاطئة</span>
                  <span className="rounded-lg bg-canvas-2 px-2.5 py-1.5 text-[11.5px] font-bold text-muted">{a.blank} فارغة</span>
                  <button
                    type="button"
                    onClick={() => setOpenAttempt(openAttempt === a.id ? null : a.id)}
                    className="no-print rounded-lg border border-line p-2 text-muted transition-colors hover:border-primary hover:text-primary"
                    aria-label="عرض تفاصيل المحاولة"
                  >
                    <IconChevronDown size={15} className={openAttempt === a.id ? "rotate-180 transition-transform" : "transition-transform"} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeAttempt(a.id)}
                    className="no-print rounded-lg border border-line p-2 text-muted transition-colors hover:border-wrong hover:text-wrong"
                    aria-label="حذف المحاولة"
                  >
                    <IconTrash size={15} />
                  </button>
                </div>

                {openAttempt === a.id && (
                  <div className="anim-pop overflow-x-auto border-t border-line bg-canvas/50 px-5 py-4">
                    <table className="w-full min-w-130 text-[12px]">
                      <thead>
                        <tr className="text-start text-muted">
                          <th className="px-2 py-1.5 text-start font-bold">الفقرة</th>
                          <th className="px-2 py-1.5 text-start font-bold">المهارة</th>
                          <th className="px-2 py-1.5 text-start font-bold">العلامة</th>
                          <th className="px-2 py-1.5 text-start font-bold">إجابة الطالب</th>
                          <th className="px-2 py-1.5 text-start font-bold">الإجابة الصحيحة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {a.questions.flatMap((q) =>
                          q.parts.map((p, i) => (
                            <tr key={`${q.qid}-${i}`} className="border-t border-line/70 align-top">
                              <td className="whitespace-nowrap px-2 py-2 font-bold text-ink">{p.label}</td>
                              <td className="px-2 py-2 text-muted">{p.skill}</td>
                              <td className="whitespace-nowrap px-2 py-2 font-bold" dir="ltr">
                                {fmtScore(p.earned)}/{p.max}
                              </td>
                              <td className="px-2 py-2 text-ink" dir="ltr">{p.student}</td>
                              <td className="px-2 py-2 text-teal-deep" dir="ltr">{p.correct}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
        </div>
      </main>
    </div>
  );
}
