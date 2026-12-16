import { useMemo, useRef, useState } from "react";
import { STORAGE_KEYS } from "../config";
import { ALL_BRANCHES, EXAM_TITLE, QUESTIONS, TOTAL_MARKS, questionMarks } from "../data/questions";
import { gradeExam } from "../lib/grade";
import { loadAttempts, saveAttempts, type Attempt } from "../lib/storage";
import { buildReport, downloadText, safeFileName } from "../lib/report";
import { useKeys } from "../components/Chrome";
import { IconChevron, IconDownload, IconInfo, IconLock, IconPrinter, IconTrash, IconUpload, LogoMark } from "../components/Icons";
import { QuestionReview } from "../components/Review";
import Results from "./Results";

const PASSWORD = "somer173";
const SESSION_KEY = STORAGE_KEYS.teacherSession;

function Gate({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form
        className="card fade-in space-y-4 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (pw === PASSWORD) {
            sessionStorage.setItem(SESSION_KEY, "1");
            onOk();
          } else setErr(true);
        }}
      >
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-ink-800 text-white">
            <IconLock />
          </span>
          <div>
            <h1 className="text-xl font-bold">منطقة المعلم</h1>
            <p className="text-sm text-ink-700">أدخل كلمة المرور للدخول.</p>
          </div>
        </div>
        <div>
          <label htmlFor="pw" className="mb-1 block font-semibold">
            كلمة المرور
          </label>
          <input
            id="pw"
            type="password"
            dir="ltr"
            className="answer-input"
            value={pw}
            autoComplete="off"
            onChange={(e) => {
              setPw(e.target.value);
              setErr(false);
            }}
          />
          {err && (
            <p role="alert" className="mt-1.5 text-sm font-semibold text-coral-500">
              كلمة المرور غير صحيحة.
            </p>
          )}
        </div>
        <button type="submit" className="btn btn-primary w-full">
          دخول
        </button>
        <div className="flex gap-2 rounded-xl bg-sun-100/70 p-3 text-xs leading-6 text-ink-900">
          <IconInfo width={18} height={18} className="shrink-0" />
          <p>
            تنبيه: هذا الموقع ثابت (بلا خادم)، وكلمة المرور هنا حاجز في الواجهة فقط وليست حماية حقيقية ولا تشفيراً؛ فملفات الصفحة نفسها تحتوي مفتاح الإجابة، ويمكن لمن يملك
            خبرة تقنية الاطلاع عليها.
          </p>
        </div>
        <a href="#/" className="block text-center text-sm underline-offset-4 hover:underline">
          العودة إلى واجهة الطالب
        </a>
      </form>
    </div>
  );
}

type Tab = "key" | "attempts" | "summary";

function KeyTab() {
  const mod = useKeys();
  const [open, setOpen] = useState<Set<number>>(new Set());
  if (!mod) return <div className="card p-6 text-center">جارٍ التحميل…</div>;
  const allOpen = open.size === QUESTIONS.length;
  return (
    <div className="space-y-3">
      <div className="no-print flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-ghost" onClick={() => setOpen(allOpen ? new Set() : new Set(QUESTIONS.map((q) => q.n)))}>
          {allOpen ? "إغلاق الكل" : "فتح كل الأسئلة"}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <IconPrinter /> طباعة الأسئلة والمفتاح
        </button>
      </div>
      {QUESTIONS.map((q) => {
        const isOpen = open.has(q.n);
        const meta = mod.META[q.n];
        return (
          <article key={q.n} className="card overflow-hidden">
            <button
              type="button"
              className="flex w-full items-center gap-3 px-4 py-3 text-right hover:bg-ink-50"
              aria-expanded={isOpen}
              onClick={() =>
                setOpen((s) => {
                  const t = new Set(s);
                  if (t.has(q.n)) t.delete(q.n);
                  else t.add(q.n);
                  return t;
                })
              }
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-800 font-bold text-white">{q.n}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{q.title}</span>
                <span className="text-xs text-ink-700">
                  {meta.unitTitle.split(":")[0]} — الدرس {meta.lessons.map((l) => l.no).join("، ")} — {questionMarks(q)} علامات
                </span>
              </span>
              <IconChevron className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            <div className={`${isOpen ? "block" : "hidden"} border-t border-ink-100 p-3 sm:p-4 print:block`}>
              <QuestionReview q={q} keys={mod.PART_KEY} bkeys={mod.BRANCH_KEY} meta={meta} teacher />
            </div>
          </article>
        );
      })}
    </div>
  );
}

function AttemptsTab() {
  const mod = useKeys();
  const [list, setList] = useState<Attempt[]>(loadAttempts());
  const [sel, setSel] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const rows = useMemo(() => (mod ? list.map((a) => ({ a, r: gradeExam(a.answers, mod.PART_KEY) })) : []), [mod, list]);
  const current = list.find((a) => a.id === sel);

  const exportJson = () => downloadText("محاولات-الطلاب.json", JSON.stringify(list.map(({ id, name, answers }) => ({ id, name, answers })), null, 2), "application/json");

  const importJson = async (f: File | undefined) => {
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data)) throw new Error("bad");
      const cur = loadAttempts();
      let added = 0;
      for (const x of data) {
        if (x && typeof x.id === "string" && typeof x.name === "string" && x.answers && typeof x.answers === "object" && !cur.some((c) => c.id === x.id)) {
          cur.push({ id: x.id, name: x.name, answers: x.answers });
          added++;
        }
      }
      saveAttempts(cur);
      setList(cur);
      setMsg(`تم استيراد ${added} محاولة جديدة.`);
    } catch {
      setMsg("تعذّر قراءة الملف: تأكد أنه ملف JSON مُصدَّر من هذه الصفحة.");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const remove = (id: string) => {
    const next = list.filter((a) => a.id !== id);
    saveAttempts(next);
    setList(next);
    setConfirmDel(null);
    if (sel === id) setSel(null);
  };

  if (!mod) return <div className="card p-6 text-center">جارٍ التحميل…</div>;

  return (
    <div className="space-y-4">
      <div className="flex gap-2 rounded-xl bg-sun-100/70 p-3 text-sm leading-7">
        <IconInfo width={18} height={18} className="mt-1 shrink-0" />
        <p>
          المحاولات محفوظة في ذاكرة المتصفح (localStorage) على هذا الجهاز فقط، لأن الموقع ثابت وبلا خادم. لجمع نتائج من أجهزة أخرى: صدّر ملف JSON من كل جهاز ثم استورده هنا.
        </p>
      </div>
      <div className="no-print flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary" onClick={exportJson} disabled={!list.length}>
          <IconDownload /> تصدير المحاولات (JSON)
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
          <IconUpload /> استيراد محاولات
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => importJson(e.target.files?.[0])} />
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
          <IconPrinter /> طباعة
        </button>
        {msg && <span role="status" className="text-sm font-semibold text-ink-800">{msg}</span>}
      </div>

      {!list.length ? (
        <div className="card p-8 text-center text-ink-700">لا توجد محاولات مسلَّمة بعد على هذا الجهاز.</div>
      ) : (
        <div className="card scroll-x">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="bg-ink-100 text-ink-900">
                <th className="px-3 py-2 text-right">#</th>
                <th className="px-3 py-2 text-right">اسم الطالب</th>
                <th className="px-3 py-2">العلامة / {TOTAL_MARKS}</th>
                <th className="px-3 py-2">النسبة</th>
                <th className="px-3 py-2">صحيحة</th>
                <th className="px-3 py-2">جزئية</th>
                <th className="px-3 py-2">خاطئة</th>
                <th className="px-3 py-2">غير مجابة</th>
                <th className="no-print px-3 py-2">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ a, r }, i) => (
                <tr key={a.id} className={`${i % 2 ? "bg-ink-50/60" : ""} ${sel === a.id ? "outline outline-2 outline-ink-700" : ""}`}>
                  <td className="px-3 py-2">{i + 1}</td>
                  <td className="px-3 py-2 font-semibold">{a.name}</td>
                  <td className="px-3 py-2 text-center font-bold" dir="ltr">{r.total}</td>
                  <td className="px-3 py-2 text-center" dir="ltr">{r.percent}%</td>
                  <td className="px-3 py-2 text-center">{r.counts.correct}</td>
                  <td className="px-3 py-2 text-center">{r.counts.partial}</td>
                  <td className="px-3 py-2 text-center">{r.counts.wrong}</td>
                  <td className="px-3 py-2 text-center">{r.counts.empty}</td>
                  <td className="no-print px-3 py-2">
                    <div className="flex flex-wrap justify-center gap-1.5">
                      <button type="button" className="btn btn-ghost !min-h-9 !px-3 text-sm" onClick={() => setSel(sel === a.id ? null : a.id)}>
                        {sel === a.id ? "إخفاء" : "التفاصيل"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost !min-h-9 !px-3 text-sm"
                        aria-label={`تنزيل تقرير ${a.name}`}
                        onClick={() => downloadText(`تقرير-اختبار-الجبر-${safeFileName(a.name)}.txt`, buildReport(a.name, a.answers, r, mod.PART_KEY, mod.BRANCH_KEY))}
                      >
                        <IconDownload width={16} height={16} /> TXT
                      </button>
                      {confirmDel === a.id ? (
                        <button type="button" className="btn !min-h-9 !px-3 bg-coral-500 text-sm text-white" onClick={() => remove(a.id)}>
                          تأكيد الحذف
                        </button>
                      ) : (
                        <button type="button" className="btn btn-ghost !min-h-9 !px-3 text-sm text-coral-500" aria-label={`حذف محاولة ${a.name}`} onClick={() => setConfirmDel(a.id)}>
                          <IconTrash width={16} height={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {current && (
        <div className="fade-in">
          <Results name={current.name} answers={current.answers} teacher />
        </div>
      )}
    </div>
  );
}

function SummaryTab() {
  const mod = useKeys();
  if (!mod) return <div className="card p-6 text-center">جارٍ التحميل…</div>;
  const units = [1, 2, 3] as const;
  const names = {
    1: "الوحدة الأولى — الأعداد العادية والعمليات عليها (الدروس 1–4)",
    2: "الوحدة الثانية — قوى الأعداد العادية (الدروس 1–5)",
    3: "الوحدة الثالثة — الدرس الأول فقط: نظير المجموع ونظير الفرق",
  } as const;
  return (
    <div className="space-y-4">
      <div className="card scroll-x">
        <table className="w-full min-w-[28rem] text-sm">
          <thead>
            <tr className="bg-ink-100">
              <th className="px-3 py-2 text-right">النطاق</th>
              <th className="px-3 py-2">عدد الأسئلة</th>
              <th className="px-3 py-2">الفروع</th>
              <th className="px-3 py-2">العلامات</th>
              <th className="px-3 py-2">أرقام الأسئلة</th>
            </tr>
          </thead>
          <tbody>
            {units.map((u) => {
              const qs = QUESTIONS.filter((q) => mod.META[q.n].unit === u);
              return (
                <tr key={u} className="border-t border-ink-100">
                  <td className="px-3 py-2 font-semibold">{names[u]}</td>
                  <td className="px-3 py-2 text-center">{qs.length}</td>
                  <td className="px-3 py-2 text-center">{qs.length * 3}</td>
                  <td className="px-3 py-2 text-center">{qs.reduce((s, q) => s + questionMarks(q), 0)}</td>
                  <td className="px-3 py-2 text-center" dir="ltr">{qs.map((q) => q.n).join(", ")}</td>
                </tr>
              );
            })}
            <tr className="bg-ink-900 text-white">
              <td className="px-3 py-2 font-bold">المجموع</td>
              <td className="px-3 py-2 text-center font-bold">{QUESTIONS.length}</td>
              <td className="px-3 py-2 text-center font-bold">{ALL_BRANCHES.length}</td>
              <td className="px-3 py-2 text-center font-bold">{TOTAL_MARKS}</td>
              <td />
            </tr>
          </tbody>
        </table>
      </div>
      <div className="card scroll-x">
        <table className="w-full min-w-[28rem] text-sm">
          <thead>
            <tr className="bg-ink-100">
              <th className="px-3 py-2 text-right">السؤال</th>
              <th className="px-3 py-2">الوحدة</th>
              <th className="px-3 py-2">الدروس</th>
              <th className="px-3 py-2">توزيع علامات الفروع</th>
              <th className="px-3 py-2">المجموع</th>
            </tr>
          </thead>
          <tbody>
            {QUESTIONS.map((q) => (
              <tr key={q.n} className="border-t border-ink-100">
                <td className="px-3 py-2 font-semibold">{q.n}. {q.title}</td>
                <td className="px-3 py-2 text-center">{mod.META[q.n].unit}</td>
                <td className="px-3 py-2 text-center">{mod.META[q.n].lessons.map((l) => l.no).join("، ")}</td>
                <td className="px-3 py-2 text-center" dir="ltr">{q.branches.map((b) => b.parts.reduce((s, p) => s + p.marks, 0)).join(" + ")}</td>
                <td className="px-3 py-2 text-center font-bold">{questionMarks(q)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card space-y-2 p-4 text-sm leading-7">
        <h3 className="text-base font-bold">ملاحظات التصحيح</h3>
        <ul className="list-disc space-y-1 pr-5">
          <li>تُقارَن الإجابات النصية بالقيمة الرياضية (كسر، عدد عشري دقيق، قوى، جذور، عبارات جبرية)، فتُقبل الصور المكافئة دون اشتراط شكل النموذج.</li>
          <li>حين تُطلب صيغة محددة (معيارية، قوة للعدد 10، جذر مبسّط) تُخصم علامة مُعلنة في معيار الخطوة إن كانت القيمة صحيحة والصيغة غير مستوفاة.</li>
          <li>إذا كانت إجابة خطوة لاحقة متسقة مع قيمة خاطئة كتبها الطالب في خطوة سابقة، تُمنح علامة جزئية (أو كاملة للخطوات ذات العلامة الواحدة).</li>
          <li>لا تُقبل القيم التقريبية عندما تُطلب قيمة دقيقة.</li>
          <li>الإجابات المكتوبة بخط اليد على الورق (إن وُجدت) تُصحَّح يدوياً بحسب «معايير العلامات الجزئية» لكل فرع.</li>
        </ul>
      </div>
    </div>
  );
}

export default function Teacher() {
  const [ok, setOk] = useState(sessionStorage.getItem(SESSION_KEY) === "1");
  const [tab, setTab] = useState<Tab>("key");

  const tabs: { id: Tab; t: string }[] = [
    { id: "key", t: "الأسئلة والمفتاح" },
    { id: "attempts", t: "محاولات الطلاب" },
    { id: "summary", t: "توزيع العلامات" },
  ];

  return (
    <div className="min-h-screen">
      <header className="no-print border-b border-ink-100 bg-ink-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 sm:px-4">
          <LogoMark />
          <div className="min-w-0 flex-1">
            <div className="text-xs text-ink-200">منطقة المعلم</div>
            <h1 className="truncate text-sm font-bold sm:text-base">{EXAM_TITLE}</h1>
          </div>
          {ok && (
            <button
              type="button"
              className="btn bg-white/10 !min-h-10 text-sm text-white hover:bg-white/20"
              onClick={() => {
                sessionStorage.removeItem(SESSION_KEY);
                setOk(false);
              }}
            >
              خروج
            </button>
          )}
          <a href="#/" className="btn bg-white/10 !min-h-10 text-sm text-white hover:bg-white/20">
            واجهة الطالب
          </a>
        </div>
      </header>
      {!ok ? (
        <Gate onOk={() => setOk(true)} />
      ) : (
        <main className="mx-auto max-w-6xl space-y-4 px-3 py-5 sm:px-4">
          <div className="no-print flex gap-2 rounded-xl bg-sun-100/70 p-3 text-xs leading-6">
            <IconInfo width={18} height={18} className="shrink-0" />
            <p>
              كلمة مرور المعلم حاجز في الواجهة فقط وليست حماية حقيقية أو تشفيراً (الموقع ثابت بلا خادم). لا تعتمد عليها لحماية الأسئلة قبل الاختبار.
            </p>
          </div>
          <div className="no-print scroll-x flex gap-2" role="tablist" aria-label="أقسام منطقة المعلم">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                type="button"
                className={`btn shrink-0 ${tab === t.id ? "btn-primary" : "btn-ghost"}`}
                onClick={() => setTab(t.id)}
              >
                {t.t}
              </button>
            ))}
          </div>
          {tab === "key" && <KeyTab />}
          {tab === "attempts" && <AttemptsTab />}
          {tab === "summary" && <SummaryTab />}
        </main>
      )}
    </div>
  );
}
