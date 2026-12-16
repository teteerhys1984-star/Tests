import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BookMarked, Check, CheckCircle2, ClipboardCheck, ExternalLink, FileText, KeyRound, LockKeyhole, LogOut, Printer, ShieldAlert, Trash2, UsersRound, XCircle } from "lucide-react";
import { ALL_PARTS, QUESTIONS, REPOSITORY_URL, TOTAL_MARKS } from "../data/questions";
import { getAuditSummary } from "../data/audit";
import { clearAttempts, loadAttempts } from "../lib/storage";
import { choiceToPlain, getChoice } from "../lib/quiz";
import type { Choice, QuizPart, StudentAttempt } from "../types";
import { STORAGE_KEYS, TEACHER_PASSWORD } from "../config";
import { EXAM_TITLE } from "./Chrome";
import { RichText, ScientificDiagram, Tex } from "./Scientific";

const ACCESS_KEY = STORAGE_KEYS.teacherSession;
type TeacherTab = "bank" | "sources" | "attempts" | "audit";

function readAccess(): boolean {
  try { return sessionStorage.getItem(ACCESS_KEY) === "granted"; } catch { return false; }
}

function TeacherChoice({ choice }: { choice: Choice }) {
  return <span className="teacher-choice-content">{choice.tex && <Tex tex={choice.tex} />}{choice.text && <RichText text={choice.text} />}</span>;
}

function TeacherPart({ part, index }: { part: QuizPart; index: number }) {
  const fileUrl = `${REPOSITORY_URL}/blob/main/${part.source.file}`;
  return (
    <section className="teacher-part">
      <div className="teacher-part__meta">
        <span className="part-index">{index + 1}</span>
        <span>{part.id}</span>
        <span>{part.difficulty}</span>
        <strong>{part.points} علامات</strong>
      </div>
      <p className="teacher-part__prompt"><RichText text={part.prompt} /></p>
      {part.diagram && <ScientificDiagram spec={part.diagram} />}
      <div className="teacher-options">
        {part.choices.map((choice) => (
          <div className={`teacher-option ${choice.id === part.correct ? "teacher-option--correct" : ""}`} key={choice.id}>
            <span className="option-letter" dir="ltr">{choice.id}</span>
            <TeacherChoice choice={choice} />
            {choice.id === part.correct && <span className="key-chip"><Check size={14} /> الإجابة الصحيحة</span>}
          </div>
        ))}
      </div>
      <div className="teacher-explanation"><strong>التفسير وسبب صحة الخيار {part.correct}</strong><p>{part.explanation}</p></div>
      <div className="teacher-distractors">
        <strong>تحليل الخيارات المشتتة</strong>
        {part.choices.filter((choice) => choice.id !== part.correct).map((choice) => (
          <div key={choice.id}><b dir="ltr">{choice.id}</b><span><TeacherChoice choice={choice} /></span><p>{part.distractorReasons[choice.id]}</p></div>
        ))}
      </div>
      <div className="source-record">
        <div><span>الوحدة</span><strong>{part.source.unit}</strong></div>
        <div><span>الدرس</span><strong>{part.source.lessonTitle}</strong></div>
        <div><span>الصفحة / القسم</span><strong>{part.source.pages} — {part.source.section}</strong></div>
        <div><span>المهارة المقاسة</span><strong>{part.source.skill}</strong></div>
        <div className="source-record__wide"><span>ملف المصدر</span><a href={fileUrl} target="_blank" rel="noreferrer" dir="ltr">{part.source.file} <ExternalLink size={13} /></a></div>
        <div className="source-record__wide"><span>أصالة المعلومة والصياغة</span><p>{part.source.basis} السؤال نفسه صياغة تقييمية جديدة، وليس نصاً منقولاً من الكتاب.</p></div>
        {part.diagramAttribution && <div className="source-record__wide"><span>توثيق الرسم</span><p>{part.diagramAttribution}</p></div>}
      </div>
    </section>
  );
}

function AttemptDetails({ attempt }: { attempt: StudentAttempt }) {
  return (
    <details className="attempt-card">
      <summary>
        <span className="attempt-id" dir="ltr">#{String(attempt.id).padStart(3, "0")}</span>
        <strong>{attempt.studentName}</strong>
        <span>{attempt.score} / {attempt.max ?? 100}{attempt.gradeLabel ? ` · ${attempt.gradeLabel}` : ""}</span>
        <span className="attempt-mini-counts">صحيحة {attempt.correct} · خاطئة {attempt.wrong} · غير مجابة {attempt.unanswered}{attempt.attemptId ? ` · ID: ${attempt.attemptId.slice(0, 8)}` : ""}</span>
      </summary>
      <div className="attempt-answers">
        {ALL_PARTS.map((part) => {
          const answer = attempt.answers[part.id];
          const correct = answer === part.correct;
          return (
            <div key={part.id} className={!answer ? "is-empty" : correct ? "is-correct" : "is-wrong"}>
              <span dir="ltr">{part.id}</span>
              <span>الطالب: <b dir="ltr">{answer ?? "—"}</b></span>
              <span>الصحيح: <b dir="ltr">{part.correct}</b></span>
              <span>{answer ? choiceToPlain(getChoice(part, answer)!) : "غير مجاب"}</span>
            </div>
          );
        })}
      </div>
    </details>
  );
}

export default function Teacher({ onExit }: { onExit: () => void }) {
  const [authenticated, setAuthenticated] = useState(readAccess);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<TeacherTab>("bank");
  const [attempts, setAttempts] = useState<StudentAttempt[]>(loadAttempts);
  const [storageProbe, setStorageProbe] = useState<"idle" | "passed" | "failed">("idle");
  const reducedMotion = useReducedMotion();
  const audit = useMemo(() => getAuditSummary(), []);
  const lessonMarks = ([1, 2, 3] as const).map((lesson) => ALL_PARTS.filter((part) => part.source.lesson === lesson).reduce((sum, part) => sum + part.points, 0));

  const login = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === TEACHER_PASSWORD) {
      try { sessionStorage.setItem(ACCESS_KEY, "granted"); } catch { /* UI gate still works for this render. */ }
      setAuthenticated(true);
      setError("");
      setPassword("");
    } else {
      setError("كلمة المرور غير صحيحة.");
    }
  };

  const logout = () => {
    try { sessionStorage.removeItem(ACCESS_KEY); } catch { /* No-op. */ }
    setAuthenticated(false);
  };

  const probeStorage = () => {
    try {
      const key = STORAGE_KEYS.probe;
      localStorage.setItem(key, "ok");
      const passed = localStorage.getItem(key) === "ok";
      localStorage.removeItem(key);
      setStorageProbe(passed ? "passed" : "failed");
    } catch {
      setStorageProbe("failed");
    }
  };

  if (!authenticated) {
    return (
      <main className="teacher-login" dir="rtl">
        <button type="button" className="teacher-back" onClick={onExit}><ArrowRight size={18} /> العودة إلى واجهة الطالب</button>
        <motion.section className="teacher-login__card" initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
          <span className="teacher-login__icon"><LockKeyhole size={30} /></span>
          <span className="section-eyebrow">مدخل مستقل</span>
          <h1>منطقة المعلم</h1>
          <p>أدخل كلمة المرور للوصول إلى مفتاح الإجابة والمصادر ومحاولات الطلاب.</p>
          <form onSubmit={login}>
            <label htmlFor="teacher-password">كلمة المرور</label>
            <div className="password-field"><KeyRound size={19} /><input id="teacher-password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} autoFocus dir="ltr" /></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="primary-action">دخول منطقة المعلم</button>
          </form>
          <div className="security-note"><ShieldAlert size={20} /><p>هذا مشروع ثابت بلا خادم. كلمة المرور <b dir="ltr">somer173</b> حاجز واجهة فقط لتنظيم الدخول، وليست حماية أمنية أو تشفيراً؛ يمكن لمن يفحص الشيفرة المنشورة قراءة البيانات.</p></div>
        </motion.section>
      </main>
    );
  }

  const tabs: { id: TeacherTab; label: string; icon: React.ReactNode }[] = [
    { id: "bank", label: "الأسئلة والمفتاح", icon: <BookMarked size={18} /> },
    { id: "sources", label: "العلامات والمصادر", icon: <FileText size={18} /> },
    { id: "attempts", label: `محاولات الطلاب (${attempts.length})`, icon: <UsersRound size={18} /> },
    { id: "audit", label: "اختبارات القبول", icon: <ClipboardCheck size={18} /> },
  ];

  return (
    <div className="teacher-shell" dir="rtl">
      <header className="teacher-header">
        <div><span className="teacher-header__badge"><LockKeyhole size={18} /> منطقة المعلم</span><h1>{EXAM_TITLE}</h1></div>
        <div className="teacher-header__actions">
          <button type="button" onClick={() => window.print()}><Printer size={18} /> طباعة</button>
          <button type="button" onClick={onExit}><ArrowRight size={18} /> واجهة الطالب</button>
          <button type="button" onClick={logout}><LogOut size={18} /> خروج</button>
        </div>
      </header>
      <div className="teacher-security-strip"><ShieldAlert size={17} /><span>حاجز واجهة فقط في مشروع ثابت؛ ليس مصادقة خادم أو تشفيراً. بيانات المحاولات محفوظة محلياً في هذا المتصفح فقط.</span></div>
      <nav className="teacher-tabs" aria-label="أقسام منطقة المعلم">
        {tabs.map((item) => <button key={item.id} type="button" className={tab === item.id ? "is-active" : ""} onClick={() => { setTab(item.id); if (item.id === "attempts") setAttempts(loadAttempts()); }}>{item.icon}<span>{item.label}</span></button>)}
      </nav>

      <main className="teacher-content">
        <section className="teacher-panel" hidden={tab !== "bank"}>
          <div className="teacher-section-intro"><span className="section-eyebrow">المفتاح الداخلي الكامل</span><h2>12 سؤالاً رئيسياً · 36 فرعاً · 100 علامة</h2><p>الصياغات كلها تقييمية جديدة. تظهر هنا الإجابة والتفسير وسبب خطأ كل مشتت والمصدر والعلامة؛ ولا تظهر هذه البيانات في واجهة الطالب قبل التسليم.</p></div>
          {QUESTIONS.map((question) => (
            <article className="teacher-question" key={question.id}>
              <header><span dir="ltr">{String(question.order).padStart(2, "0")}</span><div><strong>السؤال {question.order}</strong><small>{question.parts[0].source.lessonTitle}</small></div><b>{question.totalPoints} علامات</b></header>
              {question.parts.map((part, index) => <TeacherPart key={part.id} part={part} index={index} />)}
            </article>
          ))}
        </section>

        <section className="teacher-panel" hidden={tab !== "sources"}>
          <div className="teacher-section-intro"><span className="section-eyebrow">التوزيع والتوثيق</span><h2>العلامات ومصادر الفروع</h2><p>مجموع العلامات {TOTAL_MARKS}. التوزيع المتوازن: 28 فرعاً × 3 علامات، و8 فروع × علامتين.</p></div>
          <div className="marks-overview">
            {lessonMarks.map((marks, index) => <div key={index}><span>الدرس {index + 1}</span><strong>{marks}</strong><small>4 أسئلة · 12 فرعاً</small></div>)}
            <div className="marks-overview__total"><span>المجموع</span><strong>{TOTAL_MARKS}</strong><small>12 سؤالاً · 36 فرعاً</small></div>
          </div>
          <div className="provenance-grid">
            <article><BookMarked size={21} /><h3>معلومات الكتاب الأصلية</h3><p>القوانين والقيم والرموز والتكافؤات والجذور والنماذج مأخوذة من ملفات الدروس والكتاب والأنشطة والاختبارات وسجلات المصدر المحددة لكل فرع.</p></article>
            <article><FileText size={21} /><h3>أسئلة تقييمية جديدة</h3><p>المواقف والمقارنات والأخطاء المطلوب اكتشافها وصياغة جميع الفروع جديدة للتقييم. خانة «أساس المعلومة» تفصل ما هو أصلي عمّا هو توليف تعليمي.</p></article>
            <article><ClipboardCheck size={21} /><h3>رسوم معاد بناؤها</h3><p>النماذج الظاهرة SVG حتمية وليست صور الكتاب. يوثّق كل رسم عدد إلكتروناته وغرضه، ولا يُنسب شكل جديد إلى الأصل المطبوع.</p></article>
          </div>
          <div className="source-table-wrap">
            <table className="source-table">
              <thead><tr><th>الفرع</th><th>العلامة</th><th>الدرس</th><th>الصفحات</th><th>المهارة</th><th>الملف</th></tr></thead>
              <tbody>{ALL_PARTS.map((part) => <tr key={part.id}><td dir="ltr">{part.id}</td><td>{part.points}</td><td>{part.source.lesson}</td><td>{part.source.pages}</td><td>{part.source.skill}</td><td dir="ltr">{part.source.file}</td></tr>)}</tbody>
            </table>
          </div>
          <a className="repository-link" href={REPOSITORY_URL} target="_blank" rel="noreferrer">فتح المستودع المرجعي <ExternalLink size={17} /></a>
        </section>

        <section className="teacher-panel" hidden={tab !== "attempts"}>
          <div className="teacher-section-intro attempts-heading"><div><span className="section-eyebrow">السجل المحلي</span><h2>محاولات الطلاب ونتائجهم</h2><p>تُضاف المحاولة عند التسليم على هذا الجهاز. لا يوجد خادم أو مزامنة بين الأجهزة.</p></div>{attempts.length > 0 && <button type="button" className="danger-action" onClick={() => { clearAttempts(); setAttempts([]); }}><Trash2 size={17} /> مسح السجل المحلي</button>}</div>
          {attempts.length === 0 ? <div className="empty-state"><UsersRound size={32} /><h3>لا توجد محاولات محفوظة</h3><p>ستظهر هنا نتيجة كل طالب بعد تسليم الاختبار من هذا المتصفح.</p></div> : <div className="attempts-list">{[...attempts].reverse().map((attempt) => <AttemptDetails key={attempt.id} attempt={attempt} />)}</div>}
        </section>

        <section className="teacher-panel" hidden={tab !== "audit"}>
          <div className="teacher-section-intro"><span className="section-eyebrow">تحقق برمجي فعلي من البيانات الحية</span><h2>اختبارات القبول وضمان الجودة</h2><p>نتيجة الفحص الحالي: {audit.passed} ناجحاً، {audit.failed} فاشلاً. تُحسب هذه النتائج من بنك الأسئلة نفسه عند فتح المنطقة.</p></div>
          <div className="audit-summary"><strong dir="ltr">{audit.passed} / {audit.checks.length}</strong><span>فحوص بنيوية وعلمية قابلة للحساب ناجحة</span></div>
          <div className="audit-grid">
            {audit.checks.map((item) => <article key={item.id} className={item.passed ? "audit-check audit-check--passed" : "audit-check audit-check--failed"}>{item.passed ? <CheckCircle2 size={21} /> : <XCircle size={21} />}<div><h3>{item.label}</h3><p>{item.details}</p></div></article>)}
          </div>
          <div className="manual-verification">
            <h3>التحقق الوظيفي والبصري</h3>
            <p>الحفظ والاستعادة والتسليم المباشر والتقرير والتنقل منفذة في مسار التطبيق الفعلي. الفحص أعلاه يختبر البيانات وKaTeX آلياً، أما تفرّد الإجابة الصحيحة علمياً بين المشتتات فرُوجع عند تأليف كل فرع، وتظهر أسباب الاستبعاد أعلاه.</p>
            <div className="storage-probe"><button type="button" className="secondary-action" onClick={probeStorage}>اختبار الكتابة والقراءة في localStorage</button>{storageProbe !== "idle" && <span className={storageProbe === "passed" ? "probe-passed" : "probe-failed"}>{storageProbe === "passed" ? "نجحت الكتابة والقراءة والحذف التجريبي." : "المتصفح يمنع التخزين المحلي؛ سيبقى الاختبار صالحاً لكن الاستعادة غير متاحة."}</span>}</div>
            <div className="security-note"><ShieldAlert size={19} /><p>لم تُلتقط أو تُراجع لقطات شاشة حقيقية على الهاتف والحاسوب ضمن بيئة البناء الحالية لعدم توفر متصفح آلي لها، كما لم يُتحقق من وصول سجل حقيقي إلى Google Sheets (اختُبر العقد بـ Mock Fetch فقط).</p></div>
          </div>
        </section>
      </main>
    </div>
  );
}
