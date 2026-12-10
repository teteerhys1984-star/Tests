import { useEffect, useState } from "react";
import { QUIZ_META, READING_PASSAGE } from "../data/questions";
import type { Question, SubQuestion } from "../data/questions";
import { normalizeAnswer, QUESTIONS } from "../lib/grading";
import { clearAttempts } from "../lib/storage";
import type { AttemptRecord } from "../lib/storage";
import { ACCENTS } from "./accents";
import {
  IconClipboard,
  IconEye,
  IconEyeOff,
  IconLock,
  IconPrinter,
  IconTrash,
  IconUsers,
  IconX,
} from "./icons";

interface Props {
  attempts: AttemptRecord[];
  onAttemptsCleared: () => void;
  onExit: () => void;
}

type Tab = "overview" | "key" | "attempts";
type PrintDoc = "exam" | "key" | "results";

const TOTAL_MARKS = QUESTIONS.reduce((s, q) => s + q.subs.reduce((a, b) => a + b.points, 0), 0);

/* ── تسميات الفروع في الطباعة والتقارير ── */
function subLabel(sub: SubQuestion, i: number): string {
  return sub.arabic ? sub.arabic : `${i + 1}. ${sub.prompt}`;
}

/* ═══════════════════ وثائق الطباعة ═══════════════════ */

function ExamPrintDoc() {
  return (
    <div>
      <div style={{ textAlign: "center", borderBottom: "2px solid #000", paddingBottom: 8, marginBottom: 12 }}>
        <h1 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
          {QUIZ_META.name} — {QUIZ_META.model}
        </h1>
        <p style={{ margin: "4px 0 0", fontSize: 12 }}>
          العلامة الكلية: 100 · عدد الأسئلة: 10 · الزمن: مفتوح (لا مؤقت)
        </p>
        <p style={{ margin: "6px 0 0", fontSize: 12 }}>اسم الطالبة: ………………………………………</p>
      </div>
      {QUESTIONS.map((q, qi) => (
        <div key={q.id} style={{ marginBottom: 14, breakInside: "avoid" }}>
          <h2 style={{ fontSize: 13, fontWeight: 800, margin: "0 0 4px" }}>
            السؤال {qi + 1} — <span dir="ltr">{q.skillEn}</span> · {q.titleAr} (
            {q.subs.reduce((s, x) => s + x.points, 0)} علامة)
          </h2>
          <p dir="ltr" style={{ textAlign: "left", margin: "0 0 4px", fontSize: 11.5, fontStyle: "italic" }}>
            {q.instruction}
          </p>
          {q.id === "q5" && (
            <div dir="ltr" style={{ textAlign: "left", border: "1px solid #999", padding: 8, marginBottom: 6, fontSize: 11.5 }}>
              <b>{READING_PASSAGE.title}</b>
              {READING_PASSAGE.paragraphs.map((p, i) => (
                <p key={i} style={{ margin: "4px 0 0" }}>{p}</p>
              ))}
            </div>
          )}
          <ol style={{ margin: 0, paddingInlineStart: 18, fontSize: 12 }}>
            {q.subs.map((s) => (
              <li key={s.id} style={{ marginBottom: 4 }}>
                {s.arabic ? (
                  <span>
                    {s.arabic} → <span dir="ltr">…………………………</span>
                  </span>
                ) : (
                  <span dir="ltr" style={{ display: "inline-block", textAlign: "left" }}>{s.prompt}</span>
                )}
                {s.kind !== "text" && s.options && (
                  <span dir="ltr" style={{ display: "block", paddingLeft: 14 }}>
                    {s.options.map((o, oi) => `(${"abcd"[oi]}) ${o}`).join("   ")}
                  </span>
                )}
                <span style={{ color: "#555", fontSize: 10.5 }}> [{s.points} {s.points === 1 ? "علامة" : "علامات"}]</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function KeyPrintDoc() {
  return (
    <div>
      <div style={{ textAlign: "center", borderBottom: "2px solid #000", paddingBottom: 8, marginBottom: 12 }}>
        <h1 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>
          مفتاح الإجابة ومعايير التصحيح — {QUIZ_META.model}
        </h1>
        <p style={{ margin: "4px 0 0", fontSize: 12 }}>للأستاذ/ة فقط · العلامة الكلية: {TOTAL_MARKS}</p>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14, fontSize: 11.5 }}>
        <thead>
          <tr>
            {["#", "السؤال", "المهارة", "الفروع", "العلامة", "الدرس المصدر"].map((h) => (
              <th key={h} style={{ border: "1px solid #666", padding: 4, background: "#eee" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {QUESTIONS.map((q, i) => (
            <tr key={q.id}>
              <td style={{ border: "1px solid #666", padding: 4, textAlign: "center" }}>{i + 1}</td>
              <td style={{ border: "1px solid #666", padding: 4 }}>{q.titleAr}</td>
              <td style={{ border: "1px solid #666", padding: 4 }} dir="ltr">{q.skillEn}</td>
              <td style={{ border: "1px solid #666", padding: 4, textAlign: "center" }}>{q.subs.length}</td>
              <td style={{ border: "1px solid #666", padding: 4, textAlign: "center" }}>
                {q.subs.reduce((s, x) => s + x.points, 0)}
              </td>
              <td style={{ border: "1px solid #666", padding: 4, fontSize: 10.5 }}>{q.lesson}</td>
            </tr>
          ))}
          <tr>
            <td colSpan={4} style={{ border: "1px solid #666", padding: 4, fontWeight: 800 }}>المجموع</td>
            <td style={{ border: "1px solid #666", padding: 4, textAlign: "center", fontWeight: 800 }}>{TOTAL_MARKS}</td>
            <td style={{ border: "1px solid #666", padding: 4 }} />
          </tr>
        </tbody>
      </table>
      {QUESTIONS.map((q, qi) => (
        <div key={q.id} style={{ marginBottom: 12, breakInside: "avoid" }}>
          <h2 style={{ fontSize: 13, fontWeight: 800, margin: "0 0 3px" }}>
            السؤال {qi + 1} — <span dir="ltr">{q.skillEn}</span> · {q.titleAr}
          </h2>
          <p style={{ margin: "0 0 4px", fontSize: 10.5, color: "#444" }}>
            <b>الوحدة:</b> {q.lesson} · <b>المصدر:</b> {q.source}
          </p>
          <ol style={{ margin: 0, paddingInlineStart: 18, fontSize: 11.5 }}>
            {q.subs.map((s, si) => (
              <li key={s.id} style={{ marginBottom: 3 }}>
                <b>{subLabel(s, si)}</b> —{" "}
                <span dir="ltr">Answer: {s.answer}</span> [{s.points} علامات]
                {s.accepted && s.accepted.length > 1 && (
                  <span style={{ color: "#444" }}>
                    {" "}· مقبول أيضاً: <span dir="ltr">{s.accepted.join(" / ")}</span>
                  </span>
                )}
                <br />
                <span style={{ color: "#444", fontSize: 10.5 }}>التفسير: {s.explanation}</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
      <p style={{ fontSize: 10.5, marginTop: 10 }}>
        ملاحظة تصحيح: تُطبع الإجابات النصية بعد تطبيعها (تجاهل الحالة والترقيم وأدوات النكرة الأولى)، وتُقبل
        الصيغ المكافئة المدرجة. العلامة الجزئية الوحيدة في نموذج A هي سؤال القراءة المفتوح (6 علامات: كاملة
        بذكر السبب أو أحد السببين، و3 بجواب ناقص).
      </p>
    </div>
  );
}

function ResultsPrintDoc({ attempts }: { attempts: AttemptRecord[] }) {
  return (
    <div>
      <div style={{ textAlign: "center", borderBottom: "2px solid #000", paddingBottom: 8, marginBottom: 12 }}>
        <h1 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>سجل محاولات الطالبات — {QUIZ_META.model}</h1>
        <p style={{ margin: "4px 0 0", fontSize: 12 }}>عدد المحاولات المحفوظة محلياً: {attempts.length}</p>
      </div>
      {attempts.length === 0 ? (
        <p style={{ fontSize: 12 }}>لا توجد محاولات محفوظة بعد على هذا الجهاز.</p>
      ) : (
        attempts.map((a, i) => (
          <div key={i} style={{ marginBottom: 14, breakInside: "avoid" }}>
            <h2 style={{ fontSize: 13, fontWeight: 800, margin: "0 0 4px" }}>
              {i + 1}. {a.name} — {a.score}/{a.max} ({a.percent}%)
            </h2>
            <p style={{ margin: "0 0 6px", fontSize: 11 }}>
              صحيحة: {a.correct} · جزئية: {a.partial} · خاطئة: {a.wrong} · غير مجابة: {a.unanswered}
            </p>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10.5 }}>
              <tbody>
                <tr>
                  {QUESTIONS.map((q, qi) => (
                    <th key={q.id} style={{ border: "1px solid #666", padding: 3, background: "#eee" }}>
                      س{qi + 1}
                    </th>
                  ))}
                </tr>
                <tr>
                  {a.perQuestion.map((pq) => (
                    <td key={pq.qId} style={{ border: "1px solid #666", padding: 3, textAlign: "center" }}>
                      {pq.earned}/{pq.max}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  );
}

/* ═══════════════════ منطقة المعلم ═══════════════════ */

export function TeacherArea({ attempts, onAttemptsCleared, onExit }: Props) {
  const [unlocked, setUnlocked] = useState(false);
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [printDoc, setPrintDoc] = useState<PrintDoc | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const after = () => setPrintDoc(null);
    window.addEventListener("afterprint", after);
    return () => window.removeEventListener("afterprint", after);
  }, []);

  useEffect(() => {
    if (!confirmClear) return;
    const t = setTimeout(() => setConfirmClear(false), 3000);
    return () => clearTimeout(t);
  }, [confirmClear]);

  const tryUnlock = () => {
    if (pw === QUIZ_META.password) {
      setUnlocked(true);
      setPwError(false);
    } else {
      setPwError(true);
    }
  };

  const doPrint = (d: PrintDoc) => {
    setPrintDoc(d);
    setTimeout(() => window.print(), 150);
  };

  /* ── بوابة كلمة المرور ── */
  if (!unlocked) {
    return (
      <div className="relative z-10 mx-auto w-full max-w-md px-4 pt-16">
        <div className="anim-pop rounded-3xl border border-line bg-card p-7 shadow-soft">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <IconLock className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-center text-xl font-extrabold text-ink">منطقة المعلم</h1>
          <p className="mt-1 text-center text-sm text-soft">أدخلي كلمة المرور لعرض الأسئلة ومفاتيح الإجابة والنتائج.</p>
          <div className="relative mt-5">
            <input
              type={showPw ? "text" : "password"}
              value={pw}
              onChange={(e) => {
                setPw(e.target.value);
                setPwError(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && tryUnlock()}
              placeholder="كلمة المرور"
              className={`w-full rounded-2xl border bg-bg px-4 py-3 text-center text-base font-extrabold tracking-widest text-ink outline-none transition focus:ring-4 ${
                pwError ? "border-blush focus:ring-blush/30" : "border-line focus:border-primary focus:ring-primary/20"
              }`}
              dir="ltr"
            />
            <button
              onClick={() => setShowPw((v) => !v)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-soft transition hover:text-deep"
              title={showPw ? "إخفاء" : "إظهار"}
            >
              {showPw ? <IconEyeOff className="h-5 w-5" /> : <IconEye className="h-5 w-5" />}
            </button>
          </div>
          {pwError && <p className="mt-2 text-center text-xs font-bold text-[#c2607f]">كلمة المرور غير صحيحة.</p>}
          <button
            onClick={tryUnlock}
            className="mt-4 w-full rounded-2xl bg-primary px-6 py-3 text-base font-extrabold text-white shadow-soft transition hover:bg-deep"
          >
            دخول
          </button>
          <button onClick={onExit} className="mt-2.5 w-full rounded-2xl border border-line bg-bg px-6 py-2.5 text-sm font-bold text-soft transition hover:text-deep">
            عودة لواجهة الطالبة
          </button>
          <p className="mt-4 rounded-xl bg-bg2/80 px-3 py-2 text-center text-[10.5px] leading-relaxed text-soft">
            تنبيه تقني: كلمة المرور محفوظة داخل كود الواجهة (HTML/JavaScript) وهي حاجز واجهة فقط، ولا توفر حماية
            أو تشفيراً حقيقياً على مستوى الخادم.
          </p>
        </div>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "نظرة عامة", icon: <IconClipboard className="h-4 w-4" /> },
    { id: "key", label: "الأسئلة ومفتاح الإجابة", icon: <IconLock className="h-4 w-4" /> },
    { id: "attempts", label: "محاولات الطالبات", icon: <IconUsers className="h-4 w-4" /> },
  ];

  return (
    <div className="relative z-10 mx-auto w-full max-w-4xl px-4 pt-6">
      <div className="no-print">
        {/* الرأس */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-5 py-4 shadow-soft">
          <div>
            <h1 className="text-xl font-extrabold text-ink">منطقة المعلم — {QUIZ_META.model}</h1>
            <p className="mt-0.5 text-xs font-bold text-soft">
              {QUIZ_META.name} · 10 أسئلة · {TOTAL_MARKS} علامة · مستند حصراً إلى الدرسين الأول والثاني
            </p>
          </div>
          <button onClick={onExit} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-bg px-3.5 py-2 text-xs font-extrabold text-soft transition hover:text-deep">
            <IconX className="h-4 w-4" />
            خروج
          </button>
        </div>

        {/* الطباعة */}
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              { d: "exam", label: "طباعة ورقة الاختبار" },
              { d: "key", label: "طباعة مفتاح الإجابة" },
              { d: "results", label: "طباعة سجل النتائج" },
            ] as { d: PrintDoc; label: string }[]
          ).map(({ d, label }) => (
            <button
              key={d}
              onClick={() => doPrint(d)}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-4 py-2 text-xs font-extrabold text-deep shadow-soft transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lift"
            >
              <IconPrinter className="h-4 w-4 text-primary" />
              {label}
            </button>
          ))}
        </div>

        {/* التبويبات */}
        <div className="mt-4 flex gap-1.5 overflow-x-auto rounded-2xl border border-line bg-card p-1.5 shadow-soft">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-extrabold transition ${
                tab === t.id ? "bg-primary text-white shadow-soft" : "text-soft hover:bg-bg2 hover:text-deep"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* ── تبويب نظرة عامة ── */}
        {tab === "overview" && (
          <div className="anim-fade-up mt-4 rounded-2xl border border-line bg-card p-5 shadow-soft">
            <h2 className="text-base font-extrabold text-ink">توزيع العلامات ومعايير التصحيح</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-right text-[13px]">
                <thead>
                  <tr className="border-b-2 border-line text-[11px] text-soft">
                    <th className="pb-2 pl-2 font-extrabold">#</th>
                    <th className="pb-2 pl-2 font-extrabold">السؤال</th>
                    <th className="pb-2 pl-2 font-extrabold">المهارة</th>
                    <th className="pb-2 pl-2 font-extrabold">الفروع</th>
                    <th className="pb-2 pl-2 font-extrabold">العلامة</th>
                    <th className="pb-2 font-extrabold">الدرس (للمعلم فقط)</th>
                  </tr>
                </thead>
                <tbody>
                  {QUESTIONS.map((q, i) => (
                    <tr key={q.id} className="border-b border-line/70 last:border-0">
                      <td className="py-2.5 pl-2 font-extrabold text-deep">{i + 1}</td>
                      <td className="py-2.5 pl-2 font-bold text-ink">{q.titleAr}</td>
                      <td className="py-2.5 pl-2">
                        <span dir="ltr" className="en text-xs font-extrabold text-soft">{q.skillEn}</span>
                      </td>
                      <td className="py-2.5 pl-2 text-soft">{q.subs.length}</td>
                      <td className="py-2.5 pl-2 font-extrabold text-deep">
                        {q.subs.reduce((s, x) => s + x.points, 0)}
                      </td>
                      <td className="py-2.5 text-[11.5px] text-soft">{q.lesson}</td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={4} className="py-2.5 pl-2 font-extrabold text-ink">المجموع</td>
                    <td className="py-2.5 pl-2 font-extrabold text-deep">{TOTAL_MARKS}</td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-4 rounded-xl bg-bg2/70 px-4 py-3 text-[12px] leading-relaxed text-soft">
              <p className="font-extrabold text-deep">معايير التصحيح والعلامات الجزئية:</p>
              <ul className="mt-1 list-disc space-y-1 pr-4">
                <li>المفردات (24 علامة): علامتان لكل كلمة، مع قبول الصيغ المكافئة وتجاهل الحالة والترقيم.</li>
                <li>الأسئلة الموضوعية (اختيار/تصنيف): إجابة واحدة صحيحة، لا علامة جزئية.</li>
                <li>سؤال القراءة المفتوح (6 علامات): كاملة بذكر السبب أو أحد السببين، و3 علامات لجواب ناقص يذكر جزءاً من السبب، وصفر لغير المرتبط بالنص.</li>
                <li>لا توجد أي بيانات زمنية أو حقل شعبة في التخزين أو التقارير.</li>
              </ul>
            </div>
          </div>
        )}

        {/* ── تبويب مفتاح الإجابة ── */}
        {tab === "key" && (
          <div className="anim-fade-up mt-4 grid gap-3">
            {QUESTIONS.map((q: Question, qi) => {
              const accent = ACCENTS[q.accent];
              return (
                <article key={q.id} className="overflow-hidden rounded-2xl border border-line bg-card shadow-soft">
                  <div className={`h-1 w-full ${accent.top}`} />
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`grid h-8 w-8 place-items-center rounded-xl text-sm font-extrabold ${accent.badge}`}>{qi + 1}</span>
                      <h3 className="text-[15px] font-extrabold text-ink">
                        {q.titleAr} <span dir="ltr" className="en text-xs text-soft">· {q.skillEn}</span>
                      </h3>
                      <span className="en ms-auto rounded-full bg-bg2 px-2.5 py-0.5 text-[11px] font-extrabold text-soft" dir="ltr">
                        {q.subs.reduce((s, x) => s + x.points, 0)} marks
                      </span>
                    </div>
                    <div className="mt-2.5 grid gap-1.5 rounded-xl bg-bg/70 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-soft sm:grid-cols-2">
                      <p><span className="font-extrabold text-deep">الدرس/الوحدة:</span> {q.lesson}</p>
                      <p><span className="font-extrabold text-deep">ملف المصدر:</span> {q.source}</p>
                    </div>
                    <div className="mt-3 grid gap-2">
                      {q.subs.map((s, si) => (
                        <div key={s.id} className="rounded-xl border border-line bg-bg/50 p-3">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-[13px] font-extrabold text-ink">
                              {s.arabic ? `${si + 1}. ${s.arabic}` : `${si + 1}. `}
                            </span>
                            {!s.arabic && (
                              <span dir="ltr" className="en text-[13px] font-bold text-ink" style={{ textAlign: "left" }}>{s.prompt}</span>
                            )}
                            <span className="en ms-auto shrink-0 rounded-full bg-teal/20 px-2 py-0.5 text-[10.5px] font-extrabold text-[#2c6f66]" dir="ltr">
                              {s.points} {s.points === 1 ? "mark" : "marks"}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[12.5px]">
                            <span className="font-extrabold text-deep">الإجابة النموذجية: </span>
                            <span dir="ltr" className="en font-bold text-ink">{s.answer}</span>
                          </p>
                          {s.accepted && s.accepted.length > 1 && (
                            <p className="mt-1 text-[11.5px] text-soft">
                              مقبول أيضاً: <span dir="ltr" className="en font-bold">{s.accepted.join(" / ")}</span>
                              {" "}(بعد التطبيع: {s.accepted.map(normalizeAnswer).filter((v, i, a) => a.indexOf(v) === i).join(" / ")})
                            </p>
                          )}
                          <p className="mt-1 text-[11.5px] leading-relaxed text-soft">
                            <span className="font-extrabold text-deep">التفسير: </span>{s.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* ── تبويب المحاولات ── */}
        {tab === "attempts" && (
          <div className="anim-fade-up mt-4 rounded-2xl border border-line bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-ink">محاولات الطالبات المحفوظة على هذا الجهاز</h2>
              {attempts.length > 0 && (
                <button
                  onClick={() => {
                    if (confirmClear) {
                      clearAttempts();
                      onAttemptsCleared();
                      setConfirmClear(false);
                    } else setConfirmClear(true);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-extrabold transition ${
                    confirmClear
                      ? "border-blush bg-blush/40 text-[#8d4a6b]"
                      : "border-line bg-bg text-soft hover:text-deep"
                  }`}
                >
                  <IconTrash className="h-3.5 w-3.5" />
                  {confirmClear ? "اضغطي مرة أخرى للتأكيد" : "مسح السجل"}
                </button>
              )}
            </div>
            {attempts.length === 0 ? (
              <p className="mt-6 rounded-xl bg-bg2/70 px-4 py-6 text-center text-sm font-bold text-soft">
                لا توجد محاولات محفوظة بعد. عند تسليم أي طالبة للاختبار على هذا الجهاز تظهر نتيجتها هنا.
              </p>
            ) : (
              <div className="mt-3 grid gap-2.5">
                {attempts.map((a, i) => (
                  <details key={i} className="group rounded-xl border border-line bg-bg/50 open:shadow-soft">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lilac/40 text-sm font-extrabold text-deep">
                        {a.name.trim().charAt(0) || "؟"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold text-ink">{a.name}</span>
                        <span className="block text-[11px] font-bold text-soft">
                          صحيحة {a.correct} · جزئية {a.partial} · خاطئة {a.wrong} · غير مجابة {a.unanswered}
                        </span>
                      </span>
                      <span className="en shrink-0 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-extrabold text-deep" dir="ltr">
                        {a.score}/{a.max} · {a.percent}%
                      </span>
                    </summary>
                    <div className="border-t border-line px-4 py-3">
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {QUESTIONS.map((q, qi) => {
                          const pq = a.perQuestion[qi];
                          return (
                            <div key={q.id} className="rounded-lg border border-line bg-card px-3 py-2">
                              <p className="flex items-center justify-between text-[12px] font-extrabold text-ink">
                                <span>س{qi + 1} · {q.titleAr}</span>
                                <span className="en text-[#2c6f66]" dir="ltr">{pq.earned}/{pq.max}</span>
                              </p>
                              <ul className="mt-1 grid gap-0.5">
                                {q.subs.map((s) => {
                                  const given = (a.answers[s.id] ?? "").trim();
                                  return (
                                    <li key={s.id} className="flex items-center gap-1.5 text-[10.5px] text-soft">
                                      <span className="shrink-0 font-extrabold text-deep">{s.arabic ?? s.id.replace("q", "").toUpperCase()}</span>
                                      <span className="truncate">
                                        الطالبات: <span dir="ltr" className="en font-bold">{given || "—"}</span>
                                      </span>
                                      <span className="ms-auto shrink-0">
                                        النموذج: <span dir="ltr" className="en font-bold text-[#2c6f66]">{s.answer}</span>
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            )}
          </div>
        )}

        <p className="mt-5 pb-4 text-center text-[10.5px] leading-relaxed text-soft">
          ملاحظة: تُخزَّن المحاولات في localStorage هذا الجهاز فقط، دون طوابع زمنية ودون أي حقل شعبة أو بيانات شخصية إضافية.
        </p>
      </div>

      {/* وثائق الطباعة (مخفية على الشاشة) */}
      <div className="print-doc" dir="rtl">
        {printDoc === "exam" && <ExamPrintDoc />}
        {printDoc === "key" && <KeyPrintDoc />}
        {printDoc === "results" && <ResultsPrintDoc attempts={attempts} />}
      </div>
    </div>
  );
}
