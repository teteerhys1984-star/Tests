"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { MainQuestion, StoredAttempt, SubQuestion } from "@/lib/exam/types";
import { ArrowIcon, BookIcon, CheckIcon, CloseIcon, DownloadIcon, HomeIcon, LockIcon, PrintIcon, RefreshIcon, SearchIcon } from "./Icons";
import ResultView from "./ResultView";

const LETTERS = ["A", "B", "C", "D"];
type Tab = "questions" | "attempts" | "guide";
type PrintMode = "exam" | "key" | null;

interface TeacherPayload {
  questions: MainQuestion[];
  totalMarks: number;
  distribution: {
    number: number;
    questionId: string;
    title: string;
    source: "curriculum" | "grammar";
    lesson: string;
    marks: number;
    parts: number;
  }[];
}

function answerText(item: SubQuestion): string {
  if (item.kind === "choice") return `${LETTERS[item.answer]}. ${item.options[item.answer]}`;
  if (item.kind === "order") return item.answer.join(" ");
  return item.accepted.join(" / ");
}

function kindLabel(item: SubQuestion): string {
  if (item.kind === "choice") return "Choose one answer";
  if (item.kind === "order") return "Order the words";
  return "Short typed answer";
}

function PrintDocument({ mode, questions }: { mode: Exclude<PrintMode, null>; questions: MainQuestion[] }) {
  const isKey = mode === "key";
  return (
    <main className="print-document">
      <header className="print-header">
        <h1>English Exam – Grade 4</h1>
        <h2>{isKey ? "Answer Key and Marking Guide" : "Printable Examination"}</h2>
        {!isKey ? <p>Student Name: __________________________________________</p> : <p>Total: 100 marks · 16 main questions · 100 parts</p>}
        <p>{isKey ? "For teacher use. Each part, accepted answer, explanation and mark is listed below." : "Answer every part. Choose, type, or put the words in order. Check your answers before submission."}</p>
      </header>
      {questions.map((question, questionIndex) => (
        <section className="print-question" key={question.id}>
          <h3>Question {questionIndex + 1}: {question.title}{isKey ? ` — ${question.subQuestions.reduce((sum, item) => sum + item.marks, 0)} marks` : ""}</h3>
          <p className="print-instruction">{question.instruction}</p>
          {isKey ? <p className="print-reference"><strong>Reference:</strong> {question.repository} · {question.lesson} · {question.sourceFile}</p> : null}
          {question.passage ? <div className="print-passage"><strong>{question.passage.title}</strong>{question.passage.lines.map((line) => <p key={line}>{line}</p>)}</div> : null}
          {question.wordBank ? <p><strong>Word bank:</strong> {question.wordBank.join(" · ")}</p> : null}
          <ol className="print-parts">
            {question.subQuestions.map((item) => (
              <li key={item.id}>
                <p>{item.prompt}{item.kind === "text" && item.arabic ? <>: <span dir="rtl" lang="ar">{item.arabic}</span></> : null}</p>
                {!isKey && item.kind === "choice" ? <div className="print-options">{item.options.map((option, index) => <span key={option}>□ {LETTERS[index]}. {option}</span>)}</div> : null}
                {!isKey && item.kind === "order" ? <p>Words: {item.tokens.join(" · ")}</p> : null}
                {!isKey ? <div className="print-answer-line">Answer: ______________________________________________________________</div> : null}
                {isKey ? <><p><strong>Correct answer ({item.marks} mark):</strong> {answerText(item)}</p><p><strong>Explanation:</strong> {item.explanation}</p></> : null}
              </li>
            ))}
          </ol>
          {isKey ? <p className="print-marking"><strong>Marking criteria:</strong> {question.markingNote}</p> : null}
        </section>
      ))}
      {isKey ? <footer className="print-footer">Engineer Somer Shaheen · Phone: 0930215022</footer> : null}
    </main>
  );
}

export default function TeacherApp() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [content, setContent] = useState<TeacherPayload | null>(null);
  const [attempts, setAttempts] = useState<StoredAttempt[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("questions");
  const [loginError, setLoginError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [attemptQuery, setAttemptQuery] = useState("");
  const [selectedAttempt, setSelectedAttempt] = useState<StoredAttempt | null>(null);
  const [printMode, setPrintMode] = useState<PrintMode>(null);
  const [attemptMessage, setAttemptMessage] = useState("");

  async function loadTeacherData(key: string) {
    const headers = { "x-teacher-key": key };
    const [contentResponse, attemptsResponse] = await Promise.all([
      fetch("/api/teacher/content", { headers, cache: "no-store" }),
      fetch("/api/teacher/attempts", { headers, cache: "no-store" }),
    ]);
    if (contentResponse.status === 401 || attemptsResponse.status === 401) throw new Error("Incorrect password. Please try again.");
    if (!contentResponse.ok) throw new Error("The question bank could not be loaded. Please try again.");
    const teacherData = (await contentResponse.json()) as TeacherPayload;
    setContent(teacherData);
    setExpanded(new Set([teacherData.questions[0]?.id].filter(Boolean)));
    if (attemptsResponse.ok) {
      const attemptData = (await attemptsResponse.json()) as { attempts: StoredAttempt[] };
      setAttempts(attemptData.attempts);
    } else {
      setAttemptMessage("Attempts could not be loaded. Use Refresh Attempts to try again.");
    }
  }

  async function login(event: FormEvent) {
    event.preventDefault();
    if (!password) {
      setLoginError("Please enter the teacher password.");
      return;
    }
    setLoading(true);
    setLoginError("");
    try {
      await loadTeacherData(password);
      setAuthenticated(true);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "The Teacher Area could not be opened.");
    } finally {
      setLoading(false);
    }
  }

  async function refreshAttempts() {
    setAttemptMessage("");
    try {
      const response = await fetch("/api/teacher/attempts", { headers: { "x-teacher-key": password }, cache: "no-store" });
      if (!response.ok) throw new Error("Attempts could not be refreshed. Please try again.");
      const data = (await response.json()) as { attempts: StoredAttempt[] };
      setAttempts(data.attempts);
      setAttemptMessage("Attempt list refreshed.");
    } catch (error) {
      setAttemptMessage(error instanceof Error ? error.message : "Attempts could not be refreshed.");
    }
  }

  function logout() {
    setAuthenticated(false);
    setPassword("");
    setContent(null);
    setAttempts([]);
    setSelectedAttempt(null);
    setPrintMode(null);
  }

  useEffect(() => {
    if (!printMode) return;
    const afterPrint = () => setPrintMode(null);
    window.addEventListener("afterprint", afterPrint);
    const printTask = window.setTimeout(() => window.print(), 120);
    return () => {
      window.clearTimeout(printTask);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, [printMode]);

  const filteredQuestions = useMemo(() => {
    if (!content) return [];
    const needle = query.trim().toLowerCase();
    return content.questions.filter((question) => {
      if (sourceFilter !== "all" && question.source !== sourceFilter) return false;
      if (!needle) return true;
      const searchable = [question.title, question.lesson, question.repository, ...question.subQuestions.map((item) => item.prompt)].join(" ").toLowerCase();
      return searchable.includes(needle);
    });
  }, [content, query, sourceFilter]);

  const filteredAttempts = useMemo(() => {
    const needle = attemptQuery.trim().toLowerCase();
    return attempts.filter((attempt) => !needle || attempt.studentName.toLowerCase().includes(needle));
  }, [attemptQuery, attempts]);

  const performance = useMemo(() => {
    if (!content || attempts.length === 0) return [];
    return content.questions.map((question, index) => {
      const earned = attempts.reduce((sum, attempt) => sum + (attempt.result.questionResults[index]?.score ?? 0), 0);
      const possible = attempts.reduce((sum, attempt) => sum + (attempt.result.questionResults[index]?.maxScore ?? 0), 0);
      return { id: question.id, title: question.title, number: index + 1, percentage: possible ? Math.round((earned / possible) * 100) : 0 };
    });
  }, [attempts, content]);

  if (!authenticated || !content) {
    return (
      <div className="teacher-login-shell">
        <header className="topbar">
          <Link href="/" className="brand"><span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span></Link>
          <Link href="/" className="button button-secondary"><HomeIcon />Student Exam</Link>
        </header>
        <main className="teacher-login-main">
          <section className="teacher-login-card">
            <div className="login-lock"><LockIcon /></div>
            <span className="eyebrow">Independent entry point</span>
            <h1>Teacher Area</h1>
            <p>Open the complete question bank, answer keys, marking guide and student attempts.</p>
            <form onSubmit={login} noValidate>
              <label htmlFor="teacher-password">Teacher Password</label>
              <div className="password-wrap"><LockIcon /><input id="teacher-password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); setLoginError(""); }} placeholder="Enter password" autoComplete="current-password" /></div>
              <p className="password-hint">Default password: <strong>somer173</strong></p>
              {loginError ? <p className="form-error" role="alert">{loginError}</p> : null}
              <button type="submit" className="button button-start" disabled={loading}>{loading ? "Opening Teacher Area…" : "Open Teacher Area"}<ArrowIcon /></button>
            </form>
            <p className="security-note"><LockIcon />This password gate is a basic interface barrier. It is not encryption or a full account security system.</p>
          </section>
        </main>
      </div>
    );
  }

  const averagePercentage = attempts.length ? Math.round(attempts.reduce((sum, attempt) => sum + attempt.percentage, 0) / attempts.length) : 0;
  const highestScore = attempts.length ? Math.max(...attempts.map((attempt) => attempt.score)) : 0;

  return (
    <div className="app-shell teacher-shell">
      <header className="topbar teacher-topbar no-print">
        <Link href="/teacher" className="brand"><span className="brand-icon"><BookIcon /></span><span>Teacher Area <small>English Exam – Grade 4</small></span></Link>
        <div className="topbar-actions"><Link href="/" className="button button-secondary"><HomeIcon />Student Exam</Link><button type="button" className="button button-quiet" onClick={logout}><LockIcon />Log Out</button></div>
      </header>
      <main className="teacher-main no-print">
        <section className="teacher-heading">
          <div><span className="eyebrow">Exam control centre</span><h1>Everything you need to teach and mark</h1><p>Review the authored content, inspect real submissions, and print classroom materials.</p></div>
          <div className="teacher-total"><strong>{content.totalMarks}</strong><span>total marks</span></div>
        </section>
        <nav className="teacher-tabs" aria-label="Teacher Area navigation">
          <button type="button" className={activeTab === "questions" ? "active" : ""} onClick={() => setActiveTab("questions")}><BookIcon />Question Bank</button>
          <button type="button" className={activeTab === "attempts" ? "active" : ""} onClick={() => setActiveTab("attempts")}><CheckIcon />Student Attempts <span>{attempts.length}</span></button>
          <button type="button" className={activeTab === "guide" ? "active" : ""} onClick={() => setActiveTab("guide")}><PrintIcon />Marks and Printing</button>
        </nav>

        {activeTab === "questions" ? (
          <section className="teacher-panel">
            <div className="panel-toolbar">
              <div><h2>Complete question bank</h2><p>16 mixed main questions · 8 curriculum + 8 grammar · 100 marked parts</p></div>
              <div className="expand-buttons"><button type="button" className="text-button" onClick={() => setExpanded(new Set(content.questions.map((question) => question.id)))}>Expand All</button><button type="button" className="text-button" onClick={() => setExpanded(new Set())}>Collapse All</button></div>
            </div>
            <div className="question-filters">
              <label className="search-field"><SearchIcon /><span className="sr-only">Search questions</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search questions, lessons or parts" /></label>
              <label className="filter-field">Source<select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}><option value="all">All sources</option><option value="curriculum">Curriculum repository</option><option value="grammar">Grammar repository</option></select></label>
            </div>
            {filteredQuestions.length === 0 ? <div className="empty-state"><SearchIcon /><h3>No matching questions</h3><p>Try a different search or source filter.</p></div> : null}
            <div className="teacher-question-list">
              {filteredQuestions.map((question) => {
                const questionNumber = content.questions.findIndex((item) => item.id === question.id) + 1;
                const isOpen = expanded.has(question.id) || Boolean(query);
                return (
                  <article className="teacher-question" key={question.id}>
                    <button type="button" className="teacher-question-toggle" onClick={() => setExpanded((previous) => { const next = new Set(previous); if (next.has(question.id)) next.delete(question.id); else next.add(question.id); return next; })} aria-expanded={isOpen}>
                      <span className="teacher-q-number">Q{questionNumber}</span>
                      <span><strong>{question.title}</strong><small>{question.lesson}</small></span>
                      <span className="teacher-q-meta">{question.subQuestions.length} parts · {question.subQuestions.reduce((sum, item) => sum + item.marks, 0)} marks</span>
                      <span className={`toggle-chevron${isOpen ? " open" : ""}`}><ArrowIcon /></span>
                    </button>
                    {isOpen ? (
                      <div className="teacher-question-body">
                        <div className="curriculum-reference"><strong>Curriculum reference</strong><p>Repository: {question.repository}</p><p>Lesson: {question.lesson}</p><p>Source file: <code>{question.sourceFile}</code></p><a href={question.repositoryUrl} target="_blank" rel="noreferrer">Open source repository<ArrowIcon /></a></div>
                        <p className="teacher-instruction">{question.instruction}</p>
                        {question.passage ? <div className="reading-panel"><h3>{question.passage.title}</h3>{question.passage.lines.map((line) => <p key={line}>{line}</p>)}</div> : null}
                        {question.wordBank ? <div className="subject-bank">{question.wordBank.map((word) => <span key={word}>{word}</span>)}</div> : null}
                        <div className="teacher-sub-list">
                          {question.subQuestions.map((item, index) => (
                            <section className="teacher-sub" key={item.id}>
                              <div className="teacher-sub-heading"><span>Part {index + 1} · {kindLabel(item)} · {item.marks} mark</span><strong>Correct: {answerText(item)}</strong></div>
                              <h4>{item.prompt}{item.kind === "text" && item.arabic ? <span className="teacher-arabic" dir="rtl" lang="ar">{item.arabic}</span> : null}</h4>
                              {item.kind === "choice" ? <div className="teacher-options">{item.options.map((option, optionIndex) => <span className={item.answer === optionIndex ? "teacher-correct-option" : ""} key={option}><b>{LETTERS[optionIndex]}.</b> {option}{item.answer === optionIndex ? <CheckIcon /> : null}</span>)}</div> : null}
                              {item.kind === "order" ? <p className="scrambled-line">Scrambled words: {item.tokens.join(" · ")}</p> : null}
                              <p className="teacher-explanation"><strong>Explanation:</strong> {item.explanation}</p>
                            </section>
                          ))}
                        </div>
                        <p className="marking-note"><strong>Marking criteria and partial-mark rule:</strong> {question.markingNote}</p>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {activeTab === "attempts" ? (
          <section className="teacher-panel">
            <div className="panel-toolbar"><div><h2>Student attempts</h2><p>Review submitted answers, scores and performance details.</p></div><button type="button" className="button button-secondary" onClick={() => void refreshAttempts()}><RefreshIcon />Refresh Attempts</button></div>
            {attemptMessage ? <p className="teacher-message" role="status">{attemptMessage}</p> : null}
            <div className="attempt-stats"><div><span>Submitted attempts</span><strong>{attempts.length}</strong></div><div><span>Average percentage</span><strong>{averagePercentage}%</strong></div><div><span>Highest score</span><strong>{highestScore} / 100</strong></div></div>
            <label className="search-field attempt-search"><SearchIcon /><span className="sr-only">Search student attempts</span><input value={attemptQuery} onChange={(event) => setAttemptQuery(event.target.value)} placeholder="Search by student name" /></label>
            {attempts.length === 0 ? <div className="empty-state"><BookIcon /><h3>No student attempts yet</h3><p>Submitted exams will appear here with complete results and answers.</p></div> : filteredAttempts.length === 0 ? <div className="empty-state"><SearchIcon /><h3>No matching students</h3><p>Try another name.</p></div> : (
              <div className="attempt-table-wrap"><table className="attempt-table"><thead><tr><th>Attempt</th><th>Student Name</th><th>Score</th><th>Percentage</th><th>Correct</th><th>Unanswered</th><th>Action</th></tr></thead><tbody>{filteredAttempts.map((attempt) => <tr key={attempt.id}><td>#{attempt.id}</td><td><strong>{attempt.studentName}</strong></td><td>{attempt.score} / {attempt.maxScore}</td><td>{attempt.percentage}%</td><td>{attempt.result.correctCount}</td><td>{attempt.result.unansweredCount}</td><td><button type="button" className="text-button" onClick={() => setSelectedAttempt(attempt)}>View Details<ArrowIcon /></button></td></tr>)}</tbody></table></div>
            )}
            {attempts.length > 0 ? <div className="performance-panel"><h3>Performance by main question</h3><p>Average percentage earned across all stored attempts.</p><div className="performance-grid">{performance.map((item) => <div className="performance-row" key={item.id}><span>Q{item.number}</span><div><strong>{item.title}</strong><div className="performance-track"><i style={{ width: `${item.percentage}%` }} /></div></div><b>{item.percentage}%</b></div>)}</div></div> : null}
          </section>
        ) : null}

        {activeTab === "guide" ? (
          <section className="teacher-panel">
            <div className="panel-toolbar"><div><h2>Mark distribution and printing</h2><p>Prepare a blank examination or a complete teacher key.</p></div><div className="print-buttons"><button type="button" className="button button-secondary" onClick={() => setPrintMode("exam")}><PrintIcon />Print Examination</button><button type="button" className="button button-primary" onClick={() => setPrintMode("key")}><PrintIcon />Print Answer Key</button></div></div>
            <div className="marking-guide-grid">
              <div className="guide-note"><h3>Exact-answer parts</h3><p>Each choice, completion, correction and vocabulary item is worth 1 mark. The whole answer must be correct. Typed answers ignore capital letters and final punctuation; explicitly listed alternatives receive full credit.</p></div>
              <div className="guide-note"><h3>Ordering and partial marks</h3><p>An exact sequence earns 1 mark. An attempted non-exact sequence earns 0.5 mark when at least half of its words occupy the correct positions. Fewer correct positions earn 0. An empty ordering task is unanswered.</p></div>
              <div className="guide-note"><h3>Result counts</h3><p>Fully correct, incorrect, partially correct and unanswered parts are counted separately. The final score is the sum of all part marks out of 100; the percentage is score ÷ 100 × 100.</p></div>
            </div>
            <div className="distribution-table-wrap"><table className="distribution-table"><thead><tr><th>Question</th><th>Task</th><th>Source and lesson</th><th>Parts</th><th>Marks</th></tr></thead><tbody>{content.distribution.map((row) => <tr key={row.questionId}><td>Q{row.number}</td><td><strong>{row.title}</strong></td><td>{row.source === "curriculum" ? "Curriculum" : "Grammar"} · {row.lesson}</td><td>{row.parts}</td><td>{row.marks}</td></tr>)}</tbody><tfoot><tr><td colSpan={3}>Total</td><td>100</td><td>100</td></tr></tfoot></table></div>
          </section>
        ) : null}
      </main>

      {selectedAttempt ? (
        <div className="attempt-modal no-print" role="dialog" aria-modal="true" aria-labelledby="attempt-title">
          <button type="button" className="modal-backdrop" onClick={() => setSelectedAttempt(null)} aria-label="Close attempt details" />
          <section className="attempt-modal-panel">
            <header className="modal-header"><div><span className="eyebrow">Attempt #{selectedAttempt.id}</span><h2 id="attempt-title">{selectedAttempt.studentName}'s submitted answers</h2></div><button type="button" className="icon-button" onClick={() => setSelectedAttempt(null)} aria-label="Close"><CloseIcon /></button></header>
            <div className="modal-results"><ResultView result={selectedAttempt.result} compact /></div>
          </section>
        </div>
      ) : null}
      {printMode ? <PrintDocument mode={printMode} questions={content.questions} /> : null}
    </div>
  );
}
