import {buildPayload,sendWithRetry} from "../lib/submit";
import { ProofLine } from "./ProofLine";
import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, ArrowLeft, Check, Printer, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { ContactFooter } from "./ContactFooter";
import { GeometryBoard } from "./GeometryBoard";
import { MathText, MathValue } from "./MathText";
import { createTxtReport } from "../lib/report";
import { gradePart, proofMatches } from "../lib/grading";
import type { ExamAttempt, ExamPart, ExamQuestion, GradeSummary, PartAnswer } from "../lib/exam-types";

interface ResultsScreenProps {
  attempt: ExamAttempt;
  questions: ExamQuestion[];
  summary: GradeSummary;
  onRestart: () => void;
  onTeacher: () => void;
  muted: boolean;
  onToggleSound: () => void;
}

function answerModel(part: ExamPart) {
  if ((part.mode === "math" || part.mode === "choice") && !/[\u0600-\u06FF]/.test(part.modelAnswer)) {
    const value = part.modelAnswer.replace(/\\\(|\\\)/g, "");
    return <MathValue value={value} />;
  }
  return <MathText>{part.modelAnswer}</MathText>;
}

export function StudentAnswer({ part, answer, review }: {review?:boolean} & { part: ExamPart; answer?: PartAnswer }) {
  if (!answer || !Object.keys(answer).length) return <p className="no-student-answer">لم تسجّل إجابة لهذا الفرع.</p>;
  if (part.mode === "choice") {
    const option = part.options?.find((item) => item.id === answer.choice);
    return <p className="student-answer-text">{option ? <MathText>{option.text}</MathText> : "لم تحدد اختياراً."}</p>;
  }
  if (part.mode === "math") {
    const steps = (answer.steps ?? []).filter((step) => step.trim());
    return (
      <div className="student-math-answer">
        {steps.length > 0 && (
          <div className="answer-work-list">
            {steps.map((step, index) => <p key={`${index}-${step}`}><span>الخطوة {index + 1}</span><MathValue value={step} /></p>)}
          </div>
        )}
        {answer.final?.trim() && (
          <p className="student-final-answer"><span>النتيجة النهائية</span><MathValue value={answer.final} /></p>
        )}
        {!steps.length && !answer.final?.trim() && <p className="no-student-answer">لم تسجّل إجابة لهذا الفرع.</p>}
      </div>
    );
  }
  if (part.mode === "proof") {
    return (
      <div className="proof-result-lines">
        {(part.proofSlots ?? []).map((slot) => (
          <p key={slot.id}>
            <ProofLine slot={slot}>
            <span className="proof-result-entry" dir="auto">{answer.proof?.[slot.id]?.trim() || "(فارغ)"}</span>
            </ProofLine>
          </p>
        ))}
      </div>
    );
  }
  if (part.mode === "diagram" && part.diagram) {
    return (
      <div className="result-drawing-pair">
        <div>
          <p className="drawing-result-label">رسم الطالبة</p>
          <GeometryBoard config={part.diagram} value={answer.drawing ?? []} readOnly caption="العناصر التي أضيفت إلى الرسم." />
        </div>
        {!review && <div>
          <p className="drawing-result-label">الإجابة المتوقعة</p>
          <GeometryBoard config={part.diagram} readOnly showExpected caption="رسم متوقع يحقق العلاقات المطلوبة." />
        </div>}
      </div>
    );
  }
  return <p className="no-student-answer">لم تسجّل إجابة لهذا الفرع.</p>;
}

function StatusLabel({ status }: { status: ReturnType<typeof gradePart>["status"] }) {
  const labels = {
    correct: "علامة كاملة",
    partial: "علامة جزئية",
    incorrect: "تحتاج مراجعة",
    unanswered: "غير مجاب",
  };
  return <span className={`result-status result-status-${status}`}>{labels[status]}</span>;
}

function PartResult({ part, answer, earned, max }: { part: ExamPart; answer?: PartAnswer; earned: number; max: number }) {
  const score = gradePart(part, answer);
  return (
    <article className="result-part">
      <div className="result-part-heading">
        <span className="result-part-label">{part.label}</span>
        <div className="result-part-meta">
          <StatusLabel status={score.status} />
          <strong dir="ltr">{earned} <span>/</span> {max}</strong>
        </div>
      </div>
      <p className="result-prompt"><MathText>{part.prompt}</MathText></p>

      <div className="result-answer-columns">
        <div className="result-answer-column">
          <span className="result-overline">إجابتك</span>
          <StudentAnswer part={part} answer={answer} />
        </div>
        <div className="result-answer-column model-answer-column">
          <span className="result-overline">الإجابة النموذجية</span>
          <div className="model-answer-text">{answerModel(part)}</div>
        </div>
      </div>

      <div className="solution-review">
        <h4>خطوات الحل والتفسير</h4>
        <ol>
          {part.solution.map((step, index) => <li key={`${index}-${step}`}><MathText>{step}</MathText></li>)}
        </ol>
      </div>

      <details className="rubric-review">
        <summary>تفصيل معايير العلامة</summary>
        {part.mode === "proof" && part.proofSlots?.length ? (
          <ul>
            {part.proofSlots.map((slot) => {
              const filled = answer?.proof?.[slot.id] ?? "";
              const slotEarned = proofMatches(filled,slot.accepted) ? slot.marks : 0;
              return <li key={slot.id}><ProofLine slot={slot}> <span dir="auto">{slot.answer}</span></ProofLine>: {slotEarned} من {slot.marks}</li>;
            })}
          </ul>
        ) : (
          <ul>{part.rubric.map((criterion, index) => <li key={`${index}-${criterion.criterion}`}>
            <MathText>{criterion.criterion}</MathText>
            <span>{criterion.marks} {criterion.marks === 1 ? "علامة" : "علامات"}</span>
          </li>)}</ul>
        )}
        {part.alternatives?.map((alternative) => <p className="accepted-alternative" key={alternative}><MathText>{alternative}</MathText></p>)}
        {part.mode === "diagram" && part.diagram && <p className="diagram-feedback-note"><MathText>{part.diagram.evaluation}</MathText></p>}
      </details>

      {part.commonErrors?.length ? (
        <details className="common-errors-review">
          <summary>ملاحظات للمراجعة</summary>
          <ul>{part.commonErrors.map((error) => <li key={error}><MathText>{error}</MathText></li>)}</ul>
        </details>
      ) : null}
    </article>
  );
}

export function ResultsScreen({ attempt, questions, summary, onRestart, onTeacher, muted, onToggleSound }: ResultsScreenProps) {
  const [delivery,setDelivery]=useState("");
  const [showAll, setShowAll] = useState(false);
  const lastUrl = useRef<string | null>(null);

  useEffect(() => () => {
    if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
  }, []);

  const downloadReport = () => {
    const content = createTxtReport(attempt, questions, summary);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
    lastUrl.current = url;
    const link = document.createElement("a");
    link.href = url;
    link.download = `math7-model-b-${attempt.id}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="results-screen" dir="rtl">
      <header className="results-header">
        <div className="exam-signature">
          <span className="mini-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 3 29 10.5v11L16 29 3 21.5v-11L16 3Z" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M9 22 16 9l7 13H9Z" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg></span>
          <div><strong>نتيجة الاختبار</strong><span>{attempt.studentName}</span></div>
        </div>
        <div className="exam-header-actions">
          <button className="sound-button quiet" type="button" onClick={onToggleSound} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}>
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            <span>{muted ? "الصوت مكتوم" : "الصوت يعمل"}</span>
          </button>
          <button className="teacher-entry-link" type="button" onClick={onTeacher}>منطقة المعلم</button>
        </div>
      </header>

      <main className="results-main">
        <button className="secondary-button" disabled={delivery==="جارٍ الإرسال"} onClick={async()=>{
          setDelivery("جارٍ الإرسال");
          setDelivery(await sendWithRetry(buildPayload(attempt)) ? "تم الإرسال" : "تعذر الإرسال");
        }}>إعادة إرسال النتيجة</button> <span role="status">{delivery}</span>
        <section className="score-overview">
          <div className="score-ring" aria-label={`العلامة ${summary.score} من ${summary.maximum}`}>
            <svg viewBox="0 0 160 160" aria-hidden="true">
              <circle cx="80" cy="80" r="69" className="score-ring-track" />
              <circle
                cx="80"
                cy="80"
                r="69"
                className="score-ring-value"
                strokeDasharray={`${(summary.score / summary.maximum) * 433.54} 433.54`}
                transform="rotate(-90 80 80)"
              />
            </svg>
            <div className="score-ring-copy">
              <strong>{summary.score}</strong>
              <span>من {summary.maximum}</span>
            </div>
          </div>
          <div className="score-copy">
            <p className="score-eyebrow">اكتملت المحاولة</p>
            <h1>{attempt.studentName}</h1>
            <p className="score-percentage">النسبة المئوية <strong dir="ltr">{summary.percentage}%</strong></p>
            <p className="score-note">راجعي خطوات الحل والعلاقات الهندسية في التفاصيل أدناه.</p>
          </div>
        </section>

        <section className="result-counts" aria-label="ملخص الإجابات">
          <div><strong>{summary.correct}</strong><span>صحيحة بالكامل</span></div>
          <div><strong>{summary.partial}</strong><span>علامة جزئية</span></div>
          <div><strong>{summary.incorrect}</strong><span>غير صحيحة</span></div>
          <div><strong>{summary.unanswered}</strong><span>غير مجابة</span></div>
        </section>

        <div className="results-actions">
          <button type="button" className="primary-button" onClick={downloadReport}>
            <ArrowDownToLine size={17} /> تنزيل تقرير TXT
          </button>
          <button type="button" className="secondary-button" onClick={() => window.print()}>
            <Printer size={16} /> طباعة النتائج
          </button>
          <button type="button" className="secondary-button" onClick={onRestart}>
            <RotateCcw size={16} /> محاولة جديدة
          </button>
        </div>

        <section className="result-detail-section">
          <div className="result-detail-heading">
            <div>
              <p className="section-overline">بعد التسليم</p>
              <h2>الإجابات والتصحيح</h2>
            </div>
            <button type="button" className="text-button" onClick={() => setShowAll((value) => !value)}>
              {showAll ? "طي التفاصيل" : "فتح جميع الأسئلة"}
            </button>
          </div>

          <div className="result-question-list">
            {questions.map((question, index) => {
              const earned = question.parts.reduce((total, part) => {
                return total + (summary.marks.find((mark) => mark.partId === part.id)?.earned ?? 0);
              }, 0);
              const maximum = question.parts.reduce((total, part) => total + part.maxScore, 0);
              return (
                <details className="result-question" key={question.id} open={showAll || index === 0}>
                  <summary>
                    <span className="result-question-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="result-question-context"><MathText>{question.context}</MathText></span>
                    <strong dir="ltr">{earned} <i>/</i> {maximum}</strong>
                  </summary>
                  <div className="result-question-body">
                    {question.parts.map((part) => (
                      <PartResult
                        key={part.id}
                        part={part}
                        answer={attempt.answers[part.id]}
                        earned={summary.marks.find((mark) => mark.partId === part.id)?.earned ?? 0}
                        max={part.maxScore}
                      />
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="results-footer-actions">
        <button className="text-button" type="button" onClick={onRestart}><ArrowLeft size={16} /> العودة للبداية</button>
        <span><Check size={15} /> حُفظت النتيجة على هذا الجهاز</span>
      </footer>
      <ContactFooter />
    </div>
  );
}