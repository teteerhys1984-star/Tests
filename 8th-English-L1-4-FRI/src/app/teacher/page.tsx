import Link from "next/link";
import { Fragment } from "react";
import { ContactStrip } from "@/components/contact-strip";
import { BookIcon, CheckIcon, CompassIcon, DownloadIcon, LockIcon, PrintIcon } from "@/components/icons";
import { examAudit, examQuestions, formatSubmittedAnswer, getAcceptedAlternatives, getCorrectAnswer, totalExamMarks } from "@/exam";
import { listAttempts } from "@/server/attempts";
import { isTeacherAuthenticated } from "@/server/teacher-auth";

export const dynamic = "force-dynamic";

function marks(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0$/, "");
}

export default async function TeacherPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const authenticated = await isTeacherAuthenticated();
  const { error } = await searchParams;
  if (!authenticated) {
    return (
      <main className="teacher-login-page">
        <ContactStrip placement="top" />
        <Link href="/" className="brand-mark"><CompassIcon width={27} height={27} /><span>Grade 8 <i>English</i></span></Link>
        <section className="login-card">
          <div className="login-icon"><LockIcon width={28} height={28} /></div>
          <p className="eyebrow">Restricted workspace</p>
          <h1>Teacher Area</h1>
          <p>Enter the teacher password to access the answer key, marking guide, source map, and student attempts.</p>
          <form action="/api/teacher/login" method="post">
            <label htmlFor="teacher-password">Teacher Password</label>
            <input id="teacher-password" name="password" type="password" required autoFocus autoComplete="current-password" placeholder="Enter password" />
            {error && <p className="form-error" role="alert">The password is incorrect. Please try again.</p>}
            <button className="button button-primary" type="submit">Open Teacher Area</button>
          </form>
          <Link href="/" className="text-link">Return to student examination</Link>
        </section>
        <ContactStrip />
      </main>
    );
  }

  const attempts = await listAttempts();
  const curriculumMarks = examQuestions.filter((question) => question.source.category === "Curriculum").reduce((sum, question) => sum + question.marks, 0);
  const grammarMarks = totalExamMarks - curriculumMarks;

  return (
    <main className="teacher-page">
      <ContactStrip placement="top" />
      <header className="teacher-nav">
        <Link href="/teacher" className="brand-mark"><CompassIcon width={26} height={26} /><span>Teacher Area <i>Version B</i></span></Link>
        <div><Link href="/" className="text-link">Student view</Link><form action="/api/teacher/logout" method="post"><button type="submit" className="button button-secondary">Log out</button></form></div>
      </header>

      <section className="teacher-hero">
        <div><p className="eyebrow">Examination control room</p><h1>English Exam – Grade 8</h1><p>Source references, complete answer intelligence, marking rules, and submitted student work in one workspace.</p></div>
        <div className="teacher-total"><strong>{totalExamMarks}</strong><span>Total marks<br />verified by audit</span></div>
      </section>

      <nav className="teacher-anchor-nav" aria-label="Teacher Area navigation"><a href="#overview">Overview</a><a href="#question-bank">Question bank</a><a href="#attempts">Student attempts</a><a href="#print-center">Print center</a></nav>

      <section className="teacher-section" id="overview">
        <div className="teacher-section-heading"><p className="eyebrow">Overview</p><h2>Structure and mark distribution</h2></div>
        <div className="teacher-metrics">
          <article><strong>{examAudit.mainQuestions}</strong><span>Main questions</span></article>
          <article><strong>{examAudit.curriculumQuestions}</strong><span>Curriculum questions</span><small>{curriculumMarks} marks</small></article>
          <article><strong>{examAudit.grammarQuestions}</strong><span>Grammar questions</span><small>{grammarMarks} marks</small></article>
          <article><strong>{attempts.length}</strong><span>Stored attempts</span></article>
        </div>
        <div className="audit-panel">
          <div className="audit-status"><CheckIcon width={22} height={22} /><div><strong>{examAudit.passed ? "All structural checks passed" : "Structural checks need attention"}</strong><p>The audit is calculated directly from the active examination data.</p></div></div>
          <div className="audit-grid">
            <span>Curriculum lessons covered <strong>{examAudit.curriculumLessons.length} / 4</strong></span>
            <span>Grammar lessons covered <strong>{examAudit.grammarLessons.length} / 21</strong></span>
            <span>Vocabulary questions <strong>{examAudit.vocabularyQuestions}</strong></span>
            <span>Arabic prompts <strong>{examAudit.vocabularyPrompts} / 12</strong></span>
            <span>Minimum parts per question <strong>{examAudit.minimumPartsPerQuestion}</strong></span>
            <span>Unique response IDs <strong>{examAudit.uniquePartIds ? "Verified" : "Failed"}</strong></span>
            <span>Valid choice keys <strong>{examAudit.validChoiceKeys ? "Verified" : "Failed"}</strong></span>
            <span>Complete answer keys <strong>{examAudit.allAnswerKeysPresent ? "Verified" : "Failed"}</strong></span>
            <span>Curriculum allocation <strong>{examAudit.curriculumTwoPerLesson ? "2 per lesson" : "Failed"}</strong></span>
            <span>Graded sub-questions <strong>{examAudit.totalParts}</strong></span>
            <span>Requested lesson coverage <strong>{examAudit.requestedLessonsCovered ? "All 21 verified" : "Failed"}</strong></span>
            <span>Integrated lesson sections <strong>{examAudit.integratedLessonQuestions} / 13</strong></span>
            <span>Interleaved order <strong>{examAudit.mixedOrder ? "Verified" : "Failed"}</strong></span>
          </div>
        </div>
        <div className="table-wrap">
          <table className="teacher-table distribution-table">
            <thead><tr><th>Order</th><th>Question</th><th>Classification</th><th>Source lesson</th><th>Parts</th><th>Marks</th></tr></thead>
            <tbody>{examQuestions.map((question, index) => <tr key={question.id}><td>{index + 1}</td><td><strong>{question.title}</strong><small>{question.source.repository}</small></td><td><span className={`source-tag ${question.source.category.toLowerCase()}`}>{question.source.category}</span></td><td>{question.source.lesson}{question.segments && question.segments.length > 0 && <small className="integrated-source-note">Integrated: {question.segments.map((segment) => segment.source.lesson).join("; ")}</small>}</td><td>{question.parts.length}</td><td><strong>{question.marks}</strong></td></tr>)}</tbody>
            <tfoot><tr><td colSpan={5}>Total examination marks</td><td>{totalExamMarks}</td></tr></tfoot>
          </table>
        </div>
      </section>

      <section className="teacher-section" id="question-bank">
        <div className="teacher-section-heading"><p className="eyebrow">Question bank</p><h2>Complete key and marking criteria</h2><p>Student-facing order is retained below. Internal classifications and references are visible only in this protected area.</p></div>
        <div className="teacher-question-list">
          {examQuestions.map((question, questionIndex) => (
            <details className="teacher-question" key={question.id}>
              <summary><span>{String(questionIndex + 1).padStart(2, "0")}</span><div><strong>{question.title}</strong><small>{question.source.category} · {question.source.lesson}</small></div><b>{question.marks} marks</b></summary>
              <div className="teacher-question-body">
                <div className="source-record"><span>Internal classification <strong>{question.source.category}</strong></span><span>Source repository <strong>{question.source.repository}</strong></span><span>Lesson reference <strong>{question.source.lesson}</strong></span>{question.source.referenceNote && <span>Detailed source note <strong>{question.source.referenceNote}</strong></span>}{question.segments && question.segments.length > 0 && <span>Integrated lesson references <strong>{question.segments.map((segment) => segment.source.lesson).join("; ")}</strong></span>}</div>
                <p className="teacher-instruction">{question.instruction}</p>
                {question.context && <div className="teacher-context"><strong>{question.context.heading}</strong>{question.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
                {question.parts.map((part, partIndex) => {
                  const alternatives = getAcceptedAlternatives(part);
                  const segment = question.segments?.find((item) => item.startPartId === part.id);
                  return <Fragment key={part.id}>
                    {segment && <section className="teacher-segment"><span>Integrated lesson section</span><h2>{segment.title}</h2><p>{segment.instruction}</p><div className="source-record"><span>Internal classification <strong>{segment.source.category}</strong></span><span>Source repository <strong>{segment.source.repository}</strong></span><span>Lesson reference <strong>{segment.source.lesson}</strong></span></div>{segment.context && <div className="teacher-context"><strong>{segment.context.heading}</strong>{segment.context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}</section>}
                  <article className="teacher-part">
                    <div className="teacher-part-heading"><span>Part {questionIndex + 1}.{partIndex + 1}</span><strong>{part.marks} {part.marks === 1 ? "mark" : "marks"}</strong></div>
                    {part.arabicPrompt && <div className="arabic-prompt" dir="rtl" lang="ar">{part.arabicPrompt}</div>}
                    <h3>{part.prompt}</h3>
                    {part.options && <ol className="teacher-options">{part.options.map((option, index) => <li key={option}><span>{String.fromCharCode(65 + index)}</span>{option}</li>)}</ol>}
                    <div className="key-block"><span>Model / correct answer</span><p>{getCorrectAnswer(part)}</p></div>
                    <div className="key-block"><span>Accepted alternatives</span>{alternatives.length ? <ul>{alternatives.map((answer) => <li key={answer}>{answer}</li>)}</ul> : <p>Not applicable; one keyed choice is accepted.</p>}</div>
                    <div className="key-block"><span>Explanation</span><p>{part.explanation}</p></div>
                    <div className="key-block marking-rule"><span>Marking and partial-credit rule</span><p>{part.partialRule}</p></div>
                  </article>
                  </Fragment>;
                })}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="teacher-section" id="attempts">
        <div className="teacher-section-heading"><p className="eyebrow">Student attempts</p><h2>Submitted work and results</h2><p>{attempts.length ? `${attempts.length} ${attempts.length === 1 ? "attempt is" : "attempts are"} stored in PostgreSQL.` : "No student attempts have been submitted yet."}</p></div>
        {attempts.length > 0 && <div className="attempt-list">{attempts.map((attempt) => (
          <details className="attempt-record" key={attempt.id}>
            <summary><span className="attempt-avatar">{attempt.studentName.charAt(0).toUpperCase()}</span><div><strong>{attempt.studentName}</strong><small>Attempt ID: {attempt.id}</small></div><b>{marks(attempt.result.score)} / {totalExamMarks}</b><span>{marks(attempt.result.percentage)}%</span></summary>
            <div className="attempt-body">
              <div className="attempt-summary"><span>Correct answers <strong>{attempt.result.correctCount}</strong></span><span>Incorrect answers <strong>{attempt.result.incorrectCount}</strong></span><span>Unanswered questions <strong>{attempt.result.unansweredCount}</strong></span><a href={`/api/attempts/${attempt.id}/report`}><DownloadIcon width={16} height={16} /> Download TXT report</a></div>
              {examQuestions.map((question, questionIndex) => {
                const questionResult = attempt.result.questionResults.find((item) => item.questionId === question.id);
                if (!questionResult) return null;
                return <div className="attempt-question" key={question.id}><h3>Question {questionIndex + 1}: {question.title}<span>{marks(questionResult.score)} / {question.marks}</span></h3>{question.parts.map((part, partIndex) => {
                  const partResult = questionResult.parts.find((item) => item.partId === part.id);
                  if (!partResult) return null;
                  return <div className="attempt-answer" key={part.id}><span>{questionIndex + 1}.{partIndex + 1}</span><div><p>{part.prompt}</p><strong>Student answer: {formatSubmittedAnswer(part, partResult.submitted)}</strong><small>Correct answer: {getCorrectAnswer(part)}</small></div><b>{marks(partResult.score)} / {part.marks}</b></div>;
                })}</div>;
              })}
            </div>
          </details>
        ))}</div>}
      </section>

      <section className="teacher-section print-center" id="print-center">
        <div className="teacher-section-heading"><p className="eyebrow">Print center</p><h2>Paper-ready examination documents</h2><p>Each document opens in a clean print layout with English labels and LTR English content.</p></div>
        <div className="print-grid">
          <Link href="/teacher/print/exam"><BookIcon width={27} height={27} /><span>Printable examination</span><p>All {examQuestions.length} mixed questions with blank response space and no answers.</p><b>Open document</b></Link>
          <Link href="/teacher/print/key"><CheckIcon width={27} height={27} /><span>Printable answer key</span><p>Model answers and accepted alternatives for every sub-question.</p><b>Open document</b></Link>
          <Link href="/teacher/print/guide"><PrintIcon width={27} height={27} /><span>Printable marking guide</span><p>Mark distribution, explanations, and detailed partial-credit criteria.</p><b>Open document</b></Link>
        </div>
      </section>
      <ContactStrip />
    </main>
  );
}
