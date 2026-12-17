import { useState } from "react";
import { EXAM_ID, EXAM_TITLE, TEACHER_PASSWORD } from "../config";
import { LESSONS, QUESTIONS, TOTAL_MARKS, UNIT_TITLES } from "../data";
import { gradeAll } from "../lib/grading";
import { addAttempt as _a, clearAttempts, loadAttempts } from "../lib/store";
import type { Attempt } from "../lib/store";
import { ContactBar, Page } from "./Shell";
import { LETTERS, PartReview, fmtM } from "./PartViews";
import { ResultsView } from "./Results";
import { Rich } from "./Tex";

void _a;
const PASS = TEACHER_PASSWORD;
/** مفتاح قفل بوابة المعلم معزول بهذا الاختبار عبر EXAM_ID. */
const TEACHER_KEY = `${EXAM_ID}:teacher:ok`;
const KIND: Record<string, string> = { math: "حل رياضي (محرر الخطوات)", blanks: "فراغات منظمة / برهان", choice: "اختيار من متعدد", figure: "رسم هندسي على أدوات منظمة" };

export default function Teacher() {
  const [ok, setOk] = useState(() => sessionStorage.getItem(TEACHER_KEY) === "1");
  const [pw, setPw] = useState("");
  const [bad, setBad] = useState(false);
  const [tab, setTab] = useState<"q" | "att" | "map">("q");
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts);
  const [view, setView] = useState<Attempt | null>(null);

  if (!ok) {
    return (
      <div className="min-h-screen flex flex-col">
        <Page>
          <div className="pt-12 max-w-md mx-auto">
            <form
              className="card"
              onSubmit={(e) => {
                e.preventDefault();
                if (pw === PASS) {
                  sessionStorage.setItem(TEACHER_KEY, "1");
                  setOk(true);
                } else setBad(true);
              }}
            >
              <h1 className="m-0 text-xl font-bold">منطقة المعلم</h1>
              <p className="text-ink-soft text-sm">أدخلي كلمة المرور للاطلاع على الأسئلة ومفتاح الإجابة ومحاولات الطالبات.</p>
              <label htmlFor="pw" className="block font-semibold mb-1">كلمة المرور</label>
              <input id="pw" type="password" dir="ltr" className="field w-full" value={pw} onChange={(e) => { setPw(e.target.value); setBad(false); }} autoComplete="off" />
              {bad && <p className="text-sm m-0 mt-2" style={{ color: "#a52a60" }}>كلمة المرور غير صحيحة.</p>}
              <div className="flex gap-2 mt-4">
                <button className="btn" type="submit">دخول</button>
                <a href="#/" className="btn soft no-underline inline-block text-center">العودة للاختبار</a>
              </div>
            </form>
          </div>
        </Page>
        <div className="flex-1" />
        <ContactBar teacherLink={false} />
      </div>
    );
  }

  const rows = QUESTIONS.flatMap((q, qi) => q.parts.map((p, pi) => ({ q, qi, p, pi })));
  const byLesson: Record<number, { parts: number; marks: number }> = {};
  rows.forEach(({ p }) => {
    byLesson[p.src.lesson] = byLesson[p.src.lesson] ?? { parts: 0, marks: 0 };
    byLesson[p.src.lesson].parts++;
    byLesson[p.src.lesson].marks += p.marks;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="app-head bg-white border-b border-line sticky top-0 z-30">
        <Page wide>
          <div className="py-2 flex items-center justify-between gap-2 flex-wrap">
            <div>
              <div className="font-bold">منطقة المعلم</div>
              <div className="text-xs text-ink-soft">{EXAM_TITLE}</div>
            </div>
            <div className="flex gap-2 no-print">
              <button className="btn-sm" onClick={() => window.print()}>طباعة</button>
              <a href="#/" className="btn-sm no-underline">واجهة الطالبة</a>
              <button className="btn-sm" onClick={() => { sessionStorage.removeItem(TEACHER_KEY); setOk(false); setPw(""); }}>خروج</button>
            </div>
          </div>
          <div className="flex gap-2 pb-2 no-print flex-wrap">
            {([["q", "الأسئلة ومفتاح الإجابة"], ["map", "توزيع الدروس والعلامات"], ["att", `محاولات الطالبات (${attempts.length})`]] as const).map(([k, l]) => (
              <button key={k} className={`btn-sm ${tab === k ? "!bg-violet !text-white" : ""}`} onClick={() => { setTab(k); setView(null); }}>{l}</button>
            ))}
          </div>
        </Page>
      </header>

      <Page wide>
        {tab === "map" && (
          <section className="card mt-4 overflow-x-auto">
            <h2 className="mt-0 text-lg font-bold">توزيع الدروس والعلامات (المجموع {fmtM(TOTAL_MARKS)})</h2>
            <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
              <thead>
                <tr className="bg-violet-soft"><th className="p-2 text-right">الوحدة</th><th className="p-2 text-right">الدرس</th><th className="p-2">الصفحات</th><th className="p-2">عدد الفروع</th><th className="p-2">العلامات</th></tr>
              </thead>
              <tbody>
                {Object.entries(byLesson).map(([id, v]) => {
                  const l = LESSONS[+id];
                  return (
                    <tr key={id} className="border-t border-line">
                      <td className="p-2">{UNIT_TITLES[l.unit]}</td>
                      <td className="p-2">الدرس {l.no}: {l.title}</td>
                      <td className="p-2 text-center">{l.pages}</td>
                      <td className="p-2 text-center">{v.parts}</td>
                      <td className="p-2 text-center">{fmtM(v.marks)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="text-sm text-ink-soft mb-0">الدروس المستبعدة (لم تُستعمل): وحدات القياس، مقياس الرسم، المعدل والحركة المنتظمة، وكل دروس الوحدات السادسة فما بعد.</p>
          </section>
        )}

        {tab === "q" &&
          QUESTIONS.map((q, qi) => (
            <section key={q.id} className="card mt-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="m-0 text-lg font-bold">السؤال {qi + 1} <span className="text-xs text-ink-soft">({q.id} — {UNIT_TITLES[q.unit]})</span></h2>
                <span className="badge" dir="ltr">{fmtM(q.parts.reduce((s, p) => s + p.marks, 0))}</span>
              </div>
              <p className="mt-1"><Rich text={q.intro} /></p>
              {q.parts.map((p, pi) => {
                const l = LESSONS[p.src.lesson];
                return (
                  <div key={p.id} className="part-card">
                    <div className="part-head">
                      <span className="part-letter">{LETTERS[pi]}</span>
                      <span className="badge">{KIND[p.kind]}</span>
                      <span className="badge done" dir="ltr">{fmtM(p.marks)}</span>
                    </div>
                    <div className="text-sm rounded-xl p-2 mb-2" style={{ background: "#fff4dc" }}>
                      <b>المصدر:</b> {UNIT_TITLES[l.unit]} — الدرس {l.no}: {l.title} — {l.pages}<br />
                      <b>الملف المرجعي:</b> <span dir="ltr">{l.file}</span> · <span dir="ltr">{l.assessment}</span><br />
                      <b>المهارة المستهدفة:</b> {p.src.skill}
                    </div>
                    <PartReview part={p} />
                    <div className="keybox">
                      <h5>معايير العلامات (سلم التصحيح)</h5>
                      <ul>
                        {p.kind === "math" || p.kind === "figure"
                          ? p.rubric.map((c, i) => (
                              <li key={i}><Rich text={c.label} /> — <b>{fmtM(c.marks)}</b></li>
                            ))
                          : p.kind === "blanks"
                          ? Object.entries(p.blanks).map(([id, b], i) => (
                              <li key={id}>الفراغ {i + 1}: <Rich text={b.show} /> — <b>{fmtM((p.marks * (b.m ?? 1)) / Object.values(p.blanks).reduce((s, x) => s + (x.m ?? 1), 0))}</b></li>
                            ))
                          : <li>الاختيار الصحيح كاملاً — <b>{fmtM(p.marks)}</b></li>}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </section>
          ))}

        {tab === "att" && !view && (
          <section className="card mt-4 overflow-x-auto">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="m-0 text-lg font-bold">محاولات الطالبات</h2>
              {attempts.length > 0 && <button className="btn-sm no-print" onClick={() => { clearAttempts(); setAttempts([]); }}>حذف كل المحاولات</button>}
            </div>
            <p className="text-xs text-ink-soft">تُحفظ المحاولات في متصفح هذا الجهاز فقط (لا يوجد خادم).</p>
            {attempts.length === 0 ? (
              <p>لا توجد محاولات مسلَّمة بعد.</p>
            ) : (
              <table className="w-full text-sm" style={{ borderCollapse: "collapse" }}>
                <thead><tr className="bg-violet-soft"><th className="p-2 text-right">#</th><th className="p-2 text-right">الاسم</th><th className="p-2">العلامة من 100</th><th className="p-2 no-print"></th></tr></thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr key={a.id} className="border-t border-line">
                      <td className="p-2">{a.id}</td>
                      <td className="p-2">{a.name}</td>
                      <td className="p-2 text-center" dir="ltr">{fmtM(a.total)}</td>
                      <td className="p-2 text-center no-print"><button className="btn-sm" onClick={() => setView(a)}>عرض التفاصيل</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}
        {tab === "att" && view && (
          <div className="mt-4">
            <button className="btn-sm mb-3 no-print" onClick={() => setView(null)}>← رجوع إلى القائمة</button>
            <ResultsView name={view.name} answers={view.answers} tot={gradeAll(QUESTIONS, view.answers)} />
          </div>
        )}
      </Page>
      <div className="flex-1" />
      <ContactBar teacherLink={false} />
    </div>
  );
}
