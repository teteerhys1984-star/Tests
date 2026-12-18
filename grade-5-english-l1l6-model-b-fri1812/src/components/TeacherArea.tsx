import React, { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  KeyRound,
  Lock,
  Printer,
  Send,
  Trash2,
  Users,
  XCircle,
  MinusCircle,
} from "lucide-react";
import {
  EXAM_QUESTIONS,
  READING_PASSAGES_TRACEABILITY,
  VOCABULARY_TRACEABILITY,
} from "../data/examQuestions";
import type { ExamResult } from "../types/exam";
import type { SendStatus } from "../utils/submission";
import {
  downloadTxtReport,
  getDisplayCorrectAnswer,
  getDisplaySubmittedAnswer,
} from "../utils/grading";

interface TeacherAreaProps {
  attempts: ExamResult[];
  isUnlocked: boolean;
  onUnlock: () => void;
  onLockAndExit: () => void;
  onClearAttempts: () => void;
  onResendResults: () => void;
  sendStatus: SendStatus;
}

type TeacherTab = "keys" | "sources" | "attempts";

export const TeacherArea: React.FC<TeacherAreaProps> = ({
  attempts,
  isUnlocked,
  onUnlock,
  onLockAndExit,
  onClearAttempts,
  onResendResults,
  sendStatus,
}) => {
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<TeacherTab>("keys");
  const [selectedAttemptIndex, setSelectedAttemptIndex] = useState<
    number | null
  >(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "somer173") {
      setAuthError("");
      setPassword("");
      onUnlock();
    } else {
      setAuthError("Incorrect password. Please try again.");
    }
  };

  if (!isUnlocked) {
    return (
      <div className="mx-auto max-w-md px-4 py-10">
        <div className="rounded-3xl border-2 border-violet-200 bg-white p-6 shadow-lg sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-700">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-center font-display text-2xl font-bold text-[#2d2438]">
            Teacher Area
          </h1>
          <p className="mt-1 text-center text-sm font-medium text-[#5c4d73]">
            Enter the teacher password to access answer keys, curriculum
            sources, and student results.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="teacher-password-input"
                className="block text-sm font-bold text-[#2d2438]"
              >
                Password
              </label>
              <input
                id="teacher-password-input"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError("");
                }}
                placeholder="Enter teacher password"
                className="mt-1.5 w-full rounded-2xl border-2 border-violet-200 px-4 py-3 text-base font-semibold text-[#2d2438] focus:border-violet-500 focus:outline-none focus:ring-3 focus:ring-violet-100"
              />
              {authError && (
                <p
                  role="alert"
                  className="mt-2 text-sm font-semibold text-rose-600"
                >
                  {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-purple-700 px-5 py-3.5 font-display text-base font-bold text-white shadow-sm transition hover:brightness-105"
            >
              Unlock Teacher Area
            </button>

            <button
              type="button"
              onClick={onLockAndExit}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Exam</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const reviewedAttempt =
    selectedAttemptIndex !== null ? attempts[selectedAttemptIndex] : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:py-8">
      {/* Top Bar */}
      <div className="no-print flex flex-col justify-between gap-4 rounded-3xl border-2 border-violet-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#2d2438]">
            Teacher Area – Grade 5 English Exam
          </h1>
          <p className="text-sm font-medium text-[#5c4d73]">
            Lessons 1–6 Answer Keys, Grading Criteria, Sources &amp; Student
            Results
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-violet-200 bg-violet-50 px-4 py-2 text-sm font-bold text-violet-800 transition hover:bg-violet-100"
          >
            <Printer className="h-4 w-4" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={onLockAndExit}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-800 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Exit Teacher Area</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="no-print mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab("keys");
            setSelectedAttemptIndex(null);
          }}
          className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "keys"
              ? "border-violet-600 bg-violet-600 text-white"
              : "border-violet-200 bg-white text-violet-900 hover:bg-violet-50"
          }`}
        >
          <KeyRound className="h-4 w-4" />
          <span>Answer Keys &amp; Grading (45 Items)</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("sources");
            setSelectedAttemptIndex(null);
          }}
          className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "sources"
              ? "border-violet-600 bg-violet-600 text-white"
              : "border-violet-200 bg-white text-violet-900 hover:bg-violet-50"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Vocabulary &amp; Reading Sources</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("attempts")}
          className={`inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "attempts"
              ? "border-violet-600 bg-violet-600 text-white"
              : "border-violet-200 bg-white text-violet-900 hover:bg-violet-50"
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Student Attempts ({attempts.length})</span>
        </button>
      </div>

      {/* TAB 1: ANSWER KEYS & GRADING */}
      {activeTab === "keys" && (
        <div className="mt-6 space-y-6">
          {/* Grading Criteria & Mark Allocation */}
          <div className="print-only-clean rounded-3xl border-2 border-amber-200 bg-white p-5 sm:p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-[#2d2438]">
              <ClipboardList className="h-5 w-5 text-amber-600" />
              <span>Grading Criteria, Mark Allocation &amp; Partial-Credit Rules</span>
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-amber-50/70 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                  Total Structure
                </div>
                <p className="mt-1 text-sm font-semibold text-[#2d2438]">
                  15 main questions × 3 independent sub-questions ={" "}
                  <strong>45 sub-questions</strong>.
                </p>
              </div>
              <div className="rounded-2xl bg-violet-50/70 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-violet-800">
                  Mark Allocation
                </div>
                <p className="mt-1 text-sm font-semibold text-[#2d2438]">
                  <strong>1 mark</strong> per sub-question (3 marks per main
                  question). Total exam score = <strong>45 marks</strong> (100%).
                </p>
              </div>
              <div className="rounded-2xl bg-rose-50/70 p-4">
                <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                  Partial-Credit Rules
                </div>
                <p className="mt-1 text-sm font-semibold text-[#2d2438]">
                  Every sub-question is graded independently (1 or 0 marks).
                  Partial credit inside a single sub-question does not apply;
                  a student earns 1, 2, or 3 marks across a main question.
                </p>
              </div>
            </div>
            <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-[#43335a]">
              <li>
                <strong>Vocabulary items (Q2, Q6, Q10, Q13, Q15):</strong>{" "}
                Correct English spelling only. Leading/trailing spaces and
                uppercase/lowercase differences are accepted; misspelled answers
                receive 0 marks.
              </li>
              <li>
                <strong>Reading True/False (Q3, Q9):</strong> Exact match to
                True or False (1 mark each).
              </li>
              <li>
                <strong>Multiple Choice &amp; Short Dialogues (Q1, Q4, Q8, Q12, Q14):</strong>{" "}
                Exact match to option A, B, C, or D (1 mark each).
              </li>
              <li>
                <strong>Word Ordering (Q5):</strong> Complete sentence in the
                exact grammatical word order shown in the key (1 mark each).
              </li>
              <li>
                <strong>Matching &amp; Word Bank (Q7, Q11):</strong> Exact word
                or phrase selection from the box (1 mark each).
              </li>
            </ul>
          </div>

          {/* All 15 Questions & 45 Sub-questions */}
          <div className="space-y-4">
            {EXAM_QUESTIONS.map((q) => (
              <div
                key={q.id}
                className="print-only-clean rounded-3xl border-2 border-violet-100 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#2d2438]">
                      Question {q.number} —{" "}
                      <span className="text-violet-700 capitalize">
                        {q.format.replace("-", " ")}
                      </span>
                    </h3>
                    <p className="text-sm font-medium text-[#5c4d73]">
                      {q.instruction}
                    </p>
                  </div>
                  <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-800">
                    3 marks (1 × 3)
                  </span>
                </div>

                {q.passage && (
                  <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/40 p-4 text-sm text-[#2d2438]">
                    <div className="font-bold text-amber-900">
                      Reading Passage: {q.passage.title} (Lesson{" "}
                      {q.passage.sourceLesson} · {q.passage.sourcePage} ·{" "}
                      <code>{q.passage.sourceFile}</code>)
                    </div>
                    <div className="mt-2 space-y-2">
                      {q.passage.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 space-y-3">
                  {q.subQuestions.map((sq) => (
                    <div
                      key={sq.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-violet-600 text-xs font-bold text-white">
                            {sq.label}
                          </span>
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                            {sq.difficulty}
                          </span>
                          <span className="rounded-full bg-pink-100 px-2.5 py-0.5 text-xs font-bold text-pink-900">
                            Lesson {sq.sourceLesson}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-slate-500">
                          {sq.sourceRef}
                        </span>
                      </div>

                      <div className="mt-2 text-sm font-bold text-[#2d2438]">
                        {sq.promptArabic ? (
                          <span>
                            Prompt (Arabic):{" "}
                            <span
                              dir="rtl"
                              lang="ar"
                              className="rounded bg-amber-100 px-2 py-0.5"
                            >
                              {sq.promptArabic}
                            </span>
                          </span>
                        ) : sq.matchPrompt ? (
                          <span>Prompt: {sq.matchPrompt}</span>
                        ) : (
                          <span className="whitespace-pre-line">
                            Prompt: {sq.prompt}
                          </span>
                        )}
                      </div>

                      {sq.shuffledWords && (
                        <div className="mt-1 text-xs font-semibold text-slate-600">
                          Shuffled tiles: {sq.shuffledWords.join(" / ")}
                        </div>
                      )}

                      {sq.options && (
                        <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                          {sq.options.map((opt) => (
                            <div
                              key={opt.letter}
                              className={`rounded-lg px-2.5 py-1.5 font-semibold ${
                                opt.letter === sq.correctAnswer
                                  ? "bg-emerald-100 text-emerald-900"
                                  : "bg-white text-slate-700"
                              }`}
                            >
                              {opt.letter}. {opt.text}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-2.5 text-sm">
                        <span className="font-bold text-emerald-700">
                          Answer Key: {getDisplayCorrectAnswer(sq)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-[#43335a] sm:text-sm">
                        <strong>Explanation:</strong> {sq.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: VOCABULARY (15) & READING PASSAGES (2) SOURCES */}
      {activeTab === "sources" && (
        <div className="mt-6 space-y-6">
          {/* 15 Vocabulary Words Table */}
          <div className="print-only-clean rounded-3xl border-2 border-violet-100 bg-white p-5 sm:p-6">
            <h2 className="font-display text-xl font-bold text-[#2d2438]">
              15 Curriculum Vocabulary Words — Exact Repository Sources
            </h2>
            <p className="mt-1 text-sm text-[#5c4d73]">
              Every Arabic prompt and English answer is extracted directly from
              the <code>vocabulary</code> arrays of Lessons 1–6.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-violet-100 bg-violet-50/70 text-xs font-extrabold uppercase tracking-wider text-violet-900">
                    <th className="px-3 py-3">#</th>
                    <th className="px-3 py-3">Item</th>
                    <th className="px-3 py-3">Arabic Prompt</th>
                    <th className="px-3 py-3">English Answer</th>
                    <th className="px-3 py-3">Difficulty</th>
                    <th className="px-3 py-3">Source Lesson &amp; File</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {VOCABULARY_TRACEABILITY.map((v, i) => (
                    <tr key={v.questionLabel} className="hover:bg-rose-50/30">
                      <td className="px-3 py-2.5 font-bold text-slate-500">
                        {i + 1}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-violet-800">
                        {v.questionLabel}
                      </td>
                      <td
                        dir="rtl"
                        lang="ar"
                        className="px-3 py-2.5 text-base font-bold text-[#3b2314]"
                      >
                        {v.arabic}
                      </td>
                      <td className="px-3 py-2.5 font-bold text-emerald-700">
                        {v.english}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-amber-800">
                        {v.difficulty}
                      </td>
                      <td className="px-3 py-2.5 text-xs font-medium text-slate-600">
                        Lesson {v.sourceLesson} — {v.sourceRef}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2 Reading Passages Table */}
          <div className="print-only-clean rounded-3xl border-2 border-violet-100 bg-white p-5 sm:p-6">
            <h2 className="font-display text-xl font-bold text-[#2d2438]">
              2 Reading Comprehension Passages — Exact Source Locations
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b-2 border-violet-100 bg-violet-50/70 text-xs font-extrabold uppercase tracking-wider text-violet-900">
                    <th className="px-3 py-3">Question</th>
                    <th className="px-3 py-3">Passage Title</th>
                    <th className="px-3 py-3">Source Lesson</th>
                    <th className="px-3 py-3">Book Page</th>
                    <th className="px-3 py-3">Repository File</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {READING_PASSAGES_TRACEABILITY.map((rp) => (
                    <tr key={rp.questionLabel}>
                      <td className="px-3 py-3 font-bold text-violet-800">
                        {rp.questionLabel}
                      </td>
                      <td className="px-3 py-3 font-bold text-[#2d2438]">
                        {rp.title}
                      </td>
                      <td className="px-3 py-3 font-semibold text-pink-700">
                        Lesson {rp.sourceLesson}
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-700">
                        {rp.sourcePage}
                      </td>
                      <td className="px-3 py-3 text-xs font-mono text-slate-600">
                        syrian-english-curriculum-platform/src/data/{rp.sourceFile}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STUDENT ATTEMPTS & INDIVIDUAL REVIEW */}
      {activeTab === "attempts" && (
        <div className="mt-6 space-y-5">
          {attempts.length === 0 ? (
            <div className="rounded-3xl border-2 border-violet-100 bg-white p-8 text-center">
              <p className="font-display text-lg font-bold text-[#2d2438]">
                No student attempts recorded yet.
              </p>
              <p className="mt-1 text-sm text-[#5c4d73]">
                Submitted student exams will appear here automatically.
              </p>
            </div>
          ) : reviewedAttempt ? (
            <div className="space-y-4">
              <div className="no-print flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedAttemptIndex(null)}
                  className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-violet-200 bg-white px-4 py-2 text-sm font-bold text-violet-800 hover:bg-violet-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to All Attempts</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadTxtReport(reviewedAttempt)}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Student TXT Report</span>
                </button>
              </div>

              <div className="print-only-clean rounded-3xl border-2 border-violet-200 bg-white p-5 sm:p-6">
                <h2 className="font-display text-xl font-bold text-[#2d2438]">
                  Individual Review — {reviewedAttempt.studentName} (Attempt #
                  {reviewedAttempt.attemptNumber})
                </h2>
                <div className="mt-2 flex flex-wrap gap-3 text-sm font-bold">
                  <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-800">
                    Score: {reviewedAttempt.score} / {reviewedAttempt.totalMarks}{" "}
                    ({reviewedAttempt.percentage}%)
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
                    Correct: {reviewedAttempt.correctCount}
                  </span>
                  <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-800">
                    Incorrect: {reviewedAttempt.incorrectCount}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                    Unanswered: {reviewedAttempt.unansweredCount}
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {reviewedAttempt.gradedQuestions.map((gq) => (
                    <div
                      key={gq.question.id}
                      className="rounded-2xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="font-display font-bold text-[#2d2438]">
                          Question {gq.question.number}
                        </span>
                        <span className="text-xs font-extrabold text-violet-700">
                          {gq.marksAwarded} / 3 marks
                        </span>
                      </div>
                      <div className="mt-2.5 space-y-2">
                        {gq.items.map((item) => {
                          const sq = item.subQuestion;
                          return (
                            <div
                              key={sq.id}
                              className="flex flex-col justify-between gap-1 rounded-xl bg-slate-50 px-3 py-2 text-xs sm:flex-row sm:items-center sm:text-sm"
                            >
                              <div className="font-semibold text-[#2d2438]">
                                <span className="mr-1.5 font-bold uppercase text-violet-700">
                                  ({sq.label})
                                </span>
                                {sq.promptArabic
                                  ? `Arabic: ${sq.promptArabic}`
                                  : sq.matchPrompt ||
                                    (sq.prompt || "").replace(/\n/g, " ")}
                              </div>
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <span className="text-slate-600">
                                  Submitted:{" "}
                                  <strong>
                                    {getDisplaySubmittedAnswer(
                                      sq,
                                      item.submittedAnswer
                                    )}
                                  </strong>
                                </span>
                                <span className="text-slate-500">|</span>
                                <span className="text-emerald-700">
                                  Key:{" "}
                                  <strong>{getDisplayCorrectAnswer(sq)}</strong>
                                </span>
                                {!item.isAnswered ? (
                                  <MinusCircle className="h-4 w-4 text-slate-400" />
                                ) : item.isCorrect ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-rose-600" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="print-only-clean rounded-3xl border-2 border-violet-100 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-[#2d2438]">
                  Recorded Student Attempts
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onResendResults}
                    disabled={sendStatus === "sending"}
                    title="Re-send the latest result with its original attemptId"
                    className="no-print inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>
                      {sendStatus === "sending"
                        ? "Sending…"
                        : sendStatus === "success"
                          ? "Result Delivered"
                          : "Resend Latest Result"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAttempts();
                      setSelectedAttemptIndex(null);
                    }}
                    className="no-print inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear All Attempts</span>
                  </button>
                </div>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-violet-100 bg-violet-50/70 text-xs font-extrabold uppercase tracking-wider text-violet-900">
                      <th className="px-3 py-3">Attempt</th>
                      <th className="px-3 py-3">Student Name</th>
                      <th className="px-3 py-3">Score</th>
                      <th className="px-3 py-3">Percentage</th>
                      <th className="px-3 py-3">Correct / Incorrect / Blank</th>
                      <th className="no-print px-3 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attempts.map((att, idx) => (
                      <tr key={att.attemptNumber} className="hover:bg-violet-50/30">
                        <td className="px-3 py-3 font-bold text-slate-500">
                          #{att.attemptNumber}
                        </td>
                        <td className="px-3 py-3 font-bold text-[#2d2438]">
                          {att.studentName}
                        </td>
                        <td className="px-3 py-3 font-bold text-violet-800">
                          {att.score} / {att.totalMarks}
                        </td>
                        <td className="px-3 py-3 font-bold text-pink-700">
                          {att.percentage}%
                        </td>
                        <td className="px-3 py-3 text-xs font-semibold text-slate-600">
                          {att.correctCount} / {att.incorrectCount} /{" "}
                          {att.unansweredCount}
                        </td>
                        <td className="no-print px-3 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedAttemptIndex(idx)}
                              className="inline-flex items-center gap-1 rounded-xl bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-800 hover:bg-violet-200"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Review</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadTxtReport(att)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-200"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>TXT</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
