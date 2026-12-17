import { ProofLine } from "./ProofLine";
import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, BookOpenCheck, LockKeyhole, Printer } from "lucide-react";
import { GeometryBoard } from "./GeometryBoard";
import { MathText, MathValue } from "./MathText";
import { gradeAttempt } from "../lib/grading";
import { questionSources, unitTitle } from "../lib/sources";
import { readActiveAttempt, readSubmissionHistory } from "../lib/storage";
import type { ExamData, ExamPart, ExamQuestion, PartAnswer } from "../lib/exam-types";

interface TeacherLoginProps {
  onBack: () => void;
  onUnlock: () => void;
}

export function TeacherLogin({ onBack, onUnlock }: TeacherLoginProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password === "somer173") {
      setError("");
      onUnlock();
      return;
    }
    setError("كلمة المرور غير صحيحة.");
  };

  return (
    <main className="teacher-login-screen" dir="rtl">
      <button className="text-button teacher-back" type="button" onClick={onBack}><ArrowLeft size={16} /> العودة</button>
      <div className="teacher-login-content rise-in">
        <div className="teacher-login-icon"><LockKeyhole size={24} /></div>
        <p className="section-overline">مدخل مستقل</p>
        <h1>منطقة المعلم</h1>
        <p>تتضمن مفاتيح التصحيح ومصادر الدروس وسجل المحاولات المحفوظ على هذا الجهاز.</p>
        <form className="teacher-login-form" onSubmit={submit}>
          <label htmlFor="teacher-password">كلمة المرور</label>
          <input
            id="teacher-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && <p className="form-error" role="alert"><MathText>{error}</MathText></p>}
          <button className="primary-button" type="submit">دخول</button>
        </form>
      </div>
    </main>
  );
}

function SourceList({ question }: { question: ExamQuestion }) {
  const sources = questionSources(question);
  return (
    <div className="teacher-sources">
      <p className="source-note">الأسئلة أصلية لهذا الاختبار. يحدد المرجع الدرس والمهارة، ولا تُنسب صياغة المسألة أو قيمها أو رسمها إلى الكتاب.</p>
      <ul>
        {sources.map((source) => (
          <li key={source.id}>
            <div className="source-lesson-title">
              <strong>{unitTitle(source.unitId)} • الدرس {source.id}: {source.title}</strong>
              <span>الصفحات <bdi dir="ltr">{source.pageRange}</bdi></span>
            </div>
            <div className="source-file-links">
              <a dir="ltr" href={`https://github.com/calesteer-create/Math_7th_Grade/blob/main/${source.lessonFile}`} target="_blank" rel="noreferrer">{source.lessonFile}</a>
              <a dir="ltr" href={`https://github.com/calesteer-create/Math_7th_Grade/blob/main/src/content/${source.practiceRef}`} target="_blank" rel="noreferrer">src/content/{source.practiceRef}</a>
              <a dir="ltr" href={`https://github.com/calesteer-create/Math_7th_Grade/blob/main/src/content/${source.assessmentRef}`} target="_blank" rel="noreferrer">src/content/{source.assessmentRef}</a>
              {source.figureFiles.map((path) => <a dir="ltr" key={path} href={`https://github.com/calesteer-create/Math_7th_Grade/blob/main/${path}`} target="_blank" rel="noreferrer">{path}</a>)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TextOrMath({ value }: { value: string }) {
  return /[\u0600-\u06FF]/.test(value)
    ? <MathText>{value}</MathText>
    : <MathValue value={value.replace(/\\\(|\\\)/g, "")} />;
}

function TeacherPart({ part }: { part: ExamPart }) {
  return (
    <div className="teacher-part">
      <div className="teacher-part-head">
        <span className="teacher-part-label">{part.label}</span>
        <div><strong>{part.maxScore} علامات</strong><span>{part.mode === "math" ? "محرر رياضي" : part.mode === "proof" ? "فراغات منظمة" : part.mode === "diagram" ? "أداة رسم" : "اختيار"}</span></div>
      </div>
      <p className="teacher-prompt"><MathText>{part.prompt}</MathText></p>
      <div className="teacher-skill-line"><span>المهارة المستهدفة</span><p><MathText>{part.skill}</MathText></p></div>

      {part.mode === "choice" && (
        <div className="teacher-choice-key">
          <span className="teacher-overline">مفتاح الاختيار</span>
          {(part.options ?? []).map((option) => (
            <div key={option.id} className={option.id === part.correctChoice ? "teacher-option correct-option" : "teacher-option"}>
              <span>{option.id === part.correctChoice ? "الإجابة" : "بديل"}</span>
              <MathText>{option.text}</MathText>
            </div>
          ))}
        </div>
      )}

      {part.mode !== "choice" && (
        <div className="teacher-model-answer">
          <span className="teacher-overline">الحل النموذجي</span>
          <div><TextOrMath value={part.modelAnswer} /></div>
        </div>
      )}

      {part.mode === "math" && part.accepted?.length ? (
        <div className="teacher-accepted">
          <span className="teacher-overline">الصيغ المقبولة</span>
          <div>{part.accepted.map((answer) => <span key={answer}><TextOrMath value={answer} /></span>)}</div>
        </div>
      ) : null}

      {part.mode === "proof" && part.proofSlots?.length ? (
        <div className="teacher-proof-key">
          <span className="teacher-overline">نموذج الفراغات وقبول الصياغات</span>
          {part.proofSlots.map((slot) => (
            <div className="teacher-proof-row" key={slot.id}>
              <p><ProofLine slot={slot}><strong dir="auto">{slot.answer}</strong></ProofLine></p>
              <span>{slot.marks} علامة</span>
              <small>بدائل: <MathText>{slot.accepted.map(v => v.startsWith("\\") ? `\\(${v}\\)` : v).join("، ")}</MathText></small>
            </div>
          ))}
        </div>
      ) : null}

      {part.mode === "diagram" && part.diagram && (
        <div className="teacher-diagram-key">
          <span className="teacher-overline">الرسم الأساسي والإجابة المتوقعة</span>
          <GeometryBoard config={part.diagram} readOnly showExpected caption="الإجابة المتوقعة على رسم مضبوط الإحداثيات." />
          <p><strong>معيار الرسم:</strong> <MathText>{part.diagram.evaluation}</MathText></p>
          <p><strong>مرجع الرسم:</strong> {part.diagram.sourceDrawing}</p>
        </div>
      )}

      <div className="teacher-solution">
        <span className="teacher-overline">خطوات الحل والتفسير</span>
        <ol>{part.solution.map((step, index) => <li key={`${index}-${step}`}><MathText>{step}</MathText></li>)}</ol>
      </div>

      <div className="teacher-rubric">
        <span className="teacher-overline">معايير العلامة الجزئية</span>
        <ul>{part.rubric.map((criterion, index) => <li key={`${index}-${criterion.criterion}`}>
          <MathText>{criterion.criterion}</MathText><strong>{criterion.marks} {criterion.marks === 1 ? "علامة" : "علامات"}</strong>
        </li>)}</ul>
      </div>
      {part.alternatives?.length ? (
        <div className="teacher-alternatives"><span className="teacher-overline">طرق أو صيغ بديلة مقبولة</span><ul>{part.alternatives.map((item) => <li key={item}><MathText>{item}</MathText></li>)}</ul></div>
      ) : null}
      {part.commonErrors?.length ? (
        <div className="teacher-errors"><span className="teacher-overline">أخطاء شائعة</span><ul>{part.commonErrors.map((item) => <li key={item}><MathText>{item}</MathText></li>)}</ul></div>
      ) : null}
    </div>
  );
}

function TeacherKey({ questions }: { questions: ExamQuestion[] }) {
  return (
    <section className="teacher-question-list" aria-label="بنك الأسئلة ومفتاح الإجابة">
      {questions.map((question, index) => {
        const maximum = question.parts.reduce((total, part) => total + part.maxScore, 0);
        return (
          <details className="teacher-question" key={question.id}>
            <summary>
              <span>السؤال {String(index + 1).padStart(2, "0")}</span>
              <span>{unitTitle(question.unitId)}</span>
              <strong>{maximum} علامات • 3 فروع</strong>
            </summary>
            <div className="teacher-question-body">
              <p className="teacher-context"><MathText>{question.context}</MathText></p>
              <SourceList question={question} />
              {question.parts.map((part) => <TeacherPart key={part.id} part={part} />)}
            </div>
          </details>
        );
      })}
    </section>
  );
}

function responseDescription(part: ExamPart, answer?: PartAnswer) {
  if (!answer) return <p className="no-student-answer">لا توجد إجابة مسجلة.</p>;
  if (part.mode === "choice") {
    const choice = part.options?.find((option) => option.id === answer.choice);
    return <p>{choice ? <MathText>{choice.text}</MathText> : "لم تحدد اختياراً."}</p>;
  }
  if (part.mode === "math") {
    return (
      <div className="attempt-math-lines">
        {(answer.steps ?? []).filter((step) => step.trim()).map((step, index) => <p key={`${index}-${step}`}>الخطوة {index + 1}: <MathValue value={step} /></p>)}
        {answer.final?.trim() && <p>النتيجة النهائية: <MathValue value={answer.final} /></p>}
        {!answer.final?.trim() && !(answer.steps ?? []).some((step) => step.trim()) && <span>لم تسجل إجابة.</span>}
      </div>
    );
  }
  if (part.mode === "proof") {
    return <div className="attempt-proof-lines">{(part.proofSlots ?? []).map((slot) => <p key={slot.id}><ProofLine slot={slot}> <span dir="auto">{answer.proof?.[slot.id] || "(فارغ)"}</span> </ProofLine></p>)}</div>;
  }
  if (part.mode === "diagram" && part.diagram) {
    return <GeometryBoard config={part.diagram} value={answer.drawing ?? []} readOnly caption="العناصر التي أضيفت إلى الرسم." />;
  }
  return <p className="no-student-answer">لا توجد إجابة مسجلة.</p>;
}

function TeacherAttempts({ questions }: { questions: ExamQuestion[] }) {
  const attempts = useMemo(() => {
    const history = readSubmissionHistory();
    const active = readActiveAttempt();
    const candidates = active && !active.submitted ? [active, ...history] : history;
    return [...new Map(candidates.map((attempt) => [attempt.id, attempt])).values()];
  }, []);

  if (!attempts.length) {
    return <div className="empty-attempts"><BookOpenCheck size={24} /><p>لا توجد محاولات محفوظة على هذا الجهاز حتى الآن.</p></div>;
  }

  return (
    <section className="teacher-attempts-list" aria-label="محاولات الطالبات">
      <p className="local-storage-note">هذا السجل محلي على الجهاز والمتصفح الحالي فقط، ولا يتزامن مع أجهزة أخرى.</p>
      {attempts.map((attempt, index) => {
        const summary = attempt.result ?? gradeAttempt(questions, attempt);
        return (
          <details className="teacher-attempt" key={attempt.id}>
            <summary>
              <span className="teacher-attempt-index">{String(index + 1).padStart(2, "0")}</span>
              <strong>{attempt.studentName}</strong>
              <span className={attempt.submitted ? "attempt-submitted" : "attempt-pending"}>{attempt.submitted ? "مسلّم" : "غير مسلّم"}</span>
              <b dir="ltr">{summary.score} / {summary.maximum}</b>
            </summary>
            <div className="attempt-summary-line">
              <span>الصحيحة: {summary.correct}</span><span>الجزئية: {summary.partial}</span><span>غير الصحيحة: {summary.incorrect}</span><span>غير المجابة: {summary.unanswered}</span>
            </div>
            {questions.map((question, questionIndex) => (
              <details className="attempt-question" key={`${attempt.id}-${question.id}`}>
                <summary>السؤال {String(questionIndex + 1).padStart(2, "0")}</summary>
                {question.parts.map((part) => {
                  const mark = summary.marks.find((item) => item.partId === part.id);
                  return (
                    <div className="attempt-part" key={part.id}>
                      <div className="attempt-part-title"><span>{part.label}</span><strong dir="ltr">{mark?.earned ?? 0} / {part.maxScore}</strong></div>
                      <p><MathText>{part.prompt}</MathText></p>
                      <div className="attempt-response"><span>الإجابة المسجلة</span>{responseDescription(part, attempt.answers[part.id])}</div>
                      <div className="attempt-model"><span>الإجابة المتوقعة</span><p><TextOrMath value={part.modelAnswer} /></p></div>
                      {part.mode === "diagram" && part.diagram && (
                        <div className="attempt-model-drawing"><span>الرسم المتوقع</span><GeometryBoard config={part.diagram} readOnly showExpected caption="العلاقات المتوقعة على الرسم." /></div>
                      )}
                      <ol className="attempt-solution">{part.solution.map((step, stepIndex) => <li key={`${stepIndex}-${step}`}><MathText>{step}</MathText></li>)}</ol>
                    </div>
                  );
                })}
              </details>
            ))}
          </details>
        );
      })}
    </section>
  );
}

interface TeacherPanelProps {
  exam: ExamData;
  onExit: () => void;
}

export function TeacherPanel({ exam, onExit }: TeacherPanelProps) {
  const [tab, setTab] = useState<"key" | "attempts">("key");

  return (
    <div className="teacher-panel-screen" dir="rtl">
      <header className="teacher-panel-header">
        <div>
          <p className="section-overline">منطقة المعلم</p>
          <h1>مفتاح الاختبار</h1>
          <p>الأسئلة أصلية، والمراجع موثقة بحسب الدرس والملف والصفحة.</p>
        </div>
        <div className="teacher-panel-actions">
          <button type="button" className="secondary-button" onClick={() => window.print()}><Printer size={16} /> طباعة</button>
          <button type="button" className="text-button" onClick={onExit}><ArrowLeft size={16} /> خروج</button>
        </div>
      </header>

      <div className="teacher-tabs" role="tablist" aria-label="محتوى منطقة المعلم">
        <button type="button" role="tab" aria-selected={tab === "key"} className={tab === "key" ? "active" : ""} onClick={() => setTab("key")}>الأسئلة ومفتاح الإجابة</button>
        <button type="button" role="tab" aria-selected={tab === "attempts"} className={tab === "attempts" ? "active" : ""} onClick={() => setTab("attempts")}>محاولات الطالبات</button>
      </div>

      <main className="teacher-panel-main">
        {tab === "key" ? <TeacherKey questions={exam.questions} /> : <TeacherAttempts questions={exam.questions} />}
      </main>
      <footer className="teacher-panel-footer">تعرض هذه اللوحة المحاولات المحفوظة محلياً في هذا المتصفح. تُرسل النتائج أيضاً إلى جدول المعلم.</footer>
    </div>
  );
}