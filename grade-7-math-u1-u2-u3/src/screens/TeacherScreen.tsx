import { useEffect, useMemo, useState } from "react";
import type { Attempt } from "../lib/types";
import { TEACHER_PASSWORD, STORAGE_TEACHER } from "../lib/types";
import { QUESTIONS, EXAM_META } from "../data/exam";
import { gradeExam, examTotal } from "../lib/grading";
import { loadHistory, deleteHistoryEntry } from "../lib/storage";
import { downloadReport, fmtTime, printPage } from "../lib/report";
import { K } from "../components/Math";
import { ReviewQuestion } from "../components/QuestionCard";
import { ContactBar } from "../components/ContactBar";
import { ResultsScreen } from "./ResultsScreen";
import { MarksBreakdown } from "../components/MarksBreakdown";
import { PaperExam, KeyExam, AttemptsSheet } from "../components/PrintViews";

type Tab = "key" | "attempts" | "print";
type PrintMode = null | "paper" | "key" | "sheet";

export function TeacherScreen({ onExit }: { onExit: () => void }) {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(STORAGE_TEACHER) === "1");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);
  const [tab, setTab] = useState<Tab>("key");
  const [history, setHistory] = useState<Attempt[]>(() => loadHistory());
  const [viewing, setViewing] = useState<Attempt | null>(null);
  const [printMode, setPrintMode] = useState<PrintMode>(null);

  useEffect(() => {
    const done = () => setPrintMode(null);
    window.addEventListener("afterprint", done);
    return () => window.removeEventListener("afterprint", done);
  }, []);

  const coverage = useMemo(() => {
    const set = new Set<number>();
    QUESTIONS.forEach((q) => q.refs.forEach((r) => set.add(r.lesson)));
    return set;
  }, []);
  const total = examTotal(QUESTIONS);

  const doPrint = (m: PrintMode) => {
    setPrintMode(m);
    window.setTimeout(() => window.print(), 80);
  };

  if (!authed) {
    return (
      <div className="screen teacher-login-screen">
        <div className="login-card reveal">
          <span className="kicker">مدخل مستقل</span>
          <h1 className="login-title">منطقة المعلم</h1>
          <p className="login-sub">الأسئلة والمفاتيح والحلول التفصيلية وتوزيع العلامات ومحاولات الطلاب والطباعة.</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (pw === TEACHER_PASSWORD) {
              sessionStorage.setItem(STORAGE_TEACHER, "1");
              setAuthed(true);
              setErr(false);
            } else {
              setErr(true);
            }
          }}>
            <label className="field-label" htmlFor="tpw">كلمة المرور</label>
            <input id="tpw" type="password" className="name-input" dir="ltr" value={pw} onChange={(e) => { setPw(e.target.value); setErr(false); }} autoComplete="off" />
            {err && <p className="login-err">كلمة المرور غير صحيحة.</p>}
            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 12 }}>دخول</button>
          </form>
          <p className="login-note">
            تنبيه تقني: هذا الاختبار ملف HTML/JavaScript مستقل دون خادم، لذا كلمة المرور حاجز واجهة فقط وليست حماية خادمية أو تشفيراً حقيقياً؛ مفاتيح الإجابة مضمّنة في ملفات الصفحة ويمكن استخراجها تقنياً.
          </p>
          <button type="button" className="btn btn-ghost" style={{ width: "100%" }} onClick={onExit}>العودة إلى واجهة الطالب</button>
        </div>
        <ContactBar />
      </div>
    );
  }

  return (
    <>
      <div className={"screen teacher-screen" + (printMode ? " print-hide" : "")}>
        <header className="teacher-top no-print">
          <span className="exam-brand">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M12 3l9 5-9 5-9-5 9-5zM6 10.5V15c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            منطقة المعلم — اختبار الرياضيات السابع
          </span>
          <div className="teacher-top-actions">
            <button type="button" className="btn btn-ghost btn-xs" onClick={() => { sessionStorage.removeItem(STORAGE_TEACHER); setAuthed(false); }}>خروج</button>
            <button type="button" className="btn btn-ghost btn-xs" onClick={onExit}>واجهة الطالب</button>
          </div>
        </header>

        <div className="teacher-meta no-print">
          <span>الأسئلة: <K t={String(EXAM_META.questionCount)} /></span>
          <span>الفروع: <K t={String(EXAM_META.branchCount)} /></span>
          <span>مجموع العلامات: <K t={String(total)} /></span>
          <span>تغطية الدروس: <K t={String(coverage.size)} /> / <K t="13" /></span>
          <span className="meta-ok">{coverage.size === 13 && total === EXAM_META.totalMarks ? "التوزيع مطابق ✓" : "تحقق من التوزيع"}</span>
        </div>

        <nav className="teacher-tabs no-print">
          <button type="button" className={"tab" + (tab === "key" ? " tab-active" : "")} onClick={() => { setTab("key"); setViewing(null); }}>الأسئلة والحلول</button>
          <button type="button" className={"tab" + (tab === "attempts" ? " tab-active" : "")} onClick={() => { setTab("attempts"); setHistory(loadHistory()); setViewing(null); }}>محاولات الطلاب</button>
          <button type="button" className={"tab" + (tab === "print" ? " tab-active" : "")} onClick={() => { setTab("print"); setViewing(null); }}>الطباعة</button>
        </nav>

        <main className="teacher-main">
          {tab === "key" && (
            <div className="teacher-key">
              <MarksBreakdown result={gradeExam(QUESTIONS, {})} />
              {QUESTIONS.map((q) => (
                <details key={q.n} className="q-details" open={q.n === 1}>
                  <summary className="q-summary">
                    <span className="q-summary-n"><K t={String(q.n)} /></span>
                    <span className="q-summary-t">{q.title}</span>
                    <span className="q-summary-m"><K t={String(QUESTIONS[q.n - 1].branches.reduce((s, b) => s + b.parts.reduce((t, p) => t + p.marks, 0), 0))} /> علامات</span>
                    <svg className="chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </summary>
                  <div className="q-details-body">
                    <ReviewQuestion q={q} answers={{}} showStudent={false} showRefs />
                  </div>
                </details>
              ))}
            </div>
          )}

          {tab === "attempts" && !viewing && (
            <div className="attempts-panel">
              {history.length === 0 ? (
                <p className="empty-note">لا توجد محاولات مسلّمة محفوظة محلياً بعد.</p>
              ) : (
                <table className="attempts-table">
                  <thead>
                    <tr><th>الطالب</th><th>التاريخ</th><th>العلامة</th><th>النسبة</th><th>الزمن</th><th>إجراءات</th></tr>
                  </thead>
                  <tbody>
                    {history.map((a) => {
                      const r = gradeExam(QUESTIONS, a.answers);
                      return (
                        <tr key={a.attemptId}>
                          <td>{a.name}</td>
                          <td dir="ltr" className="cell-date">{new Date(a.submittedAt ?? a.startedAt).toLocaleString("en-GB")}</td>
                          <td><K t={`${r.score}/${r.total}`} /></td>
                          <td><K t={`${r.percent}\\%`} /></td>
                          <td><K t={fmtTime(a.elapsedSec ?? 0)} /></td>
                          <td className="cell-actions">
                            <button type="button" className="btn btn-ghost btn-xs" onClick={() => setViewing(a)}>عرض</button>
                            <button type="button" className="btn btn-ghost btn-xs" onClick={() => downloadReport(a)}>TXT</button>
                            <button type="button" className="btn btn-ghost btn-xs btn-danger" onClick={() => { deleteHistoryEntry(a.attemptId); setHistory(loadHistory()); }}>حذف</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === "attempts" && viewing && (
            <div className="attempt-view">
              <div className="attempt-view-bar no-print">
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => setViewing(null)}>→ عودة إلى القائمة</button>
                <button type="button" className="btn btn-primary btn-xs" onClick={() => downloadReport(viewing)}>تنزيل تقرير TXT</button>
                <button type="button" className="btn btn-ghost btn-xs" onClick={printPage}>طباعة هذه النتيجة</button>
              </div>
              <ResultsScreen attempt={viewing} embedded />
            </div>
          )}

          {tab === "print" && (
            <div className="print-panel">
              <div className="print-card">
                <h3>ورقة الأسئلة للطالب</h3>
                <p>الأسئلة العشرة وفروعها دون مفاتيح أو حلول، مع فراغات للإجابة.</p>
                <button type="button" className="btn btn-primary" onClick={() => doPrint("paper")}>طباعة ورقة الأسئلة</button>
              </div>
              <div className="print-card">
                <h3>الأسئلة مع المفاتيح والحلول</h3>
                <p>نسخة المعلم كاملة: المفاتيح، الحلول خطوة بخطوة، البراهين، العلامات والمراجع.</p>
                <button type="button" className="btn btn-primary" onClick={() => doPrint("key")}>طباعة نسخة المعلم</button>
              </div>
              <div className="print-card">
                <h3>كشف المحاولات</h3>
                <p>جدول بجميع محاولات الطلاب المحفوظة محلياً وعلاماتهم ونسبهم وأزمنتهم.</p>
                <button type="button" className="btn btn-primary" onClick={() => { setHistory(loadHistory()); doPrint("sheet"); }}>طباعة الكشف</button>
              </div>
            </div>
          )}
        </main>
        <ContactBar />
      </div>

      <div className="print-root">
        {printMode === "paper" && <PaperExam />}
        {printMode === "key" && <KeyExam />}
        {printMode === "sheet" && <AttemptsSheet history={history} />}
      </div>
    </>
  );
}
