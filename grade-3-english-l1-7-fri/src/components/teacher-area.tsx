"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { QUESTIONS, DEFAULT_TEACHER_PASSWORD, TOTAL_MARKS, type ExamQuestion } from "@/lib/exam-data";
import { gradeExam, readCompletedAttempts, type ExamResult, type SavedAttempt } from "@/lib/exam-engine";
import { ScheduleTable, SchoolMapDiagram } from "@/components/exam-ui";

type TeacherTab = "overview" | "questions" | "attempts" | "print";
type PrintMode = "exam" | "key" | null;

function formatMark(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function PromptText({ value }: { value: string }) {
  return /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/.test(value)
    ? <span dir="rtl" lang="ar">{value}</span>
    : <span>{value}</span>;
}

function SupportContent({ question }: { question: ExamQuestion }) {
  if (question.passage?.length) {
    return (
      <section className="teacher-passage">
        <h4>{question.passageTitle}</h4>
        {question.passage.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}
      </section>
    );
  }
  if (question.schedule?.length) return <ScheduleTable rows={question.schedule} />;
  if (question.diagram === "school-map") return <SchoolMapDiagram />;
  return null;
}

function SourceBlock({ question }: { question: ExamQuestion }) {
  return (
    <div className="source-block">
      <h4>Source reference</h4>
      <p><strong>Repository:</strong> {question.reference.repository}</p>
      <p><strong>Lesson:</strong> {question.reference.lesson}</p>
      <ul>
        {question.reference.files.map((file, index) => (
          <li key={`${file}-${index}`}>
            <code>{file}</code>
            {question.reference.urls[index] ? <a href={question.reference.urls[index]} target="_blank" rel="noreferrer">Open source file</a> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TeacherQuestion({ question, index }: { question: ExamQuestion; index: number }) {
  const maxScore = question.items.reduce((sum, item) => sum + item.marks, 0);
  return (
    <details className="teacher-question-detail">
      <summary>
        <span className="teacher-q-summary-main"><span className="teacher-q-number">{index + 1}</span><strong>{question.title}</strong></span>
        <span className="teacher-q-summary-meta">{question.reference.category === "curriculum" ? "Curriculum" : "Grammar"} · {formatMark(maxScore)} marks</span>
      </summary>
      <div className="teacher-q-body">
        <p className="teacher-q-instruction">{question.instruction}</p>
        <SupportContent question={question} />
        <div className="teacher-key-list">
          {question.items.map((item, itemIndex) => (
            <article className="teacher-key-item" key={item.id}>
              <div className="teacher-key-item-head"><span>Part {itemIndex + 1}</span><strong>{formatMark(item.marks)} {item.marks === 1 ? "mark" : "marks"}</strong></div>
              <p className="teacher-item-prompt"><PromptText value={item.prompt} /></p>
              {item.options?.length ? <p className="teacher-option-list"><strong>Options:</strong> {item.options.map((option, optionIndex) => `${String.fromCharCode(65 + optionIndex)}. ${option}`).join("   ")}</p> : null}
              {item.tokens?.length ? <p className="teacher-option-list"><strong>Words to order:</strong> {item.tokens.join(" · ")}</p> : null}
              <p className="teacher-answer-line"><strong>Correct answer:</strong> {item.answer}</p>
              {item.acceptedAnswers.length > 1 ? <p className="teacher-answer-line"><strong>Also accepted:</strong> {item.acceptedAnswers.filter((answer) => answer !== item.answer).join("; ")}</p> : null}
              {item.sourceLesson ? <p className="teacher-answer-line"><strong>Vocabulary lesson:</strong> {item.sourceLesson}</p> : null}
              <p className="teacher-explanation"><strong>Explanation:</strong> {item.explanation}</p>
            </article>
          ))}
        </div>
        <div className="marking-note"><strong>Marking rule:</strong> {question.markingNote}</div>
        <SourceBlock question={question} />
      </div>
    </details>
  );
}

function PrintQuestion({ question, index, answerKey }: { question: ExamQuestion; index: number; answerKey: boolean }) {
  return (
    <section className="print-question">
      <div className="print-question-heading">
        <h2>Question {index + 1}: {question.title}</h2>
        {answerKey ? <strong>{formatMark(question.items.reduce((sum, item) => sum + item.marks, 0))} marks</strong> : null}
      </div>
      <p className="print-instruction">{question.instruction}</p>
      <SupportContent question={question} />
      <ol className="print-item-list">
        {question.items.map((item) => (
          <li key={item.id}>
            <p><PromptText value={item.prompt} /></p>
            {item.options?.length ? (
              <div className="print-options">
                {item.options.map((option, optionIndex) => <span key={`${item.id}-${optionIndex}`}>{String.fromCharCode(65 + optionIndex)}. {option}</span>)}
              </div>
            ) : null}
            {item.tokens?.length ? <p className="print-word-bank">Word bank: {item.tokens.join(" / ")}</p> : null}
            {answerKey ? (
              <div className="print-answer-key">
                <p><strong>Correct answer:</strong> {item.answer} <span>({formatMark(item.marks)} {item.marks === 1 ? "mark" : "marks"})</span></p>
                <p><strong>Explanation:</strong> {item.explanation}</p>
              </div>
            ) : (
              <div className="print-answer-lines"><span>Answer:</span><i /><i /></div>
            )}
          </li>
        ))}
      </ol>
      {answerKey ? (
        <>
          <p className="print-marking-note"><strong>Marking rule:</strong> {question.markingNote}</p>
          <p className="print-source"><strong>Repository:</strong> {question.reference.repository} · <strong>Lesson:</strong> {question.reference.lesson}</p>
          <p className="print-source"><strong>Source files:</strong> {question.reference.files.join("; ")}</p>
        </>
      ) : null}
    </section>
  );
}

function PrintSheet({ mode, onReturn }: { mode: Exclude<PrintMode, null>; onReturn: () => void }) {
  const answerKey = mode === "key";
  return (
    <main className="print-sheet">
      <div className="print-screen-controls no-print">
        <button className="secondary-button" type="button" onClick={onReturn}>Return to Teacher Area</button>
        <button className="primary-button" type="button" onClick={() => window.print()}>{answerKey ? "Print Answer Key" : "Print Exam Paper"}</button>
      </div>
      <header className="print-cover">
        <p className="print-overline">{answerKey ? "Teacher Copy" : "Student Exam"}</p>
        <h1>{answerKey ? "Grade 3 English L1-7-FRI: Answer Key" : "Grade 3 English L1-7-FRI"}</h1>
        {!answerKey ? <p className="print-name-line">Student Name: <span /></p> : <p className="print-score-note">Total examination marks: {TOTAL_MARKS}</p>}
        <p className="print-general-instructions">Read each instruction. Answer every part. Check your work before you finish.</p>
      </header>
      {QUESTIONS.map((question, index) => <PrintQuestion key={question.id} question={question} index={index} answerKey={answerKey} />)}
      {answerKey ? (
        <section className="print-total-note">
          <h2>Marking Guide</h2>
          <p>Total examination marks: <strong>{TOTAL_MARKS}</strong>.</p>
          <p>Mark each part independently. Each correct sub-answer earns the mark value shown. The vocabulary item values are listed individually.</p>
          <p>Curriculum distribution: 8 questions. Grammar distribution: 8 questions.</p>
        </section>
      ) : null}
    </main>
  );
}

function Overview({ attempts }: { attempts: SavedAttempt[] }) {
  const curriculumCount = QUESTIONS.filter((question) => question.reference.category === "curriculum").length;
  const grammarCount = QUESTIONS.filter((question) => question.reference.category === "grammar").length;
  const vocabularyCount = QUESTIONS[0]?.items.length ?? 0;
  return (
    <div className="teacher-content">
      <div className="teacher-page-heading"><div><p className="section-kicker">Teacher dashboard</p><h2>Exam overview</h2><p>Question scope, marks, and saved results on this device.</p></div></div>
      <section className="teacher-stat-grid">
        <article><span>Main questions</span><strong>{QUESTIONS.length}</strong><small>One complete examination</small></article>
        <article><span>Curriculum questions</span><strong>{curriculumCount}</strong><small>Grade 3 lesson content</small></article>
        <article><span>Grammar questions</span><strong>{grammarCount}</strong><small>Selected grammar lessons</small></article>
        <article><span>Total marks</span><strong>{TOTAL_MARKS}</strong><small>Each point is marked per part</small></article>
        <article><span>Translation items</span><strong>{vocabularyCount}</strong><small>In one vocabulary question</small></article>
        <article><span>Submitted attempts</span><strong>{attempts.length}</strong><small>Saved in this browser</small></article>
      </section>

      <section className="teacher-panel">
        <div className="teacher-panel-heading"><div><p className="section-kicker">Mark distribution</p><h3>All main questions</h3></div></div>
        <div className="distribution-table-wrap">
          <table className="distribution-table">
            <thead><tr><th scope="col">No.</th><th scope="col">Question</th><th scope="col">Source group</th><th scope="col">Marks</th></tr></thead>
            <tbody>
              {QUESTIONS.map((question, index) => (
                <tr key={question.id}>
                  <td>{index + 1}</td><td>{question.title}</td><td>{question.reference.category === "curriculum" ? "Grade 3 curriculum" : "Grammar course"}</td>
                  <td>{formatMark(question.items.reduce((sum, item) => sum + item.marks, 0))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot><tr><th colSpan={3} scope="row">Total</th><th>{TOTAL_MARKS}</th></tr></tfoot>
          </table>
        </div>
      </section>

      <section className="teacher-source-cards">
        <article className="teacher-panel source-summary-card">
          <p className="section-kicker">Curriculum repository</p>
          <h3>English-Curriculum-SY</h3>
          <p>Grade 3 lessons used: Back to School, School Subjects, My Lovely School, My Five Senses, Revision 1, My Daily Routine, and TV Programmes.</p>
          <a href="https://github.com/jakm92331-debug/English-Curriculum-SY" target="_blank" rel="noreferrer">Open curriculum repository</a>
        </article>
        <article className="teacher-panel source-summary-card">
          <p className="section-kicker">Grammar repository</p>
          <h3>English-Course</h3>
          <p>Selected lesson files cover sentence structure, personal pronouns, verb to be, articles, adjectives, and possessives.</p>
          <a href="https://github.com/johntaylorjt8870-cell/English-Course" target="_blank" rel="noreferrer">Open grammar repository</a>
        </article>
      </section>

      <section className="teacher-security-note">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3 19 6v5c0 4.7-2.8 8-7 10-4.2-2-7-5.3-7-10V6l7-3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M9 12h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
        <p><strong>Security note:</strong> The password is checked in this browser only. It is a basic interface-level barrier and does not provide server-side security or encryption.</p>
      </section>
    </div>
  );
}

function QuestionBank() {
  return (
    <div className="teacher-content">
      <div className="teacher-page-heading"><div><p className="section-kicker">Question bank</p><h2>Questions, answers, and source notes</h2><p>Open any question to review every part, its answer key, explanation, marking rule, and repository file.</p></div></div>
      <div className="teacher-bank-list">
        {QUESTIONS.map((question, index) => <TeacherQuestion key={question.id} question={question} index={index} />)}
      </div>
    </div>
  );
}

function AttemptDetail({ attempt, result }: { attempt: SavedAttempt; result: ExamResult }) {
  return (
    <div className="attempt-review">
      <section className="attempt-score-panel">
        <div><span>Student Name</span><strong>{attempt.studentName}</strong></div>
        <div><span>Final score</span><strong>{formatMark(result.score)} / {formatMark(result.maxScore)} ({result.percentage}%)</strong></div>
        <div><span>Correct answers</span><strong>{result.correctAnswers}</strong></div>
        <div><span>Incorrect answers</span><strong>{result.incorrectAnswers}</strong></div>
        <div><span>Unanswered questions</span><strong>{result.unansweredQuestions}</strong></div>
        <div><span>Unanswered parts</span><strong>{result.unansweredParts}</strong></div>
      </section>
      <div className="attempt-question-list">
        {result.questions.map((questionResult, questionIndex) => (
          <details className="attempt-question" key={questionResult.question.id}>
            <summary><span>Question {questionIndex + 1}: {questionResult.question.title}</span><strong>{formatMark(questionResult.score)} / {formatMark(questionResult.maxScore)}</strong></summary>
            <div className="attempt-parts">
              {questionResult.items.map((itemResult, itemIndex) => (
                <article className="attempt-part" key={itemResult.item.id}>
                  <div className="attempt-part-heading"><strong>Part {itemIndex + 1}</strong><span>{formatMark(itemResult.score)} / {formatMark(itemResult.maxScore)} · {itemResult.isCorrect ? "Correct" : itemResult.isAnswered ? "Incorrect" : "Unanswered"}</span></div>
                  <p><PromptText value={itemResult.item.prompt} /></p>
                  <p><strong>Student answer:</strong> {itemResult.isAnswered ? itemResult.studentAnswer : "No answer"}</p>
                  <p><strong>Correct answer:</strong> {itemResult.item.answer}</p>
                  <p><strong>Explanation:</strong> {itemResult.item.explanation}</p>
                </article>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

function StudentAttempts({ attempts }: { attempts: SavedAttempt[] }) {
  const [selectedId, setSelectedId] = useState("");
  useEffect(() => {
    if (attempts.length && !attempts.some((attempt) => attempt.id === selectedId)) {
      setSelectedId(attempts[attempts.length - 1].id);
    }
  }, [attempts, selectedId]);

  const selected = attempts.find((attempt) => attempt.id === selectedId) ?? null;
  const result = useMemo(() => selected ? gradeExam(selected.answers) : null, [selected]);

  return (
    <div className="teacher-content">
      <div className="teacher-page-heading"><div><p className="section-kicker">Local attempt review</p><h2>Student attempts</h2><p>Submitted results saved in this browser are available below.</p></div></div>
      {attempts.length === 0 ? (
        <div className="empty-attempts">
          <span className="empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="8" y="7" width="32" height="34" rx="7" stroke="currentColor" strokeWidth="2"/><path d="M16 17h16M16 24h16M16 31h9" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></span>
          <h3>No submitted attempts yet</h3>
          <p>A student result will appear here after the exam is submitted on this device.</p>
        </div>
      ) : (
        <>
          <div className="attempt-picker">
            <label htmlFor="attempt-select">Choose a submitted attempt</label>
            <select id="attempt-select" value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
              {attempts.map((attempt, index) => <option value={attempt.id} key={attempt.id}>{attempt.studentName} — Attempt {index + 1}</option>)}
            </select>
          </div>
          {selected && result ? <AttemptDetail attempt={selected} result={result} /> : null}
        </>
      )}
    </div>
  );
}

function PrintTools({ onPrint }: { onPrint: (mode: Exclude<PrintMode, null>) => void }) {
  return (
    <div className="teacher-content">
      <div className="teacher-page-heading"><div><p className="section-kicker">Print and marking</p><h2>Printable exam materials</h2><p>Print a student copy without answers or a separate teacher answer key and marking guide.</p></div></div>
      <div className="print-tool-grid">
        <article className="print-tool-card">
          <span className="print-tool-icon" aria-hidden="true"><svg viewBox="0 0 28 28" fill="none"><path d="M8 9V4h12v5m-12 9H5v-8h18v8h-3m-12-3h12v9H8v-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M19 12h1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></span>
          <h3>Student exam paper</h3>
          <p>All 16 questions, printed passages, timetable, school map, and answer spaces. Correct answers are not included.</p>
          <button className="primary-button" type="button" onClick={() => onPrint("exam")}>Print Exam Paper</button>
        </article>
        <article className="print-tool-card">
          <span className="print-tool-icon print-tool-key" aria-hidden="true"><svg viewBox="0 0 28 28" fill="none"><path d="M7 4h10l5 5v15H7V4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M17 4v6h5M10 15h8m-8 4h8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="m10 11 1.3 1.3L14 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
          <h3>Answer key and marking guide</h3>
          <p>All correct answers, explanations, marks, repository references, and the 100-mark distribution.</p>
          <button className="secondary-button" type="button" onClick={() => onPrint("key")}>Print Answer Key</button>
        </article>
      </div>
      <section className="teacher-panel print-help-panel">
        <h3>Marking rules</h3>
        <ul>
          <li>Maximum score: {TOTAL_MARKS} points.</li>
          <li>Mark each sub-answer independently using the value shown beside it.</li>
          <li>All answer keys and explanations are included in the key copy only.</li>
          <li>Student attempts are stored locally; submitted result data may be sent to Google Sheets when a connection is available.</li>
        </ul>
      </section>
    </div>
  );
}

export default function TeacherArea() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [tab, setTab] = useState<TeacherTab>("overview");
  const [attempts, setAttempts] = useState<SavedAttempt[]>([]);
  const [printMode, setPrintMode] = useState<PrintMode>(null);

  useEffect(() => {
    if (authenticated) setAttempts(readCompletedAttempts());
  }, [authenticated]);

  useEffect(() => {
    if (!printMode) return;
    const frame = window.requestAnimationFrame(() => window.print());
    const resetPrintView = () => setPrintMode(null);
    window.addEventListener("afterprint", resetPrintView, { once: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("afterprint", resetPrintView);
    };
  }, [printMode]);

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password === DEFAULT_TEACHER_PASSWORD) {
      setAuthenticated(true);
      setPassword("");
      setLoginMessage("");
    } else {
      setLoginMessage("That password does not match. Please try again.");
    }
  }

  function refreshAttempts() {
    setAttempts(readCompletedAttempts());
  }

  if (printMode) {
    return <PrintSheet mode={printMode} onReturn={() => setPrintMode(null)} />;
  }

  if (!authenticated) {
    return (
      <div className="teacher-login-page">
        <main className="teacher-login-card">
          <a className="teacher-back-link" href="#/">← Back to the exam start page</a>
          <div className="teacher-login-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M24 5 39 11v11c0 10-6 17-15 21C15 39 9 32 9 22V11l15-6Z" fill="#EEF3FB" stroke="#355C9A" strokeWidth="2" strokeLinejoin="round"/><path d="M18 22v-3a6 6 0 0 1 12 0v3m-14 0h16v12H16V22Z" stroke="#355C9A" strokeWidth="2" strokeLinejoin="round"/><circle cx="24" cy="27" r="1.5" fill="#E5A85B"/><path d="M24 29v2" stroke="#E5A85B" strokeWidth="1.6" strokeLinecap="round"/></svg></div>
          <p className="section-kicker">Independent access</p>
          <h1>Teacher Area</h1>
          <p className="teacher-login-lead">Enter the teacher password to review questions, answer keys, marking, and submitted attempts.</p>
          <form className="teacher-login-form" onSubmit={handleLogin} noValidate>
            <label htmlFor="teacherPassword">Teacher password</label>
            <input id="teacherPassword" name="teacherPassword" type="password" autoComplete="current-password" value={password} onChange={(event) => { setPassword(event.target.value); setLoginMessage(""); }} />
            {loginMessage ? <p className="form-message" role="alert">{loginMessage}</p> : null}
            <button className="primary-button" type="submit">Enter Teacher Area</button>
          </form>
          <div className="teacher-security-note login-security-note">
            <p><strong>Security note:</strong> This client-side password is a basic interface-level barrier only. It does not provide server-side security or encryption.</p>
          </div>
          <a className="teacher-home-link" href="#/">Return to Grade 3 English L1-7-FRI</a>
        </main>
      </div>
    );
  }

  const tabs: { id: TeacherTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "questions", label: "Question Bank" },
    { id: "attempts", label: "Student Attempts" },
    { id: "print", label: "Print & Marking" },
  ];

  let content: ReactNode;
  if (tab === "questions") content = <QuestionBank />;
  else if (tab === "attempts") content = <StudentAttempts attempts={attempts} />;
  else if (tab === "print") content = <PrintTools onPrint={setPrintMode} />;
  else content = <Overview attempts={attempts} />;

  return (
    <div className="teacher-app">
      <header className="teacher-topbar">
        <a className="teacher-brand" href="#/teacher"><span className="teacher-brand-mark" aria-hidden="true"><svg viewBox="0 0 34 34" fill="none"><rect x="2" y="2" width="30" height="30" rx="10" fill="#EAF0FA"/><path d="M8 11c3-1.3 6-.9 9 1v12c-3-1.9-6-2.3-9-1V11Zm18 0c-3-1.3-6-.9-9 1v12c3-1.9 6-2.3 9-1V11Z" stroke="#355C9A" strokeWidth="1.5" strokeLinejoin="round"/></svg></span><span><strong>Teacher Area</strong><small>Grade 3 English L1-7-FRI</small></span></a>
        <div className="teacher-top-actions"><a href="#/">Student Exam</a><button type="button" onClick={() => { setAuthenticated(false); setTab("overview"); }}>Sign Out</button></div>
      </header>
      <div className="teacher-layout">
        <aside className="teacher-sidebar">
          <p className="teacher-nav-label">Teacher tools</p>
          <nav aria-label="Teacher navigation">
            {tabs.map((item) => (
              <button key={item.id} className={tab === item.id ? "teacher-tab active" : "teacher-tab"} type="button" onClick={() => setTab(item.id)} aria-current={tab === item.id ? "page" : undefined}>
                <span className={`teacher-tab-icon teacher-tab-${item.id}`} aria-hidden="true">
                  {item.id === "overview" ? <svg viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="12" y="3" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="3" y="12" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="12" y="12" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.5"/></svg> : null}
                  {item.id === "questions" ? <svg viewBox="0 0 20 20" fill="none"><path d="M5 4h10M5 8h10M5 12h6M5 16h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="3" cy="4" r=".8" fill="currentColor"/><circle cx="3" cy="8" r=".8" fill="currentColor"/><circle cx="3" cy="12" r=".8" fill="currentColor"/><circle cx="3" cy="16" r=".8" fill="currentColor"/></svg> : null}
                  {item.id === "attempts" ? <svg viewBox="0 0 20 20" fill="none"><circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth="1.5"/><path d="M2.5 16c.7-2.4 2.2-3.6 4.5-3.6s3.8 1.2 4.5 3.6m2-7.8a2.5 2.5 0 1 0 0-5m.8 8.2c1.8.3 2.9 1.5 3.2 3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> : null}
                  {item.id === "print" ? <svg viewBox="0 0 20 20" fill="none"><path d="M6 7V3h8v4m-8 7H4V8h12v6h-2m-8-2h8v5H6v-5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg> : null}
                </span>
                {item.label}
              </button>
            ))}
          </nav>
          <div className="sidebar-bottom"><span className="sidebar-dot" />Local browser data</div>
        </aside>
        <main className="teacher-workspace">{content}</main>
      </div>
      <footer className="teacher-footer"><span>Teacher Area</span><span>Grade 3 English L1-7-FRI</span><button type="button" onClick={refreshAttempts}>Refresh saved attempts</button></footer>
    </div>
  );
}
