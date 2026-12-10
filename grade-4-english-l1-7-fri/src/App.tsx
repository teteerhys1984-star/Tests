import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerMap, AnswerValue, ExamResult, PublicMainQuestion } from "@/exam/types";
import { getPublicExam } from "@/exam/public";
import { gradeExam } from "@/exam/grading";
import { buildTxtReport, reportFileName, triggerDownload } from "@/exam/report";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "@/exam/submit";
import { EXAM_ID, TEACHER_PASSWORD } from "@/config";
import { examQuestions, TOTAL_MARKS } from "@/exam/bank";
import { playExamSound } from "@/lib/sound";
import ContactStrip from "@/components/ContactStrip";
import { ArrowIcon, BookIcon, CheckIcon, CloseIcon, HomeIcon, LockIcon, PrintIcon, RefreshIcon, SearchIcon, UserIcon, SoundIcon } from "@/components/Icons";
import QuestionInput from "@/components/QuestionInput";
import ResultView from "@/components/ResultView";

const STORAGE_KEY = `${EXAM_ID}:state:v1`;
const MUTE_KEY = `${EXAM_ID}:sound-muted:v1`;
const ATTEMPTS_KEY = `${EXAM_ID}:attempts:v1`;

type Phase = "welcome" | "exam" | "results" | "teacher";

interface SavedExam {
  version: 1;
  phase: Phase;
  studentName: string;
  answers: AnswerMap;
  currentIndex: number;
  result: ExamResult | null;
  attemptId: string | null;
  startAt: string | null;
  submitAt: string | null;
  reportText: string;
}

interface StoredAttempt {
  id: string;
  attemptId: string;
  studentName: string;
  score: number;
  maxScore: number;
  percentage: number;
  submittedAt: string;
  result: ExamResult;
}

function answered(value: AnswerValue): boolean {
  if (value === null || value === undefined) return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  return Number.isFinite(value);
}

function validName(name: string): boolean {
  const clean = name.trim();
  return clean.length >= 2 && clean.length <= 80 && /\p{L}/u.test(clean);
}

function loadAttempts(): StoredAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredAttempt[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAttempt(attempt: StoredAttempt) {
  try {
    const list = loadAttempts();
    const idx = list.findIndex((a) => a.attemptId === attempt.attemptId);
    if (idx >= 0) list[idx] = attempt;
    else list.unshift(attempt);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    /* ignore */
  }
}

const LETTERS = ["A", "B", "C", "D"];

type TeacherTab = "questions" | "attempts" | "guide";
type PrintMode = "exam" | "key" | null;

function TeacherView({ onExit }: { onExit: () => void }) {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<TeacherTab>("questions");
  const [loginError, setLoginError] = useState("");
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set([examQuestions[0]?.id].filter(Boolean) as string[]));
  const [attemptQuery, setAttemptQuery] = useState("");
  const [selectedAttempt, setSelectedAttempt] = useState<StoredAttempt | null>(null);
  const [printMode, setPrintMode] = useState<PrintMode>(null);
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => loadAttempts());

  function login(event: FormEvent) {
    event.preventDefault();
    if (!password) {
      setLoginError("Please enter the teacher password.");
      return;
    }
    if (password !== TEACHER_PASSWORD) {
      setLoginError("Incorrect password. Please try again.");
      return;
    }
    setLoginError("");
    setAuthenticated(true);
    setAttempts(loadAttempts());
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
    const needle = query.trim().toLowerCase();
    return examQuestions.filter((question) => {
      if (sourceFilter !== "all" && question.source !== sourceFilter) return false;
      if (!needle) return true;
      const searchable = [question.title, question.lesson, question.repository, ...question.subQuestions.map((item) => item.prompt)].join(" ").toLowerCase();
      return searchable.includes(needle);
    });
  }, [query, sourceFilter]);

  const filteredAttempts = useMemo(() => {
    const needle = attemptQuery.trim().toLowerCase();
    return attempts.filter((attempt) => !needle || attempt.studentName.toLowerCase().includes(needle));
  }, [attemptQuery, attempts]);

  const averagePercentage = attempts.length ? Math.round((attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length) * 10) / 10 : 0;
  const highestScore = attempts.reduce((m, a) => Math.max(m, a.score), 0);

  const distribution = examQuestions.map((q, index) => ({
    number: index + 1,
    questionId: q.id,
    title: q.title,
    source: q.source,
    lesson: q.lesson,
    marks: q.subQuestions.reduce((sum, item) => sum + item.marks, 0),
    parts: q.subQuestions.length,
  }));

  function answerText(item: (typeof examQuestions)[number]["subQuestions"][number]): string {
    if (item.kind === "choice") return `${LETTERS[item.answer]}. ${item.options[item.answer]}`;
    if (item.kind === "order") return item.answer.join(" ");
    return item.accepted.join(" / ");
  }

  function kindLabel(item: (typeof examQuestions)[number]["subQuestions"][number]): string {
    if (item.kind === "choice") return "Choose one answer";
    if (item.kind === "order") return "Order the words";
    return "Short typed answer";
  }

  if (!authenticated) {
    return (
      <div className="teacher-login-shell">
        <header className="topbar">
          <button type="button" className="brand" onClick={onExit} style={{ background: "none", border: 0, cursor: "pointer" }}>
            <span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span>
          </button>
          <button type="button" className="button button-secondary" onClick={onExit}><HomeIcon />Student Exam</button>
        </header>
        <main className="teacher-login-main">
          <section className="teacher-login-card">
            <div className="login-lock"><LockIcon /></div>
            <span className="eyebrow">Independent entry point</span>
            <h1>Teacher Area</h1>
            <p>Open the complete question bank, answer keys, marking guide and stored student attempts on this device.</p>
            <form onSubmit={login} noValidate>
              <label htmlFor="teacher-password">Teacher Password</label>
              <div className="password-wrap"><LockIcon /><input id="teacher-password" type="password" value={password} onChange={(event) => { setPassword(event.target.value); setLoginError(""); }} placeholder="Enter password" autoComplete="current-password" /></div>
              <p className="password-hint">Default password: <strong>{TEACHER_PASSWORD}</strong></p>
              {loginError ? <p className="form-error" role="alert">{loginError}</p> : null}
              <button type="submit" className="button button-primary button-start" style={{ marginTop: 18 }}>Open Teacher Area</button>
            </form>
            <p className="security-note"><LockIcon /><span>This password is a simple classroom gate for the teacher view. It is not full account security.</span></p>
          </section>
        </main>
        <ContactStrip />
      </div>
    );
  }

  return (
    <div className="app-shell teacher-shell">
      <header className="topbar teacher-topbar no-print">
        <button type="button" className="brand" onClick={onExit} style={{ background: "none", border: 0, cursor: "pointer" }}>
          <span className="brand-icon"><BookIcon /></span><span>English Exam <small>Teacher Area</small></span>
        </button>
        <div className="topbar-actions">
          <button type="button" className="button button-secondary" onClick={onExit}><HomeIcon />Student Exam</button>
          <button type="button" className="button button-quiet" onClick={() => { setAuthenticated(false); setPassword(""); }}>Log out</button>
        </div>
      </header>

      <main className="teacher-main">
        <section className="teacher-heading">
          <div>
            <span className="eyebrow">Grade 4 · English</span>
            <h1>Question bank and answer key</h1>
            <p>Review every question, see accepted answers, print the exam, and check student attempts stored on this device.</p>
          </div>
          <div className="teacher-total"><strong>{TOTAL_MARKS}</strong><span>Total marks</span></div>
        </section>

        <div className="teacher-tabs no-print" role="tablist" aria-label="Teacher sections">
          <button type="button" role="tab" aria-selected={activeTab === "questions"} className={activeTab === "questions" ? "active" : ""} onClick={() => setActiveTab("questions")}><BookIcon />Questions <span>{examQuestions.length}</span></button>
          <button type="button" role="tab" aria-selected={activeTab === "attempts"} className={activeTab === "attempts" ? "active" : ""} onClick={() => setActiveTab("attempts")}><UserIcon />Attempts <span>{attempts.length}</span></button>
          <button type="button" role="tab" aria-selected={activeTab === "guide"} className={activeTab === "guide" ? "active" : ""} onClick={() => setActiveTab("guide")}><CheckIcon />Marking Guide</button>
        </div>

        {activeTab === "questions" ? (
          <section className="teacher-panel">
            <div className="panel-toolbar">
              <div><h2>All exam questions</h2><p>Every part includes the correct answer and a short explanation.</p></div>
              <div className="expand-buttons">
                <button type="button" className="text-button" onClick={() => setExpanded(new Set(examQuestions.map((q) => q.id)))}>Expand all</button>
                <button type="button" className="text-button" onClick={() => setExpanded(new Set())}>Collapse all</button>
              </div>
            </div>
            <div className="question-filters">
              <label className="search-field"><SearchIcon /><span className="sr-only">Search questions</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search questions, lessons or parts" /></label>
              <label className="filter-field">Source<select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}><option value="all">All sources</option><option value="curriculum">Curriculum repository</option><option value="grammar">Grammar repository</option></select></label>
            </div>
            {filteredQuestions.length === 0 ? <div className="empty-state"><SearchIcon /><h3>No matching questions</h3><p>Try a different search or source filter.</p></div> : null}
            <div className="teacher-question-list">
              {filteredQuestions.map((question) => {
                const questionNumber = examQuestions.findIndex((item) => item.id === question.id) + 1;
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
            <div className="panel-toolbar"><div><h2>Student attempts</h2><p>Review submitted answers, scores and performance details saved on this device.</p></div><button type="button" className="button button-secondary" onClick={() => setAttempts(loadAttempts())}><RefreshIcon />Refresh Attempts</button></div>
            <div className="attempt-stats"><div><span>Submitted attempts</span><strong>{attempts.length}</strong></div><div><span>Average percentage</span><strong>{averagePercentage}%</strong></div><div><span>Highest score</span><strong>{highestScore} / 100</strong></div></div>
            <label className="search-field attempt-search"><SearchIcon /><span className="sr-only">Search student attempts</span><input value={attemptQuery} onChange={(event) => setAttemptQuery(event.target.value)} placeholder="Search by student name" /></label>
            {attempts.length === 0 ? <div className="empty-state"><BookIcon /><h3>No student attempts yet</h3><p>Submitted exams on this device will appear here.</p></div> : filteredAttempts.length === 0 ? <div className="empty-state"><SearchIcon /><h3>No matching students</h3><p>Try another name.</p></div> : (
              <div className="attempt-table-wrap"><table className="attempt-table"><thead><tr><th>Attempt</th><th>Student Name</th><th>Score</th><th>Percentage</th><th>Correct</th><th>Unanswered</th><th>Action</th></tr></thead><tbody>{filteredAttempts.map((attempt) => <tr key={attempt.attemptId}><td title={attempt.attemptId}>#{attempt.id.slice(0, 8)}</td><td><strong>{attempt.studentName}</strong></td><td>{attempt.score} / {attempt.maxScore}</td><td>{attempt.percentage}%</td><td>{attempt.result.correctCount}</td><td>{attempt.result.unansweredCount}</td><td><button type="button" className="text-button" onClick={() => setSelectedAttempt(attempt)}>View Details<ArrowIcon /></button></td></tr>)}</tbody></table></div>
            )}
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
            <div className="distribution-table-wrap"><table className="distribution-table"><thead><tr><th>Question</th><th>Task</th><th>Source and lesson</th><th>Parts</th><th>Marks</th></tr></thead><tbody>{distribution.map((row) => <tr key={row.questionId}><td>Q{row.number}</td><td><strong>{row.title}</strong></td><td>{row.source === "curriculum" ? "Curriculum" : "Grammar"} · {row.lesson}</td><td>{row.parts}</td><td>{row.marks}</td></tr>)}</tbody><tfoot><tr><td colSpan={3}>Total</td><td>100</td><td>100</td></tr></tfoot></table></div>
          </section>
        ) : null}
      </main>

      {selectedAttempt ? (
        <div className="attempt-modal no-print" role="dialog" aria-modal="true" aria-labelledby="attempt-title">
          <button type="button" className="modal-backdrop" onClick={() => setSelectedAttempt(null)} aria-label="Close attempt details" />
          <section className="attempt-modal-panel">
            <header className="modal-header"><div><span className="eyebrow">Attempt #{selectedAttempt.id.slice(0, 8)}</span><h2 id="attempt-title">{selectedAttempt.studentName}'s submitted answers</h2></div><button type="button" className="icon-button" onClick={() => setSelectedAttempt(null)} aria-label="Close"><CloseIcon /></button></header>
            <div className="modal-results"><ResultView result={selectedAttempt.result} compact /></div>
          </section>
        </div>
      ) : null}

      {printMode ? (
        <main className="print-document">
          <header className="print-header">
            <h1>English Exam – Grade 4</h1>
            <h2>{printMode === "key" ? "Answer Key and Marking Guide" : "Printable Examination"}</h2>
            {printMode !== "key" ? <p>Student Name: __________________________________________</p> : <p>Total: 100 marks · 16 main questions · 100 parts</p>}
            <p>{printMode === "key" ? "For teacher use. Each part, accepted answer, explanation and mark is listed below." : "Answer every part. Choose, type, or put the words in order. Check your answers before submission."}</p>
          </header>
          {examQuestions.map((question, questionIndex) => (
            <section className="print-question" key={question.id}>
              <h3>Question {questionIndex + 1}: {question.title}{printMode === "key" ? ` — ${question.subQuestions.reduce((sum, item) => sum + item.marks, 0)} marks` : ""}</h3>
              <p className="print-instruction">{question.instruction}</p>
              {printMode === "key" ? <p className="print-reference"><strong>Reference:</strong> {question.repository} · {question.lesson} · {question.sourceFile}</p> : null}
              {question.passage ? <div className="print-passage"><strong>{question.passage.title}</strong>{question.passage.lines.map((line) => <p key={line}>{line}</p>)}</div> : null}
              {question.wordBank ? <p><strong>Word bank:</strong> {question.wordBank.join(" · ")}</p> : null}
              <ol className="print-parts">
                {question.subQuestions.map((item) => (
                  <li key={item.id}>
                    <p>{item.prompt}{item.kind === "text" && item.arabic ? <>: <span dir="rtl" lang="ar">{item.arabic}</span></> : null}</p>
                    {printMode !== "key" && item.kind === "choice" ? <div className="print-options">{item.options.map((option, index) => <span key={option}>□ {LETTERS[index]}. {option}</span>)}</div> : null}
                    {printMode !== "key" && item.kind === "order" ? <p>Words: {item.tokens.join(" · ")}</p> : null}
                    {printMode !== "key" ? <div className="print-answer-line">Answer: ______________________________________________________________</div> : null}
                    {printMode === "key" ? <><p><strong>Correct answer ({item.marks} mark):</strong> {answerText(item)}</p><p><strong>Explanation:</strong> {item.explanation}</p></> : null}
                  </li>
                ))}
              </ol>
              {printMode === "key" ? <p className="print-marking"><strong>Marking criteria:</strong> {question.markingNote}</p> : null}
            </section>
          ))}
          {printMode === "key" ? <footer className="print-footer">Engineer Somer Shaheen · Phone: 0930215022</footer> : null}
        </main>
      ) : null}

      <ContactStrip />
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState<Phase>("welcome");
  const [questions] = useState<PublicMainQuestion[]>(() => getPublicExam());
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [muted, setMuted] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [nameError, setNameError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [startAt, setStartAt] = useState<string | null>(null);
  const [submitAt, setSubmitAt] = useState<string | null>(null);
  const [reportText, setReportText] = useState("");
  const questionCardRef = useRef<HTMLElement>(null);
  const outbox = useRef<SubmissionPayload | null>(null);
  const sending = useRef<SubmissionPayload | null>(null);

  // Retry pending submissions on load
  useEffect(() => {
    void retryPending();
  }, []);

  // Load saved state
  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const saved = JSON.parse(savedRaw) as SavedExam;
        if (saved.version === 1) {
          setStudentName(typeof saved.studentName === "string" ? saved.studentName : "");
          setAnswers(saved.answers && typeof saved.answers === "object" ? saved.answers : {});
          setCurrentIndex(Number.isInteger(saved.currentIndex) ? Math.max(0, Math.min(15, saved.currentIndex)) : 0);
          if (typeof saved.attemptId === "string") setAttemptId(saved.attemptId);
          if (typeof saved.startAt === "string") setStartAt(saved.startAt);
          if (typeof saved.submitAt === "string") setSubmitAt(saved.submitAt);
          if (typeof saved.reportText === "string") setReportText(saved.reportText);
          if (saved.phase === "results" && saved.result) {
            setResult(saved.result);
            setPhase("results");
          } else if (saved.phase === "exam") {
            setPhase("exam");
          }
        }
      }
      setMuted(localStorage.getItem(MUTE_KEY) === "true");
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist state
  useEffect(() => {
    if (!hydrated) return;
    const saved: SavedExam = {
      version: 1,
      phase: phase === "teacher" ? "welcome" : phase,
      studentName,
      answers,
      currentIndex,
      result,
      attemptId,
      startAt,
      submitAt,
      reportText,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      /* ignore */
    }
  }, [answers, attemptId, currentIndex, hydrated, phase, reportText, result, startAt, studentName, submitAt]);

  useEffect(() => {
    if (hydrated) {
      try { localStorage.setItem(MUTE_KEY, String(muted)); } catch { /* ignore */ }
    }
  }, [hydrated, muted]);

  useEffect(() => {
    if (phase !== "results" || !result) return;
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [phase, result]);

  const answeredParts = useMemo(
    () => questions.reduce((sum, question) => sum + question.subQuestions.filter((item) => answered(answers[item.id])).length, 0),
    [answers, questions],
  );
  const totalParts = useMemo(() => questions.reduce((sum, question) => sum + question.subQuestions.length, 0), [questions]);
  const completeQuestions = useMemo(
    () => questions.filter((question) => question.subQuestions.every((item) => answered(answers[item.id]))).length,
    [answers, questions],
  );
  const incompleteQuestions = questions.length - completeQuestions;
  const unansweredPartsCount = totalParts - answeredParts;
  const currentQuestion = questions[currentIndex];

  function moveToQuestion(index: number) {
    setCurrentIndex(index);
    setSubmitError("");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => questionCardRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }));
  }

  function startExam(event: FormEvent) {
    event.preventDefault();
    if (!validName(studentName)) {
      setNameError("Please enter your name using at least two letters.");
      return;
    }
    if (questions.length !== 16) {
      setNameError("The exam could not be loaded. Please refresh the page.");
      return;
    }
    const cleanName = studentName.trim();
    setStudentName(cleanName);
    setNameError("");
    setPhase("exam");
    if (!startAt) setStartAt(new Date().toISOString());
    if (!attemptId) setAttemptId(newAttemptId());
    playExamSound("start", muted);
  }

  function updateAnswer(id: string, value: AnswerValue) {
    setAnswers((previous) => ({ ...previous, [id]: value }));
    setSubmitError("");
  }

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload) return;
    sending.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      if (sending.current === payload) sending.current = null;
      if (outbox.current === payload) setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  const handleResend = useCallback(() => {
    if (outbox.current) sendResult(outbox.current);
  }, [sendResult]);

  async function submitExamConfirmed() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const cleanName = studentName.trim();
      const nowIso = new Date().toISOString();
      const startedIso = startAt || nowIso;
      const finalAttemptId = attemptId || newAttemptId();
      const graded = gradeExam(cleanName, answers);
      const report = buildTxtReport(graded);
      const file = reportFileName(cleanName);

      // Download report in the same user-gesture flow
      triggerDownload(report, file);

      setAttemptId(finalAttemptId);
      setStartAt(startedIso);
      setSubmitAt(nowIso);
      setReportText(report);
      setResult(graded);
      setPhase("results");
      setShowReview(false);
      playExamSound("submit", muted);
      window.scrollTo({ top: 0, behavior: "auto" });

      // Save local attempt for teacher view
      saveAttempt({
        id: finalAttemptId,
        attemptId: finalAttemptId,
        studentName: cleanName,
        score: graded.score,
        maxScore: graded.maxScore,
        percentage: graded.percentage,
        submittedAt: nowIso,
        result: graded,
      });

      // Build and send payload (background)
      try {
        const payload = buildPayload({
          attemptId: finalAttemptId,
          studentName: cleanName,
          startAt: new Date(startedIso),
          submitAt: new Date(nowIso),
          answers,
          result: graded,
          reportText: report,
        });
        outbox.current = payload;
        sendResult(payload);
      } catch {
        outbox.current = null;
        setSendStatus("failed");
      }
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Your exam could not be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function openReview() {
    setSubmitError("");
    setShowReview(true);
  }

  function restartExam() {
    setPhase("welcome");
    setStudentName("");
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setSubmitError("");
    setShowReview(false);
    setSendStatus("idle");
    setAttemptId(null);
    setStartAt(null);
    setSubmitAt(null);
    setReportText("");
    outbox.current = null;
    sending.current = null;
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const soundButton = (
    <button
      type="button"
      className="icon-button sound-button no-print"
      onClick={() => setMuted((value) => !value)}
      aria-label={muted ? "Turn sound on" : "Mute sound"}
      title={muted ? "Turn sound on" : "Mute sound"}
    >
      <SoundIcon muted={muted} />
      <span>{muted ? "Sound off" : "Sound on"}</span>
    </button>
  );

  if (!hydrated) {
    return <main className="loading-screen"><BookIcon /><p>Loading English Exam…</p></main>;
  }

  if (phase === "teacher") {
    return <TeacherView onExit={() => setPhase("welcome")} />;
  }

  if (phase === "results" && result) {
    return (
      <div className="app-shell results-shell">
        <header className="topbar no-print">
          <button type="button" className="brand" onClick={() => setPhase("welcome")} style={{ background: "none", border: 0, cursor: "pointer" }}>
            <span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span>
          </button>
          {soundButton}
        </header>
        <main className="results-main">
          <ResultView result={result} onRestart={restartExam} sendStatus={sendStatus} onResend={handleResend} />
        </main>
        <ContactStrip />
      </div>
    );
  }

  if (phase === "exam" && currentQuestion) {
    return (
      <div className="app-shell exam-shell">
        <header className="topbar exam-topbar no-print">
          <button type="button" className="brand" onClick={() => setPhase("welcome")} style={{ background: "none", border: 0, cursor: "pointer" }}>
            <span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span>
          </button>
          <div className="topbar-actions">
            <span className="student-chip"><UserIcon />{studentName}</span>
            {soundButton}
          </div>
        </header>
        <main className="exam-layout">
          <aside className="exam-sidebar no-print" aria-label="Question navigation">
            <div className="progress-card">
              <div className="progress-label"><span>Your progress</span><strong>{completeQuestions} of 16</strong></div>
              <div className="progress-track" role="progressbar" aria-valuenow={completeQuestions} aria-valuemin={0} aria-valuemax={16} aria-label="Completed main questions">
                <span style={{ width: `${(completeQuestions / 16) * 100}%` }} />
              </div>
              <p>{answeredParts} of {totalParts} parts answered</p>
            </div>
            <div className="question-nav-heading"><span>Questions</span><span className="save-status"><CheckIcon /> Saved on this device</span></div>
            <nav className="question-grid">
              {questions.map((question, index) => {
                const complete = question.subQuestions.every((item) => answered(answers[item.id]));
                const started = question.subQuestions.some((item) => answered(answers[item.id]));
                const status = complete ? "Answered" : started ? "Partly answered" : "Unanswered";
                return (
                  <button
                    type="button"
                    key={question.id}
                    className={`question-number${index === currentIndex ? " current" : ""}${complete ? " complete" : started ? " started" : ""}`}
                    onClick={() => moveToQuestion(index)}
                    aria-current={index === currentIndex ? "step" : undefined}
                    aria-label={`Question ${index + 1}: ${status}`}
                    title={`Question ${index + 1}: ${status}`}
                  >
                    {index + 1}{complete ? <CheckIcon /> : null}
                  </button>
                );
              })}
            </nav>
            <div className="nav-key"><span><i className="key-dot complete-dot" />Answered</span><span><i className="key-dot" />Unanswered</span></div>
          </aside>

          <div className="exam-workspace">
            <article className="question-card" key={currentQuestion.id} ref={questionCardRef}>
              <header className="question-card-header">
                <div>
                  <span className="question-kicker">Question {currentIndex + 1} of 16</span>
                  <h1>{currentQuestion.title}</h1>
                </div>
                <span className="parts-pill">{currentQuestion.subQuestions.length} parts</span>
              </header>
              <p className="question-instruction">{currentQuestion.instruction}</p>
              {currentQuestion.passage ? (
                <div className="reading-panel">
                  <h2>{currentQuestion.passage.title}</h2>
                  {currentQuestion.passage.lines.map((line) => <p key={line}>{line}</p>)}
                </div>
              ) : null}
              {currentQuestion.wordBank ? (
                <div className="subject-bank" aria-label="Word bank">{currentQuestion.wordBank.map((word) => <span key={word}>{word}</span>)}</div>
              ) : null}
              <div className={`sub-question-list${currentQuestion.id === "c-vocabulary" ? " vocabulary-grid" : ""}`}>
                {currentQuestion.subQuestions.map((item, index) => (
                  <section className="sub-question" key={item.id} aria-labelledby={`${item.id}-prompt`}>
                    <div className="sub-question-heading">
                      <span className="part-number">Part {index + 1}</span>
                      {answered(answers[item.id]) ? <span className="answered-label"><CheckIcon />Answered</span> : <span className="unanswered-label">Not answered yet</span>}
                    </div>
                    <h3 id={`${item.id}-prompt`}>{item.prompt}</h3>
                    <QuestionInput item={item} value={answers[item.id]} onChange={(value) => updateAnswer(item.id, value)} />
                  </section>
                ))}
              </div>
            </article>

            <div className="exam-bottom-bar no-print">
              <button type="button" className="button button-secondary" onClick={() => moveToQuestion(currentIndex - 1)} disabled={currentIndex === 0}>
                <ArrowIcon direction="left" /> Previous
              </button>
              <div className="submit-group">
                {incompleteQuestions > 0 ? <p className="unanswered-notice">{incompleteQuestions} {incompleteQuestions === 1 ? "question has" : "questions have"} unanswered parts. You can still submit.</p> : <p className="ready-notice"><CheckIcon />All questions are answered.</p>}
                {submitError ? <p className="form-error submit-error" role="alert">{submitError}</p> : null}
                <button type="button" className="button button-submit" onClick={openReview} disabled={submitting}>Review &amp; Submit</button>
              </div>
              <button type="button" className="button button-primary" onClick={() => moveToQuestion(currentIndex + 1)} disabled={currentIndex === 15}>
                Next <ArrowIcon />
              </button>
            </div>
          </div>
        </main>

        {showReview ? (
          <div className="attempt-modal no-print" role="dialog" aria-modal="true" aria-labelledby="review-title">
            <button type="button" className="modal-backdrop" onClick={() => setShowReview(false)} aria-label="Close review" />
            <section className="attempt-modal-panel" style={{ maxWidth: 760 }}>
              <header className="modal-header">
                <div>
                  <span className="eyebrow">Before you submit</span>
                  <h2 id="review-title">Review your answers</h2>
                </div>
                <button type="button" className="icon-button" onClick={() => setShowReview(false)} aria-label="Close"><CloseIcon /></button>
              </header>
              <div className="modal-results" style={{ padding: 22 }}>
                <p style={{ marginTop: 0, color: "var(--muted)" }}>
                  You answered <strong>{answeredParts}</strong> of <strong>{totalParts}</strong> parts.
                  {unansweredPartsCount > 0 ? ` ${unansweredPartsCount} part${unansweredPartsCount === 1 ? " is" : "s are"} still unanswered.` : " All parts are answered."}
                </p>
                <div className="question-score-strip" style={{ marginTop: 14 }}>
                  {questions.map((question, index) => {
                    const done = question.subQuestions.filter((item) => answered(answers[item.id])).length;
                    const total = question.subQuestions.length;
                    const complete = done === total;
                    return (
                      <button
                        key={question.id}
                        type="button"
                        className="question-score-link"
                        onClick={() => { setShowReview(false); moveToQuestion(index); }}
                        style={{ cursor: "pointer", borderColor: complete ? "#b8d8d4" : undefined, background: complete ? "#f5fbfa" : "white" }}
                        title={`Open question ${index + 1}`}
                      >
                        <span>Q{index + 1}</span><strong>{done}/{total}</strong>
                      </button>
                    );
                  })}
                </div>
                {submitError ? <p className="form-error submit-error" role="alert">{submitError}</p> : null}
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18, flexWrap: "wrap" }}>
                  <button type="button" className="button button-secondary" onClick={() => setShowReview(false)}>Go back</button>
                  <button type="button" className="button button-submit" onClick={() => void submitExamConfirmed()} disabled={submitting}>
                    {submitting ? "Submitting..." : "Submit Exam"}
                  </button>
                </div>
              </div>
            </section>
          </div>
        ) : null}

        <ContactStrip />
      </div>
    );
  }

  return (
    <div className="app-shell welcome-shell">
      <header className="topbar welcome-topbar">
        <button type="button" className="brand" onClick={() => setPhase("welcome")} style={{ background: "none", border: 0, cursor: "pointer" }}>
          <span className="brand-icon"><BookIcon /></span><span>English Exam <small>Grade 4</small></span>
        </button>
        <div className="topbar-actions">
          {soundButton}
          <button type="button" className="teacher-link" onClick={() => setPhase("teacher")} style={{ background: "none", border: 0, cursor: "pointer" }}>
            <LockIcon />Teacher Area
          </button>
        </div>
      </header>
      <main className="welcome-main">
        <section className="welcome-panel">
          <div className="welcome-copy">
            <span className="eyebrow entrance entrance-1">Ready to show what you know?</span>
            <h1 className="entrance entrance-2">English Exam <span>– Grade 4</span></h1>
            <p className="welcome-lead entrance entrance-3">Read carefully, try every part, and do your best. Your answers are saved on this device as you work.</p>
            <div className="quick-facts entrance entrance-3" aria-label="Exam facts">
              <span><strong>16</strong> main questions</span><span><strong>100</strong> short parts</span><span><strong>1</strong> final report</span>
            </div>
            <form className="start-form entrance entrance-4" onSubmit={startExam} noValidate>
              <label htmlFor="student-name">Student Name <span>Required</span></label>
              <div className={`name-input-wrap${nameError ? " has-error" : ""}`}>
                <UserIcon />
                <input
                  id="student-name"
                  name="studentName"
                  type="text"
                  autoComplete="name"
                  maxLength={80}
                  value={studentName}
                  onChange={(event) => { setStudentName(event.target.value); setNameError(""); }}
                  placeholder="Enter your full name"
                  aria-describedby={nameError ? "name-error" : undefined}
                  aria-invalid={Boolean(nameError)}
                  required
                />
              </div>
              {nameError ? <p className="form-error" id="name-error" role="alert">{nameError}</p> : null}
              <button type="submit" className="button button-start">
                Start Exam<ArrowIcon />
              </button>
            </form>
          </div>
          <div className="welcome-visual entrance entrance-3" aria-hidden="true">
            <div className="visual-orbit orbit-one">A</div><div className="visual-orbit orbit-two">B</div><div className="visual-orbit orbit-three">C</div>
            <svg viewBox="0 0 520 430" className="book-illustration">
              <path className="visual-shadow" d="M76 358c80 46 296 46 370-4-73-26-290-27-370 4Z" />
              <path className="visual-book-left" d="M77 113c75-32 137-15 181 31v205c-47-37-110-49-181-21V113Z" />
              <path className="visual-book-right" d="M443 113c-75-32-137-15-181 31v205c47-37 110-49 181-21V113Z" />
              <path className="visual-page-line" d="M111 161c45-11 79-3 111 18M111 202c45-11 79-3 111 18M111 243c45-11 79-3 111 18M409 161c-45-11-79-3-111 18M409 202c-45-11-79-3-111 18M409 243c-45-11-79-3-111 18" />
              <path className="visual-pencil" d="m346 54 30 22-117 164-38 12 12-38L346 54Z" />
              <path className="visual-pencil-tip" d="m221 252-12-38 25 26-13 12Z" />
              <circle className="visual-accent-circle" cx="101" cy="70" r="24" />
              <path className="visual-check" d="m89 70 9 9 17-20" />
            </svg>
            <div className="visual-note"><CheckIcon /><span>Your progress stays with you</span></div>
          </div>
        </section>
        <section className="instructions-panel" aria-labelledby="instructions-title">
          <div><span className="eyebrow">Before you begin</span><h2 id="instructions-title">Simple instructions</h2></div>
          <ol>
            <li><span>1</span><p><strong>Enter your name.</strong> This is the only information you need.</p></li>
            <li><span>2</span><p><strong>Answer every part.</strong> Choose, type, or put words in order.</p></li>
            <li><span>3</span><p><strong>Use the question numbers.</strong> You can go back and change an answer.</p></li>
            <li><span>4</span><p><strong>Submit when you are ready.</strong> Your score and explanations will appear after submission.</p></li>
          </ol>
        </section>
      </main>
      <ContactStrip />
    </div>
  );
}
