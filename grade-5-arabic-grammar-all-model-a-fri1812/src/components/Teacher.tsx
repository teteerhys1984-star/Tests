import { useState } from "react";
import type { Branch, Question } from "../data/types";
import { BRANCH_LETTERS, QUESTIONS, QUESTION_NAMES, TOTAL_MARKS } from "../data";
import { REPO_FILE_URL, REPO_URL } from "../data/common";
import { fmt, gradeAll, rubricOf } from "../lib/grade";
import {
  deleteAttempt,
  isTeacherSession,
  loadAttempts,
  setTeacherSession,
  type Attempt,
} from "../lib/store";
import { cn } from "../utils/cn";
import { IconArrowRight, IconLock, IconPrint, IconTrash } from "./Icons";
import { PassageView, Stem } from "./Passage";
import { Results } from "./Results";

const PASSWORD = "somer173";

/* ───────────── دخول المعلم ───────────── */
function Login({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [bad, setBad] = useState(false);
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (pw === PASSWORD) {
            setTeacherSession(true);
            onOk();
          } else setBad(true);
        }}
        className="pop space-y-4 rounded-[2rem] border-2 border-white bg-white/95 p-6 shadow-xl shadow-indigo-100"
      >
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white">
            <IconLock width={26} height={26} />
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-indigo-950">منطقة المعلم</h1>
          <p className="text-sm text-slate-500">أدخلي كلمة المرور للمتابعة.</p>
        </div>
        <div>
          <label htmlFor="pw" className="mb-1 block text-sm font-bold text-indigo-900">
            كلمة المرور
          </label>
          <input
            id="pw"
            type="password"
            autoComplete="current-password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setBad(false);
            }}
            dir="ltr"
            className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 text-left text-lg focus:border-violet-500"
          />
          {bad && (
            <p role="alert" className="mt-2 text-sm font-bold text-pink-700">
              كلمة المرور غير صحيحة.
            </p>
          )}
        </div>
        <button
          type="submit"
          className="w-full rounded-2xl bg-gradient-to-l from-violet-600 to-indigo-600 px-6 py-3 text-lg font-extrabold text-white shadow-lg hover:brightness-110"
        >
          دخول
        </button>
        <a href="#/" className="block text-center text-sm font-bold text-violet-700 underline underline-offset-4">
          العودة إلى الاختبار
        </a>
      </form>
    </main>
  );
}

/* ───────────── عرض فرع (مفتاح أو نسخة اختبار) ───────────── */
function BranchBlock({ b, bi, showKey }: { b: Branch; bi: number; showKey: boolean }) {
  return (
    <div className="print-card rounded-2xl border-2 border-indigo-100 bg-white p-3 sm:p-4">
      <div className="flex items-start gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-600 font-extrabold text-white">
          {BRANCH_LETTERS[bi]}
        </span>
        <p className="flex-1 pt-0.5 font-bold text-indigo-950">{b.prompt}</p>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
          {b.id} · {b.type === "mcq" ? "اختيار من متعدد" : b.type === "select" ? "قائمة منسدلة" : b.type === "fields" ? (b.variant === "match" ? "مطابقة" : b.variant === "irab" ? "إعراب منظم" : "جدول") : b.type === "pick" ? "تحديد كلمة من النص" : "ترتيب"}
        </span>
      </div>

      {b.stem && (
        <div className="mt-2">
          <Stem text={b.stem} tag={b.stemTag} />
        </div>
      )}

      <div className="mt-3 text-sm">
        {(b.type === "mcq" || b.type === "select") && (
          <ul className="grid gap-1">
            {b.options.map((o, i) => {
              const ok = showKey && o === b.answer;
              return (
                <li
                  key={o}
                  className={cn(
                    "font-naskh rounded-lg border px-3 py-0.5 text-lg",
                    ok ? "border-emerald-400 bg-emerald-50 font-bold text-emerald-900" : "border-slate-200"
                  )}
                >
                  {["①", "②", "③", "④", "⑤"][i]} {o} {ok && "  ✔"}
                </li>
              );
            })}
          </ul>
        )}

        {b.type === "fields" && (
          <table className="w-full text-right">
            <tbody>
              {b.fields.map((f, i) => (
                <tr key={i} className="border-t border-indigo-50 align-top">
                  <td className="font-naskh w-2/5 py-1 pl-2 text-lg">{f.label}</td>
                  <td className="py-1">
                    {showKey ? (
                      <span className="font-naskh text-lg font-bold text-emerald-800">✔ {f.answer}</span>
                    ) : (
                      <span className="text-slate-500">............ </span>
                    )}
                    <div className="font-naskh text-sm text-slate-500">
                      الخيارات: {f.options.join(" / ")}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {b.type === "pick" && (
          <p className="font-naskh text-lg">
            النص: {b.text}
            {showKey && <span className="mr-2 font-bold text-emerald-800">  ✔ {b.answers.join("، ")}</span>}
          </p>
        )}

        {b.type === "order" && (
          <div className="font-naskh text-lg">
            <p>القطع: {b.pieces.join(" | ")}</p>
            {showKey && <p className="font-bold text-emerald-800">✔ الترتيب: {b.answer.join(" ← ")}</p>}
          </div>
        )}
      </div>

      {showKey && (
        <div className="mt-3 space-y-1.5 text-sm leading-relaxed">
          <p className="rounded-xl bg-sky-50 p-2.5">
            <b className="text-sky-800">الشرح: </b>
            {b.explain}
          </p>
          <p className="rounded-xl bg-amber-50 p-2.5">
            <b className="text-amber-900">معيار التصحيح: </b>
            {rubricOf(b)}
          </p>
        </div>
      )}
    </div>
  );
}

function SourceTable({ q }: { q: Question }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-indigo-100 bg-white text-sm">
      <table className="w-full min-w-[520px] text-right">
        <thead className="bg-indigo-50 text-xs text-indigo-800">
          <tr>
            <th className="px-3 py-2">الوحدة</th>
            <th className="px-3 py-2">الدرس</th>
            <th className="px-3 py-2">القاعدة</th>
            <th className="px-3 py-2">المادة المأخوذة</th>
          </tr>
        </thead>
        <tbody>
          {q.sources.map((s, i) => (
            <tr key={i} className="border-t border-indigo-50 align-top">
              <td className="px-3 py-2">{s.unit}</td>
              <td className="px-3 py-2">
                {s.lesson}
                <div className="text-xs text-slate-400" dir="ltr">
                  {s.slug}
                </div>
              </td>
              <td className="px-3 py-2">{s.rule}</td>
              <td className="px-3 py-2 text-slate-600">{s.material}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-indigo-50 px-3 py-2 text-xs text-slate-500">
        المرجع: ملف <span dir="ltr">src/content/curriculum.json</span> في{" "}
        <a className="text-violet-700 underline" href={REPO_FILE_URL} target="_blank" rel="noopener noreferrer">
          مستودع المنهاج
        </a>{" "}
        (الدرس بحسب المعرّف المذكور أعلاه).
      </p>
    </div>
  );
}

function Questions({ showKey }: { showKey: boolean }) {
  return (
    <div className="space-y-6">
      {QUESTIONS.map((q, qi) => (
        <section key={q.id} className="print-card space-y-3 rounded-3xl border-2 border-white bg-white/95 p-4 shadow-md shadow-indigo-100 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-300 text-lg font-extrabold text-amber-950">
              {qi + 1}
            </span>
            <div className="flex-1">
              <h3 className="text-lg font-extrabold text-indigo-950">السؤال {QUESTION_NAMES[qi]}</h3>
              <p className="text-sm text-slate-600">{q.intro}</p>
            </div>
            {showKey && (
              <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-bold text-violet-800">
                المستوى: {q.level}
              </span>
            )}
          </div>

          {q.passage && <PassageView passage={q.passage} />}

          {q.branches.map((b, bi) => (
            <BranchBlock key={b.id} b={b} bi={bi} showKey={showKey} />
          ))}

          {showKey && (
            <>
              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-3">
                <p className="text-sm font-extrabold text-amber-900">القاعدة: {q.ruleTitle}</p>
                <p className="mt-1 text-sm leading-relaxed text-amber-950">{q.ruleExplain}</p>
              </div>
              <div>
                <p className="mb-1 text-sm font-extrabold text-indigo-900">مصدر السؤال</p>
                <SourceTable q={q} />
              </div>
            </>
          )}
        </section>
      ))}
    </div>
  );
}

/* ───────────── المحاولات ───────────── */
function Attempts() {
  const [list, setList] = useState<Attempt[]>(() => loadAttempts());
  const [sel, setSel] = useState<number | null>(null);
  const current = list.find((a) => a.id === sel);

  if (current) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSel(null)}
          className="no-print inline-flex items-center gap-2 rounded-xl border-2 border-indigo-200 bg-white px-3 py-1.5 text-sm font-bold text-indigo-800 hover:bg-indigo-50"
        >
          <IconArrowRight width={16} height={16} />
          العودة إلى القائمة
        </button>
        <Results name={current.name} answers={current.answers} />
      </div>
    );
  }

  const rows = list.map((a) => ({ a, r: gradeAll(a.answers) }));
  const avg = rows.length ? Math.round((rows.reduce((s, x) => s + x.r.percent, 0) / rows.length) * 10) / 10 : 0;

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600">
          عدد المحاولات: <b>{rows.length}</b>
          {rows.length > 0 && (
            <>
              {" "}
              · متوسط النسب: <b>{avg}%</b>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border-2 border-indigo-200 bg-white px-3 py-1.5 text-sm font-bold text-indigo-800 hover:bg-indigo-50"
        >
          <IconPrint width={16} height={16} />
          طباعة جدول النتائج
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-indigo-200 bg-white/70 p-8 text-center text-slate-500">
          لا توجد محاولات مسلَّمة حتى الآن.
        </p>
      ) : (
        <div className="print-card overflow-x-auto rounded-3xl border-2 border-white bg-white/95 shadow-md shadow-indigo-100">
          <table className="w-full min-w-[640px] text-right text-sm">
            <thead className="bg-indigo-50 text-xs text-indigo-800">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">اسم الطالبة</th>
                <th className="px-3 py-2.5">العلامة</th>
                <th className="px-3 py-2.5">النسبة</th>
                <th className="px-3 py-2.5">صحيحة</th>
                <th className="px-3 py-2.5">جزئية</th>
                <th className="px-3 py-2.5">خاطئة</th>
                <th className="px-3 py-2.5">غير مجابة</th>
                <th className="no-print px-3 py-2.5">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ a, r }) => (
                <tr key={a.id} className="border-t border-indigo-50">
                  <td className="px-3 py-2">{a.id}</td>
                  <td className="px-3 py-2 font-bold">{a.name}</td>
                  <td className="px-3 py-2">
                    {fmt(r.total)} / {TOTAL_MARKS}
                  </td>
                  <td className="px-3 py-2">{r.percent}%</td>
                  <td className="px-3 py-2">{r.counts.full}</td>
                  <td className="px-3 py-2">{r.counts.partial}</td>
                  <td className="px-3 py-2">{r.counts.wrong}</td>
                  <td className="px-3 py-2">{r.counts.blank}</td>
                  <td className="no-print px-3 py-2">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSel(a.id)}
                        className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        التفاصيل
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteAttempt(a.id);
                          setList(loadAttempts());
                        }}
                        aria-label={`حذف محاولة ${a.name}`}
                        className="rounded-lg bg-rose-50 px-2 py-1 text-rose-700 hover:bg-rose-100"
                      >
                        <IconTrash width={16} height={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ───────────── لوحة المعلم ───────────── */
type Tab = "key" | "exam" | "attempts";

export function Teacher() {
  const [ok, setOk] = useState(isTeacherSession());
  const [tab, setTab] = useState<Tab>("key");

  if (!ok) return <Login onOk={() => setOk(true)} />;

  const tabs: [Tab, string][] = [
    ["key", "الأسئلة والمفاتيح والشرح"],
    ["exam", "نسخة الاختبار للطباعة"],
    ["attempts", "محاولات الطالبات ونتائجهن"],
  ];

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-30 border-b-2 border-indigo-100 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-4xl px-3 py-2 sm:px-4">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-lg font-extrabold text-indigo-950">منطقة المعلم</h1>
            <div className="flex items-center gap-2">
              {tab !== "attempts" && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  <IconPrint width={16} height={16} />
                  طباعة
                </button>
              )}
              <a href="#/" className="rounded-xl border-2 border-indigo-200 px-3 py-1.5 text-sm font-bold text-indigo-800 hover:bg-indigo-50">
                واجهة الطالبة
              </a>
              <button
                type="button"
                onClick={() => {
                  setTeacherSession(false);
                  setOk(false);
                }}
                className="rounded-xl bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                خروج
              </button>
            </div>
          </div>
          <div className="-mb-px mt-2 flex gap-1 overflow-x-auto" role="tablist">
            {tabs.map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={cn(
                  "whitespace-nowrap rounded-t-xl border-2 border-b-0 px-4 py-2 text-sm font-bold",
                  tab === k ? "border-indigo-200 bg-indigo-50 text-indigo-900" : "border-transparent text-slate-500 hover:text-indigo-700"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 px-3 py-5 sm:px-4">
        <div className="print-only text-center">
          <h1 className="text-xl font-extrabold">اختبار قواعد اللغة العربية – الصف الخامس</h1>
          {tab === "exam" && <p className="mt-2">اسم الطالبة: ..............................................</p>}
        </div>

        {tab === "key" && (
          <>
            <div className="no-print rounded-2xl border-2 border-indigo-100 bg-white/90 p-3 text-sm leading-relaxed text-slate-700">
              15 سؤالاً رئيسياً × 3 فروع = 45 فرعاً، لكل فرع علامة واحدة (المجموع {TOTAL_MARKS}). تُوزَّع العلامة على حقول الفرع المركّب بالتساوي.
              المصدر: <a className="font-bold text-violet-700 underline" href={REPO_URL} target="_blank" rel="noopener noreferrer">مستودع المنهاج</a>
              ، الفصل الأول، الوحدات الأولى والثانية والثالثة.
            </div>
            <Questions showKey />
          </>
        )}
        {tab === "exam" && <Questions showKey={false} />}
        {tab === "attempts" && <Attempts />}
      </main>
    </div>
  );
}
