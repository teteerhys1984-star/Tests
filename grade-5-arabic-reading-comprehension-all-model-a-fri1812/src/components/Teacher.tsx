import { useMemo, useState } from "react";
import { QUESTIONS, TOTAL_MARKS } from "../data/questions";
import { gradeExam } from "../lib/grade";
import { LESSONS, SOURCE_FILE, SOURCE_REPO, UNIT_TITLES, EXAM_TITLE, sourceOf } from "../lib/meta";
import { ar, buildReport, downloadText, marksLabel, modelFor, partialNote, reportFileName } from "../lib/render";
import { loadAttempts, saveAttempts, type Attempt } from "../lib/store";
import { BranchBody } from "./BranchBody";
import { Review } from "./Review";
import { Card, DownloadIcon, HomeIcon, LockIcon, PrintIcon, TrashIcon } from "./ui";

const PASS = "somer173";
const SKEY = "ar5.teacher.session";

function Login({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const submit = () => {
    if (pw === PASS) {
      sessionStorage.setItem(SKEY, "1");
      onOk();
    } else setErr(true);
  };
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
          <LockIcon width={28} height={28} />
        </span>
        <h1 className="mt-3 text-xl font-black text-violet-900">منطقة المعلم</h1>
        <p className="mt-1 text-sm text-slate-500">أدخل كلمة المرور للاطلاع على مفتاح الإجابة ونتائج الطالبات.</p>
        <input
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            setErr(false);
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="كلمة المرور"
          dir="ltr"
          autoComplete="off"
          className={`mt-4 w-full rounded-2xl border-2 px-4 py-3 text-center text-lg outline-none focus:border-violet-500 ${err ? "border-rose-400" : "border-violet-200"}`}
        />
        {err && <p className="mt-2 text-sm font-bold text-rose-600">كلمة المرور غير صحيحة.</p>}
        <button onClick={submit} className="mt-4 w-full rounded-2xl bg-violet-600 py-3 font-extrabold text-white transition hover:bg-violet-700">
          دخول
        </button>
        <a href="#/" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-violet-700">
          <HomeIcon width={16} height={16} /> العودة إلى الاختبار
        </a>
      </Card>
    </div>
  );
}

type Tab = "key" | "marks" | "texts" | "attempts";

export function Teacher() {
  const [ok, setOk] = useState(() => sessionStorage.getItem(SKEY) === "1");
  const [tab, setTab] = useState<Tab>("key");
  if (!ok) return <Login onOk={() => setOk(true)} />;

  const tabs: [Tab, string][] = [
    ["key", "الأسئلة ومفتاح الإجابة"],
    ["marks", "توزيع العلامات"],
    ["texts", "النصوص والقصائد"],
    ["attempts", "محاولات الطالبات"],
  ];
  return (
    <div className="mx-auto max-w-4xl px-3 py-5 sm:px-4">
      <header className="no-print mb-4 flex flex-wrap items-center gap-2">
        <h1 className="ml-auto text-xl font-black text-violet-900">منطقة المعلم</h1>
        <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl border-2 border-violet-200 bg-white px-4 py-2 text-sm font-extrabold text-violet-800 hover:bg-violet-50">
          <PrintIcon width={18} height={18} /> طباعة
        </button>
        <a href="#/" className="inline-flex items-center gap-1.5 rounded-xl border-2 border-violet-200 bg-white px-4 py-2 text-sm font-extrabold text-violet-800 hover:bg-violet-50">
          <HomeIcon width={18} height={18} /> واجهة الطالبة
        </a>
        <button
          onClick={() => {
            sessionStorage.removeItem(SKEY);
            setOk(false);
          }}
          className="rounded-xl bg-slate-100 px-4 py-2 text-sm font-extrabold text-slate-600 hover:bg-slate-200"
        >
          خروج
        </button>
      </header>
      <p className="mb-3 text-sm leading-7 text-slate-600">{EXAM_TITLE}</p>
      <nav className="no-print mb-5 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${tab === k ? "bg-violet-600 text-white" : "bg-white text-violet-800 ring-1 ring-violet-200 hover:bg-violet-50"}`}
          >
            {l}
          </button>
        ))}
      </nav>
      {tab === "key" && <KeyTab />}
      {tab === "marks" && <MarksTab />}
      {tab === "texts" && <TextsTab />}
      {tab === "attempts" && <AttemptsTab />}
    </div>
  );
}

/* ---------- مفتاح الإجابة ---------- */
function KeyTab() {
  return (
    <div className="space-y-5">
      <Card className="text-sm leading-7 text-slate-700">
        <b className="text-violet-900">مصدر المحتوى:</b> مستودع المنهاج <span dir="ltr" className="break-all">{SOURCE_REPO}</span> — الملف <span dir="ltr">{SOURCE_FILE}</span> (الصف الخامس – الفصل الأول). 
        المستودع لا يتضمن أرقام صفحات الكتاب؛ لذلك يُذكر القسم الدقيق داخل الدرس ومعرّف الدرس (slug).
        الفروع ذات الحقول الكتابية هي أسئلة حفظ القصائد، وبقية الفراغات قوائم منسدلة.
      </Card>
      {QUESTIONS.map((q) => (
        <section key={q.id} className="break-inside-avoid-page overflow-hidden rounded-3xl border border-violet-100 bg-white shadow-sm">
          <header className="flex flex-wrap items-center gap-2 bg-gradient-to-l from-violet-100 to-pink-50 px-4 py-3">
            <h2 className="text-lg font-black text-violet-900">السؤال {ar(q.id)}</h2>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-violet-700">{UNIT_TITLES[q.unit]}</span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-extrabold text-pink-700">{sourceOf(q.branches[0]).text}</span>
            <span className="mr-auto rounded-full bg-white px-3 py-1 text-xs font-extrabold text-teal-700">
              {marksLabel(q.branches.reduce((s, b) => s + b.marks, 0))}
            </span>
          </header>
          <div className="divide-y divide-violet-50">
            {q.branches.map((b) => {
              const src = sourceOf(b);
              return (
                <div key={b.id} className="space-y-2 px-4 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-sm text-white">{b.label}</span>
                    <span className="rounded-full bg-violet-50 px-3 py-1 text-violet-700">الفرع رقم {ar(b.id)} من ٤٥</span>
                    <span className="rounded-full bg-teal-50 px-3 py-1 text-teal-700">{b.skill}</span>
                    {b.memo && <span className="rounded-full bg-fuchsia-50 px-3 py-1 text-fuchsia-700">حفظ (كتابة)</span>}
                    <span className="mr-auto rounded-full bg-pink-50 px-3 py-1 text-pink-700">{marksLabel(b.marks)}</span>
                  </div>
                  <div className="rounded-2xl bg-emerald-50/40 p-2">
                    <div className="mb-1 text-xs font-extrabold text-emerald-700">السؤال مع الإجابة النموذجية</div>
                    <BranchBody lines={b.lines} blanks={b.blanks} idPrefix={`k${b.id}`} mode="model" />
                  </div>
                  <ol className="list-decimal space-y-1 pr-6 text-sm leading-7 text-slate-700">
                    {b.blanks.map((bl, i) => (
                      <li key={i}>
                        <b>{bl.kind === "text" ? "كلمة محذوفة (كتابة)" : bl.kind === "radio" ? "اختيار من متعدد" : "قائمة منسدلة"}:</b>{" "}
                        <span className="font-extrabold text-emerald-700">{modelFor(b, i)}</span>
                        {bl.options && (
                          <div className="text-xs text-slate-500">
                            الخيارات: {bl.options.map((o) => (bl.answers.includes(o) ? `✓ ${o}` : o)).join(" | ")}
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                  <p className="text-sm leading-7 text-slate-700">
                    <b className="text-violet-800">المرادفات والصياغات المقبولة: </b>
                    {b.alt ?? "—"}
                  </p>
                  <p className="text-sm leading-7 text-slate-700">
                    <b className="text-violet-800">معايير العلامات الجزئية: </b>
                    {partialNote(b)}
                  </p>
                  <p className="rounded-xl bg-slate-50 p-2 text-xs leading-6 text-slate-600">
                    <b>المصدر:</b> {src.grade} › {src.semester} › {src.unit} › {src.kind} «{src.text}» › {src.section} › معرّف الدرس: <span dir="ltr">{src.lessonId}</span> › الملف: <span dir="ltr">{src.file}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ---------- توزيع العلامات ---------- */
function MarksTab() {
  const unitTotals = [1, 2, 3].map((u) => QUESTIONS.filter((q) => q.unit === u).reduce((s, q) => s + q.branches.reduce((a, b) => a + b.marks, 0), 0));
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[34rem] text-sm">
        <thead>
          <tr className="bg-violet-50 text-violet-900">
            <th className="p-2 text-right">السؤال</th>
            <th className="p-2 text-right">الوحدة</th>
            <th className="p-2 text-right">النص</th>
            <th className="p-2 text-center">الفرع أ</th>
            <th className="p-2 text-center">الفرع ب</th>
            <th className="p-2 text-center">الفرع ج</th>
            <th className="p-2 text-center">المجموع</th>
          </tr>
        </thead>
        <tbody>
          {QUESTIONS.map((q) => (
            <tr key={q.id} className="border-t border-violet-50">
              <td className="p-2 font-bold">{ar(q.id)}</td>
              <td className="p-2">{UNIT_TITLES[q.unit].split(":")[0]}</td>
              <td className="p-2">{sourceOf(q.branches[0]).text}</td>
              {q.branches.map((b) => (
                <td key={b.id} className="p-2 text-center">{ar(b.marks)}</td>
              ))}
              <td className="p-2 text-center font-extrabold text-violet-800">{ar(q.branches.reduce((s, b) => s + b.marks, 0))}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-violet-200 bg-violet-50 font-extrabold text-violet-900">
            <td className="p-2" colSpan={6}>
              مجموع الوحدة الأولى: {ar(unitTotals[0])} — الثانية: {ar(unitTotals[1])} — الثالثة: {ar(unitTotals[2])} — الأسئلة: ١٥ — الفروع: ٤٥
            </td>
            <td className="p-2 text-center">{ar(TOTAL_MARKS)}</td>
          </tr>
        </tfoot>
      </table>
    </Card>
  );
}

/* ---------- النصوص والقصائد ---------- */
function TextsTab() {
  return (
    <div className="space-y-4">
      <Card className="text-sm leading-7 text-slate-700">
        النصوص والقصائد الثمانية المعتمدة كما وردت في <span dir="ltr">{SOURCE_FILE}</span> (دون تقويمات الوحدات ودون الفصل الثاني). أرقام الأبيات هي ترتيبها في المصدر (حقل <span dir="ltr">order</span>).
      </Card>
      {LESSONS.map((l) => (
        <details key={l.slug} className="rounded-3xl border border-violet-100 bg-white p-4 shadow-sm">
          <summary className="cursor-pointer text-lg font-black text-violet-900">
            {l.title} <span className="text-xs font-bold text-slate-500">— {l.unitTitle} — {l.isPoem ? "قصيدة" : "نص نثري"}</span>
          </summary>
          <div className="mt-3 space-y-3 text-sm leading-7 text-slate-700">
            <p dir="ltr" className="text-left text-xs text-slate-400">{l.slug}</p>
            <p>{l.intro}</p>
            {l.blocks.filter((b) => b.title || b.body).map((b, i) => (
              <div key={i}>
                {b.title && <b className="text-violet-800">{b.title}</b>}
                {b.body && <p className="whitespace-pre-line">{b.body}</p>}
              </div>
            ))}
            {l.verses.length > 0 && (
              <div className="rounded-2xl bg-pink-50/60 p-3">
                <b className="text-fuchsia-800">أبيات القصيدة</b>
                {l.verses.map((v) => (
                  <p key={v.order} className="whitespace-pre-wrap font-semibold">
                    <span className="ml-2 inline-block rounded-full bg-white px-2 text-xs font-extrabold text-fuchsia-700">{ar(v.order)}</span>
                    {v.verseText}
                  </p>
                ))}
              </div>
            )}
            <div>
              <b className="text-violet-800">المفردات</b>
              <ul className="list-disc pr-5">
                {l.vocab.map((v) => (
                  <li key={v.word}>
                    <b>{v.word}</b>: {v.meaning}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

/* ---------- المحاولات ---------- */
function AttemptsTab() {
  const [list, setList] = useState<Attempt[]>(() => loadAttempts());
  const [open, setOpen] = useState<number | null>(null);
  const sel = list.find((a) => a.id === open);
  const res = useMemo(() => (sel ? gradeExam(QUESTIONS, sel.answers) : null), [sel]);

  const del = (id: number) => {
    const n = list.filter((a) => a.id !== id);
    saveAttempts(n);
    setList(n);
    if (open === id) setOpen(null);
  };

  return (
    <div className="space-y-4">
      <Card className="text-sm leading-7 text-slate-700">
        المحاولات المسلَّمة محفوظة في متصفح هذا الجهاز (localStorage). عدد المحاولات: <b>{ar(list.length)}</b>.
      </Card>
      {list.length === 0 ? (
        <Card className="text-center text-slate-500">لا توجد محاولات مسلَّمة بعد.</Card>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <thead>
              <tr className="bg-violet-50 text-violet-900">
                <th className="p-2 text-right">#</th>
                <th className="p-2 text-right">الطالبة</th>
                <th className="p-2 text-center">العلامة</th>
                <th className="p-2 text-center">النسبة</th>
                <th className="p-2 text-center">صحيحة/جزئية/خاطئة/غير مجابة</th>
                <th className="no-print p-2" />
              </tr>
            </thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="border-t border-violet-50">
                  <td className="p-2">{ar(a.id)}</td>
                  <td className="p-2 font-bold">{a.name}</td>
                  <td className="p-2 text-center font-extrabold text-violet-800">{ar(a.total)} / ١٠٠</td>
                  <td className="p-2 text-center">{ar(a.percent)}٪</td>
                  <td className="p-2 text-center">
                    {ar(a.counts.correct)} / {ar(a.counts.partial)} / {ar(a.counts.wrong)} / {ar(a.counts.empty)}
                  </td>
                  <td className="no-print p-2">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => setOpen(open === a.id ? null : a.id)} className="rounded-lg bg-violet-100 px-3 py-1.5 text-xs font-extrabold text-violet-800 hover:bg-violet-200">
                        {open === a.id ? "إخفاء" : "عرض"}
                      </button>
                      <button
                        aria-label="تنزيل التقرير"
                        onClick={() => downloadText(reportFileName(a.name), buildReport(a.name, a.answers, gradeExam(QUESTIONS, a.answers)))}
                        className="rounded-lg bg-teal-100 p-1.5 text-teal-800 hover:bg-teal-200"
                      >
                        <DownloadIcon width={18} height={18} />
                      </button>
                      <button aria-label="حذف المحاولة" onClick={() => del(a.id)} className="rounded-lg bg-rose-100 p-1.5 text-rose-700 hover:bg-rose-200">
                        <TrashIcon width={18} height={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {sel && res && (
        <div>
          <h3 className="mb-2 text-lg font-black text-violet-900">
            تفاصيل محاولة {sel.name}: {ar(res.total)} من ١٠٠
          </h3>
          <Review answers={sel.answers} res={res} />
        </div>
      )}
    </div>
  );
}
