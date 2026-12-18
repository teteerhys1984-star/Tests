import { useMemo, useState } from "react";
import { ALL_SUBS, EXAM_TITLE, LESSONS, MARKS_PER_SUB, QUESTIONS, TOTAL_MARKS, lessonLabel, type SubQuestion } from "../data/exam";
import { gradeAll } from "../lib/grading";
import { downloadReport } from "../lib/report";
import { changeTeacherPassword, checkTeacherPassword, loadAttempts, saveAttempts, type Attempt } from "../lib/storage";
import Review from "./Review";
import { Sparkle, Star } from "./Decor";

const SESSION_KEY = "grade-5-english-l1l6-model-a-fri1812:v1:teacherSession";

function isLoggedIn() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

type Tab = "key" | "sources" | "grading" | "attempts" | "settings";
const TABS: { id: Tab; label: string }[] = [
  { id: "key", label: "Answer Key" },
  { id: "sources", label: "Sources" },
  { id: "grading", label: "Grading Rules" },
  { id: "attempts", label: "Student Attempts" },
  { id: "settings", label: "Settings" },
];

/* ───────────────────────────── Login ───────────────────────────── */

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkTeacherPassword(pw)) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      onDone();
    } else {
      setError("Incorrect password. Please try again.");
    }
  };
  return (
    <main className="relative z-10 mx-auto w-full max-w-md px-4 pt-10">
      <form onSubmit={submit} className="animate-rise rounded-[2rem] border-4 border-white bg-white/90 p-6 shadow-[0_20px_60px_rgba(167,139,250,0.35)]">
        <div className="mb-4 text-center">
          <Sparkle className="mx-auto h-10 w-10" color="#c4b5fd" />
          <h1 className="font-display text-3xl font-extrabold text-violet-700">Teacher Area</h1>
          <p className="font-bold text-violet-900/70">{EXAM_TITLE}</p>
        </div>
        <label htmlFor="teacher-password" className="mb-2 block font-extrabold text-violet-800">
          Password
        </label>
        <input
          id="teacher-password"
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            setError("");
          }}
          autoComplete="current-password"
          className="w-full rounded-2xl border-4 border-violet-200 bg-violet-50/60 px-4 py-3 text-lg font-bold text-violet-900 focus:border-pink-400 focus:outline-none"
          data-testid="teacher-password"
        />
        {error && (
          <p role="alert" className="mt-2 rounded-xl bg-rose-100 px-3 py-2 text-sm font-bold text-rose-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          data-testid="teacher-login"
          className="mt-5 w-full rounded-full bg-gradient-to-r from-pink-500 to-violet-500 px-6 py-3.5 font-display text-xl font-extrabold text-white shadow-[0_6px_0_#7c3aed] active:translate-y-1 active:shadow-[0_2px_0_#7c3aed]"
        >
          Enter Teacher Area
        </button>
        <a href="#/" className="mt-4 block text-center text-sm font-extrabold text-violet-600 underline">
          Back to the exam
        </a>
      </form>
    </main>
  );
}

/* ───────────────────────────── Answer key ───────────────────────────── */

function KeyItem({ s, label, shared }: { s: SubQuestion; label: string; shared: boolean }) {
  return (
    <li className="print-avoid-break rounded-2xl border-2 border-violet-100 bg-violet-50/40 p-3" data-testid={`key-${s.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="flex flex-1 items-start gap-2 font-bold text-violet-900">
          <span className="rounded-full bg-amber-300 px-2.5 py-0.5 font-display text-sm font-extrabold text-amber-900">{label}</span>
          {s.promptLang === "ar" ? (
            <span dir="rtl" lang="ar" className="flex-1 text-right text-2xl">
              {s.prompt}
            </span>
          ) : (
            <span className="flex-1 whitespace-pre-line">{s.prompt}</span>
          )}
        </p>
        <div className="flex items-center gap-2 text-xs font-extrabold">
          <span className="rounded-full bg-sky-100 px-2.5 py-1 text-sky-700">{s.difficulty}</span>
          <span className="rounded-full bg-violet-100 px-2.5 py-1 text-violet-700">{MARKS_PER_SUB} mark</span>
        </div>
      </div>
      {s.tokens && (
        <p className="mt-2 text-sm font-semibold text-violet-800">
          Words given: {s.tokens.join(" · ")}
        </p>
      )}
      {s.options && !shared && (
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {s.options.map((o) => (
            <li
              key={o.letter}
              className={`rounded-lg px-2 py-1 text-sm font-semibold ${o.letter === s.answer ? "bg-emerald-100 font-extrabold text-emerald-800" : "text-violet-800"}`}
            >
              {o.letter}. {o.text} {o.letter === s.answer && "✓"}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm">
        <span className="font-extrabold text-emerald-700">Correct answer: </span>
        <span className="font-bold text-emerald-800" data-testid={`key-answer-${s.id}`}>
          {s.kind === "mcq" ? `${s.answer}. ${s.answerText}` : s.kind === "order" ? `${s.answer}.` : s.answer}
        </span>
      </p>
      {s.accepted && s.kind !== "mcq" && (
        <p className="text-sm">
          <span className="font-extrabold text-violet-700">Accepted answers: </span>
          <span className="font-semibold">
            {s.promptLang === "ar" ? `${s.answer} (also with a leading “the”, “a” or “an”)` : s.accepted.join("  |  ")}
          </span>
        </p>
      )}
      <p className="mt-1 text-sm">
        <span className="font-extrabold text-pink-600">Explanation: </span>
        <span className="font-semibold">{s.explanation}</span>
      </p>
      <p className="mt-1 text-sm">
        <span className="font-extrabold text-sky-700">Source: </span>
        <span className="font-semibold">
          {lessonLabel(s.source.lesson)} · {LESSONS[s.source.lesson].file} · {s.source.location}
        </span>
      </p>
    </li>
  );
}

function AnswerKey() {
  return (
    <div className="space-y-5">
      <p className="rounded-2xl bg-white/90 p-4 font-bold text-violet-900">
        {QUESTIONS.length} main questions · {ALL_SUBS.length} sub-questions · {TOTAL_MARKS} marks in total (1 mark per sub-question, 3 marks per main question).
      </p>
      {QUESTIONS.map((q, i) => (
        <section key={q.id} className="print-avoid-break rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5" data-testid={`key-main-${i + 1}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-extrabold text-violet-800">Question {i + 1}</h3>
            <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-extrabold text-violet-700">3 marks</span>
          </div>
          <p className="text-sm font-bold text-pink-600">{q.teacherLabel}</p>
          <p className="text-sm font-semibold text-violet-900/80">Student instruction: {q.instruction}</p>
          {q.passage && (
            <div className="mt-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-950">
              <p className="font-extrabold text-amber-800">
                Passage: {q.passage.title} — {lessonLabel(q.passage.source.lesson)}
              </p>
              <p className="font-semibold">Source: {LESSONS[q.passage.source.lesson].file} · {q.passage.source.location}</p>
              {q.passage.paragraphs.map((p, k) => (
                <p key={k} className="mt-1 font-semibold leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          )}
          {q.sharedOptions && (
            <p className="mt-2 rounded-xl bg-sky-50 px-3 py-2 text-sm font-bold text-sky-900">
              Options: {q.sharedOptions.map((o) => `${o.letter}. ${o.text}`).join("   ·   ")}
            </p>
          )}
          <ul className="mt-3 space-y-3">
            {q.items.map((s, k) => (
              <KeyItem key={s.id} s={s} label={`${i + 1}.${String.fromCharCode(97 + k)}`} shared={!!q.sharedOptions} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ───────────────────────────── Sources ───────────────────────────── */

function Sources() {
  const vocabRows = QUESTIONS.flatMap((q, qi) =>
    q.items.filter((s) => s.promptLang === "ar").map((s, k) => ({ s, label: `${qi + 1}.${String.fromCharCode(97 + k)}` })),
  );
  const passages = QUESTIONS.map((q, i) => ({ q, i })).filter((x) => x.q.passage);
  return (
    <div className="space-y-6">
      <section className="rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5">
        <h3 className="font-display text-xl font-extrabold text-violet-800">Lessons used (Grade 5, Lessons 1–6 only)</h3>
        <p className="text-sm font-semibold text-violet-900/80">
          Repository: jakm92331-debug/English-Curriculum-SY · index file: syrian-english-curriculum-platform/src/data/curriculum.ts
        </p>
        <ul className="mt-3 space-y-1 text-sm font-semibold text-violet-900">
          {Object.values(LESSONS).map((l) => (
            <li key={l.number} className="rounded-xl bg-violet-50 px-3 py-2">
              <span className="font-extrabold">Lesson {l.number} · {l.title}</span> — {l.file} — {l.pages}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5" data-testid="vocab-sources">
        <h3 className="font-display text-xl font-extrabold text-violet-800">The 15 vocabulary words</h3>
        <p className="text-sm font-semibold text-violet-900/80">
          Each word is copied from the vocabulary list of the “Vocabulary and Grammar” part of the lesson file shown.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-violet-100 text-violet-800">
                <th className="rounded-l-xl px-3 py-2">Item</th>
                <th className="px-3 py-2">Arabic prompt</th>
                <th className="px-3 py-2">English answer</th>
                <th className="px-3 py-2">Source lesson</th>
                <th className="rounded-r-xl px-3 py-2">File and location</th>
              </tr>
            </thead>
            <tbody>
              {vocabRows.map(({ s, label }) => (
                <tr key={s.id} className="border-b border-violet-100 font-semibold text-violet-900">
                  <td className="px-3 py-2 font-extrabold">{label}</td>
                  <td className="px-3 py-2 text-lg" dir="rtl" lang="ar">
                    {s.prompt}
                  </td>
                  <td className="px-3 py-2 font-extrabold">{s.answer}</td>
                  <td className="px-3 py-2">{lessonLabel(s.source.lesson)}</td>
                  <td className="px-3 py-2">
                    {LESSONS[s.source.lesson].file}
                    <br />
                    <span className="text-xs text-violet-700/80">“Vocabulary and Grammar” part → vocabulary list</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5" data-testid="passage-sources">
        <h3 className="font-display text-xl font-extrabold text-violet-800">The two reading passages</h3>
        {passages.map(({ q, i }) => (
          <div key={q.id} className="mt-3 rounded-2xl bg-amber-50 p-3 text-sm text-amber-950">
            <p className="font-extrabold text-amber-800">
              Question {i + 1} · “{q.passage!.title}” — {lessonLabel(q.passage!.source.lesson)}
            </p>
            <p className="font-semibold">File: {LESSONS[q.passage!.source.lesson].file}</p>
            <p className="font-semibold">Location: {q.passage!.source.location}</p>
            <p className="font-semibold">Edits: none — the full text is used word for word. {q.passage!.note}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

/* ───────────────────────────── Grading rules ───────────────────────────── */

function Grading() {
  const counts = (["Basic", "Intermediate", "Challenging"] as const).map((d) => ({ d, n: ALL_SUBS.filter((s) => s.difficulty === d).length }));
  const rules: [string, string][] = [
    ["Mark allocation", `Every sub-question is worth ${MARKS_PER_SUB} mark and is graded independently. Each main question is worth 3 marks. The exam total is ${TOTAL_MARKS} marks.`],
    ["Percentage", `Percentage = score ÷ ${TOTAL_MARKS} × 100, rounded to one decimal place.`],
    ["Vocabulary (Arabic to English)", "The English word must be spelled correctly. Upper-case or lower-case letters and extra spaces at the start, at the end or between words are ignored. A leading “the”, “a” or “an” is also accepted. Any misspelling is marked incorrect."],
    ["Multiple choice (A, B, C, D)", "One option is correct. No answer or a different option scores 0."],
    ["True / False", "The student chooses True or False for each statement. Each statement is marked on its own."],
    ["Write the missing word", "One word, spelled correctly. Capital letters and extra spaces are ignored. A misspelling scores 0."],
    ["Word order", "The student must use every word. The finished sentence must match one of the accepted sentences listed in the Answer Key. Capital letters and punctuation are ignored. An unfinished or wrongly ordered sentence scores 0."],
    ["Unanswered", "A sub-question left empty scores 0 and is counted as unanswered in the results."],
    ["Partial credit", "No partial credit is given inside a sub-question (each one is all-or-nothing). Partial credit exists only at main-question level: the main-question score is the sum of its three independent sub-questions (0, 1, 2 or 3 marks)."],
  ];
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5">
        <h3 className="font-display text-xl font-extrabold text-violet-800">Grading criteria</h3>
        <dl className="mt-3 space-y-2">
          {rules.map(([t, d]) => (
            <div key={t} className="rounded-xl bg-violet-50 px-3 py-2">
              <dt className="font-extrabold text-violet-800">{t}</dt>
              <dd className="text-sm font-semibold text-violet-900/90">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5">
        <h3 className="font-display text-xl font-extrabold text-violet-800">Difficulty balance</h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {counts.map(({ d, n }) => (
            <li key={d} className="rounded-full bg-sky-100 px-4 py-1.5 text-sm font-extrabold text-sky-800">
              {d}: {n} sub-questions
            </li>
          ))}
        </ul>
        <h3 className="mt-5 font-display text-xl font-extrabold text-violet-800">Marks per main question</h3>
        <ul className="mt-2 grid gap-2 text-sm font-semibold text-violet-900 sm:grid-cols-2">
          {QUESTIONS.map((q, i) => (
            <li key={q.id} className="rounded-xl bg-violet-50 px-3 py-2">
              <span className="font-extrabold">Question {i + 1}</span> — 3 marks — {q.teacherLabel}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ───────────────────────────── Attempts ───────────────────────────── */

function Attempts() {
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts());
  const [openId, setOpenId] = useState<number | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);

  const rows = useMemo(() => attempts.map((a) => ({ a, g: gradeAll(a.answers) })), [attempts]);
  const open = rows.find((r) => r.a.id === openId);

  const remove = (id: number) => {
    const next = attempts.filter((a) => a.id !== id);
    saveAttempts(next);
    setAttempts(next);
    if (openId === id) setOpenId(null);
  };

  if (open) {
    return (
      <div>
        <div className="no-print mb-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setOpenId(null)} className="rounded-full bg-violet-500 px-4 py-2 font-extrabold text-white" data-testid="back-to-attempts">
            ← Back to attempts
          </button>
          <button type="button" onClick={() => downloadReport(open.a.name, open.g)} className="rounded-full bg-pink-500 px-4 py-2 font-extrabold text-white">
            Download TXT Report
          </button>
        </div>
        <section className="mb-4 rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg" data-testid="attempt-detail">
          <h3 className="font-display text-2xl font-extrabold text-violet-800">{open.a.name}</h3>
          <p className="font-bold text-violet-900">
            Score: {open.g.score} / {open.g.total} · {open.g.percent}% · Correct {open.g.correct} · Incorrect {open.g.incorrect} · Unanswered {open.g.unanswered}
          </p>
        </section>
        <Review mains={open.g.mains} showSource />
      </div>
    );
  }

  return (
    <section className="rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5" data-testid="attempts-list">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-extrabold text-violet-800">Student attempts on this device</h3>
        {attempts.length > 0 &&
          (confirmAll ? (
            <span className="no-print flex items-center gap-2 text-sm font-bold">
              Delete all attempts?
              <button
                type="button"
                onClick={() => {
                  saveAttempts([]);
                  setAttempts([]);
                  setConfirmAll(false);
                }}
                className="rounded-full bg-rose-500 px-3 py-1.5 font-extrabold text-white"
              >
                Yes, delete all
              </button>
              <button type="button" onClick={() => setConfirmAll(false)} className="rounded-full bg-violet-100 px-3 py-1.5 font-extrabold text-violet-700">
                Cancel
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmAll(true)} className="no-print rounded-full bg-rose-100 px-4 py-1.5 text-sm font-extrabold text-rose-600">
              Delete All Attempts
            </button>
          ))}
      </div>
      {rows.length === 0 ? (
        <p className="mt-4 rounded-2xl bg-violet-50 p-4 font-bold text-violet-700" data-testid="no-attempts">
          No student has submitted the exam yet.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="bg-violet-100 text-violet-800">
                <th className="rounded-l-xl px-3 py-2">#</th>
                <th className="px-3 py-2">Student Name</th>
                <th className="px-3 py-2">Score</th>
                <th className="px-3 py-2">Percentage</th>
                <th className="px-3 py-2">Correct / Incorrect / Unanswered</th>
                <th className="no-print rounded-r-xl px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ a, g }) => (
                <tr key={a.id} className="border-b border-violet-100 font-semibold text-violet-900" data-testid={`attempt-row-${a.id}`}>
                  <td className="px-3 py-2 font-extrabold">{a.id}</td>
                  <td className="px-3 py-2 font-extrabold">{a.name}</td>
                  <td className="px-3 py-2">
                    {g.score} / {g.total}
                  </td>
                  <td className="px-3 py-2">{g.percent}%</td>
                  <td className="px-3 py-2">
                    {g.correct} / {g.incorrect} / {g.unanswered}
                  </td>
                  <td className="no-print px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => setOpenId(a.id)} data-testid={`review-attempt-${a.id}`} className="rounded-full bg-violet-500 px-3 py-1.5 font-extrabold text-white">
                        Review Answers
                      </button>
                      <button type="button" onClick={() => downloadReport(a.name, g)} className="rounded-full bg-pink-100 px-3 py-1.5 font-extrabold text-pink-700">
                        TXT Report
                      </button>
                      <button type="button" onClick={() => remove(a.id)} className="rounded-full bg-rose-100 px-3 py-1.5 font-extrabold text-rose-600">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* ───────────────────────────── Settings ───────────────────────────── */

function Settings() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.trim().length < 6) {
      setMsg("The new password must have at least 6 characters.");
      return;
    }
    changeTeacherPassword(pw.trim());
    setPw("");
    setMsg("Your new password has been saved.");
  };
  return (
    <form onSubmit={save} className="max-w-md rounded-3xl border-4 border-white bg-white/95 p-5 shadow-lg">
      <h3 className="font-display text-xl font-extrabold text-violet-800">Change password</h3>
      <label htmlFor="new-password" className="mt-3 block font-extrabold text-violet-800">
        New password
      </label>
      <input
        id="new-password"
        type="password"
        value={pw}
        onChange={(e) => {
          setPw(e.target.value);
          setMsg("");
        }}
        autoComplete="new-password"
        className="mt-1 w-full rounded-2xl border-4 border-violet-200 px-4 py-3 font-bold text-violet-900 focus:border-pink-400 focus:outline-none"
      />
      {msg && (
        <p role="status" className="mt-2 rounded-xl bg-violet-100 px-3 py-2 text-sm font-bold text-violet-800">
          {msg}
        </p>
      )}
      <button type="submit" className="mt-4 rounded-full bg-violet-500 px-6 py-3 font-extrabold text-white shadow-[0_5px_0_#6d28d9] active:translate-y-1 active:shadow-none">
        Save Password
      </button>
    </form>
  );
}

/* ───────────────────────────── Shell ───────────────────────────── */

export default function Teacher() {
  const [authed, setAuthed] = useState(isLoggedIn());
  const [tab, setTab] = useState<Tab>("key");

  if (!authed) return <Login onDone={() => setAuthed(true)} />;

  const logout = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setAuthed(false);
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-5xl px-3 pb-10 pt-4 sm:px-4" data-testid="teacher-area">
      <header className="rounded-[1.75rem] border-4 border-white bg-white/90 p-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-violet-700 sm:text-3xl">
              <Star className="h-7 w-7" /> Teacher Area
            </h1>
            <p className="text-sm font-bold text-pink-600">{EXAM_TITLE} · Lessons 1–6</p>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <button type="button" onClick={() => window.print()} data-testid="print-button" className="rounded-full bg-amber-400 px-4 py-2 font-extrabold text-amber-950 shadow-[0_4px_0_#d97706] active:translate-y-0.5 active:shadow-none">
              Print
            </button>
            <a href="#/" className="rounded-full bg-violet-100 px-4 py-2 font-extrabold text-violet-700">
              Student Exam
            </a>
            <button type="button" onClick={logout} className="rounded-full bg-rose-100 px-4 py-2 font-extrabold text-rose-600" data-testid="teacher-logout">
              Log Out
            </button>
          </div>
        </div>
        <nav aria-label="Teacher sections" className="no-print mt-3 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              data-testid={`tab-${t.id}`}
              className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${tab === t.id ? "bg-violet-600 text-white shadow-md" : "bg-violet-100 text-violet-700 hover:bg-violet-200"}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <div className="mt-4">
        {tab === "key" && <AnswerKey />}
        {tab === "sources" && <Sources />}
        {tab === "grading" && <Grading />}
        {tab === "attempts" && <Attempts />}
        {tab === "settings" && <Settings />}
      </div>
    </div>
  );
}
