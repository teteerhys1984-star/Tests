import { useState } from "react";
import { exam, EXAM_TITLE } from "../data/exam";
import type { Attempt } from "../lib/exam-engine";
import { downloadTextReport } from "../lib/report";
import { QuestionFigure } from "./Figures";
import { Icon } from "./Icons";
import { RichText } from "./RichText";

export function Results({ attempt, onRestart, teacherMode = false }: { attempt: Attempt; onRestart?: () => void; teacherMode?: boolean }) {
  const [reviewOnly, setReviewOnly] = useState(false);
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  return (
    <main className={`results-main ${teacherMode ? "teacher-results" : ""}`}>
      <div className={teacherMode ? "" : "site-container py-7 sm:py-10"}>
        <section className="result-hero">
          <div className="result-hero-copy">
            <p className="section-eyebrow">تم تسليم الاختبار</p>
            <h1 className="mt-2 text-2xl font-black text-white sm:text-3xl">نتيجة {attempt.studentName}</h1>
            <p className="mt-2 max-w-lg text-sm font-semibold leading-relaxed text-indigo-100">{EXAM_TITLE}</p>
            <div className="mt-6 flex flex-wrap gap-3 no-print">
              <button type="button" className="light-button" onClick={() => downloadTextReport(attempt)}><Icon name="download" />تنزيل تقرير TXT</button>
              <button type="button" className="glass-button" onClick={() => window.print()}><Icon name="print" />طباعة النتيجة</button>
              {!teacherMode && onRestart && <button type="button" className="glass-button" onClick={onRestart}><Icon name="play" />اختبار جديد</button>}
            </div>
          </div>
          <div className="score-medallion" aria-label={`العلامة ${attempt.score} من 100`}>
            <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
              <circle cx="90" cy="90" r={radius} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="12" />
              <circle cx="90" cy="90" r={radius} fill="none" stroke="#67e8f9" strokeWidth="12" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - attempt.score / 100)} className="score-ring" />
            </svg>
            <div className="absolute inset-0 grid place-content-center text-center"><strong dir="ltr">{attempt.score}</strong><span>من 100</span></div>
          </div>
        </section>

        <section className="result-stats" aria-label="ملخص النتيجة">
          <article><span className="stat-icon stat-total"><Icon name="file" /></span><div><strong dir="ltr">{attempt.percent}%</strong><p>النسبة المئوية</p></div></article>
          <article><span className="stat-icon stat-correct"><Icon name="check" /></span><div><strong dir="ltr">{attempt.correctCount}</strong><p>إجابات صحيحة</p></div></article>
          <article><span className="stat-icon stat-wrong"><Icon name="close" /></span><div><strong dir="ltr">{attempt.wrongCount}</strong><p>إجابات خاطئة</p></div></article>
          <article><span className="stat-icon stat-empty"><span className="text-xl font-black">—</span></span><div><strong dir="ltr">{attempt.unansweredCount}</strong><p>غير مجابة</p></div></article>
        </section>

        <div className="mb-5 mt-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="section-eyebrow">التصحيح التفصيلي</p><h2 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">نتيجة كل سؤال وفرع</h2></div>
          <div className="review-filter no-print" role="group" aria-label="تصفية نتائج المراجعة"><button type="button" aria-pressed={!reviewOnly} className={!reviewOnly ? "active" : ""} onClick={() => setReviewOnly(false)}>الكل</button><button type="button" aria-pressed={reviewOnly} className={reviewOnly ? "active" : ""} onClick={() => setReviewOnly(true)}>تحتاج مراجعة</button></div>
        </div>
        {reviewOnly && attempt.correctCount === 36 && <p className="review-complete">جميع الفروع صحيحة؛ لا توجد إجابات تحتاج إلى مراجعة.</p>}

        <div className="space-y-4">
          {exam.map((question, questionIndex) => {
            const max = question.branches.reduce((sum, branch) => sum + branch.marks, 0);
            return (
              <details key={question.id} className="result-question" open={questionIndex === 0} hidden={reviewOnly && question.branches.every((branch) => attempt.answers[branch.id] === branch.correct)}>
                <summary>
                  <span className="flex items-center gap-3"><span className="result-question-number">{questionIndex + 1}</span><span><b>السؤال {questionIndex + 1}</b><small>{question.branches.length} فروع</small></span></span>
                  <span className="flex items-center gap-3"><span className="question-score" dir="ltr">{attempt.questionScores[question.id]} / {max}</span><Icon name="chevron" className="summary-chevron" /></span>
                </summary>
                <div className="result-branches">
                  {question.branches.map((branch, branchIndex) => {
                    const studentChoice = attempt.answers[branch.id];
                    const status = !studentChoice ? "unanswered" : studentChoice === branch.correct ? "correct" : "wrong";
                    const earned = status === "correct" ? branch.marks : 0;
                    return (
                      <article key={branch.id} className={`result-branch result-${status}`} hidden={reviewOnly && status === "correct"}>
                        <div className="result-branch-head">
                          <span className="branch-index">{branchIndex + 1}</span>
                          <RichText className="result-prompt">{branch.prompt}</RichText>
                          <span className={`result-status status-${status}`}>{status === "correct" ? "صحيحة" : status === "wrong" ? "خاطئة" : "غير مجاب"}</span>
                          <span className="earned-mark" dir="ltr">{earned} / {branch.marks}</span>
                        </div>
                        {branch.figure && <QuestionFigure spec={branch.figure} />}
                        <div className="result-options">
                          {branch.options.map((option) => {
                            const isCorrect = option.label === branch.correct;
                            const isStudent = option.label === studentChoice;
                            return (
                              <div key={option.label} className={`result-option ${isCorrect ? "is-correct" : ""} ${isStudent && !isCorrect ? "is-student-wrong" : ""}`}>
                                <div className="flex items-start gap-3">
                                  <span className="option-letter" dir="ltr">{option.label}</span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2"><RichText className="option-text">{option.text}</RichText>{isStudent && <span className="answer-tag student-tag">إجابتك</span>}{isCorrect && <span className="answer-tag correct-tag">الإجابة الصحيحة</span>}</div>
                                    <p className="option-reason"><RichText>{option.why}</RichText></p>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="scientific-explanation"><strong>التفسير العلمي</strong><p><RichText>{branch.explanation}</RichText></p></div>
                        {teacherMode && <div className="teacher-reference"><p><b>المهارة:</b> <RichText>{branch.skill}</RichText></p><p><b>المرجع:</b> {branch.source.unit}، {branch.source.lesson}، ص {branch.source.pages} — <RichText>{branch.source.section}</RichText></p><p dir="ltr" className="text-left font-mono text-[11px]">{branch.source.file}</p></div>}
                      </article>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>

        {!teacherMode && <div className="mt-8 flex flex-wrap justify-center gap-3 no-print"><button type="button" className="primary-button" onClick={() => downloadTextReport(attempt)}><Icon name="download" />تنزيل تقرير TXT</button>{onRestart && <button type="button" className="secondary-button" onClick={onRestart}><Icon name="play" />اختبار جديد</button>}</div>}
      </div>
    </main>
  );
}
