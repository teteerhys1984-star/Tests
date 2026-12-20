import { useMemo, useState } from "react";
import { ALL_ITEMS, EXAM_QUESTIONS, MAXIMUM_SCORE, SUB_LABELS } from "../exam/data";
import { buildTextReport, evaluateExam, EXAM_AUDIT } from "../exam/scoring";
import type { Attempt } from "../exam/types";
import { Icon, LogoMark } from "./Decor";
import { STORAGE_KEYS } from "../config";
import { Results } from "./Results";

type TeacherTab = "key" | "attempts" | "paper" | "scoring";

function downloadAttempt(attempt: Attempt) {
  const evaluation = evaluateExam(attempt.answers);
  const report = buildTextReport(attempt.name, evaluation);
  const blob = new Blob(["\ufeff", report], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Grade3_English_Exam_${attempt.name.trim().replace(/[^a-zA-Z0-9\u0600-\u06FF ]/g, "").replace(/\s+/g, "_") || "Student"}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function TeacherArea({ attempts }: { attempts: Attempt[] }) {
  const [authenticated, setAuthenticated] = useState(() => {
    try { return sessionStorage.getItem(STORAGE_KEYS.teacherAccess) === "granted"; } catch { return false; }
  });
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<TeacherTab>("key");
  const [selectedAttempt, setSelectedAttempt] = useState<string | null>(null);

  const selected = attempts.find((attempt) => attempt.id === selectedAttempt) ?? null;
  const typeCounts = useMemo(() => ({
    choice: ALL_ITEMS.filter((item) => item.type === "choice").length,
    text: ALL_ITEMS.filter((item) => item.type === "text").length,
    order: ALL_ITEMS.filter((item) => item.type === "order").length,
    truefalse: ALL_ITEMS.filter((item) => item.type === "truefalse").length,
  }), []);

  const login = (event: React.FormEvent) => {
    event.preventDefault();
    if (password === "somer173") {
      setAuthenticated(true);
      setError("");
      try { sessionStorage.setItem(STORAGE_KEYS.teacherAccess, "granted"); } catch { /* Local session storage is optional. */ }
    } else {
      setError("That password is not correct. Please try again.");
    }
  };

  if (!authenticated) {
    return (
      <main className="teacher-login-page">
        <a href="#" className="back-link"><Icon name="arrow-left" />Back to Student Exam</a>
        <section className="teacher-login-card">
          <LogoMark className="teacher-login-logo" />
          <p className="eyebrow">Secure entry</p>
          <h1>Teacher Area</h1>
          <p>Enter the teacher password to open the answer key, scoring guide and student attempts.</p>
          <form onSubmit={login}>
            <label className="answer-field"><span>Teacher password</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoFocus autoComplete="current-password" placeholder="Enter password" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary button-full"><Icon name="lock" />Open Teacher Area</button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <div className="teacher-app">
      <header className="teacher-header no-print">
        <div className="teacher-header-main"><LogoMark /><div><p>Grade 3 English Exam</p><h1>Teacher Area</h1></div></div>
        <div className="teacher-header-actions">
          <a href="#" className="button button-secondary button-small"><Icon name="arrow-left" />Student Exam</a>
          <button type="button" className="button button-quiet button-small" onClick={() => { setAuthenticated(false); try { sessionStorage.removeItem(STORAGE_KEYS.teacherAccess); } catch { /* No action needed. */ } }}>Log Out</button>
        </div>
      </header>

      <main className="teacher-content">
        <div className="teacher-summary no-print">
          <div><strong>20</strong><span>Main questions</span></div><div><strong>60</strong><span>Answerable items</span></div><div><strong>{MAXIMUM_SCORE}</strong><span>Maximum marks</span></div><div><strong>{attempts.length}</strong><span>Submitted attempts</span></div>
        </div>
        <nav className="teacher-tabs no-print" aria-label="Teacher tools">
          <button className={tab === "key" ? "active" : ""} onClick={() => setTab("key")}>Answer Key</button>
          <button className={tab === "attempts" ? "active" : ""} onClick={() => setTab("attempts")}>Student Attempts</button>
          <button className={tab === "paper" ? "active" : ""} onClick={() => setTab("paper")}>Printable Exam</button>
          <button className={tab === "scoring" ? "active" : ""} onClick={() => setTab("scoring")}>Scoring & Sources</button>
        </nav>

        {tab === "key" && (
          <section className="teacher-panel print-sheet" id="answer-key">
            <div className="panel-heading"><div><p className="eyebrow">Complete marking guide</p><h2>Answer Key and Explanations</h2><p>Every item includes its source, accepted answers and configured marks.</p></div><button className="button button-secondary no-print" onClick={() => window.print()}><Icon name="print" />Print Answer Key</button></div>
            <div className="teacher-question-list">
              {EXAM_QUESTIONS.map((question, questionIndex) => (
                <article className="teacher-question" key={question.id}>
                  <div className="teacher-question-head"><span>{questionIndex + 1}</span><div><h3>Question {questionIndex + 1}</h3><p>{question.instruction}</p></div><small>{question.category === "curriculum" ? "Curriculum" : "Grammar"}</small></div>
                  <p className="source-line"><strong>Question source:</strong> {question.source}</p>
                  {question.passage && <div className="teacher-passage"><strong>Reading passage</strong><p>{question.passage}</p></div>}
                  {question.items.map((item, itemIndex) => (
                    <div className="key-item" key={item.id}>
                      <div className="key-item-heading"><span className="sub-label">({SUB_LABELS[itemIndex]})</span><h4>{item.prompt.replace(/^\([abc]\)\s*/, "")}</h4><span>{item.marks} {item.marks === 1 ? "mark" : "marks"}</span></div>
                      {item.arabic && <p className="key-arabic" lang="ar" dir="rtl">{item.arabic}</p>}
                      {item.options && <p className="key-options"><strong>Options:</strong> {item.options.join(" · ")}</p>}
                      {item.tokens && <p className="key-options"><strong>Word bank:</strong> {item.tokens.join(" · ")}</p>}
                      <div className="key-answer"><span>Correct answer</span><strong>{item.answer}</strong></div>
                      {!!item.accepted?.length && <p className="accepted-line"><strong>All accepted answers:</strong> {[item.answer, ...item.accepted.filter((answer, index, array) => answer.toLowerCase() !== item.answer.toLowerCase() && array.findIndex((entry) => entry.toLowerCase() === answer.toLowerCase()) === index)].join(" · ")}</p>}
                      <p className="key-explanation"><strong>Explanation:</strong> {item.explanation}</p>
                      <p className="source-line"><strong>Item source:</strong> {item.source}</p>
                      <p className="marking-line"><strong>Marking:</strong> Exact accepted answer = {item.marks}; incorrect or unanswered = 0.{item.partialCredit ? " Partial credit = 1 mark when every supplied word is used and at least half of the correct adjacent word pairs are retained." : " No partial credit applies to this item."}</p>
                    </div>
                  ))}
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === "attempts" && (
          <section className="teacher-panel" id="student-attempts">
            <div className="panel-heading no-print"><div><p className="eyebrow">Saved on this device</p><h2>Student Attempts</h2><p>Open an attempt to inspect all submitted answers and print the complete result.</p></div></div>
            {attempts.length === 0 ? (
              <div className="empty-state"><Icon name="book" /><h3>No submitted attempts yet</h3><p>Submitted student attempts stored in this browser will appear here.</p></div>
            ) : (
              <div className="attempt-layout">
                <div className="attempt-list no-print">
                  {attempts.map((attempt, index) => (
                    <button type="button" key={attempt.id} className={selectedAttempt === attempt.id ? "selected" : ""} onClick={() => setSelectedAttempt(attempt.id)}>
                      <span className="attempt-avatar">{attempt.name.trim().charAt(0).toUpperCase() || "S"}</span>
                      <span><strong>{attempt.name}</strong><small>Attempt {attempts.length - index}</small></span>
                      <span className="attempt-score">{attempt.score}/{attempt.maximum}<small>{attempt.percentage}%</small></span>
                    </button>
                  ))}
                </div>
                <div className="attempt-detail print-sheet">
                  {selected ? <Results studentName={selected.name} evaluation={evaluateExam(selected.answers)} onDownload={() => downloadAttempt(selected)} compactActions /> : <div className="empty-state no-print"><Icon name="chevron" /><h3>Choose a student attempt</h3><p>Select a name to see all 60 submitted answers, the answer key and explanations.</p></div>}
                </div>
              </div>
            )}
          </section>
        )}

        {tab === "paper" && (
          <section className="teacher-panel print-sheet exam-paper" id="printable-exam">
            <div className="panel-heading no-print"><div><p className="eyebrow">Student copy</p><h2>Printable Exam</h2><p>This copy contains no answers, explanations or source labels.</p></div><button className="button button-primary" onClick={() => window.print()}><Icon name="print" />Print Blank Exam</button></div>
            <div className="paper-title"><LogoMark /><h1>Grade 3 English Exam</h1><p>Answer all 20 questions. Each question has parts (a), (b) and (c).</p><div className="paper-name">Student Name: ____________________________________</div></div>
            {EXAM_QUESTIONS.map((question, questionIndex) => (
              <article className="paper-question" key={question.id}>
                <h2>{questionIndex + 1}. {question.instruction}</h2>
                {question.passage && <p className="paper-passage">{question.passage}</p>}
                {question.items.map((item, itemIndex) => (
                  <div className="paper-item" key={item.id}>
                    <p><strong>({SUB_LABELS[itemIndex]})</strong> {item.prompt.replace(/^\([abc]\)\s*/, "")}</p>
                    {item.arabic && <p className="paper-arabic" lang="ar" dir="rtl">{item.arabic}</p>}
                    {item.options && <div className="paper-options">{item.options.map((option) => <span key={option}>□ {option}</span>)}</div>}
                    {item.tokens && <p className="paper-tokens">{item.tokens.join("  /  ")}</p>}
                    {(item.type === "text" || item.type === "order") && <div className="paper-answer-line">Answer: ____________________________________________________</div>}
                  </div>
                ))}
              </article>
            ))}
          </section>
        )}

        {tab === "scoring" && (
          <section className="teacher-panel print-sheet" id="scoring-guide">
            <div className="panel-heading"><div><p className="eyebrow">Published marking rules</p><h2>Scoring, Partial Credit and Sources</h2><p>The maximum score is calculated directly from all 60 configured items.</p></div><button className="button button-secondary no-print" onClick={() => window.print()}><Icon name="print" />Print This Guide</button></div>
            <div className="scoring-grid">
              <article><h3>Core scoring</h3><ul><li>Every item has a defined mark before submission.</li><li>A fully correct answer receives its complete configured mark.</li><li>An incorrect answer receives 0 unless the word-order rule below applies.</li><li>An unanswered item receives 0.</li><li>No marks are awarded for opening or viewing a question.</li><li>The calculated exam maximum is <strong>{MAXIMUM_SCORE} marks</strong>.</li><li>Percentage = score ÷ {MAXIMUM_SCORE} × 100, rounded to one decimal place.</li></ul></article>
              <article><h3>Word-order partial credit</h3><p>Each word-order item is worth 2 marks. The exact sentence receives 2. An incorrect order receives 1 only when all supplied words are used and at least half of the correct adjacent word pairs remain. Other incorrect orders and unanswered items receive 0.</p><h3>Text and vocabulary marking</h3><p>Capitalisation, extra spaces and sentence punctuation are ignored. Curly and straight apostrophes are treated equally. Vocabulary accepts only the explicitly listed English equivalents; spelling mistakes are not silently accepted.</p></article>
              <article><h3>Item formats</h3><div className="format-counts"><span><strong>{typeCounts.choice}</strong>Choose an answer</span><span><strong>{typeCounts.text}</strong>Written answers</span><span><strong>{typeCounts.order}</strong>Word ordering</span><span><strong>{typeCounts.truefalse}</strong>True / False</span></div></article>
              <article><h3>Inspected curriculum sources</h3><p><strong>English Curriculum – Grade 3:</strong> Lessons 1, 2, 3, 4, 5, 6, 7, 8 and 9 in <code>syrian-english-curriculum-platform/src/data/</code>.</p><p><strong>English Grammar:</strong> Lessons 1, 2, 3, 4, 5, 16, 17, 18, 19, 20 and 21 in <code>src/lessons/lesson[number]/</code>.</p><p>All questions use new names, objects, sentence structures or situations. Source metadata is recorded on every main question and every item in the answer key.</p></article>
            </div>
            <div className="audit-block"><h3>Live Dataset Checks</h3><p>These checks are calculated from the published exam data.</p><div>{EXAM_AUDIT.map((check) => <div className={check.passed ? "audit-pass" : "audit-fail"} key={check.label}><span>{check.passed ? <Icon name="check" /> : <Icon name="x" />}</span><p><strong>{check.label}</strong><small>{check.detail}</small></p><b>{check.passed ? "Passed" : "Needs attention"}</b></div>)}</div></div>
          </section>
        )}
      </main>
    </div>
  );
}
