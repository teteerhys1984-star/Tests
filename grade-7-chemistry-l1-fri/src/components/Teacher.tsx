import { useEffect, useMemo, useState } from "react";
import { LESSON_META, QUESTIONS, TOTAL_PARTS, TOTAL_POINTS } from "../data/quiz";
import { buildReportText } from "../lib/report";
import type { Part, Submission } from "../types";
import { BrandMark, QuestionArt } from "./Art";
import { ContactBar } from "./ContactBar";
import { BookIcon, ChevronDownIcon, KeyIcon, LockIcon, PrinterIcon, ScoreIcon, UserIcon } from "./Icons";
import { SubmissionDetails } from "./Results";
import { RichText } from "./TeX";

type TeacherProps = {
  attempts: Submission[];
  onBack: () => void;
  onRefresh: () => void;
};

const AUTH_KEY = "chem7_teacher_session_v1";

function isAuthed(): boolean {
  try {
    return window.sessionStorage.getItem(AUTH_KEY) === "ok";
  } catch {
    return false;
  }
}

function questionPoints(index: number) {
  const question = QUESTIONS[index];
  return {
    points: question.parts.reduce((sum, part) => sum + part.points, 0),
    parts: question.parts.length,
  };
}

function WeightTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E8E3ED]">
      <table className="w-full min-w-[560px] border-collapse text-[11px]">
        <thead>
          <tr className="bg-[#F0EDF6] text-[#605080]">
            <th className="px-3 py-2 text-right font-semibold">السؤال</th>
            <th className="px-3 py-2 text-right font-semibold">العنوان</th>
            <th className="px-3 py-2 text-center font-semibold">عدد الفروع</th>
            <th className="px-3 py-2 text-center font-semibold">العلامة</th>
            <th className="px-3 py-2 text-center font-semibold">من 100</th>
          </tr>
        </thead>
        <tbody>
          {QUESTIONS.map((question, index) => {
            const qp = questionPoints(index);
            return (
              <tr key={question.id} className="border-t border-[#EDE9F2]">
                <td className="px-3 py-2 text-center font-bold text-[#796A9E]" dir="ltr">{question.number}</td>
                <td className="px-3 py-2 text-[#302D3A]">{question.title}</td>
                <td className="px-3 py-2 text-center text-[#817B8D]">{qp.parts}</td>
                <td className="px-3 py-2 text-center font-semibold text-[#302D3A]">{qp.points}</td>
                <td className="px-3 py-2 text-center text-[#817B8D]">{Math.round((qp.points / TOTAL_POINTS) * 100)}%</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="border-t border-[#E8E3ED] bg-[#FBF9FD] font-bold text-[#302D3A]">
            <td className="px-3 py-2 text-center">المجموع</td>
            <td className="px-3 py-2">تسعة أسئلة متفرّعة</td>
            <td className="px-3 py-2 text-center">{TOTAL_PARTS}</td>
            <td className="px-3 py-2 text-center text-[#796A9E]">{TOTAL_POINTS}</td>
            <td className="px-3 py-2 text-center">100%</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function RubricTable({ part }: { part: Part }) {
  if (part.kind === "mcq") {
    return (
      <div className="rounded-lg bg-[#F8F7FC] px-3 py-2 text-[11px] text-[#4A4554]">
        <p><span className="font-semibold text-[#796A9E]">الإجابة الصحيحة:</span> <RichText text={part.options[part.correct]} /></p>
        <p className="mt-1 text-[10px] text-[#817B8D]">العلامة <span dir="ltr">{part.points}</span> تُمنح للاختيار الصحيح فقط.</p>
      </div>
    );
  }
  if (part.kind === "short") {
    return (
      <div className="space-y-1.5">
        {part.rubric.map((item, index) => (
          <div key={index} className="flex items-start justify-between gap-2 rounded-lg bg-[#F8F7FC] px-3 py-2">
            <div>
              <p className="text-[11px] font-medium text-[#302D3A]">{item.label}</p>
              <p className="mt-0.5 text-[9px] leading-4 text-[#817B8D]">تقبل الصياغات المكافئة التي تتضمن: {item.requirements.map((group) => group.join(" / ")).join(" + ")}</p>
            </div>
            <span className="shrink-0 rounded-md bg-[#D6B979]/20 px-2 py-0.5 text-[10px] font-bold text-[#8D712D]" dir="ltr">{item.points}</span>
          </div>
        ))}
      </div>
    );
  }
  if (part.kind === "fields") {
    return (
      <div className="overflow-hidden rounded-lg border border-[#E8E3ED]">
        <table className="w-full border-collapse text-[10px]">
          <thead className="bg-[#F0EDF6] text-[#605080]">
            <tr>
              <th className="px-2 py-1.5 text-right">الفراغ/المعيار</th>
              <th className="px-2 py-1.5 text-right">الإجابة المقبولة</th>
              <th className="px-2 py-1.5 text-center">العلامة</th>
            </tr>
          </thead>
          <tbody>
            {part.fields.map((field) => (
              <tr key={field.id} className="border-t border-[#EDE9F2]">
                <td className="px-2 py-1.5"><RichText text={field.label} /></td>
                <td className="px-2 py-1.5 text-[#817B8D]">{field.accepted.join(" / ")}</td>
                <td className="px-2 py-1.5 text-center font-semibold text-[#796A9E]">{field.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {part.kind === "fields" && part.fields.some((field) => !field.numeric) ? (
          <p className="border-t border-[#EDE9F2] bg-[#FBF9FD] px-2 py-1.5 text-[9px] text-[#817B8D]">تُقبل الصياغات النصية المكافئة علمياً (مثل رمز العنصر بأي حالة أحرف).</p>
        ) : null}
      </div>
    );
  }
  if (part.kind === "match") {
    return (
      <div className="space-y-1">
        {part.rows.map((row) => (
          <div key={row.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#F8F7FC] px-3 py-1.5 text-[10px]">
            <span>{row.item}</span>
            <span className="text-[#796A9E]">{row.options[row.correct]}</span>
            <span className="font-bold" dir="ltr">{(part.points / part.rows.length).toFixed(part.points % part.rows.length === 0 ? 0 : 1)}</span>
          </div>
        ))}
      </div>
    );
  }
  if (part.kind === "order") {
    return (
      <div className="rounded-lg border border-[#E8E3ED] p-2">
        <p className="mb-1 text-[9px] font-semibold text-[#817B8D]">الترتيب الصحيح:</p>
        <ol className="space-y-1">
          {part.correctOrder.map((optionIndex, index) => (
            <li key={index} className="flex items-center justify-between gap-2 rounded-md bg-[#F8F7FC] px-2 py-1 text-[10px]">
              <span>{index + 1}. {part.options[optionIndex]}</span>
              <span className="shrink-0 font-bold text-[#796A9E]" dir="ltr">{(part.points / part.correctOrder.length).toFixed(1)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-1 text-[9px] text-[#817B8D]">توزيع جزئي على كل موضع صحيح.</p>
      </div>
    );
  }
  if (part.kind === "multi") {
    return (
      <div className="rounded-lg bg-[#F8F7FC] px-3 py-2 text-[10px]">
        {part.options.map((option, index) => (
          <p key={index} className={`flex items-start justify-between gap-2 py-0.5 ${part.correct[index] ? "text-[#4C7A71]" : "text-[#817B8D]"}`}>
            <span>{part.correct[index] ? "✓" : "—"} <RichText text={option} /></span>
            <span dir="ltr" className="font-semibold">{part.correct[index] ? `${(part.points / Math.max(1, part.correct.filter(Boolean).length)).toFixed(2)}` : "−"}</span>
          </p>
        ))}
        <p className="mt-1 text-[9px] text-[#817B8D]">توزيع جزئي: تُوزّع العلامة على العبارات الصحيحة، وتُخصم العبارة الخاطئة المختارة مرة واحدة، ولا يتجاوز الحد صفراً.</p>
      </div>
    );
  }
  return (
    <div className="rounded-lg bg-[#F8F7FC] px-3 py-2 text-[10px]">
      <p className="font-medium text-[#302D3A]">الحكم الصحيح: {part.correct ? "صحيحة" : "خاطئة"}</p>
      <p className="mt-1 text-[#817B8D]">تُمنح العلامة كاملة ({part.points}) لاختيار الحكم الصحيح فقط.</p>
    </div>
  );
}

function KeyQuestionCard({
  index,
}: {
  index: number;
}) {
  const question = QUESTIONS[index];
  const points = question.parts.reduce((sum, part) => sum + part.points, 0);
  return (
    <section className="rounded-2xl border border-[#E8E3ED] bg-white">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E8E3ED] bg-[#FBF9FD] px-3.5 py-3">
        <div className="flex items-start gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#796A9E] text-[11px] font-bold text-white">{question.number}</span>
          <div>
            <h3 className="text-[13px] font-bold text-[#302D3A]">{question.title}</h3>
            <p className="mt-0.5 text-[9px] text-[#817B8D]">{question.parts.length} فروع · العلامة <span dir="ltr">{points}</span></p>
          </div>
        </div>
        <span className="rounded-full bg-[#F0EDF6] px-2 py-0.5 text-[9px] text-[#796A9E]">{LESSON_META.unit}</span>
      </div>
      <div className="space-y-2 p-3">
        {question.intro ? (
          <div className="rounded-lg bg-[#F8F7FC] px-3 py-2 text-[10px] leading-6 text-[#817B8D]"><RichText text={question.intro} /></div>
        ) : null}
        {question.parts.map((part) => (
          <div key={part.id} className="rounded-xl border border-[#EDE9F2] p-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="max-w-[85%] text-[11px] font-medium leading-6 text-[#302D3A]">
                <span className="me-1 font-bold text-[#9A6A82]">({part.label})</span>
                <RichText text={part.prompt} />
              </p>
              <span className="shrink-0 text-[10px] font-bold text-[#796A9E]" dir="ltr">{part.points} pts</span>
            </div>
            <div className="mt-2 grid gap-2 lg:grid-cols-2">
              <div className="rounded-lg bg-[#F0EDF6]/60 px-2.5 py-2">
                <p className="text-[9px] font-semibold text-[#605080]">الإجابة النموذجية</p>
                <p className="mt-0.5 text-[11px] leading-6 text-[#302D3A]"><RichText text={part.modelAnswer} /></p>
              </div>
              <div className="rounded-lg bg-[#91BEB5]/10 px-2.5 py-2">
                <p className="text-[9px] font-semibold text-[#4C7A71]">التفسير وخطوات الاستدلال</p>
                <p className="mt-0.5 text-[11px] leading-6 text-[#3E554F]"><RichText text={part.explanation} /></p>
              </div>
            </div>
            <div className="mt-2">
              <RubricTable part={part} />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1 rounded-lg bg-[#FBF9FD] px-2.5 py-1.5 text-[9px] text-[#817B8D]">
              <span className="inline-flex items-center gap-1"><BookIcon className="h-3 w-3" /> المرجع: {part.reference.unit} — {part.reference.lesson} — الصفحات <span dir="ltr">{part.reference.pages}</span></span>
              <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[8px] ring-1 ring-[#E8E3ED]" dir="ltr">{part.reference.file}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PrintableContent({ mode, submission }: { mode: "exam" | "key" | "report"; submission: Submission | null }) {
  if (mode === "report" && submission) {
    return (
      <div className="print-only" dir="rtl">
        <pre className="whitespace-pre-wrap font-[Cairo] text-[11px] leading-6">{buildReportText(submission)}</pre>
      </div>
    );
  }
  return (
    <div className="print-only" dir="rtl">
      <h1 className="text-xl font-bold">{LESSON_META.subject} — {LESSON_META.grade}</h1>
      <p className="text-sm">{LESSON_META.unit} — {LESSON_META.lessonNumber}: {LESSON_META.title}</p>
      <p className="text-xs">الكتاب: الصفحات {LESSON_META.pages} — العلامة النهائية: {TOTAL_POINTS}</p>
      <p className="text-xs">{mode === "exam" ? "اختبار الطالبة" : "مفتاح الإجابة والمعايير"}</p>
      <p className="mt-2 text-xs">اسم الطالبة: ..................................................</p>
      <hr className="my-2" />
      {QUESTIONS.map((question) => (
        <section key={question.id} className="mb-3 break-inside-avoid">
          <h2 className="text-sm font-bold">السؤال {question.number}: {question.title} ({question.parts.reduce((sum, part) => sum + part.points, 0)} علامة)</h2>
          {question.figure && mode === "exam" ? (
            <div className="my-1.5 max-w-md"><QuestionArt type={question.figure} /></div>
          ) : null}
          {question.parts.map((part) => (
            <div key={part.id} className="mt-1.5">
              <p className="text-xs font-semibold">({part.label}) — <RichText text={part.prompt} /> ({part.points} علامة)</p>
              {mode === "key" ? (
                <div className="ps-2 text-[11px] leading-5">
                  <p>الإجابة: <RichText text={part.modelAnswer} /></p>
                  <p>التفسير: <RichText text={part.explanation} /></p>
                  <RubricTable part={part} />
                </div>
              ) : (
                <div className="mt-1 space-y-1 text-[11px] leading-6">
                  {part.kind === "mcq" ? part.options.map((option, optionIndex) => (
                    <p key={optionIndex}>☐ <RichText text={option} /></p>
                  )) : null}
                  {part.kind === "multi" ? part.options.map((option, optionIndex) => (
                    <p key={optionIndex}>☐ <RichText text={option} /></p>
                  )) : null}
                  {part.kind === "tf" ? <p>☐ صحيحة &nbsp;&nbsp; ☐ خاطئة &nbsp;&nbsp; التصحيح: ..............................................</p> : null}
                  {part.kind === "fields" ? part.fields.map((field) => (
                    <p key={field.id}><RichText text={field.label} />: ................................................</p>
                  )) : null}
                  {part.kind === "match" ? part.rows.map((row) => (
                    <p key={row.id}>{row.item}: ................................................</p>
                  )) : null}
                  {part.kind === "order" ? <p>رتّبي: {part.options.map((option) => `${option} /`).join(" ")}</p> : null}
                  {part.kind === "short" ? <p>...................................................................................................................</p> : null}
                </div>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export function Teacher({ attempts, onBack, onRefresh }: TeacherProps) {
  const [authed, setAuthed] = useState(isAuthed);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"key" | "weights" | "attempts">("key");
  const [selected, setSelected] = useState<Submission | null>(null);
  const [printPayload, setPrintPayload] = useState<{ mode: "exam" | "key" | "report"; submission: Submission | null } | null>(null);

  useEffect(() => {
    if (!printPayload) return;
    const finish = () => setPrintPayload(null);
    const timer = window.setTimeout(() => window.print(), 120);
    window.addEventListener("afterprint", finish);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", finish);
    };
  }, [printPayload]);

  const totals = useMemo(() => attempts.reduce((sum, item) => sum + item.score, 0), [attempts]);

  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F8F7FC]">
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={38} />
            <div>
              <p className="text-sm font-bold text-[#302D3A]">منطقة المعلم</p>
              <p className="text-[10px] text-[#817B8D]">{LESSON_META.subject} · {LESSON_META.grade}</p>
            </div>
          </div>
          <button type="button" onClick={onBack} className="rounded-xl border border-[#E8E3ED] bg-white px-3 py-2 text-[11px] font-medium text-[#796A9E] transition-colors hover:bg-[#F0EDF6]">
            العودة لواجهة الطالبة
          </button>
        </header>
        <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">
          <section className="rounded-[24px] border border-[#E8E3ED] bg-white p-6 shadow-[0_8px_30px_rgba(48,45,58,0.05)]">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0EDF6] text-[#796A9E]">
              <LockIcon className="h-6 w-6" />
            </span>
            <h1 className="mt-4 text-xl font-extrabold text-[#302D3A]">دخول المعلم</h1>
            <p className="mt-1 text-[11px] leading-6 text-[#817B8D]">هذه المنطقة مخصّصة للمراجعة والطباعة وحصراً بعد إدخال كلمة المرور.</p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (password === LESSON_META.teacherPassword) {
                  try {
                    window.sessionStorage.setItem(AUTH_KEY, "ok");
                  } catch {
                    // جلسة الواجهة فقط.
                  }
                  setAuthed(true);
                  setError("");
                } else {
                  setError("كلمة المرور غير صحيحة.");
                }
              }}
              className="mt-4"
            >
              <label htmlFor="teacher-password" className="mb-1.5 block text-xs font-medium text-[#302D3A]">كلمة المرور</label>
              <input
                id="teacher-password"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError("");
                }}
                className="min-h-11 w-full rounded-xl border border-[#E8E3ED] bg-[#F8F7FC] px-3 text-sm outline-none focus:border-[#A99BC8] focus:bg-white focus:ring-4 focus:ring-[#F0EDF6]"
                autoComplete="current-password"
              />
              {error ? <p className="mt-1.5 text-[11px] font-medium text-[#9A6A82]">{error}</p> : null}
              <button type="submit" className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#796A9E] px-4 text-sm font-bold text-white transition-colors hover:bg-[#6B5C90]">
                <KeyIcon className="h-4 w-4" /> دخول منطقة المعلم
              </button>
            </form>
            <div className="mt-4 rounded-xl border border-[#D6B979]/40 bg-[#D6B979]/10 p-3 text-[10px] leading-5 text-[#7C662F]">
              <p className="font-semibold">تنبيه تقني</p>
              <p>كلمة المرور ثابتة داخل الواجهة، وهي حاجز واجهة فقط وليست حماية خادمية أو تشفيراً حقيقياً. كلمة المرور الافتراضية: <code dir="ltr" className="rounded bg-white px-1 py-0.5 font-mono">somer173</code></p>
            </div>
          </section>
        </main>
        <ContactBar compact />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7FC]">
      <header className="border-b border-[#E8E3ED] bg-white no-print">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={36} />
            <div>
              <p className="text-sm font-bold text-[#302D3A]">منطقة المعلم</p>
              <p className="text-[10px] text-[#817B8D]">الذرّة — الوحدة الرابعة، الدرس الأول</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onBack} className="rounded-xl border border-[#E8E3ED] bg-white px-3 py-2 text-[10px] font-medium text-[#4A4554] transition-colors hover:bg-[#F8F7FC]">
              واجهة الطالبة
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  window.sessionStorage.removeItem(AUTH_KEY);
                } catch {
                  // لا شيء.
                }
                setAuthed(false);
                setPassword("");
              }}
              className="rounded-xl border border-[#E8E3ED] bg-white px-3 py-2 text-[10px] font-medium text-[#9A6A82] transition-colors hover:bg-[#F4E5EC]"
            >
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6 no-print">
        <section className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] text-[#A99BC8]">{LESSON_META.unit}</p>
              <h1 className="mt-0.5 text-xl font-extrabold text-[#302D3A]">{LESSON_META.lessonNumber}: {LESSON_META.title}</h1>
              <p className="mt-1 text-[10px] leading-5 text-[#817B8D]">
                المصدر المعتمد: {LESSON_META.sourceFiles.join(" · ")} — الكتاب ص {LESSON_META.pages}
              </p>
            </div>
            <div className="flex gap-2">
              <div className="rounded-xl bg-[#F0EDF6] px-3 py-2 text-center">
                <p className="text-base font-bold text-[#796A9E]" dir="ltr">{TOTAL_POINTS}</p>
                <p className="text-[9px] text-[#817B8D]">العلامة</p>
              </div>
              <div className="rounded-xl bg-[#F4E5EC] px-3 py-2 text-center">
                <p className="text-base font-bold text-[#9A6A82]" dir="ltr">{QUESTIONS.length}</p>
                <p className="text-[9px] text-[#817B8D]">أسئلة</p>
              </div>
              <div className="rounded-xl bg-[#91BEB5]/15 px-3 py-2 text-center">
                <p className="text-base font-bold text-[#4C7A71]" dir="ltr">{TOTAL_PARTS}</p>
                <p className="text-[9px] text-[#817B8D]">فروع</p>
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setPrintPayload({ mode: "exam", submission: null })} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#E8E3ED] bg-white px-3 py-1.5 text-[10px] font-medium text-[#4A4554] transition-colors hover:bg-[#F0EDF6]">
              <PrinterIcon className="h-3.5 w-3.5 text-[#796A9E]" /> طباعة الاختبار
            </button>
            <button type="button" onClick={() => setPrintPayload({ mode: "key", submission: null })} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#796A9E] px-3 py-1.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#6B5C90]">
              <PrinterIcon className="h-3.5 w-3.5" /> طباعة مفتاح الإجابة
            </button>
            <button type="button" onClick={onRefresh} className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#E8E3ED] bg-white px-3 py-1.5 text-[10px] font-medium text-[#796A9E] transition-colors hover:bg-[#F0EDF6]">
              تحديث محاولات الطالبات
            </button>
          </div>
        </section>

        <nav className="mt-3 flex flex-wrap gap-1.5 rounded-2xl border border-[#E8E3ED] bg-white p-1.5" aria-label="أقسام منطقة المعلم">
          {[
            { id: "key", label: "الأسئلة والمفتاح الكامل", icon: <BookIcon className="h-4 w-4" /> },
            { id: "weights", label: "توزيع العلامات والمراجع", icon: <ScoreIcon className="h-4 w-4" /> },
            { id: "attempts", label: `محاولات الطالبات (${attempts.length})`, icon: <UserIcon className="h-4 w-4" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id as typeof tab);
                setSelected(null);
              }}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-medium transition-colors ${
                tab === item.id ? "bg-[#796A9E] text-white" : "text-[#817B8D] hover:bg-[#F8F7FC]"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {tab === "key" ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-center gap-2 rounded-xl border border-[#91BEB5]/35 bg-[#91BEB5]/10 px-3 py-2 text-[10px] leading-5 text-[#3E554F]">
              <KeyIcon className="h-4 w-4 shrink-0" />
              هذه المنطقة تعرض جميع الأسئلة والفروع والإجابات النموذجية والتفسيرات ومعايير العلامات والمراجع. لا تظهر هذه المعلومات في واجهة الطالبة قبل التسليم.
            </div>
            {QUESTIONS.map((_, index) => <KeyQuestionCard key={QUESTIONS[index].id} index={index} />)}
          </div>
        ) : null}

        {tab === "weights" ? (
          <div className="mt-3 space-y-3">
            <section className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
              <h2 className="text-sm font-bold text-[#302D3A]">مجموع العلامات</h2>
              <p className="mt-1 text-[11px] leading-6 text-[#817B8D]">العلامة النهائية <strong className="text-[#796A9E]">{TOTAL_POINTS}</strong> موزّعة على <strong>{QUESTIONS.length}</strong> أسئلة رئيسية و<strong>{TOTAL_PARTS}</strong> فرعاً. تُمنح العلامات الجزئية وفق معايير كل فرع، والسؤال التاسع يحمل أعلى وزن لأنه يتطلّب استنتاجاً وتحليلاً وربطاً بين مفاهيم الدرس.</p>
              <div className="mt-3"><WeightTable /></div>
            </section>
            <section className="grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#302D2A]"><BookIcon className="h-4 w-4 text-[#796A9E]" /> مرجع المحتوى</h3>
                <ul className="mt-2 space-y-1.5 text-[10px] leading-5 text-[#817B8D]">
                  <li>الوحدة الرابعة: المادة والطاقة.</li>
                  <li>الدرس الأول الرسمي: «الذرّة» — الكتاب ص <span dir="ltr">{LESSON_META.pages}</span>.</li>
                  <li>مصدر الدرس: <code dir="ltr" className="font-mono">src/content/lessons/unit4/atom.ts</code>.</li>
                  <li>دفتر الطالب المعتمد: <code dir="ltr" className="font-mono">src/content/lessons/unit4/atom-notebook.ts</code>.</li>
                  <li>بنيّة الأسئلة والإجابات المرجعية: <code dir="ltr" className="font-mono">src/content/atom-quiz.ts</code> و<code dir="ltr" className="font-mono">src/content/atom-answers.ts</code>.</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
                <h3 className="text-sm font-bold text-[#302D3A]">قواعد التصحيح</h3>
                <ul className="mt-2 space-y-1.5 text-[10px] leading-5 text-[#817B8D]">
                  <li>المجموع الكلي: {TOTAL_POINTS} علامة، ولا توجد علامة سالبة على مستوى السؤال.</li>
                  <li>يُخصم الخطأ نفسه مرة واحدة فقط داخل الفرع.</li>
                  <li>الأجوبة النصية تُقبل بالمعنى العلمي المكافئ؛ لا مطابقة حرفية.</li>
                  <li>الفراغ غير المجاب لا يُمنح علامة، ويُسجّل «غير مجابة» لا «خاطئة».</li>
                  <li>الاختيار المتعدد: تُمنح العلامة لكل عبارة صحيحة، وتُخصم العبارة الخاطئة مرة واحدة.</li>
                  <li>الترتيب والمطابقة والفراغات: علامات جزئية لكل موضع أو بند.</li>
                </ul>
              </div>
            </section>

            <section className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#302D3A]"><BookIcon className="h-4 w-4 text-[#796A9E]" /> سجل فحص المنهاج قبل إعداد الاختبار</h3>
                <span className="rounded-full bg-[#91BEB5]/15 px-2.5 py-0.5 text-[9px] font-semibold text-[#4C7A71]">تم التحقق من المصدر</span>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {[
                  { t: "الوحدة", d: "الوحدة الرابعة: المادة والطاقة." },
                  { t: "الدرس المحدَّد", d: "الدرس الأول فقط: «الذرّة» — الكتاب ص 123–130." },
                  { t: "ملفات المحتوى المراجعة", d: "src/content/lessons/unit4/atom.ts وatom-notebook.ts، وبنك الأسئلة atom-quiz.ts وatom-answers.ts، وبنية quiz-bank.ts." },
                  { t: "المفاهيم والتعاريف", d: "الذرّة، النواة، البروتون، النيوترون، الإلكترون، شحنة النواة والذرّة المتعادلة، أبعاد النواة والذرّة، العدد الذري Z، العدد الكتلي A، التمثيل الرمزي." },
                  { t: "التجارب والأنشطة", d: "تقطيع التفاحة (ص 123)، نشاط تصميم النماذج (ص 128)، جدول الصفحة 129 وأكمل وصواب وخطأ (ص 130)." },
                  { t: "الأمثلة والرسومات", d: "أمثلة الكربون والصوديوم والحديد والكلور، ورسم مكوّنات الذرّة، ونسبة نصف القطر 1/100000، وذرّات الهيدروجين والليثيوم والكربون." },
                  { t: "أسئلة الكتاب", d: "أسئلة ص 124/126، وجدول ص 127، وجدول ص 129، وأكمل وصواب وخطأ ص 130 — اعتمدت إجاباتها، وأُعيدت صياغة أسئلة الاختبار ولم تُنسخ حرفياً." },
                  { t: "حدود النطاق", d: "لم تُستخدم النظائر ولا الأيونات ولا الشحنات الصافية ولا وحدة الكتلة الذرية ولا أي عنصر أو مفهوم من درس آخر." },
                  { t: "التصحيح والعلامات", d: "المجموع 100 على 33 فرعاً، والسؤال التاسع 19 علامة، والإجابات النموذجية مطابقة للتعاريف والعلاقات الواردة في الدرس." },
                ].map((item) => (
                  <div key={item.t} className="rounded-xl border border-[#EDE9F2] bg-[#FBF9FD] px-3 py-2.5">
                    <p className="text-[10px] font-bold text-[#796A9E]">{item.t}</p>
                    <p className="mt-1 text-[10px] leading-5 text-[#5B5566]">{item.d}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 rounded-lg bg-[#F8F7FC] px-3 py-2 text-[9px] leading-5 text-[#817B8D]">
                المنهج المستخدم: كتاب الفيزياء والكيمياء — الصف السابع (المنهاج السوري)، مصدر الدرس المعلن في المستودع: الصفحات 123–130. لا يعتمد الاختبار على أي درس آخر أو مصدر خارجي.
              </p>
            </section>
            <section className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
              <h3 className="text-sm font-bold text-[#302D3A]">مرجع كل سؤال</h3>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {QUESTIONS.map((question) => (
                  <div key={question.id} className="rounded-xl bg-[#F8F7FC] px-3 py-2">
                    <p className="text-[11px] font-semibold text-[#302D3A]">السؤال {question.number}: {question.title}</p>
                    <p className="mt-0.5 text-[9px] leading-5 text-[#817B8D]">{LESSON_META.unit} — {LESSON_META.lessonNumber} «{LESSON_META.title}»</p>
                    <p className="text-[9px] text-[#817B8D]">ملف الدرس: <span dir="ltr" className="font-mono">src/content/lessons/unit4/atom.ts</span></p>
                    <p className="text-[9px] text-[#817B8D]">الصفحات: <span dir="ltr">{question.parts[0]?.reference.pages}</span></p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : null}

        {tab === "attempts" ? (
          <div className="mt-3">
            {selected ? (
              <div className="space-y-3">
                <button type="button" onClick={() => setSelected(null)} className="inline-flex items-center gap-1 rounded-xl border border-[#E8E3ED] bg-white px-3 py-1.5 text-[10px] font-medium text-[#796A9E] hover:bg-[#F0EDF6]">
                  ← عودة لقائمة المحاولات
                </button>
                <section className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-lg font-extrabold text-[#302D3A]">{selected.studentName}</p>
                      <p className="text-[10px] text-[#817B8D]">المحاولة رقم <span dir="ltr">{selected.attemptNumber}</span> · العلامة <span dir="ltr">{selected.score}/{selected.total}</span> · النسبة <span dir="ltr">{selected.percentage}%</span></p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrintPayload({ mode: "report", submission: selected })}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#796A9E] px-3 py-2 text-[10px] font-semibold text-white hover:bg-[#6B5C90]"
                    >
                      <PrinterIcon className="h-3.5 w-3.5" /> طباعة تقرير المحاولة
                    </button>
                  </div>
                </section>
                <SubmissionDetails submission={selected} />
              </div>
            ) : (
              <section className="rounded-2xl border border-[#E8E3ED] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#302D3A]">محاولات الطالبات المحفوظة</h2>
                    <p className="mt-0.5 text-[10px] text-[#817B8D]">تُحفظ المحاولات على جهاز المتصفح هذا فقط، ولا تُرسل إلى أي خدمة خارجية.</p>
                  </div>
                  <span className="rounded-xl bg-[#F0EDF6] px-3 py-1 text-[10px] text-[#796A9E]">{attempts.length} محاولة</span>
                </div>
                {attempts.length === 0 ? (
                  <div className="mt-4 rounded-xl border border-dashed border-[#E8E3ED] bg-[#F8F7FC] px-4 py-8 text-center">
                    <UserIcon className="mx-auto h-7 w-7 text-[#C9C1D6]" />
                    <p className="mt-2 text-[12px] font-medium text-[#817B8D]">لا توجد محاولات مسلّمة بعد.</p>
                    <p className="mt-1 text-[10px] text-[#A9A3B5]">تظهر المحاولة هنا مباشرة بعد تسليم الطالبة.</p>
                  </div>
                ) : (
                  <div className="mt-3 space-y-2">
                    {attempts.map((attempt) => (
                      <div key={`${attempt.studentName}-${attempt.attemptNumber}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8E3ED] bg-[#FBF9FD] px-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4E5EC] text-[11px] font-bold text-[#9A6A82]">{attempt.studentName.charAt(0)}</span>
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-bold text-[#302D3A]">{attempt.studentName}</p>
                            <p className="text-[9px] text-[#817B8D]">المحاولة <span dir="ltr">{attempt.attemptNumber}</span> · {attempt.correct} صحيحة · {attempt.partial} جزئية · {attempt.wrong} خاطئة · {attempt.blank} غير مجابة</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#796A9E] ring-1 ring-[#E8E3ED]" dir="ltr">{attempt.score} / {attempt.total}</span>
                          <span className="rounded-lg bg-[#91BEB5]/15 px-2 py-1 text-[10px] font-semibold text-[#4C7A71]" dir="ltr">{attempt.percentage}%</span>
                          <button type="button" onClick={() => setSelected(attempt)} className="rounded-lg border border-[#E8E3ED] bg-white px-2.5 py-1 text-[10px] font-medium text-[#796A9E] hover:bg-[#F0EDF6]">
                            عرض التصحيح
                          </button>
                          <button type="button" onClick={() => setPrintPayload({ mode: "report", submission: attempt })} aria-label="طباعة تقرير المحاولة" className="rounded-lg border border-[#E8E3ED] bg-white p-1.5 text-[#796A9E] hover:bg-[#F0EDF6]">
                            <PrinterIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-3 rounded-lg bg-[#F8F7FC] px-3 py-2 text-[9px] leading-5 text-[#817B8D]">
                  {attempts.length > 0 ? <>مجموع علامات المحاولات المحفوظة: <strong className="text-[#796A9E]" dir="ltr">{totals}</strong> — يُعرض للتدقيق الإداري فقط، لا كدرجة نهائية للصف.</> : "لا توجد بيانات درجات بعد."}
                </div>
              </section>
            )}
          </div>
        ) : null}

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#D6B979]/35 bg-[#D6B979]/8 px-3 py-2 text-[9px] leading-5 text-[#7C662F]">
          <ChevronDownIcon className="h-4 w-4 shrink-0 rotate-[-90deg]" />
          كلمة المرور ثابتة في واجهة المشروع؛ الحماية خادمية غير مفعّلة لأن التشغيل محلي بالكامل.
        </div>
      </main>

      {printPayload ? <PrintableContent mode={printPayload.mode} submission={printPayload.submission} /> : null}
      <div className="no-print"><ContactBar compact /></div>
    </div>
  );
}
