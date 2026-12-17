import { useState } from "react";
import { ArrowRight, BookMarked, Check, CheckCircle2, ChevronDown, ClipboardCheck, Download, Eye, EyeOff, FileKey, LockKeyhole, Printer, ShieldAlert, Users, XCircle } from "lucide-react";
import { EXAM_TITLE, QUESTIONS, REPOSITORY_REFERENCES, runContentAudit } from "../exam";
import { TEACHER_PASSWORD } from "../config";
import { formatMarks, getBranchGrade, GRADING_SELF_AUDIT } from "../exam/grading";
import { downloadAttemptReport } from "../exam/report";
import type { Attempt } from "../exam/types";
import { StudentAnswerView } from "./AnswerInput";
import { OptionContent, PhysicsFigure, RichText, Tex } from "./Physics";

type TeacherTab = "questions" | "attempts" | "sources" | "audit";

export function Teacher({ attempts, onExit }: { attempts: Attempt[]; onExit: () => void }) {
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem("physics7.teacher-ui") === "open");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<TeacherTab>("questions");
  const audit = runContentAudit();
  const gradingAudit = GRADING_SELF_AUDIT;
  const allAuditsOk = audit.ok && gradingAudit.every((check) => check.ok);

  const login = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === TEACHER_PASSWORD) {
      sessionStorage.setItem("physics7.teacher-ui", "open");
      setAuthenticated(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  if (!authenticated) {
    return (
      <main className="teacher-login" dir="rtl">
        <button type="button" className="back-link" onClick={onExit}><ArrowRight size={18} />العودة إلى واجهة الطالب</button>
        <section className="login-card">
          <span className="login-icon"><LockKeyhole size={30} /></span>
          <span className="login-kicker">مدخل مستقل</span>
          <h1>منطقة المعلم</h1>
          <p>مفتاح الإجابة، الحلول، معايير التصحيح، المصادر والمحاولات المحلية.</p>
          <form onSubmit={login}>
            <label htmlFor="teacher-password">كلمة المرور</label>
            <div className="password-field">
              <input
                id="teacher-password"
                type={showPassword ? "text" : "password"}
                dir="ltr"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                autoFocus
                required
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button>
            </div>
            {error && <span className="login-error" role="alert">كلمة المرور غير صحيحة.</span>}
            <button type="submit" className="login-button">دخول منطقة المعلم</button>
          </form>
          <div className="security-note"><ShieldAlert size={20} /><p><strong>تنبيه تقني:</strong> هذا مشروع ثابت بلا خادم. كلمة المرور حاجز واجهة فقط، ولا توفر حماية حقيقية أو تشفيراً للمحتوى المضمّن في ملفات الموقع.</p></div>
        </section>
      </main>
    );
  }

  const tabs: { id: TeacherTab; label: string; icon: React.ReactNode }[] = [
    { id: "questions", label: "الأسئلة ومفتاح الإجابة", icon: <FileKey size={18} /> },
    { id: "attempts", label: `محاولات الطلاب (${attempts.length})`, icon: <Users size={18} /> },
    { id: "sources", label: "المراجع والمصادر", icon: <BookMarked size={18} /> },
    { id: "audit", label: "فحص المحتوى", icon: <ClipboardCheck size={18} /> },
  ];

  return (
    <div className="teacher-shell" dir="rtl">
      <header className="teacher-header no-print">
        <div><span className="teacher-mark"><LockKeyhole size={21} /></span><div><strong>منطقة المعلم</strong><span>{EXAM_TITLE}</span></div></div>
        <div><button type="button" className="secondary-button" onClick={onExit}><ArrowRight size={18} />واجهة الطالب</button><button type="button" className="primary-small" onClick={() => window.print()}><Printer size={18} />طباعة</button></div>
      </header>
      <div className="teacher-warning no-print"><ShieldAlert size={18} /><span>حاجز واجهة فقط في تطبيق ثابت؛ لا تشفير ولا حماية خادم. المحاولات المعروضة محفوظة محلياً في هذا المتصفح.</span></div>
      <nav className="teacher-tabs no-print" aria-label="أقسام منطقة المعلم">
        {tabs.map((item) => <button type="button" key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{item.icon}{item.label}</button>)}
      </nav>

      <main className="teacher-main">
        {tab === "questions" && (
          <section className="teacher-questions print-section">
            <div className="teacher-section-heading"><div><span>المفتاح الداخلي الكامل</span><h1>الأسئلة والحلول ومعايير التصحيح</h1></div><span><Tex tex="10" /> أسئلة · <Tex tex="30" /> فرعاً · <Tex tex="100" /> علامة</span></div>
            {QUESTIONS.map((question) => (
              <details className="teacher-question" key={question.id} open>
                <summary><span><Tex tex={String(question.number)} /></span><strong>السؤال {question.number}</strong><em>{question.source.lesson}</em><ChevronDown size={20} /></summary>
                <div className="teacher-question-body">
                  <div className="teacher-source-grid">
                    <div><span>الوحدة</span><strong>{question.source.unit}</strong></div>
                    <div><span>الدرس والصفحات</span><strong>{question.source.lesson} · ص {question.source.pages}</strong></div>
                    <div><span>الملف المرجعي</span><strong dir="ltr">{question.source.file}</strong></div>
                  </div>
                  <div className="origin-note"><strong>توثيق الصياغة:</strong> {question.source.origin}<br /><strong>توثيق الرسم:</strong> {question.source.figureNote}</div>
                  <div className="teacher-context"><RichText parts={question.context} /></div>
                  {question.figure && <PhysicsFigure kind={question.figure} />}
                  {question.branches.map((branch) => (
                    <article className="teacher-branch" key={branch.id}>
                      <div className="teacher-branch-head"><span className="branch-label">{branch.label}</span><strong><Tex tex={formatMarks(branch.marks)} /> علامات</strong><span>{branch.key.topic}</span></div>
                      <div className="teacher-prompt"><RichText parts={branch.prompt} /></div>
                      {branch.options && <div className="teacher-options">{branch.options.map((option) => <span key={option.id}><b dir="ltr">{option.id}</b><OptionContent option={option} /></span>)}</div>}
                      {branch.blanks && (
                        <div className="teacher-cloze-options">
                          {branch.blanks.map((blank, index) => <div key={blank.id}><strong>خيارات الفراغ {index + 1}:</strong> {blank.options.map((option) => <span key={option.id}><OptionContent option={option} /></span>)}</div>)}
                        </div>
                      )}
                      <div className="teacher-final"><span>الإجابة النهائية</span><div><RichText parts={branch.key.final} /></div></div>
                      <div className="teacher-solution-grid">
                        <div><h4>خطوات الحل</h4><ol>{branch.key.steps.map((step, index) => <li key={index}><RichText parts={step} /></li>)}</ol><h4>القوانين والمبادئ</h4>{branch.key.laws.map((law) => <Tex key={law} tex={law} block />)}</div>
                        <div><h4>معايير العلامات الجزئية</h4><ul className="rubric-list">{branch.key.rubric.map((line) => <li key={line.item}><span>{line.item}</span><b><Tex tex={formatMarks(line.marks)} /></b></li>)}</ul><h4>الإجابات البديلة المقبولة</h4><ul>{branch.key.alternatives.map((item) => <li key={item}>{item}</li>)}</ul></div>
                      </div>
                      <div className="common-errors"><strong>الأخطاء الشائعة:</strong><ul>{branch.key.commonErrors.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    </article>
                  ))}
                </div>
              </details>
            ))}
          </section>
        )}

        {tab === "attempts" && (
          <section className="teacher-attempts print-section">
            <div className="teacher-section-heading"><div><span>سجل هذا المتصفح</span><h1>محاولات الطلاب ونتائجهم</h1></div><span><Tex tex={String(attempts.length)} /> محاولة</span></div>
            {attempts.length === 0 ? (
              <div className="empty-attempts"><Users size={36} /><h2>لا توجد محاولات محفوظة</h2><p>عند تسليم الطالب للاختبار على هذا الجهاز ستظهر محاولته هنا مع جميع الإجابات والعلامات.</p></div>
            ) : attempts.map((attempt, index) => (
              <details className="attempt-card" key={attempt.id}>
                <summary><span className="attempt-index"><Tex tex={String(index + 1)} /></span><div><strong>{attempt.studentName}</strong><span>{attempt.grade.correct} صحيحة · {attempt.grade.wrong} خاطئة أو جزئية · {attempt.grade.unanswered} غير مجابة</span></div><b><Tex tex={`${formatMarks(attempt.grade.score)} / 100`} /></b><ChevronDown size={20} /></summary>
                <div className="attempt-body">
                  <div className="attempt-actions no-print"><button type="button" className="secondary-button" onClick={() => downloadAttemptReport(attempt)}><Download size={17} />تنزيل تقرير الطالب</button></div>
                  {QUESTIONS.map((question) => {
                    const qGrade = attempt.grade.questions.find((item) => item.questionId === question.id)!;
                    return (
                      <div className="attempt-question" key={question.id}>
                        <h3>السؤال {question.number}<span><Tex tex={`${formatMarks(qGrade.earned)} / 10`} /></span></h3>
                        {question.branches.map((branch) => {
                          const grade = getBranchGrade(attempt.grade, branch.id)!;
                          return <div className="attempt-branch" key={branch.id}><span className="branch-label">{branch.label}</span><div><StudentAnswerView branch={branch} value={attempt.answers[branch.id]} /></div><b><Tex tex={`${formatMarks(grade.earned)} / ${formatMarks(branch.marks)}`} /></b></div>;
                        })}
                      </div>
                    );
                  })}
                </div>
              </details>
            ))}
          </section>
        )}

        {tab === "sources" && (
          <section className="teacher-sources print-section">
            <div className="teacher-section-heading"><div><span>المستودع المعتمد حصراً</span><h1>مراجع المحتوى والتمارين</h1></div></div>
            <p className="source-intro">رُوجعت ملفات الدروس الأربعة ومراجع صفحاتها وبنك الاختبارات المنشور في المستودع. استُخدم ملف الدرس الثالث التفصيلي مباشرة رغم غيابه من بعض الفهارس المختصرة.</p>
            <div className="reference-list">
              {REPOSITORY_REFERENCES.map((reference) => (
                <article key={reference.file}><BookMarked size={23} /><div><h2>{reference.title}</h2><p>{reference.use}</p><code dir="ltr">{reference.file}</code><span>المرجع: {reference.pages}</span><a href={reference.url} target="_blank" rel="noreferrer">فتح المصدر في GitHub</a></div></article>
              ))}
            </div>
            <div className="source-policy"><h2>سياسة التوثيق</h2><ul><li>المفاهيم والقوانين والوحدات: من ملفات الدروس ومصادر صفحات الكتاب المذكورة.</li><li>جميع سياقات هذا الاختبار وقيمه العددية: مسائل تقييمية جديدة، وليست منقولة أو منسوبة إلى الكتاب.</li><li>جميع رسوم الاختبار: SVG تعليمي جديد أُنشئ للمنصة، وليس صوراً منقولة من الكتاب.</li><li>لم يُدرج موضوع الآلات البسيطة ولا أي درس خارج النطاق المحدد.</li></ul></div>
          </section>
        )}

        {tab === "audit" && (
          <section className="teacher-audit print-section">
            <div className="teacher-section-heading"><div><span>فحص برمجي منفّذ على البيانات الحالية</span><h1>اختبارات بنية المحتوى والحسابات</h1></div><span className={allAuditsOk ? "audit-ok" : "audit-fail"}>{allAuditsOk ? "جميع الفحوص ناجحة" : "يوجد خلل يحتاج إلى إصلاح"}</span></div>
            <div className="audit-grid">
              {[...audit.checks, ...gradingAudit].map((check) => <article key={check.label} className={check.ok ? "ok" : "fail"}>{check.ok ? <CheckCircle2 /> : <XCircle />}<div><h2>{check.label}</h2><p>{check.detail}</p></div><span>{check.ok ? <Check size={18} /> : <XCircle size={18} />}</span></article>)}
            </div>
            <div className="audit-limit"><ShieldAlert size={22} /><div><h2>حدود هذا الفحص</h2><p>هذه نتائج فحص البرنامج الفعلي لبيانات الاختبار والحسابات. لا يدّعي هذا القسم إجراء اختبار أجهزة خارجي أو التقاط صور شاشة؛ اختبارات العرض على الأجهزة تحتاج إلى تشغيل المتصفح ومراجعتها فعلياً.</p></div></div>
          </section>
        )}
      </main>
    </div>
  );
}
