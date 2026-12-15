import { useEffect, useState } from "react";
import {
  ALL_QUESTIONS,
  COUNTS,
  EXAM_TITLE,
  SECTIONS,
  TEACHER_PASSWORD,
  marksOf,
  type Question,
} from "../data/exam";
import { MathBlock, MathInline, Rich } from "./Math";

const SESSION_KEY = "grade-8-algebra-unit-3-rev:teacher";
const ATTEMPTS_KEY = "grade-8-algebra-unit-3-rev:attempts:v1";

type Attempt = {
  name: string;
  total: number;
  max: number;
  percent: number;
  scores: { no: number; awarded: number; max: number; status: string }[];
};

function KeyItem({ q }: { q: Question }) {
  return (
    <article className="sheet sheet-margin break-inside-avoid">
      <span className="q-number" aria-hidden="true">
        {q.no}
      </span>
      <div className="sheet-body px-4 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
          <span className="rounded-full bg-blue-wash px-2.5 py-1 text-[12px] font-bold text-blue">
            {q.kind === "mcq"
              ? "اختيار من متعدد"
              : q.kind === "fill"
                ? "ملء فراغات"
                : "مسألة"}
          </span>
          <span className="font-display text-lg font-bold text-blue-dark">
            {marksOf(q)} علامة
          </span>
        </div>

        {q.kind === "problem" && (
          <p className="mb-1 font-display text-lg font-bold text-blue">
            {q.label}
          </p>
        )}

        <div className="text-[16px] leading-[2]">
          {q.kind === "problem" ? (
            <>
              {q.stem && (
                <p className="mb-2">
                  <Rich text={q.stem} />
                </p>
              )}
            </>
          ) : (
            <p>
              <Rich text={q.prompt} />
              {q.kind === "fill" && q.block && (
                <span className="mt-2 block rounded-lg bg-paper/70 px-3">
                  <MathBlock tex={q.block} />
                </span>
              )}
            </p>
          )}
        </div>

        {q.kind === "mcq" && (
          <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
            {q.options.map((o) => (
              <div
                key={o.letter}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                  o.letter === q.answer
                    ? "border-green bg-green-wash"
                    : "border-hair bg-white"
                }`}
              >
                <b
                  className={`font-display text-lg ${o.letter === q.answer ? "text-green" : "text-ink-soft"}`}
                >
                  {o.letter}
                </b>
                <MathInline tex={o.tex} />
                {o.letter === q.answer && (
                  <span className="mr-auto text-[12px] font-bold text-green">
                    الصحيحة
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {q.kind === "fill" && (
          <ul className="mt-3 space-y-1.5">
            {q.blanks.map((b, i) => (
              <li
                key={i}
                className="flex flex-wrap items-center gap-2 rounded-lg border border-green bg-green-wash px-3 py-2 text-[15px]"
              >
                <span className="text-[13px] font-bold text-green">
                  الفراغ {i + 1} ({b.marks} ع):
                </span>
                <MathInline tex={b.answerTex} />
                <span className="mr-auto text-[12.5px] text-ink-soft">
                  مقبولة: {b.accepts.join(" أو ")}
                </span>
              </li>
            ))}
          </ul>
        )}

        {q.kind === "problem" && (
          <div className="mt-3 space-y-2.5">
            {q.parts.map((p, i) => (
              <div key={i} className="rounded-xl border border-hair bg-white/70 p-3">
                <p className="text-[15.5px] leading-[1.95]">
                  <span className="ml-1 font-bold text-blue">
                    {q.parts.length > 1 ? `الفرع ${i + 1}:` : "المسألة:"}
                  </span>{" "}
                  <Rich text={p.prompt} />
                </p>
                <ul className="mt-2 space-y-1 border-t border-dashed border-hair pt-2 text-[14.5px]">
                  {p.steps.map((s, k) => (
                    <li key={k} className="flex items-start gap-2">
                      <span className="mt-0.5 w-14 shrink-0 rounded bg-paper px-1.5 py-0.5 text-center text-[12px] font-bold text-blue">
                        {s.points} ع
                      </span>
                      <span className="min-w-0 flex-1 leading-[1.9]">
                        <Rich text={s.text} />
                      </span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 w-14 shrink-0 rounded bg-green-wash px-1.5 py-0.5 text-center text-[12px] font-bold text-green">
                      {p.finalMarks} ع
                    </span>
                    <span className="min-w-0 flex-1 leading-[1.9]">
                      الإجابة النهائية: <MathInline tex={p.final.answerTex} />
                      <span className="mr-2 text-[12.5px] text-ink-soft">
                        (مقبولة: {p.final.accepts.join(" أو ")})
                      </span>
                    </span>
                  </li>
                </ul>
                <div className="mt-1.5 text-[13px] font-bold text-ink-soft">
                  مجموع الفرع: {p.marks} علامة
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3 rounded-lg bg-blue-wash/70 px-3 py-2">
          <h4 className="font-display text-[16px] font-bold text-blue-dark">
            الحل النموذجي ومعيار التصحيح
          </h4>
          <ol className="mt-1 space-y-1 text-[15px] leading-[1.9]">
            {q.solution.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-blue">{i + 1}.</span>
                <span className="min-w-0 flex-1">
                  <Rich text={s} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}

export default function TeacherArea({ onExit }: { onExit: () => void }) {
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === "1",
  );
  const [pass, setPass] = useState("");
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<"key" | "marks" | "attempts">("key");
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    if (!unlocked) return;
    try {
      setAttempts(JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "[]"));
    } catch {
      setAttempts([]);
    }
  }, [unlocked]);

  if (!unlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 pb-24">
        <div className="sheet w-full max-w-sm p-6">
          <p className="text-[13px] font-bold tracking-wide text-red">
            دخول خاص
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-blue-dark">
            منطقة المعلم
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">
            {EXAM_TITLE} — مفتاح الإجابة وخطوات الحل ومعايير التصحيح ومحاولات
            الطلاب.
          </p>
          <label htmlFor="tpass" className="mt-4 block text-sm font-bold">
            كلمة المرور
          </label>
          <input
            id="tpass"
            type="password"
            dir="ltr"
            className="field mt-1.5 w-full text-left"
            value={pass}
            autoComplete="current-password"
            onChange={(e) => {
              setPass(e.target.value);
              setErr(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (pass === TEACHER_PASSWORD) {
                  sessionStorage.setItem(SESSION_KEY, "1");
                  setUnlocked(true);
                } else setErr(true);
              }
            }}
          />
          {err && (
            <p className="mt-2 text-sm font-medium text-red">
              كلمة المرور غير صحيحة.
            </p>
          )}
          <div className="mt-4 flex gap-2">
            <button
              className="btn btn-primary flex-1"
              onClick={() => {
                if (pass === TEACHER_PASSWORD) {
                  sessionStorage.setItem(SESSION_KEY, "1");
                  setUnlocked(true);
                } else setErr(true);
              }}
            >
              دخول
            </button>
            <button className="btn btn-ghost" onClick={onExit}>
              عودة
            </button>
          </div>
          <p className="mt-4 border-t border-hair pt-3 text-[12.5px] leading-relaxed text-ink-soft">
            تنبيه: هذا المشروع ملف HTML ثابت وكلمة المرور مضمّنة في ملف
            JavaScript، وهي حاجز واجهي فقط لمنع الاطلاع العابر، وليست حماية
            حقيقية على مستوى الخادم ولا تشفيراً للبيانات؛ فجميع بيانات الاختبار
            والإجابات مخزّنة في متصفح الطالب.
          </p>
        </div>
      </div>
    );
  }

  const totalMarks = ALL_QUESTIONS.reduce((s, q) => s + marksOf(q), 0);

  return (
    <div className="min-h-screen pb-24">
      <header className="no-print sticky top-0 z-30 border-b border-hair bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <div>
            <h1 className="font-display text-xl font-bold text-blue-dark">
              منطقة المعلم — {EXAM_TITLE}
            </h1>
            <p className="text-[13px] text-ink-soft">
              مفتاح الإجابة · التصحيح · المحاولات
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className={`btn ${tab === "key" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setTab("key")}
            >
              الأسئلة ومفتاح الإجابة
            </button>
            <button
              className={`btn ${tab === "marks" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setTab("marks")}
            >
              توزيع العلامات
            </button>
            <button
              className={`btn ${tab === "attempts" ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setTab("attempts")}
            >
              محاولات الطلاب ({attempts.length})
            </button>
            <button className="btn btn-ghost" onClick={() => window.print()}>
              طباعة
            </button>
            <button
              className="btn btn-red"
              onClick={() => {
                sessionStorage.removeItem(SESSION_KEY);
                setUnlocked(false);
                setPass("");
              }}
            >
              خروج
            </button>
            <button className="btn btn-ghost" onClick={onExit}>
              واجهة الطالب
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        {tab === "key" && (
          <div className="space-y-4">
            {SECTIONS.map((s) => (
              <div key={s.id}>
                <h2 className="mb-3 font-display text-2xl font-bold text-blue-dark">
                  {s.title}
                </h2>
                <div className="space-y-4">
                  {ALL_QUESTIONS.filter((q) => q.section === s.id).map((q) => (
                    <KeyItem key={q.no} q={q} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "marks" && (
          <div className="sheet overflow-hidden">
            <div className="border-b border-hair px-5 py-4">
              <h2 className="font-display text-2xl font-bold text-blue-dark">
                توزيع العلامات ومعايير التصحيح
              </h2>
              <p className="mt-1 text-[14px] text-ink-soft">
                تُمنح العلامات الجزئية لكل خطوة صحيحة حتى لو وقع الطالب في خطأ
                حسابي لاحق، ويُقبل أي حل رياضي صحيح يؤدي إلى النتيجة المطلوبة.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[15px]">
                <thead className="bg-paper text-[13px] font-bold text-ink-soft">
                  <tr>
                    <th className="px-4 py-2.5">السؤال</th>
                    <th className="px-4 py-2.5">النوع</th>
                    <th className="px-4 py-2.5">تفصيل العلامة</th>
                    <th className="px-4 py-2.5">العلامة</th>
                  </tr>
                </thead>
                <tbody>
                  {ALL_QUESTIONS.map((q) => (
                    <tr key={q.no} className="border-t border-hair">
                      <td className="px-4 py-2.5 font-display text-lg font-bold text-blue">
                        {q.no}
                      </td>
                      <td className="px-4 py-2.5">
                        {q.kind === "mcq"
                          ? "اختيار من متعدد"
                          : q.kind === "fill"
                            ? "ملء فراغات"
                            : "مسألة"}
                      </td>
                      <td className="px-4 py-2.5 text-ink-soft">
                        {q.kind === "mcq" && "كل سؤال علامتان (2)"}
                        {q.kind === "fill" &&
                          q.blanks
                            .map((b, i) => `الفراغ ${i + 1}: ${b.marks}`)
                            .join(" + ")}
                        {q.kind === "problem" &&
                          q.parts
                            .map(
                              (p, i) =>
                                `الفرع ${i + 1}: ${p.steps
                                  .map((s) => s.points)
                                  .join("+")} (خطوات) + ${p.finalMarks} (النتيجة) = ${p.marks}`,
                            )
                            .join("  |  ")}
                      </td>
                      <td className="px-4 py-2.5 font-bold">{marksOf(q)}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-blue bg-blue-wash font-bold">
                    <td className="px-4 py-3" colSpan={3}>
                      المجموع الكلي
                    </td>
                    <td className="px-4 py-3 font-display text-xl text-blue-dark">
                      {totalMarks}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="border-t border-hair px-5 py-4 text-[14.5px] leading-[1.9] text-ink-soft">
              <p>
                أعداد الأسئلة: {COUNTS.questions} سؤالاً رئيسياً ={" "}
                {COUNTS.mcq} اختيار من متعدد + {COUNTS.fills} أسئلة ملء فراغات (
                {COUNTS.fillBlanks} فراغات) + {COUNTS.problems} مسائل (
                {COUNTS.problemParts} فرعاً).
              </p>
              <p>
                قسم الاختيار من متعدد: 12 علامة · قسم ملء الفراغات: 10 علامات
                (علامتان لكل سؤال رئيسي، ويُقسَّم سؤال الفراغين إلى علامة لكل
                فراغ) · المسائل: 78 علامة موزّعة على الفروع والخطوات.
              </p>
            </div>
          </div>
        )}

        {tab === "attempts" && (
          <div className="sheet overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hair px-5 py-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-blue-dark">
                  محاولات الطلاب ونتائجهم
                </h2>
                <p className="mt-1 text-[14px] text-ink-soft">
                  تُخزَّن في متصفح الجهاز (localStorage) ولا تتضمن أي بيانات عن
                  الوقت.
                </p>
              </div>
              {attempts.length > 0 && (
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    if (window.confirm("هل تريد حذف جميع المحاولات المحفوظة؟")) {
                      localStorage.removeItem(ATTEMPTS_KEY);
                      setAttempts([]);
                    }
                  }}
                >
                  حذف السجل
                </button>
              )}
            </div>
            {attempts.length === 0 ? (
              <div className="px-5 py-10 text-center text-ink-soft">
                <p className="font-display text-lg font-bold text-blue-dark">
                  لا توجد محاولات مسجّلة بعد
                </p>
                <p className="mt-1 text-[14.5px]">
                  ستظهر هنا أسماء الطلاب ودرجاتهم بعد ضغطهم على «تسليم الاختبار».
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-[15px]">
                  <thead className="bg-paper text-[13px] font-bold text-ink-soft">
                    <tr>
                      <th className="px-4 py-2.5">اسم الطالب</th>
                      <th className="px-4 py-2.5">العلامة</th>
                      <th className="px-4 py-2.5">النسبة</th>
                      <th className="px-4 py-2.5">صحيحة</th>
                      <th className="px-4 py-2.5">جزئية</th>
                      <th className="px-4 py-2.5">خاطئة</th>
                      <th className="px-4 py-2.5">غير مُجابة</th>
                      <th className="px-4 py-2.5">تفصيل الدرجات (1 → 15)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a, i) => (
                      <tr key={a.name + i} className="border-t border-hair">
                        <td className="px-4 py-2.5 font-bold">{a.name}</td>
                        <td className="px-4 py-2.5 font-display text-lg font-bold text-blue-dark">
                          {a.total} / {a.max}
                        </td>
                        <td className="px-4 py-2.5">{a.percent}%</td>
                        <td className="px-4 py-2.5 text-green">
                          {a.scores.filter((s) => s.status === "correct").length}
                        </td>
                        <td className="px-4 py-2.5 text-[#8a6a1a]">
                          {a.scores.filter((s) => s.status === "partial").length}
                        </td>
                        <td className="px-4 py-2.5 text-red">
                          {a.scores.filter((s) => s.status === "wrong").length}
                        </td>
                        <td className="px-4 py-2.5 text-ink-soft">
                          {
                            a.scores.filter((s) => s.status === "unanswered")
                              .length
                          }
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex flex-wrap gap-1">
                            {[...a.scores]
                              .sort((x, y) => x.no - y.no)
                              .map((s) => (
                                <span
                                  key={s.no}
                                  title={`السؤال ${s.no}: ${s.awarded} من ${s.max}`}
                                  className={`flex h-6 w-6 items-center justify-center rounded text-[11px] font-bold ${
                                    s.status === "correct"
                                      ? "bg-green-wash text-green"
                                      : s.status === "partial"
                                        ? "bg-[#f7efdc] text-[#8a6a1a]"
                                        : s.status === "wrong"
                                          ? "bg-red-wash text-red"
                                          : "bg-paper text-ink-soft"
                                  }`}
                                >
                                  {s.no}
                                </span>
                              ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <p className="mt-6 text-[13px] text-ink-soft">
          نص الأسئلة المعروض هنا مطابق حرفياً لتفريغ ورقة الاختبار الأصلية،
          والوحدات بالإنجليزية (cm، cm²، cm³) والمعادلات معروضة باتجاه من اليسار
          إلى اليمين.
        </p>
      </main>
    </div>
  );
}
