import { useMemo, useState } from "react";
import {
  QUESTIONS,
  DISPLAY_ORDER,
  OPTION_LETTERS,
  LESSON_META,
  type Branch,
} from "@/data/questions";
import { VALIDATION, VALIDATION_PASSED } from "@/data/validate";
import { Rich } from "@/lib/rich";
import { listResults, clearResults, type ResultRecord } from "@/lib/storage";
import { TEACHER_PASSWORD } from "@/lib/teacherEntry";
import { ContactBar } from "./ContactBar";

type Tab = "verify" | "coverage" | "bank" | "marks" | "order" | "attempts";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "verify", label: "التحقق الآلي" },
  { id: "coverage", label: "خريطة التغطية" },
  { id: "bank", label: "بنك الأسئلة والمفاتيح" },
  { id: "marks", label: "توزيع العلامات" },
  { id: "order", label: "ترتيب العرض" },
  { id: "attempts", label: "محاولات الطلاب" },
];

const LESSON_SHORT: Record<number, string> = {
  1: "الأول — الذرّة والعنصر",
  2: "الثاني — الروابط الكيميائية",
  3: "الثالث — صيغ المركّبات",
};

function stepRule(b: Branch): string {
  switch (b.kind) {
    case "mcq":
      return `علامة كاملة عند التطابق مع الخيار ${OPTION_LETTERS[b.answer]}، وإلا تُمنح صفر.`;
    case "tf":
      return `الحكم ${b.judgementMark} علامة + التصحيح ${b.mark - b.judgementMark} علامة. يُمنح التصحيح عند تضمّن الإجابة كل المفاتيح: ${b.anchors
        .map((g) => `[${g.join(" / ")}]`)
        .join(" ، ")}.`;
    case "number":
      return "علامة كاملة عند تطابق القيمة الرقمية تماماً (تُقبل الأرقام العربية واللاتينية).";
    case "numbers":
      return `كل حقل ${b.mark / b.fields.length} علامة، ويُجمع ما يتحقّق من الحقول.`;
    case "short":
      return `تُمنح علامة كل جزء عند تضمّن الإجابة أحد بدائله بعد التطبيع: ${b.parts
        .map((p) => `[${p.mark}] ${p.accept.slice(0, 4).join(" / ")}`)
        .join("  +  ")}.`;
    case "formula":
      return `كل رقم سفلي ${b.mark / b.blanks.length} علامة عند تطابق القيمة.`;
    case "match":
      return `كل بند ${b.mark / b.items.length} علامة عند اختيار النوع الصحيح.`;
  }
}

function modelAnswer(b: Branch): string {
  switch (b.kind) {
    case "mcq":
      return `${OPTION_LETTERS[b.answer]}) ${b.options[b.answer]}`;
    case "tf":
      return `${b.answer ? "صواب" : "خطأ"} — ${b.correction}`;
    case "number":
      return String(b.answer);
    case "numbers":
      return b.fields.map((f) => `${f.label} = ${f.answer}`).join(" ، ");
    case "short":
      return b.answerText;
    case "formula":
      return `%%${b.answerTex}%%`;
    case "match":
      return b.items.map((it) => `${it.label.replace(/%%|\\mathrm|\{|\}/g, "")} ← ${b.choices[it.answer]}`).join(" ، ");
  }
}

export function TeacherArea({ onExit }: { onExit: () => void }) {
  const [pw, setPw] = useState("");
  const [authed, setAuthed] = useState(false);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("verify");
  const [results, setResults] = useState<ResultRecord[]>(() => listResults());

  const totals = useMemo(() => {
    const per = QUESTIONS.map((q) => ({ id: q.id, mark: q.branches.reduce((s, b) => s + b.mark, 0) }));
    return { per, total: per.reduce((s, x) => s + x.mark, 0) };
  }, []);

  if (!authed) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <main className="flex flex-1 items-center justify-center px-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pw === TEACHER_PASSWORD) {
                setAuthed(true);
                setErr("");
              } else {
                setErr("كلمة المرور غير صحيحة.");
              }
            }}
            className="card w-full max-w-md p-6 sm:p-8"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-white">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 12v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              </span>
              <div>
                <h1 className="text-[18px] font-600 text-body">منطقة المعلم</h1>
                <p className="micro mt-0.5 text-muted">Teacher Area</p>
              </div>
            </div>

            <label className="block">
              <span className="micro mb-1.5 block text-muted">كلمة المرور</span>
              <input
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                className="field"
                autoFocus
                autoComplete="current-password"
              />
            </label>
            {err && (
              <p role="alert" className="mt-2 text-[13px] text-[#B4462F]">
                {err}
              </p>
            )}

            <div className="mt-5 flex gap-3">
              <button type="submit" className="flex-1 rounded-[10px] bg-ink px-5 py-2.5 text-[15px] font-600 text-white hover:bg-inkdeep">
                دخول
              </button>
              <button
                type="button"
                onClick={onExit}
                className="rounded-[10px] border border-line px-5 py-2.5 text-[15px] font-600 text-body hover:border-azure"
              >
                رجوع
              </button>
            </div>

            <p className="mt-5 rounded-lg border border-amber/50 bg-amber/10 p-3 text-[12.5px] leading-6 text-[#7A5A1E]">
              تنبيه أمني: هذا التطبيق يعمل بالكامل في المتصفّح، وكلمة المرور هنا حاجز واجهة لتنظيم الوصول فقط،
              وليست حماية خادمية ولا تشفيراً؛ الشيفرة منشورة ضمن ملفات التطبيق.
            </p>
          </form>
        </main>
        <ContactBar />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-card">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-white">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18" />
              </svg>
            </span>
            <div>
              <h1 className="text-[16px] font-600 text-body">منطقة المعلم — مفاتيح الاختبار</h1>
              <p className="micro text-muted">Teacher Area · Answer Key & Coverage</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-[10px] border border-line px-4 py-2 text-[14px] font-600 text-body hover:border-azure"
            >
              طباعة
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-[10px] bg-ink px-4 py-2 text-[14px] font-600 text-white hover:bg-inkdeep"
            >
              خروج
            </button>
          </div>
        </div>

        <div className="mx-auto flex max-w-[1240px] gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-lg px-3.5 py-2 text-[13.5px] font-600 transition-colors ${
                tab === t.id ? "bg-ink text-white" : "text-muted hover:bg-paper2 hover:text-body"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6">
        {tab === "verify" && <VerifyTab />}
        {tab === "coverage" && <CoverageTab />}
        {tab === "bank" && <BankTab />}
        {tab === "marks" && <MarksTab per={totals.per} total={totals.total} />}
        {tab === "order" && <OrderTab />}
        {tab === "attempts" && (
          <AttemptsTab
            results={results}
            onClear={() => {
              clearResults();
              setResults([]);
            }}
          />
        )}
      </main>

      <ContactBar />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="card mb-5 p-4 sm:p-5">
      <div className="mb-4 border-b border-line pb-3">
        <h2 className="text-[16px] font-600 text-body">{title}</h2>
        {subtitle && <p className="mt-1 text-[13px] text-muted">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function VerifyTab() {
  const groups = Array.from(new Set(VALIDATION.map((c) => c.group)));
  return (
    <>
      <div
        className={`mb-5 rounded-xl border p-4 ${
          VALIDATION_PASSED ? "border-teal/50 bg-teal/10" : "border-[#B4462F]/40 bg-[#B4462F]/8"
        }`}
      >
        <p className="text-[15px] font-600 text-body">
          {VALIDATION_PASSED
            ? `اجتاز بنك الأسئلة ${VALIDATION.length} فحصاً آلياً — لا ملاحظات.`
            : `تعثّر ${VALIDATION.filter((c) => !c.ok).length} فحصاً من ${VALIDATION.length} — راجع الصفوف الحمراء.`}
        </p>
        <p className="mt-1 text-[13px] text-muted">
          يُعاد تشغيل هذا الفحص عند كل تعديل لبنك الأسئلة: العلامات، التغطية، الصيغ والشحنات، أعداد الجسيمات،
          التوزيع الإلكتروني، وقواعد الامتثال.
        </p>
      </div>

      {groups.map((g) => (
        <Panel key={g} title={g}>
          <ul className="space-y-2">
            {VALIDATION.filter((c) => c.group === g).map((c) => (
              <li key={c.id} className="flex flex-wrap items-start gap-3 rounded-lg border border-line bg-paper2 px-3 py-2.5">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[12px] font-700 ${
                    c.ok ? "bg-teal text-white" : "bg-[#B4462F] text-white"
                  }`}
                >
                  {c.ok ? "✓" : "×"}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-600 text-body">{c.label}</p>
                  <p className="tnum mt-0.5 break-words font-mono text-[12.5px] text-muted" dir="auto">
                    {c.detail}
                  </p>
                </div>
                <span className="micro shrink-0 text-muted">{c.id}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </>
  );
}

function CoverageTab() {
  return (
    <>
      <Panel title="خريطة التغطية — سؤال ← فرع ← درس ← هدف تعليمي" subtitle="30 فرعاً موزّعة على الدروس الثلاثة.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-right text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-paper2">
                {["السؤال", "الفرع", "الدرس", "الصفحة", "الهدف التعليمي", "العلامة", "نوع الفرع"].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-600 text-body">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {QUESTIONS.flatMap((q, qi) =>
                q.branches.map((b, bi) => (
                  <tr key={b.id} className="border-b border-line/70 last:border-0">
                    <td className="px-3 py-2.5 font-mono tnum text-ink">
                      {String(qi + 1).padStart(2, "0")} ({q.id})
                    </td>
                    <td className="px-3 py-2.5 font-mono tnum text-muted">
                      {qi + 1}.{bi + 1}
                    </td>
                    <td className="px-3 py-2.5">{LESSON_SHORT[b.lesson]}</td>
                    <td className="px-3 py-2.5 tnum">{b.page}</td>
                    <td className="px-3 py-2.5 text-muted">{b.objective}</td>
                    <td className="px-3 py-2.5 tnum font-mono font-600">{b.mark}</td>
                    <td className="px-3 py-2.5 font-mono text-[12.5px] text-muted">{b.kind}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="سجل المصادر" subtitle="المرجع المعتمد لكل درس من ملفات المستودع.">
        <ul className="space-y-2">
          {(Object.keys(LESSON_META) as string[]).map((k) => {
            const m = LESSON_META[Number(k) as 1 | 2 | 3];
            const count = QUESTIONS.filter((q) => q.branches.some((b) => b.lesson === Number(k))).length;
            return (
              <li key={k} className="rounded-lg border border-line bg-paper2 px-3 py-2.5 text-[13.5px]">
                <p className="font-600 text-body">
                  {m.title} — الصفحات {m.pages}
                </p>
                <p className="mt-0.5 font-mono text-[12.5px] text-muted" dir="ltr" style={{ direction: "ltr", unicodeBidi: "isolate" }}>
                  {m.file}
                </p>
                <p className="mt-0.5 text-[13px] text-muted">عدد الأسئلة المغطّية له: {count}</p>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 rounded-lg border border-line bg-card p-3 text-[12.5px] leading-6 text-muted">
          بنك اختبار الوحدة المرحلي في المصدر يغطي الدرسين الأول والثاني فقط، وللدروس الثالث اختبار نهائي مستقل؛
          لذلك استُخرج محتوى هذا الاختبار من ملفات الدروس الثلاثة وكتبها واختباراتها، ولم يُعتمد البنك المرحلي
          بوصفه ممثّلاً للوحدة.
        </p>
      </Panel>
    </>
  );
}

function BankTab() {
  return (
    <>
      {QUESTIONS.map((q, qi) => {
        const lessons = Array.from(new Set(q.branches.map((b) => b.lesson)));
        const max = q.branches.reduce((s, b) => s + b.mark, 0);
        return (
          <Panel
            key={q.id}
            title={`السؤال ${String(qi + 1).padStart(2, "0")} — ${q.id} · ${max} علامة`}
            subtitle={`التغطية: ${lessons.map((l) => LESSON_SHORT[l]).join(" + ")}`}
          >
            {q.stimulus && (
              <p className="mb-3 rounded-lg border border-line bg-paper2 px-3 py-2 text-[14.5px] font-600">
                <Rich text={q.stimulus} />
              </p>
            )}
            <div className="space-y-4">
              {q.branches.map((b, bi) => (
                <div key={b.id} className="rounded-xl border border-line p-3.5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[13px] font-600 text-ink">
                      {qi + 1}.{bi + 1} — {b.id}
                    </span>
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-line bg-paper2 px-2.5 py-0.5 text-[12px] text-muted">
                        {LESSON_SHORT[b.lesson]} · ص {b.page}
                      </span>
                      <span className="tnum font-mono text-[13px] font-600 text-ink">{b.mark} علامة</span>
                    </span>
                  </div>

                  <p className="text-[15px] leading-8 text-body">
                    <Rich text={b.prompt} />
                  </p>

                  <div className="mt-3 grid gap-3 lg:grid-cols-2">
                    <div className="rounded-lg border border-teal/40 bg-teal/6 p-3">
                      <div className="micro mb-1.5 text-[#2F7A76]">الإجابة النموذجية</div>
                      <div className="text-[14.5px] leading-7">
                        <Rich text={modelAnswer(b)} />
                      </div>
                    </div>
                    <div className="rounded-lg border border-line bg-paper2 p-3">
                      <div className="micro mb-1.5 text-muted">العلامة الجزئية وخطوات التصحيح</div>
                      <p className="text-[13.5px] leading-7 text-body">{stepRule(b)}</p>
                    </div>
                  </div>

                  <div className="mt-3 rounded-lg border border-line bg-card p-3">
                    <div className="micro mb-1.5 text-ink">التفسير العلمي</div>
                    <p className="text-[14.5px] leading-7 text-body">
                      <Rich text={"explanation" in b ? b.explanation : ""} />
                    </p>
                  </div>

                  <div className="mt-3 grid gap-2 text-[13px] text-muted lg:grid-cols-3">
                    <span>
                      الهدف التعليمي: <span className="text-body">{b.objective}</span>
                    </span>
                    <span>
                      النوع: <span className="font-mono">{b.kind}</span>
                    </span>
                    <span>
                      الملف: <span className="font-mono text-[12px]" dir="ltr">{LESSON_META[b.lesson].file}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        );
      })}
    </>
  );
}

function MarksTab({ per, total }: { per: Array<{ id: string; mark: number }>; total: number }) {
  const branchTotal = QUESTIONS.reduce((s, q) => s + q.branches.reduce((t, b) => t + b.mark, 0), 0);
  return (
    <>
      <Panel title="حساب مجموع العلامات" subtitle="يُتحقَّق آلياً عند كل تعديل.">
        <ul className="space-y-2 text-[14.5px]">
          {per.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded-lg border border-line bg-paper2 px-3 py-2.5">
              <span className="font-mono tnum text-body">{p.id}</span>
              <span className="tnum font-mono font-600 text-ink">{p.mark}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between rounded-xl border border-ink bg-ink px-4 py-3 text-white">
          <span className="font-600">المجموع الكلي</span>
          <span className="tnum font-mono text-[20px] font-700">
            {branchTotal} / {total}
          </span>
        </div>
        <p className={`mt-2 text-[13.5px] font-600 ${branchTotal === 100 && total === 100 ? "text-[#2F7A76]" : "text-[#B4462F]"}`}>
          {branchTotal === 100 && total === 100 ? "المجموع يساوي 100 علامة بالضبط." : "⚠ المجموع لا يساوي 100."}
        </p>
      </Panel>

      <Panel title="مفاتيح العلامات الجزئية">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-right text-[13.5px]">
            <thead>
              <tr className="border-b border-line bg-paper2">
                {["الفرع", "النوع", "العلامة", "منطق الاحتساب"].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-600">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {QUESTIONS.flatMap((q) => q.branches).map((b) => (
                <tr key={b.id} className="border-b border-line/70 last:border-0">
                  <td className="px-3 py-2.5 font-mono">{b.id}</td>
                  <td className="px-3 py-2.5 font-mono text-[12.5px] text-muted">{b.kind}</td>
                  <td className="px-3 py-2.5 tnum font-mono font-600">{b.mark}</td>
                  <td className="px-3 py-2.5 text-muted">{stepRule(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

function OrderTab() {
  return (
    <>
      <Panel title="ترتيب الأسئلة المعروض للطالب" subtitle="ترتيب ثابت يُحفظ مع محاولة الطالب ويُستعاد عند التحديث.">
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {DISPLAY_ORDER.map((id, i) => {
            const q = QUESTIONS.find((x) => x.id === id)!;
            const lessons = Array.from(new Set(q.branches.map((b) => b.lesson)));
            return (
              <li key={id} className="rounded-xl border border-line bg-paper2 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[15px] font-700 tnum text-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-mono text-[12px] text-muted">{id}</span>
                </div>
                <p className="mt-2 text-[13px] leading-6 text-body">{lessons.map((l) => LESSON_SHORT[l]).join(" + ")}</p>
                <p className="mt-1 font-mono text-[12px] tnum text-muted">
                  {q.branches.reduce((s, b) => s + b.mark, 0)} علامة
                </p>
              </li>
            );
          })}
        </ol>
      </Panel>

      <Panel title="تقرير توزيع الأسئلة">
        <div className="grid gap-3 sm:grid-cols-3">
          {([1, 2, 3] as const).map((l) => {
            const qs = QUESTIONS.filter((q) => q.branches.some((b) => b.lesson === l));
            const branches = QUESTIONS.flatMap((q) => q.branches).filter((b) => b.lesson === l);
            const marks = branches.reduce((s, b) => s + b.mark, 0);
            return (
              <div key={l} className="rounded-xl border border-line bg-paper2 p-4">
                <p className="text-[14.5px] font-600 text-body">{LESSON_SHORT[l]}</p>
                <p className="tnum mt-2 font-mono text-[13px] text-muted">أسئلة مفردة: {qs.length}</p>
                <p className="tnum font-mono text-[13px] text-muted">فروع: {branches.length}</p>
                <p className="tnum font-mono text-[13px] font-600 text-ink">علامات: {marks}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-3 rounded-xl border border-line bg-card p-4">
          <p className="text-[14.5px] text-body">
            السؤال العاشر سؤال مدمج يوزّع فروعه على الدروس الثلاثة، والأسئلة العشرة مخلوطة في تسلسل واحد لا يتبع
            ترتيب الدروس ولا ترتيب صفحات الكتاب.
          </p>
        </div>
      </Panel>
    </>
  );
}

function AttemptsTab({ results, onClear }: { results: ResultRecord[]; onClear: () => void }) {
  return (
    <Panel title="محاولات الطلاب ونتائجهم" subtitle="محفوظة محلياً في هذا الجهاز فقط — بلا أي بيانات زمنية.">
      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-paper2 px-4 py-10 text-center">
          <p className="text-[15px] font-600 text-body">لا توجد محاولات مسجّلة بعد</p>
          <p className="mt-1 text-[13.5px] text-muted">تظهر هنا نتائج الطلاب فور تسليمهم للاختبار على هذا الجهاز.</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-right text-[14px]">
              <thead>
                <tr className="border-b border-line bg-paper2">
                  {["#", "اسم الطالب", "العلامة", "النسبة", "صحيحة", "جزئية", "خاطئة", "غير مجاب"].map((h) => (
                    <th key={h} className="px-3 py-2.5 font-600">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <tr key={`${r.name}-${i}`} className="border-b border-line/70 last:border-0">
                    <td className="px-3 py-2.5 font-mono tnum text-muted">{i + 1}</td>
                    <td className="px-3 py-2.5 font-600 text-body">{r.name}</td>
                    <td className="px-3 py-2.5 tnum font-mono font-600 text-ink">
                      {r.obtained} / {r.max}
                    </td>
                    <td className="px-3 py-2.5 tnum font-mono text-ink">{r.percent}%</td>
                    <td className="px-3 py-2.5 tnum font-mono text-[#2F7A76]">{r.correct}</td>
                    <td className="px-3 py-2.5 tnum font-mono text-[#8A6520]">{r.partial}</td>
                    <td className="px-3 py-2.5 tnum font-mono text-[#B4462F]">{r.wrong}</td>
                    <td className="px-3 py-2.5 tnum font-mono text-muted">{r.unanswered}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-[10px] border border-line px-4 py-2 text-[14px] font-600 text-body hover:border-azure"
            >
              طباعة الجدول
            </button>
            <button
              type="button"
              onClick={onClear}
              className="rounded-[10px] border border-[#B4462F]/40 px-4 py-2 text-[14px] font-600 text-[#B4462F] hover:bg-[#B4462F]/8"
            >
              مسح السجل
            </button>
          </div>
        </>
      )}

      <div className="mt-5 rounded-lg border border-amber/50 bg-amber/10 p-3 text-[12.5px] leading-6 text-[#7A5A1E]">
        تنبيه أمني: كلمة المرور هذه حاجز واجهة لتنظيم الوصول فقط في تطبيق عميل بالكامل، وليست حماية خادمية ولا
        تشفيراً؛ لا تُدعَ وجود أي حماية خادمية لم يُنفَّذ.
      </div>
    </Panel>
  );
}
