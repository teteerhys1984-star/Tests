import { useEffect, useMemo, useState, type FormEvent } from "react";
import { allBranches, exam, totalMarks, validationReport, EXAM_TITLE } from "../data/exam";
import type { Attempt } from "../lib/exam-engine";
import { downloadTextReport } from "../lib/report";
import { QuestionFigure } from "./Figures";
import { Icon } from "./Icons";
import { Results } from "./Results";
import { RichText, TeX } from "./RichText";

const SOURCE_FILES = [
  { path: "src/content/lessons/unit4/atom.ts", role: "المرجع الأساسي للمحتوى والأنشطة والتمارين وصفحات 123–130." },
  { path: "src/content/lessons/unit4/atom-notebook.ts", role: "النص المعتمد للتعريفات والجداول والأمثلة والتمارين." },
  { path: "src/components/figures/atom-figures.tsx", role: "مرجع ضوابط الرسوم الذرية ونسبة الأحجام والتمثيل الرمزي." },
  { path: "docs/review/atom/approved/notebook.txt", role: "مرجع المراجعة المعتمد المطابق لدفتر الدرس." },
];

function printPage() {
  document.querySelectorAll("details").forEach((detail) => { detail.open = true; });
  requestAnimationFrame(() => window.print());
}

export function TeacherArea({ attempts, onExit }: { attempts: Attempt[]; onExit: () => void }) {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<"bank" | "attempts" | "sources">("bank");
  const [selectedAttempt, setSelectedAttempt] = useState<Attempt | null>(null);

  useEffect(() => {
    if (!selectedAttempt) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setSelectedAttempt(null); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [selectedAttempt]);

  const average = useMemo(() => attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.score, 0) / attempts.length) : 0, [attempts]);

  const login = (event: FormEvent) => {
    event.preventDefault();
    if (password === "somer173") { setAuthenticated(true); setError(false); setPassword(""); }
    else setError(true);
  };

  if (!authenticated) {
    return (
      <main className="teacher-login">
        <div className="teacher-login-decoration"><Icon name="atom" /></div>
        <section className="login-card">
          <span className="login-icon"><Icon name="lock" /></span>
          <p className="section-eyebrow">مدخل مستقل</p>
          <h1 className="mt-2 text-2xl font-black text-slate-900">منطقة المعلم</h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-500">بنك الأسئلة ومفتاح التصحيح والمصادر ومحاولات الطلاب.</p>
          <form onSubmit={login} className="mt-6">
            <label htmlFor="teacher-password" className="mb-2 block text-sm font-extrabold text-slate-700">كلمة المرور</label>
            <input id="teacher-password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError(false); }} className="name-input" dir="ltr" autoComplete="current-password" required />
            {error && <p role="alert" className="mt-2 text-sm font-bold text-rose-600">كلمة المرور غير صحيحة.</p>}
            <button type="submit" className="primary-button mt-4 w-full"><Icon name="logout" />دخول منطقة المعلم</button>
          </form>
          <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs font-bold text-slate-500">كلمة المرور الافتراضية: <code dir="ltr" className="font-mono text-indigo-700">somer173</code></p>
          <p className="mt-3 text-[11px] font-semibold leading-relaxed text-slate-400">هذا مشروع ثابت بلا خادم؛ كلمة المرور حاجز واجهة فقط، وليست حماية حقيقية أو تشفيراً للمحتوى.</p>
          <button type="button" onClick={onExit} className="secondary-button mt-5 w-full">العودة إلى واجهة الطالب</button>
        </section>
      </main>
    );
  }

  return (
    <main className="teacher-main">
      <header className="teacher-header no-print">
        <div className="site-container flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="text-xs font-bold text-indigo-500">منطقة المعلم</p><h1 className="mt-1 text-lg font-black text-slate-900 sm:text-xl">{EXAM_TITLE}</h1></div>
          <div className="flex flex-wrap gap-2"><button type="button" className="secondary-button" onClick={printPage}><Icon name="print" />طباعة</button><button type="button" className="secondary-button" onClick={onExit}><Icon name="logout" />واجهة الطالب</button></div>
        </div>
      </header>

      <div className={`site-container py-6 sm:py-8 ${selectedAttempt ? "print-hidden" : ""}`}>
        <div className="teacher-tabs no-print" role="tablist" aria-label="أقسام منطقة المعلم">
          <button type="button" role="tab" aria-selected={tab === "bank"} className={tab === "bank" ? "active" : ""} onClick={() => setTab("bank")}><Icon name="file" />الأسئلة ومفتاح الإجابة</button>
          <button type="button" role="tab" aria-selected={tab === "attempts"} className={tab === "attempts" ? "active" : ""} onClick={() => setTab("attempts")}><Icon name="teacher" />محاولات الطلاب <span>{attempts.length}</span></button>
          <button type="button" role="tab" aria-selected={tab === "sources"} className={tab === "sources" ? "active" : ""} onClick={() => setTab("sources")}><Icon name="check" />التوزيع والمصادر</button>
        </div>

        {tab === "bank" && <section className="tab-transition" role="tabpanel">
          <div className="teacher-summary-grid">
            <article><strong>12</strong><span>سؤالاً رئيسياً</span></article><article><strong>36</strong><span>فرع اختيار من متعدد</span></article><article><strong>100</strong><span>علامة بالضبط</span></article>
          </div>
          <div className="mt-6 space-y-5">
            {exam.map((question, questionIndex) => <details key={question.id} className="teacher-question" open={questionIndex === 0}>
              <summary><span><b>السؤال {questionIndex + 1}</b><small>ثلاثة فروع — {question.branches.reduce((sum, branch) => sum + branch.marks, 0)} علامات</small></span><Icon name="chevron" className="summary-chevron" /></summary>
              <div className="teacher-branches">
                {question.branches.map((branch, branchIndex) => <article key={branch.id} className="teacher-branch">
                  <div className="teacher-branch-meta"><span>الفرع {branchIndex + 1}</span><span>{branch.difficulty}</span><span>{branch.marks} علامات</span><span className="correct-key">الإجابة: {branch.correct}</span></div>
                  <h3><RichText>{branch.prompt}</RichText></h3>
                  {branch.figure && <QuestionFigure spec={branch.figure} />}
                  <div className="mt-4 grid gap-3 lg:grid-cols-2">
                    {branch.options.map((option) => <div key={option.label} className={`teacher-option ${option.label === branch.correct ? "correct" : ""}`}><div className="flex gap-3"><span className="option-letter" dir="ltr">{option.label}</span><div><RichText className="font-bold">{option.text}</RichText><p className="mt-2 text-xs font-semibold leading-relaxed text-slate-500"><RichText>{option.why}</RichText></p></div></div></div>)}
                  </div>
                  <div className="teacher-explanation"><b>التفسير العلمي</b><p><RichText>{branch.explanation}</RichText></p></div>
                  <div className="teacher-source-grid"><p><b>المهارة المقاسة</b><RichText>{branch.skill}</RichText></p><p><b>الوحدة والدرس</b>{branch.source.unit} — {branch.source.lesson}</p><p><b>الصفحة والقسم</b>ص {branch.source.pages} — <RichText>{branch.source.section}</RichText></p><p><b>طبيعة المحتوى</b>{branch.origin}</p><p className="sm:col-span-2"><b>الملف المرجعي</b><span dir="ltr" className="font-mono text-xs">{branch.source.file}</span></p></div>
                </article>)}
              </div>
            </details>)}
          </div>
        </section>}

        {tab === "attempts" && <section className="tab-transition" role="tabpanel">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="section-eyebrow">السجل المحلي</p><h2 className="mt-1 text-2xl font-black text-slate-900">محاولات الطلاب ونتائجهم</h2><p className="mt-2 text-sm font-semibold text-slate-500">تظهر هنا المحاولات المحفوظة في هذا المتصفح وعلى هذا الجهاز فقط.</p></div>{attempts.length > 0 && <div className="average-chip">متوسط العلامات <b dir="ltr">{average} / 100</b></div>}</div>
          {attempts.length === 0 ? <div className="empty-state"><Icon name="file" /><h3>لا توجد محاولات مسلّمة بعد</h3><p>بعد تسليم الطالب للاختبار على هذا الجهاز، ستظهر نتيجته هنا تلقائياً.</p></div> : <div className="attempt-list">{attempts.map((attempt) => <article key={attempt.id} className="attempt-card"><div><h3>{attempt.studentName}</h3><p>{attempt.correctCount} صحيحة · {attempt.wrongCount} خاطئة · {attempt.unansweredCount} غير مجابة</p></div><div className="attempt-score"><strong dir="ltr">{attempt.score}</strong><span>/ 100</span></div><div className="attempt-percent" dir="ltr">{attempt.percent}%</div><div className="flex flex-wrap gap-2"><button type="button" className="secondary-button" onClick={() => setSelectedAttempt(attempt)}>عرض التفاصيل</button><button type="button" className="secondary-button" onClick={() => downloadTextReport(attempt)}><Icon name="download" />TXT</button></div></article>)}</div>}
        </section>}

        {tab === "sources" && <section className="tab-transition" role="tabpanel">
          <div className="grid gap-5 lg:grid-cols-2">
            <article className="teacher-panel"><p className="section-eyebrow">التوزيع النهائي</p><h2>العلامات لكل سؤال</h2><div className="marks-table-wrap"><table className="marks-table"><thead><tr><th>السؤال</th><th>الفروع 1، 2، 3</th><th>المجموع</th></tr></thead><tbody>{exam.map((question, index) => <tr key={question.id}><td>{index + 1}</td><td><TeX>{question.branches.map((branch) => branch.marks).join("+")}</TeX></td><td>{question.branches.reduce((sum, branch) => sum + branch.marks, 0)}</td></tr>)}</tbody><tfoot><tr><td>المجموع</td><td>{allBranches.length} فرعاً</td><td>{totalMarks}</td></tr></tfoot></table></div></article>
            <article className="teacher-panel"><p className="section-eyebrow">مدقق برمجي فعلي</p><h2>سلامة بنية البنك</h2>{validationReport.errors.length === 0 ? <p className="validation-ok"><Icon name="check" />لم يسجل المدقق أي خطأ بنيوي.</p> : <div className="validation-errors">{validationReport.errors.map((item) => <p key={item}>{item}</p>)}</div>}<ul className="validation-list">{validationReport.checks.map((item) => <li key={item}><Icon name="check" />{item}</li>)}</ul><div className="answer-distribution">{Object.entries(validationReport.correctDistribution).map(([letter, count]) => <span key={letter}><b dir="ltr">{letter}</b><strong>{count}</strong></span>)}</div><p className="mt-3 text-[11px] font-semibold leading-relaxed text-slate-400">هذا مدقق للبنية والعلامات والنماذج، وليس ادعاءً بأنه يستبدل المراجعة العلمية البشرية.</p></article>
          </div>
          <article className="teacher-panel mt-5"><p className="section-eyebrow">توثيق المصدر</p><h2>الملفات التي بُني عليها المحتوى</h2><div className="source-file-list">{SOURCE_FILES.map((file) => <a key={file.path} href={`https://github.com/calesteer-create/Physics_Chemistry_7th/blob/main/${file.path}`} target="_blank" rel="noreferrer"><Icon name="file" /><span><b dir="ltr">{file.path}</b><p>{file.role}</p></span></a>)}</div><div className="source-notes"><p><b>المحتوى الأصلي:</b> التعريفات والشحنات والنسبة والأمثلة العددية المنسوبة للكتاب محصورة في صفحات 123–130.</p><p><b>الأسئلة التقييمية:</b> جميع صياغات الفروع جديدة للتقييم، والمعطيات التدريبية الجديدة موسومة بذلك في كل فرع.</p><p><b>الرسوم:</b> نماذج SVG تعليمية معاد بناؤها، وهي تخطيطية غير مقياس وليست صوراً منسوخة من الكتاب.</p><p><b>التسمية:</b> اعتُمد مصطلح «العدد الكتلي» في هذا الاختبار للإشارة إلى مجموع البروتونات والنيوترونات.</p></div></article>
        </section>}
      </div>

      {selectedAttempt && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedAttempt(null); }}><section className="attempt-modal" role="dialog" aria-modal="true" aria-label={`تفاصيل نتيجة ${selectedAttempt.studentName}`}><button type="button" className="modal-close" onClick={() => setSelectedAttempt(null)} aria-label="إغلاق تفاصيل النتيجة"><Icon name="close" /></button><Results attempt={selectedAttempt} teacherMode /></section></div>}
    </main>
  );
}
