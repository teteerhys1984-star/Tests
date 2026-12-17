import { useState } from "react";
import { QUESTIONS, TOTAL_BRANCHES } from "../data";
import type { Branch } from "../data/types";
import { fmt, gradeAll, scoringDescription, tokenize, LETTERS } from "../lib/scoring";
import { isTeacherAuthed, loadAttempts, saveAttempts, setTeacherAuthed } from "../lib/storage";
import { cn } from "../utils/cn";
import { ContextView } from "./Inputs";
import ResultsView from "./Results";

const PASSWORD = "somer173";
const BRANCH_LABEL = ["أ", "ب", "ج"];

const SOURCE_NOTES = [
  "المرجع المعتمد: الملف src/content/curriculum.json في المستودع jakm92331-debug/Arabic_Curriculum-Full (فحصت دروس الفصل الأول: السمكة الذهبية، بالرأي والرأي الآخر، لغتي، تقويم الوحدة الأولى، مخترعٌ من بلادي، بالعلم نرتقي، العلماء الصغار، حلمي حقيقة، الخط العربي، تقويم الوحدة الثالثة).",
  "المقتطفات المعروضة (قصيدتا «لغتي» و«بالعلم نرتقي»، وخلاصة درس «السمكة الذهبية»، وفقرة من شرح درس «العلماء الصغار») مأخوذة حرفياً من المستودع. والجمل المعنونة «جملة تدريبية» مؤلَّفة للاختبار وليست اقتباساً.",
  "استُبعدت أمثلة وردت في المصدر لتعارضها مع القاعدة المذكورة في المصدر نفسه، منها: «تحدّثَ» و«تعلّمَ» بوصفهما ماضياً خماسياً همزته وصل (تبدآن بالتاء لا بالهمزة)، و«يستثمرَ» بوصفه همزة وصل (مضارع يبدأ بالياء)، و«يُسائلُ» و«يُؤاخذُ» على ألف (والصواب بحسب القاعدة: النبرة والواو)، و«بيئةٌ» (لاحتياجها إلى تفصيل ياء ساكنة غير وارد في القاعدة المعتمدة)، و«ألّا» (تفصيل خارج النطاق).",
  "عند تحليل الكلمات المتوسطة اعتُمد وصف الحركات الدقيق (مثلاً: «تُؤَكِّدُ» همزتها مفتوحة وقبلها مضموم) مع الالتزام بترتيب القوة الوارد في المصدر: الكسرة > الضمة > الفتحة > السكون، والتزام قاعدة «إذا كان ما قبلها ساكناً نُظر إلى حركتها وحدها».",
  "لا تتجاوز الأسئلة قواعد الوحدات الأولى والثانية والثالثة: الهمزة الأولية (قطع/وصل)، التاء المربوطة والمبسوطة، الهمزة المتوسطة وكرسيها.",
];

function BranchPreview({ b, showKeys }: { b: Branch; showKeys: boolean }) {
  if (b.kind === "mcq") {
    return (
      <ul className="mt-2 space-y-1">
        {b.options.map((o, i) => (
          <li
            key={i}
            className={cn(
              "flex items-start gap-2 rounded-lg px-2 py-1",
              showKeys && i === b.correctIndex ? "bg-emerald-100 font-bold text-emerald-900" : ""
            )}
          >
            <span dir="ltr" className="font-extrabold">
              {LETTERS[i]})
            </span>
            <span>{o}</span>
            {showKeys && i === b.correctIndex && <span className="mr-auto text-emerald-700">✓ الصحيح</span>}
          </li>
        ))}
      </ul>
    );
  }
  if (b.kind === "fields") {
    return (
      <div className="mt-2 space-y-2">
        {b.template && <p className="whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 leading-9">{b.template.replace(/\{(\d+)\}/g, "[$1]")}</p>}
        {b.fields.map((f, i) => (
          <div key={i} className="rounded-lg border border-slate-200 p-2">
            <div className="text-sm font-bold text-slate-600">
              [{i + 1}] {f.label} <span className="font-normal text-slate-400">({f.ui === "tiles" ? "أحرف" : "قائمة منسدلة"})</span>
            </div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {f.options.map((o) => (
                <span
                  key={o}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-sm",
                    showKeys && o === f.correct
                      ? "border-emerald-400 bg-emerald-100 font-bold text-emerald-900"
                      : "border-slate-200 bg-white"
                  )}
                >
                  {o}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }
  const toks = tokenize(b.lines);
  return (
    <div className="mt-2 space-y-1">
      {b.lines.map((_, li) => (
        <div key={li} className="flex flex-wrap gap-1.5">
          {toks
            .filter((t) => t.line === li)
            .map((t, k) => (
              <span
                key={k}
                className={cn(
                  "rounded-lg border px-2 py-0.5 text-lg",
                  showKeys && b.correct.includes(t.text)
                    ? "border-emerald-400 bg-emerald-100 font-bold text-emerald-900"
                    : "border-slate-200 bg-white"
                )}
              >
                {t.text}
              </span>
            ))}
        </div>
      ))}
    </div>
  );
}

function ExamTab() {
  const [showKeys, setShowKeys] = useState(true);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
        <label className="flex cursor-pointer items-center gap-2 rounded-full border-2 border-slate-200 bg-white px-4 py-2 text-sm font-bold">
          <input type="checkbox" checked={showKeys} onChange={(e) => setShowKeys(e.target.checked)} className="h-4 w-4" />
          إظهار مفاتيح الإجابة والتعليلات
        </label>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700"
        >
          طباعة {showKeys ? "الاختبار مع المفاتيح" : "الاختبار (نسخة بلا إجابات)"}
        </button>
        <span className="text-sm text-slate-500">
          {QUESTIONS.length} سؤالاً — {TOTAL_BRANCHES} فرعاً — المجموع {TOTAL_BRANCHES * 2} علامة
        </span>
      </div>
      <h2 className="mb-3 hidden text-center text-2xl font-extrabold print:block">اختبار الإملاء — الصف الخامس</h2>
      <p className="mb-4 hidden text-center print:block">اسم الطالبة: ........................................</p>
      <div className="space-y-5">
        {QUESTIONS.map((q) => (
          <section key={q.n} className="break-inside-avoid-page rounded-2xl border-2 border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-extrabold text-slate-800">السؤال {q.n}</h3>
              <span className="rounded-full bg-violet-100 px-3 py-0.5 text-xs font-bold text-violet-800">
                المستوى: {q.difficulty}
              </span>
            </div>
            <p className="text-sm text-slate-600">{q.stem}</p>
            {showKeys && (
              <div className="mt-2 rounded-xl bg-slate-50 p-2 text-sm leading-7 text-slate-700">
                <b>المصدر:</b>
                <ul className="list-disc pr-5">
                  {q.sources.map((s, i) => (
                    <li key={i}>
                      {s.unit} — درس «{s.lesson}» — القاعدة: {s.rule}
                      <div className="text-xs text-slate-400" dir="ltr">
                        {s.file}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-3 space-y-4">
              {q.branches.map((b, bi) => (
                <article key={b.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between">
                    <b className="text-indigo-700">
                      الفرع {BRANCH_LABEL[bi]} <span className="text-xs text-slate-400">({b.id})</span>
                    </b>
                    <span className="text-xs font-bold text-slate-500">2 علامة</span>
                  </div>
                  <p className="mt-1 text-lg font-bold leading-8">{b.prompt}</p>
                  {b.context && <ContextView ctx={b.context} hideLines={b.kind === "pick"} />}
                  <BranchPreview b={b} showKeys={showKeys} />
                  {showKeys && (
                    <div className="mt-3 space-y-1 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm leading-7">
                      <p>
                        <b className="text-sky-800">التعليل الإملائي: </b>
                        {b.explanation}
                      </p>
                      <p>
                        <b className="text-violet-800">القاعدة: </b>
                        {b.rule}
                      </p>
                      <p>
                        <b className="text-amber-800">معيار التصحيح: </b>
                        {scoringDescription(b)}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function SourcesTab() {
  return (
    <div className="space-y-5">
      <div className="flex justify-end print:hidden">
        <button type="button" onClick={() => window.print()} className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700">
          طباعة
        </button>
      </div>
      <div className="overflow-x-auto rounded-2xl border-2 border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-2 text-right">السؤال</th>
              <th className="p-2 text-right">الوحدة</th>
              <th className="p-2 text-right">الدرس</th>
              <th className="p-2 text-right">القاعدة</th>
              <th className="p-2 text-right">الملف المرجعي</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.flatMap((q) =>
              q.sources.map((s, i) => (
                <tr key={`${q.n}-${i}`} className="border-t border-slate-100 align-top">
                  <td className="p-2 font-bold">{i === 0 ? q.n : ""}</td>
                  <td className="p-2">{s.unit}</td>
                  <td className="p-2">{s.lesson}</td>
                  <td className="p-2">{s.rule}</td>
                  <td className="p-2 text-xs text-slate-500" dir="ltr">
                    {s.file}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
        <h3 className="mb-2 text-lg font-extrabold text-amber-900">ملاحظات التحقق من المصدر</h3>
        <ul className="list-disc space-y-2 pr-5 leading-8 text-slate-800">
          {SOURCE_NOTES.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AttemptsTab() {
  const [attempts, setAttempts] = useState(loadAttempts());
  const [openId, setOpenId] = useState<number | null>(null);
  const open = attempts.find((a) => a.id === openId);

  if (open) {
    return (
      <ResultsView
        name={open.name}
        answers={open.answers}
        attemptLabel={`المحاولة ${open.id}`}
        reportMeta={{
          startAt: open.startAt ? new Date(open.startAt) : undefined,
          submitAt: open.submitAt ? new Date(open.submitAt) : undefined,
        }}
        onBack={() => setOpenId(null)}
      />
    );
  }

  const remove = (id: number) => {
    if (!window.confirm("هل تريد حذف هذه المحاولة؟")) return;
    const next = attempts.filter((a) => a.id !== id);
    saveAttempts(next);
    setAttempts(next);
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between print:hidden">
        <p className="text-sm text-slate-600">عدد المحاولات المسلَّمة على هذا الجهاز: {attempts.length}</p>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700"
        >
          طباعة الجدول
        </button>
      </div>
      {attempts.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          لا توجد محاولات مسلَّمة بعد.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border-2 border-slate-200 bg-white">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="p-2 text-right">#</th>
                <th className="p-2 text-right">اسم الطالبة</th>
                <th className="p-2 text-right">العلامة</th>
                <th className="p-2 text-right">النسبة</th>
                <th className="p-2 text-right">صحيحة</th>
                <th className="p-2 text-right">جزئية</th>
                <th className="p-2 text-right">خاطئة</th>
                <th className="p-2 text-right">غير مجابة</th>
                <th className="p-2 text-right print:hidden">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => {
                const s = gradeAll(a.answers);
                return (
                  <tr key={a.id} className="border-t border-slate-100">
                    <td className="p-2">{a.id}</td>
                    <td className="p-2 font-bold">{a.name}</td>
                    <td className="p-2">
                      {fmt(s.total)} / {s.max}
                    </td>
                    <td className="p-2">{s.percent}%</td>
                    <td className="p-2">{s.correct}</td>
                    <td className="p-2">{s.partial}</td>
                    <td className="p-2">{s.wrong}</td>
                    <td className="p-2">{s.blank}</td>
                    <td className="p-2 print:hidden">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setOpenId(a.id)} className="rounded-lg bg-indigo-100 px-3 py-1 font-bold text-indigo-800 hover:bg-indigo-200">
                          عرض التفاصيل
                        </button>
                        <button type="button" onClick={() => remove(a.id)} className="rounded-lg bg-rose-100 px-3 py-1 font-bold text-rose-800 hover:bg-rose-200">
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function Teacher() {
  const [authed, setAuthed] = useState(isTeacherAuthed());
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<"exam" | "sources" | "attempts">("exam");

  if (!authed) {
    return (
      <div className="mx-auto w-full max-w-md px-4 pt-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pw === PASSWORD) {
              setTeacherAuthed(true);
              setAuthed(true);
              setErr(false);
            } else setErr(true);
          }}
          className="rounded-3xl border-2 border-slate-200 bg-white p-6 shadow-md"
        >
          <h1 className="text-2xl font-extrabold text-slate-800">منطقة المعلم</h1>
          <p className="mt-1 text-sm text-slate-500">أدخل كلمة المرور للدخول.</p>
          <label htmlFor="pw" className="mt-4 block font-bold text-slate-700">
            كلمة المرور
          </label>
          <input
            id="pw"
            type="password"
            dir="ltr"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setErr(false);
            }}
            className="mt-1 w-full rounded-xl border-2 border-slate-300 px-3 py-2 text-lg focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100"
            autoFocus
          />
          <p className="mt-1 min-h-6 text-sm font-semibold text-rose-600">{err ? "كلمة المرور غير صحيحة." : ""}</p>
          <button type="submit" className="mt-2 w-full rounded-xl bg-indigo-600 py-3 text-lg font-bold text-white hover:bg-indigo-700">
            دخول
          </button>
          <a href="#/" className="mt-4 block text-center text-sm text-slate-500 hover:underline">
            العودة إلى واجهة الطالبة
          </a>
        </form>
      </div>
    );
  }

  const tabs = [
    ["exam", "الأسئلة والمفاتيح"],
    ["sources", "مصادر الأسئلة"],
    ["attempts", "محاولات الطالبات"],
  ] as const;

  return (
    <div className="mx-auto w-full max-w-4xl px-3 pb-8 pt-4 sm:px-4">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h1 className="text-2xl font-extrabold text-slate-800">منطقة المعلم — إملاء الصف الخامس</h1>
        <div className="flex gap-2">
          <a href="#/" className="rounded-full border-2 border-slate-300 bg-white px-4 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-50">
            واجهة الطالبة
          </a>
          <button
            type="button"
            onClick={() => {
              setTeacherAuthed(false);
              setAuthed(false);
              setPw("");
            }}
            className="rounded-full border-2 border-rose-300 bg-rose-50 px-4 py-1.5 text-sm font-bold text-rose-700 hover:bg-rose-100"
          >
            تسجيل الخروج
          </button>
        </div>
      </header>
      <nav className="mb-4 flex flex-wrap gap-2 print:hidden" aria-label="أقسام المعلم">
        {tabs.map(([k, t]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            aria-pressed={tab === k}
            className={cn(
              "rounded-full border-2 px-4 py-2 text-sm font-bold",
              tab === k ? "border-indigo-500 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
            )}
          >
            {t}
          </button>
        ))}
      </nav>
      {tab === "exam" && <ExamTab />}
      {tab === "sources" && <SourcesTab />}
      {tab === "attempts" && <AttemptsTab />}
    </div>
  );
}
