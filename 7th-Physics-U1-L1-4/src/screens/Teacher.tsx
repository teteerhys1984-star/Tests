import { useState } from "react";
import { QUESTIONS, SOURCE_MAP, TOTAL_BRANCHES, TOTAL_MARKS } from "../data/questions";
import { Rich } from "../components/Math";
import { FigureFrame, ForceVectorFigure, LiftFigure, ResultantFigure, StGraphFigure } from "../components/Figures";
import { LockIcon } from "../components/Shell";

const FIGURES = {
  forceVector: ForceVectorFigure,
  stGraph: StGraphFigure,
  resultant: ResultantFigure,
  lift: LiftFigure,
} as const;

const PASSWORD = "somer173";
const ATTEMPTS_KEY = "phy7.attempts.v1";

interface Attempt {
  name: string;
  total: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
}

function readAttempts(): Attempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? (list as Attempt[]) : [];
  } catch {
    return [];
  }
}

type Tab = "key" | "map" | "attempts";

export default function TeacherScreen({ onClose }: { onClose: () => void }) {
  const [pass, setPass] = useState("");
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<Tab>("key");

  if (!ok) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-4 py-10">
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-white p-7">
          <span className="absolute inset-y-0 start-0 w-1.5 bg-violet" aria-hidden="true" />
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/10 text-violet">
              <LockIcon className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-[19px] font-semibold text-ink">منطقة المعلم</h1>
              <p className="text-[12.5px] text-ink-soft">مفتاح الإجابة · الحلول · خريطة الأسئلة · المحاولات</p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pass === PASSWORD) {
                setOk(true);
                setErr(false);
              } else {
                setErr(true);
              }
            }}
          >
            <label htmlFor="tpass" className="mb-2 block text-[13.5px] font-medium text-ink">
              كلمة المرور
            </label>
            <input
              id="tpass"
              type="password"
              value={pass}
              onChange={(e) => {
                setPass(e.target.value);
                setErr(false);
              }}
              autoComplete="current-password"
              className="ltr w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] outline-none transition focus:border-violet"
              placeholder="••••••••"
            />
            <div className="mt-2 min-h-5 text-[12.5px] text-rose">{err && "كلمة المرور غير صحيحة."}</div>
            <div className="mt-3 flex gap-2.5">
              <button
                type="submit"
                className="flex-1 rounded-xl bg-violet px-5 py-3 font-display text-[14.5px] font-semibold text-white transition hover:bg-violet-deep"
              >
                دخول
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-line px-5 py-3 text-[14px] text-ink transition hover:border-violet-soft hover:text-violet"
              >
                رجوع
              </button>
            </div>
          </form>

          <p className="mt-5 border-t border-line pt-4 text-[11.5px] leading-6 text-ink-soft">
            تنبيه أمني: كلمة المرور مخزّنة داخل صفحة HTML/JavaScript وهي حاجز واجهة فقط لمنع الاطلاع العابر، وليست
            حماية خادمية ولا تشفيراً. لا يُعتمد عليها لحماية بيانات حسّسة.
          </p>
        </div>
      </div>
    );
  }

  const tabs: [Tab, string][] = [
    ["key", "الأسئلة ومفتاح الإجابة"],
    ["map", "خريطة التوزيع والمراجع"],
    ["attempts", "محاولات الطالبات"],
  ];

  return (
    <div className="min-h-screen bg-paper">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet text-white">
              <LockIcon className="h-4.5 w-4.5" />
            </span>
            <div className="leading-tight">
              <div className="font-display text-[15px] font-semibold text-ink">منطقة المعلم</div>
              <div className="tnum text-[11.5px] text-ink-soft">
                {QUESTIONS.length} أسئلة · {TOTAL_BRANCHES} فقرة · {TOTAL_MARKS} علامة
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-line px-3.5 py-2 text-[13px] text-ink transition hover:border-violet-soft hover:text-violet"
            >
              طباعة الاختبار والمفتاح
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-violet px-4 py-2 text-[13px] font-medium text-white transition hover:bg-violet-deep"
            >
              إغلاق المنطقة
            </button>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`whitespace-nowrap rounded-t-lg px-4 py-2 text-[13.5px] transition ${
                tab === id ? "bg-violet/10 font-semibold text-violet" : "text-ink-soft hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-7">
        {/* ── مفتاح الإجابة ── */}
        <div className={tab === "key" ? "block" : "hidden print:block"}>
          <div className="mb-4 rounded-2xl border border-line bg-white px-5 py-4 text-[13px] leading-7 text-ink-soft">
            <strong className="text-ink">معايير التصحيح:</strong> كل فقرة لها علامتها المستقلة، ولا تُمنح علامة الفقرة عند
            خطأ الإجابة، ولا تُخصم علامة عن الإجابة الخاطئة. مجموع فقرات السؤال = علامته، ومجموع الأسئلة العشرة ={" "}
            <span className="tnum">{TOTAL_MARKS}</span> علامة. لا يُعرض أي من هذا المحتوى للطالبة قبل التسليم.
          </div>

          <div className="space-y-5">
            {QUESTIONS.map((q, qi) => {
              const Fig = q.figure ? FIGURES[q.figure] : null;
              return (
                <article key={q.id} className="print-sheet overflow-hidden rounded-[22px] border border-line bg-white">
                  <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-violet/[0.06] px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="tnum flex h-8 w-8 items-center justify-center rounded-lg bg-violet font-display text-[14px] font-bold text-white">
                        {qi + 1}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${
                          q.track === "computational" ? "bg-gold/30 text-ink" : "bg-mint/30 text-ink"
                        }`}
                      >
                        {q.track === "computational" ? "مسألة حسابية" : "سؤال فهم وتحليل"}
                      </span>
                      <span className="tnum text-[12.5px] text-ink-soft">{q.marks} علامات</span>
                    </div>
                    <div className="text-[11.5px] leading-6 text-ink-soft">
                      <span className="font-semibold text-ink">{q.source.lesson} — {q.source.title}</span> · ص{" "}
                      {q.source.pages} · <span className="ltr">{q.source.file}</span>
                    </div>
                  </header>

                  <div className="px-5 py-5">
                    <p className="text-[15px] leading-8 text-ink">
                      <Rich text={q.prompt} />
                    </p>
                    {Fig && (
                      <FigureFrame note={q.figureNote}>
                        <Fig />
                      </FigureFrame>
                    )}

                    <div className="mt-4 space-y-3">
                      {q.branches.map((b, bi) => (
                        <section key={b.id} className="rounded-xl border border-line px-4 py-3.5">
                          <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                            <p className="flex-1 text-[14.5px] leading-7 text-ink">
                              <span className="tnum ms-2 inline-flex h-5 min-w-5 items-center justify-center rounded bg-violet/10 px-1 text-[11px] font-semibold text-violet">
                                {bi + 1}
                              </span>
                              <Rich text={b.prompt} />
                            </p>
                            <span className="tnum rounded-md bg-paper-2 px-2 py-1 text-[11.5px] font-semibold text-ink-soft">
                              {b.marks} {b.kind === "mcq" ? "· اختيار" : b.kind === "tf" ? "· صح/خطأ" : b.kind === "input" ? "· إدخال" : "· ترتيب"}
                            </span>
                          </div>

                          <div className="rounded-lg bg-mint/15 px-3 py-2.5 text-[14px] leading-7 text-ink">
                            <span className="text-[11.5px] text-ink-soft">الإجابة النموذجية: </span>
                            <Rich text={b.answerLabel} />
                          </div>

                          {b.law && (
                            <div className="mt-2 rounded-lg bg-paper-2 px-3 py-2.5 text-[13.5px] leading-7 text-ink">
                              <span className="text-[11.5px] text-ink-soft">القانون: </span>
                              <Rich text={b.law} />
                            </div>
                          )}

                          <ol className="mt-2 space-y-1.5">
                            {b.solution.map((s, si) => (
                              <li key={si} className="flex gap-2.5 text-[13.5px] leading-7 text-ink">
                                <span className="tnum mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-soft" />
                                <span>
                                  <Rich text={s} />
                                </span>
                              </li>
                            ))}
                          </ol>
                        </section>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* ── خريطة التوزيع ── */}
        <div className={tab === "map" ? "block" : "hidden print:block"}>
          <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["الدرس الأول: الحركة والسكون", "2 مسألة حسابية", "q2, q10"],
              ["الدرس الثاني: القوة والحركة", "1 مسألة حسابية", "q6"],
              ["الدرس الثالث: القوى على حامل واحد", "1 مسألة حسابية", "q5"],
              ["الدرس الرابع: العمل والاستطاعة", "1 مسألة حسابية", "q8"],
            ].map(([t, v, ids]) => (
              <div key={t} className="rounded-2xl border border-line bg-white p-4">
                <div className="text-[13px] font-semibold text-ink">{t}</div>
                <div className="mt-1 text-[12.5px] text-ink-soft">{v}</div>
                <div className="ltr mt-2 text-[11.5px] text-violet">{ids}</div>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[720px] text-start text-[13px]">
              <thead className="bg-paper-2 text-[12.5px] text-ink-soft">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">#</th>
                  <th className="px-4 py-3 text-start font-medium">الدرس</th>
                  <th className="px-4 py-3 text-start font-medium">الصفحات</th>
                  <th className="px-4 py-3 text-start font-medium">ملف المصدر</th>
                  <th className="px-4 py-3 text-start font-medium">النوع</th>
                  <th className="px-4 py-3 text-start font-medium">العلامات</th>
                  <th className="px-4 py-3 text-start font-medium">الفقرات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SOURCE_MAP.map((m) => (
                  <tr key={m.id}>
                    <td className="tnum px-4 py-3 text-ink">{m.index}</td>
                    <td className="px-4 py-3 text-ink">
                      {m.lesson} — {m.title}
                    </td>
                    <td className="tnum px-4 py-3 text-ink-soft">{m.pages}</td>
                    <td className="ltr px-4 py-3 text-[11.5px] text-ink-soft">{m.file}</td>
                    <td className="px-4 py-3 text-ink-soft">
                      {m.track === "computational" ? "مسألة حسابية" : "فهم وتحليل"}
                    </td>
                    <td className="tnum px-4 py-3 text-ink">{m.marks}</td>
                    <td className="tnum px-4 py-3 text-ink-soft">
                      {QUESTIONS[m.index - 1].branches.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-5">
              <h3 className="mb-3 font-display text-[15.5px] font-semibold text-ink">ترتيب الأسئلة كما تظهر للطالبة</h3>
              <div className="flex flex-wrap gap-2">
                {SOURCE_MAP.map((m) => (
                  <span
                    key={m.id}
                    className="tnum rounded-lg border border-line bg-paper px-3 py-2 text-[12.5px] text-ink"
                    title={`${m.lesson} — ${m.title}`}
                  >
                    {m.index} ← {m.lesson.replace("الدرس ", "ل")}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] leading-7 text-ink-soft">
                الترتيب مخلوط عمدًا: لا يتتابع درسان في السؤالين المتتاليين، ولا يظهر أي رقم درس أو اسم وحدة أو صفحات
                في واجهة الطالبة، ولا تُعرض خريطة المصدر إلا هنا.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5">
              <h3 className="mb-3 font-display text-[15.5px] font-semibold text-ink">توزيع المسائل الحسابية الخمس</h3>
              <ul className="space-y-2 text-[13.5px] leading-7 text-ink">
                <li className="flex items-center justify-between rounded-lg bg-paper-2 px-3 py-2">
                  <span>الدرس الأول: تحويل وحدة السرعة</span>
                  <span className="tnum text-violet">q2</span>
                </li>
                <li className="flex items-center justify-between rounded-lg bg-paper-2 px-3 py-2">
                  <span>الدرس الأول: السرعة الوسطية والمسافة</span>
                  <span className="tnum text-violet">q10</span>
                </li>
                <li className="flex items-center justify-between rounded-lg bg-paper-2 px-3 py-2">
                  <span>
                    <Rich text="الدرس الثاني: شدة الثقل بـ \( W = m g \)" />
                  </span>
                  <span className="tnum text-violet">q6</span>
                </li>
                <li className="flex items-center justify-between rounded-lg bg-paper-2 px-3 py-2">
                  <span>الدرس الثالث: محصلة قوتين على حامل واحد</span>
                  <span className="tnum text-violet">q5</span>
                </li>
                <li className="flex items-center justify-between rounded-lg bg-paper-2 px-3 py-2">
                  <span>الدرس الرابع: العمل والاستطاعة</span>
                  <span className="tnum text-violet">q8</span>
                </li>
              </ul>
              <p className="mt-3 text-[12.5px] leading-7 text-ink-soft">
                الخمسة الأخرى موزّعة: قراءة رسم للقوة (q1)، موقف حياتي بالجسم المرجعي (q7)، مخطط مسافة–زمن (q4)، شرط
                إنجاز العمل (q3)، ومبدأ الفعل ورد الفعل (q9).
              </p>
            </div>
          </div>
        </div>

        {/* ── المحاولات ── */}
        <div className={tab === "attempts" ? "block" : "hidden"}>
          <AttemptsPanel />
        </div>
      </main>
    </div>
  );
}

function AttemptsPanel() {
  const [list, setList] = useState<Attempt[]>(() => readAttempts());

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-ink-soft">
          آخر المحاولات المخزَّنة على هذا الجهاز — تُحفظ محلياً في المتصفح فقط.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setList(readAttempts())}
            className="rounded-lg border border-line bg-white px-3.5 py-2 text-[13px] text-ink transition hover:border-violet-soft hover:text-violet"
          >
            تحديث
          </button>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(ATTEMPTS_KEY);
              setList([]);
            }}
            className="rounded-lg border border-line bg-white px-3.5 py-2 text-[13px] text-ink transition hover:border-rose hover:text-rose"
          >
            مسح السجل
          </button>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-3 h-10 w-10 rounded-full bg-paper-2" />
          <div className="font-display text-[15.5px] text-ink">لا توجد محاولات مسجّلة بعد</div>
          <p className="mt-1 text-[13px] text-ink-soft">ستظهر هنا بعد أن تسلّم أي طالبة الاختبار من هذا المتصفح.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-[13.5px]">
            <thead className="bg-paper-2 text-[12.5px] text-ink-soft">
              <tr>
                <th className="px-4 py-3 text-start font-medium">#</th>
                <th className="px-4 py-3 text-start font-medium">اسم الطالبة</th>
                <th className="px-4 py-3 text-start font-medium">العلامة</th>
                <th className="px-4 py-3 text-start font-medium">النسبة</th>
                <th className="px-4 py-3 text-start font-medium">صحيحة</th>
                <th className="px-4 py-3 text-start font-medium">خاطئة</th>
                <th className="px-4 py-3 text-start font-medium">لم تُجب</th>
                <th className="px-4 py-3 text-start font-medium">التقدير</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((a, i) => (
                <tr key={i}>
                  <td className="tnum px-4 py-3 text-ink-soft">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-ink">{a.name}</td>
                  <td className="tnum px-4 py-3 text-ink">
                    {a.total} / {a.max}
                  </td>
                  <td className="tnum px-4 py-3 text-violet">{a.percent.toFixed(1)}%</td>
                  <td className="tnum px-4 py-3 text-ink">{a.correct}</td>
                  <td className="tnum px-4 py-3 text-ink">{a.wrong}</td>
                  <td className="tnum px-4 py-3 text-ink-soft">{a.unanswered}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    {a.percent >= 90
                      ? "ممتاز"
                      : a.percent >= 80
                        ? "جيد جداً"
                        : a.percent >= 70
                          ? "جيد"
                          : a.percent >= 50
                            ? "مقبول"
                            : "يحتاج مراجعة"}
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
