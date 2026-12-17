import { Fragment, useMemo, useState } from "react";
import { TEACHER_PASSWORD } from "@/config";
import { ALL_BRANCHES, QUESTIONS, SRC, TOTAL_MARKS } from "@/exam/data";
import { LETTERS } from "@/exam/types";
import { Ltr, Rich } from "@/components/Rich";
import { QuestionHead, ReviewBranch, TopBar, TITLE } from "@/components/Shared";
import { Lock, Printer, Trash } from "@/components/Icons";
import { loadAttempts, saveAttempts, isTeacherUnlocked, setTeacherUnlocked, type Attempt } from "@/lib/storage";
import { downloadReport } from "@/lib/report";

const PASSWORD = TEACHER_PASSWORD;

type Tab = "overview" | "key" | "attempts";

export default function TeacherApp({ muted, onToggleMute }: { muted: boolean; onToggleMute: () => void }) {
  const [ok, setOk] = useState(isTeacherUnlocked());
  const [tab, setTab] = useState<Tab>("overview");

  if (!ok) {
    return (
      <div className="min-h-screen">
        <TopBar muted={muted} onToggleMute={onToggleMute} />
        <Gate
          onOk={() => {
            setTeacherUnlocked(true);
            setOk(true);
          }}
        />
      </div>
    );
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "نظرة عامة وتوزيع العلامات" },
    { id: "key", label: "الأسئلة ومفتاح الإجابة" },
    { id: "attempts", label: "محاولات الطلاب" },
  ];

  return (
    <div className="min-h-screen pb-10">
      <TopBar
        muted={muted}
        onToggleMute={onToggleMute}
        right={
          <button
            type="button"
            onClick={() => {
              setTeacherUnlocked(false);
              setOk(false);
            }}
            className="no-print hidden shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-[13px] font-bold text-slate-700 hover:bg-slate-50 sm:block"
          >
            خروج
          </button>
        }
      />
      <main className="mx-auto max-w-4xl px-4 pt-5">
        <div className="no-print mb-4 flex flex-wrap items-center gap-2">
          <h1 className="me-auto text-[20px] font-extrabold text-slate-900">منطقة المعلم</h1>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-[14px] font-bold text-white hover:bg-slate-700"
          >
            <Printer width={18} height={18} /> طباعة
          </button>
          <a href="#/" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-[14px] font-bold text-slate-700 hover:bg-slate-50">
            واجهة الطالب
          </a>
        </div>
        <div className="no-print mb-5 flex gap-1.5 overflow-x-auto rounded-2xl bg-slate-200/60 p-1.5" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={
                "shrink-0 rounded-xl px-4 py-2 text-[14.5px] font-bold transition " +
                (tab === t.id ? "bg-white text-indigo-700" : "text-slate-600 hover:text-slate-900")
              }
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "overview" && <Overview />}
        {tab === "key" && <Key />}
        {tab === "attempts" && <Attempts />}
      </main>
    </div>
  );
}

/* ───────── بوابة كلمة المرور ───────── */
function Gate({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  return (
    <main className="mx-auto max-w-md px-4 pt-10">
      <form
        className="rounded-[24px] border border-slate-200 bg-white p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (pw === PASSWORD) onOk();
          else setErr(true);
        }}
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700">
          <Lock />
        </div>
        <h1 className="text-[22px] font-extrabold text-slate-900">منطقة المعلم</h1>
        <label htmlFor="pw" className="mt-4 mb-1.5 block text-[15px] font-bold text-slate-800">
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
          className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-[17px] outline-none focus:border-indigo-500 focus:bg-white"
          autoComplete="off"
        />
        {err && <p className="mt-2 text-[14px] font-semibold text-rose-700">كلمة المرور غير صحيحة.</p>}
        <button type="submit" className="mt-4 w-full rounded-2xl bg-indigo-600 py-3 text-[16px] font-bold text-white hover:bg-indigo-700">
          دخول
        </button>
        <p className="mt-4 rounded-xl bg-amber-50 p-3 text-[13px] leading-6 text-amber-900">
          تنبيه: هذا المشروع ثابت ولا يملك خادماً، لذلك كلمة المرور حاجز في الواجهة فقط ولا توفّر حماية حقيقية ولا تشفيراً؛ إذ يمكن لمن يطّلع على شيفرة الصفحة
          الوصول إلى مفتاح الإجابة.
        </p>
        <p className="no-print mt-3 text-center">
          <a href="#/" className="text-[13px] text-slate-500 underline decoration-dotted underline-offset-4">
            العودة إلى واجهة الطالب
          </a>
        </p>
      </form>
    </main>
  );
}

/* ───────── نظرة عامة ───────── */
function Overview() {
  const counts = useMemo(() => {
    const m: Record<number, number> = {};
    ALL_BRANCHES.forEach((b) => (m[b.marks] = (m[b.marks] ?? 0) + 1));
    return m;
  }, []);
  const letters = useMemo(() => {
    const m = [0, 0, 0, 0];
    ALL_BRANCHES.forEach((b) => m[b.correct]++);
    return m;
  }, []);
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <h2 className="mb-2 text-[18px] font-extrabold">{TITLE}</h2>
        <ul className="list-disc space-y-1 pe-5 text-[14.5px] leading-7 text-slate-700">
          <li>
            عدد الأسئلة الرئيسية: <Ltr>{QUESTIONS.length}</Ltr>، لكل سؤال <Ltr>3</Ltr> فروع، والمجموع <Ltr>{ALL_BRANCHES.length}</Ltr> فرعاً، جميعها اختيار من متعدد
            بأربعة خيارات <Ltr>A, B, C, D</Ltr> وإجابة صحيحة واحدة.
          </li>
          <li>
            مجموع العلامات: <Ltr>{TOTAL_MARKS}</Ltr>.
          </li>
          <li>
            النطاق: {SRC.unit} — {SRC.lesson} (صفحات الكتاب <Ltr>123–130</Ltr>) فقط.
          </li>
          <li>
            الملف المرجعي الأساسي: <Ltr className="font-mono text-[13px]">{SRC.file}</Ltr>، والدفتر المعتمد: <Ltr className="font-mono text-[13px]">{SRC.notebook}</Ltr>.
          </li>
          <li>
            المستودع: <Ltr className="break-all">{SRC.repo}</Ltr>
          </li>
          <li>
            المصطلح: يستعمل هذا الاختبار «العدد الكتلي» للرمز <Rich text="$A$" />. وقد ورد في ملف الدرس بالاسمين «العدد الكتلي» (أهداف ص 123) و«العدد الكلي» (ص 127–128) للكمية نفسها.
          </li>
          <li>
            الأسماء X وY وZ في الأسئلة رموز لعناصر مجهولة؛ وعند استعمال الذرّة Z لا يُستعمل الرمز Z للعدد الذري في ذلك السؤال.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <h2 className="mb-3 text-[18px] font-extrabold">توزيع العلامات النهائي</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-center text-[14.5px]">
            <thead>
              <tr className="bg-indigo-50 text-indigo-900">
                <th className="px-2 py-2">السؤال</th>
                <th className="px-2 py-2">الفرع 1</th>
                <th className="px-2 py-2">الفرع 2</th>
                <th className="px-2 py-2">الفرع 3</th>
                <th className="px-2 py-2">المجموع</th>
                <th className="px-2 py-2">مفتاح الإجابة</th>
              </tr>
            </thead>
            <tbody>
              {QUESTIONS.map((q) => (
                <tr key={q.id} className="border-b border-slate-100">
                  <td className="px-2 py-1.5 font-bold">
                    <Ltr>{q.id}</Ltr>
                  </td>
                  {q.branches.map((b) => (
                    <td key={b.id} className="px-2 py-1.5">
                      <Ltr>{b.marks}</Ltr>
                    </td>
                  ))}
                  <td className="px-2 py-1.5 font-bold">
                    <Ltr>{q.branches.reduce((a, b) => a + b.marks, 0)}</Ltr>
                  </td>
                  <td className="px-2 py-1.5">
                    <Ltr>{q.branches.map((b) => LETTERS[b.correct]).join(" · ")}</Ltr>
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-extrabold">
                <td className="px-2 py-2" colSpan={4}>
                  المجموع النهائي
                </td>
                <td className="px-2 py-2">
                  <Ltr>{TOTAL_MARKS}</Ltr>
                </td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[14px] leading-7 text-slate-700">
          فروع بعلامتين: <Ltr>{counts[2] ?? 0}</Ltr> (فهم وتطبيق مباشر) — فروع بثلاث علامات: <Ltr>{counts[3] ?? 0}</Ltr> (استنتاج) — فروع بأربع علامات: <Ltr>{counts[4] ?? 0}</Ltr>{" "}
          (تحليل واكتشاف خطأ وربط معلومات). المجموع: <Ltr>{2 * (counts[2] ?? 0) + 3 * (counts[3] ?? 0) + 4 * (counts[4] ?? 0)}</Ltr>.
        </p>
        <p className="text-[14px] leading-7 text-slate-700">
          توزيع الإجابات الصحيحة على الحروف: <Ltr>A = {letters[0]}</Ltr> ، <Ltr>B = {letters[1]}</Ltr> ، <Ltr>C = {letters[2]}</Ltr> ، <Ltr>D = {letters[3]}</Ltr>.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 text-[14.5px] leading-7 text-slate-700 sm:p-5">
        <h2 className="mb-2 text-[18px] font-extrabold text-slate-900">التمييز بين الأصل والصياغة الجديدة</h2>
        <ul className="list-disc space-y-1 pe-5">
          <li>
            <b>المعلومات والأمثلة الأصلية في الكتاب:</b> تعريف الذرّة ومكوّناتها وشحناتها، النسبة <Rich text="$\dfrac{1}{100000}$" />، مثال رأس الدبوس والغرفة، أعداد جسيمات الهيدروجين والليثيوم والكربون (ص 125)، العلاقة{" "}
            <Rich text="$A = Z + N$" />، التمثيل الرمزي، وأمثلة الصوديوم والحديد وجدول ص 129 وأسئلة ص 130.
          </li>
          <li>
            <b>الأسئلة الجديدة:</b> جميع نصوص الأسئلة والخيارات والتفسيرات مصاغة جديداً للتقييم؛ والأرقام الجديدة (مثل 9 و10 أو 15 و16 أو 18 و22 أو 12 و13) مسائل تدريبية صحيحة علمياً وغير منسوبة إلى الكتاب.
          </li>
          <li>
            <b>الرسوم المعاد بناؤها تعليمياً:</b> نماذج الذرّة والمقارنة بين النواة والذرّة وتقطيع التفاحة مرسومة برمجياً بـ SVG حتمي، وهي ليست صور الكتاب. الرسوم تخطيطية وليست بمقياس حقيقي.
          </li>
          <li>
            أبقينا الاختبار ضمن الدرس فقط: لا نظائر ولا أيونات ولا توزيعاً إلكترونياً ولا روابط، وكل الذرّات متعادلة. وفي مقارنة ذرّتين لا تُعطى ذرّتان لهما العدد الذري نفسه والعدد الكتلي مختلف.
          </li>
          <li>
            قيد تقني: المشروع ثابت بلا خادم؛ تُحفظ محاولات الطلاب في <Ltr>localStorage</Ltr> لهذا المتصفح وهذا الجهاز فقط، فلا تظهر في منطقة المعلم إلا المحاولات المُسلَّمة على الجهاز نفسه. ولا تُخزَّن أي بيانات وقت.
          </li>
        </ul>
      </section>
    </div>
  );
}

/* ───────── مفتاح الإجابة ───────── */
function Key() {
  return (
    <div className="space-y-6">
      {QUESTIONS.map((q) => (
        <article key={q.id} className="rounded-[24px] border border-slate-200 bg-slate-50/60 p-3.5 sm:p-5">
          <QuestionHead q={q} />
          <div className="mt-4 space-y-3.5">
            {q.branches.map((b) => (
              <ReviewBranch key={b.id} branch={b} mode="teacher" qfig={q.fig} />
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

/* ───────── المحاولات ───────── */
function Attempts() {
  const [list, setList] = useState<Attempt[]>(() => loadAttempts());
  const [open, setOpen] = useState<number | null>(null);

  const remove = (id: number) => {
    if (!window.confirm("حذف هذه المحاولة؟")) return;
    const n = list.filter((a) => a.id !== id);
    saveAttempts(n);
    setList(n);
  };
  const removeAll = () => {
    if (!window.confirm("حذف كل المحاولات المحفوظة على هذا الجهاز؟")) return;
    saveAttempts([]);
    setList([]);
  };
  const exportJson = () => {
    const blob = new Blob(["\uFEFF" + JSON.stringify(list, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "attempts.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4">
      <p className="rounded-2xl bg-amber-50 p-3 text-[13.5px] leading-6 text-amber-900">
        المحاولات المعروضة هي المسلَّمة في هذا المتصفح وعلى هذا الجهاز فقط (<Ltr>localStorage</Ltr>)؛ فالمشروع ثابت بلا خادم ولا يجمع نتائج من أجهزة الطلاب الآخرين. يمكن للطالب
        تنزيل تقرير TXT من صفحة نتائجه وتسليمه.
      </p>
      {list.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600">لا توجد محاولات مسلَّمة بعد.</div>
      ) : (
        <>
          <div className="no-print flex flex-wrap gap-2">
            <button type="button" onClick={exportJson} className="rounded-xl bg-slate-900 px-4 py-2 text-[14px] font-bold text-white hover:bg-slate-700">
              تصدير JSON
            </button>
            <button type="button" onClick={removeAll} className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-[14px] font-bold text-rose-700 hover:bg-rose-50">
              حذف الكل
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full min-w-[560px] border-collapse text-center text-[14.5px]">
              <thead>
                <tr className="bg-indigo-50 text-indigo-900">
                  <th className="px-2 py-2">#</th>
                  <th className="px-2 py-2 text-start">اسم الطالب</th>
                  <th className="px-2 py-2">العلامة</th>
                  <th className="px-2 py-2">النسبة</th>
                  <th className="px-2 py-2">صحيحة</th>
                  <th className="px-2 py-2">خاطئة</th>
                  <th className="px-2 py-2">غير مجابة</th>
                  <th className="no-print px-2 py-2" />
                </tr>
              </thead>
              <tbody>
                {list.map((a) => (
                  <Fragment key={a.id}>
                    <tr className="border-b border-slate-100">
                      <td className="px-2 py-2">
                        <Ltr>{a.id}</Ltr>
                      </td>
                      <td className="px-2 py-2 text-start font-bold">{a.name}</td>
                      <td className="px-2 py-2 font-bold">
                        <Ltr>
                          {a.score}/{a.max}
                        </Ltr>
                      </td>
                      <td className="px-2 py-2">
                        <Ltr>{a.percent}%</Ltr>
                      </td>
                      <td className="px-2 py-2 text-emerald-700">
                        <Ltr>{a.correct}</Ltr>
                      </td>
                      <td className="px-2 py-2 text-rose-700">
                        <Ltr>{a.wrong}</Ltr>
                      </td>
                      <td className="px-2 py-2">
                        <Ltr>{a.unanswered}</Ltr>
                      </td>
                      <td className="no-print px-2 py-2">
                        <div className="flex justify-center gap-1.5">
                          <button type="button" onClick={() => setOpen(open === a.id ? null : a.id)} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[13px] font-bold hover:bg-slate-200">
                            {open === a.id ? "إخفاء" : "التفاصيل"}
                          </button>
                          <button type="button" onClick={() => downloadReport(a.name, a.answers)} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[13px] font-bold hover:bg-slate-200">
                            TXT
                          </button>
                          <button type="button" onClick={() => remove(a.id)} aria-label="حذف" className="rounded-lg bg-rose-50 px-2 py-1 text-rose-700 hover:bg-rose-100">
                            <Trash width={16} height={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {open === a.id && (
                      <tr className="border-b border-slate-100 bg-slate-50">
                        <td colSpan={8} className="p-3">
                          <div dir="ltr" className="grid grid-cols-3 gap-1.5 text-[13px] sm:grid-cols-6">
                            {ALL_BRANCHES.map((b) => {
                              const v = a.answers[b.id];
                              const has = typeof v === "number";
                              const right = has && v === b.correct;
                              return (
                                <div
                                  key={b.id}
                                  className={
                                    "rounded-lg border px-2 py-1 text-center font-bold " +
                                    (!has ? "border-slate-200 bg-white text-slate-500" : right ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-rose-300 bg-rose-50 text-rose-800")
                                  }
                                >
                                  {b.q}.{b.b}: {has ? LETTERS[v] : "—"}
                                  {has && !right ? ` (${LETTERS[b.correct]})` : ""}
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
