import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, CheckCircle2, Download, FileX2, Printer, RotateCcw, UserPlus, X, XCircle } from "lucide-react";
import { QUESTIONS } from "../data/questions";
import { downloadTextReport } from "../lib/report";
import { calculateScore, getChoice } from "../lib/quiz";
import type { AnswerMap, Choice, QuizPart } from "../types";
import { ContactBar, EXAM_TITLE, StudentHeader } from "./Chrome";
import { RichText, ScientificDiagram, Tex } from "./Scientific";

interface ResultsProps {
  studentName: string;
  answers: AnswerMap;
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  onRestart: () => void;
  onNewStudent: () => void;
}

type Filter = "all" | "wrong" | "unanswered";

function ResultChoice({ choice }: { choice: Choice }) {
  return (
    <span className="answer-value">
      {choice.tex && <Tex tex={choice.tex} />}
      {choice.text && <span><RichText text={choice.text} /></span>}
    </span>
  );
}

function PartResult({ part, partIndex, answer }: { part: QuizPart; partIndex: number; answer?: string }) {
  const correctChoice = getChoice(part, part.correct)!;
  const selectedChoice = getChoice(part, answer);
  const correct = answer === part.correct;
  const unanswered = !answer;
  return (
    <section className={`result-part ${unanswered ? "result-part--unanswered" : correct ? "result-part--correct" : "result-part--wrong"}`}>
      <div className="result-part__topline">
        <span className="part-index">{partIndex + 1}</span>
        <span className={`result-status ${unanswered ? "result-status--neutral" : correct ? "result-status--correct" : "result-status--wrong"}`}>
          {unanswered ? <FileX2 size={16} /> : correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          {unanswered ? "غير مجاب" : correct ? "إجابة صحيحة" : "إجابة خاطئة"}
        </span>
        <span className="result-part__mark" dir="ltr">{correct ? part.points : 0} / {part.points}</span>
      </div>
      <p className="result-prompt"><RichText text={part.prompt} /></p>
      {part.diagram && <ScientificDiagram spec={part.diagram} />}
      <div className="answer-comparison">
        <div className="answer-box">
          <small>إجابتك</small>
          <strong>{selectedChoice ? <><b dir="ltr">{answer}</b><ResultChoice choice={selectedChoice} /></> : "لم تختر إجابة"}</strong>
        </div>
        <div className="answer-box answer-box--key">
          <small>الإجابة الصحيحة</small>
          <strong><b dir="ltr">{part.correct}</b><ResultChoice choice={correctChoice} /></strong>
        </div>
      </div>
      <div className="explanation-box">
        <strong>التفسير العلمي</strong>
        <p>{part.explanation}</p>
      </div>
      <div className="distractor-list">
        <strong>لماذا الخيارات الأخرى غير صحيحة؟</strong>
        <div>
          {part.choices.filter((choice) => choice.id !== part.correct).map((choice) => (
            <details key={choice.id}>
              <summary><span className="distractor-letter" dir="ltr">{choice.id}</span><ResultChoice choice={choice} /><X size={15} /></summary>
              <p>{part.distractorReasons[choice.id]}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Results({ studentName, answers, muted, onToggleMute, onTeacher, onRestart, onNewStudent }: ResultsProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const reducedMotion = useReducedMotion();
  const summary = useMemo(() => calculateScore(answers), [answers]);
  const circumference = 2 * Math.PI * 84;
  const dashOffset = circumference * (1 - summary.score / 100);

  return (
    <div className="student-app results-page">
      <StudentHeader muted={muted} onToggleMute={onToggleMute} onTeacher={onTeacher} />
      <h1 className="sr-only">{EXAM_TITLE} — النتائج</h1>
      <main className="results-main">
        <motion.section className="score-hero" initial={reducedMotion ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
          <div className="score-hero__copy">
            <span className="results-kicker"><Check size={17} /> تم تسليم الاختبار</span>
            <h2>نتيجتك يا {studentName}</h2>
            <p>يمكنك الآن مراجعة جميع الفروع والتفسيرات، أو تنزيل نسخة نصية كاملة من هذا التقرير.</p>
            <div className="score-actions">
              <button type="button" className="primary-action" onClick={() => downloadTextReport(studentName, answers)}><Download size={19} /> تنزيل تقرير TXT</button>
              <button type="button" className="secondary-action" onClick={() => window.print()}><Printer size={19} /> طباعة النتيجة</button>
              <button type="button" className="secondary-action" onClick={onRestart}><RotateCcw size={18} /> بدء محاولة جديدة</button>
              <button type="button" className="secondary-action" onClick={onNewStudent}><UserPlus size={18} /> إدخال اسم آخر</button>
            </div>
          </div>
          <div className="score-ring" dir="ltr">
            <svg viewBox="0 0 200 200" role="img" aria-label={`العلامة ${summary.score} من 100`}>
              <circle cx="100" cy="100" r="84" className="score-ring__track" />
              <motion.circle
                cx="100" cy="100" r="84" className="score-ring__value"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: reducedMotion ? dashOffset : dashOffset }}
                transition={{ duration: reducedMotion ? 0 : 1.1, ease: "easeOut" }}
              />
            </svg>
            <div className="score-ring__text"><motion.strong initial={reducedMotion ? false : { opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>{summary.score}</motion.strong><span>/ 100</span><small>{summary.score}%</small></div>
          </div>
          <div className="score-counts">
            <div className="score-count score-count--correct"><span>صحيحة</span><strong>{summary.correct}</strong><small>من 36</small></div>
            <div className="score-count score-count--wrong"><span>خاطئة</span><strong>{summary.wrong}</strong><small>من 36</small></div>
            <div className="score-count score-count--empty"><span>غير مجابة</span><strong>{summary.unanswered}</strong><small>من 36</small></div>
          </div>
        </motion.section>

        <section className="review-section" aria-labelledby="review-heading">
          <div className="review-toolbar">
            <div><span className="section-eyebrow">التصحيح التفصيلي</span><h2 id="review-heading">مراجعة الأسئلة والفروع</h2></div>
            <div className="result-filters" role="group" aria-label="تصفية نتائج الفروع">
              <button type="button" className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>الكل <b>36</b></button>
              <button type="button" className={filter === "wrong" ? "is-active" : ""} onClick={() => setFilter("wrong")}>الأخطاء <b>{summary.wrong}</b></button>
              <button type="button" className={filter === "unanswered" ? "is-active" : ""} onClick={() => setFilter("unanswered")}>غير المجابة <b>{summary.unanswered}</b></button>
            </div>
          </div>

          <div className="result-questions">
            {QUESTIONS.map((question) => {
              const visibleParts = question.parts.map((part, index) => ({ part, index })).filter(({ part }) => {
                const answer = answers[part.id];
                if (filter === "wrong") return Boolean(answer) && answer !== part.correct;
                if (filter === "unanswered") return !answer;
                return true;
              });
              if (!visibleParts.length) return null;
              return (
                <AnimatePresence key={question.id} mode="popLayout">
                  <motion.article className="result-question" layout initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                    <div className="result-question__header">
                      <span className="result-question__number" dir="ltr">{String(question.order).padStart(2, "0")}</span>
                      <span>السؤال {question.order}</span>
                      <strong dir="ltr">{summary.earnedByQuestion[question.id]} / {question.totalPoints}</strong>
                    </div>
                    <div className="result-question__body">
                      {visibleParts.map(({ part, index }) => <PartResult key={part.id} part={part} partIndex={index} answer={answers[part.id]} />)}
                    </div>
                  </motion.article>
                </AnimatePresence>
              );
            })}
          </div>
        </section>
      </main>
      <ContactBar />
    </div>
  );
}
