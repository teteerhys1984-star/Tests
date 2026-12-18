import { useState, type FormEvent } from "react";
import { ALL_BRANCHES, EXAM_TITLE, QUESTIONS, TOTAL_MARKS, type Branch, type Source } from "../data/exam";
import { fmtMarks } from "../lib/grading";
import { downloadReport } from "../lib/report";
import {
  getTeacherPassword,
  isTeacherSession,
  loadAttempts,
  saveAttempts,
  setTeacherPassword,
  setTeacherSession,
  type Attempt,
} from "../lib/storage";
import { PassageCard } from "./Exam";
import { ResultsDetail, ScoreSummary } from "./Results";

const srcText = (s: Source) => `Lesson ${s.lesson} · ${s.book} · ${s.where}${s.note ? ` (${s.note})` : ""}`;

function correctAnswerView(b: Branch): string {
  switch (b.kind) {
    case "translate":
      return `${b.english}${b.accepted.length > 1 ? `   (accepted spellings: ${b.accepted.join(", ")})` : ""}`;
    case "tf":
      return b.answer ? "True" : "False";
    case "mcq":
      return `${String.fromCharCode(65 + b.answer)}. ${b.options[b.answer]}`;
    case "text":
      return (
        b.display +
        (b.partialContains
          ? "   (also accepted: said / told us / told me, with or without 'that'; the name or the pronoun as subject)"
          : b.accepted.length > 1
            ? `   (accepted: ${b.accepted.join(" | ")})`
            : "")
      );
    case "match":
      return b.left.map((l, i) => `${i + 1}. ${l} → ${b.options[b.answer[i]]}`).join("\n");
    case "order":
      return `${b.display}${b.accepted.length > 1 ? `   (accepted orders: ${b.accepted.join(" | ")})` : ""}`;
  }
}

function promptView(b: Branch): string {
  switch (b.kind) {
    case "translate":
      return `Arabic prompt: ${b.arabic}`;
    case "tf":
      return `Statement: ${b.statement}`;
    case "mcq":
      return `${b.stem}\n${b.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join("\n")}`;
    case "text":
      return `${b.stem}\n(${b.ask})`;
    case "match":
      return `${b.stem}\nBeginnings: ${b.left.join(" | ")}\nChoices: ${b.options.join(" | ")}`;
    case "order":
      return `${b.stem}\nWords: ${b.words.join(" / ")}`;
  }
}

function partialRule(b: Branch): string {
  switch (b.kind) {
    case "translate":
      return "Yes – 0.5 mark for a one-letter spelling slip in a word of 5+ letters (not for plurals or other words).";
    case "match":
      return "Yes – 3 pairs correct = 1; exactly 2 pairs correct = 0.5; otherwise 0.";
    case "text":
      return b.partialContains
        ? "Yes – 0.5 mark if the reported clause is right but the reporting part (said / told) is missing or wrong."
        : "No partial credit (all-or-nothing).";
    default:
      return "No partial credit (all-or-nothing).";
  }
}

function Login({ onOk }: { onOk: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (pw === getTeacherPassword()) {
      setTeacherSession(true);
      onOk();
    } else setErr("Incorrect password. Please try again.");
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-800 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[2rem] bg-white p-7 shadow-[0_10px_0_0_rgba(30,27,75,0.45)]">
        <h1 className="text-2xl font-black text-indigo-950">Teacher Area</h1>
        <p className="mb-5 text-sm font-semibold text-indigo-500">{EXAM_TITLE}</p>
        <label htmlFor="tpw" className="mb-1 block text-sm font-extrabold text-indigo-950">
          Password
        </label>
        <input
          id="tpw"
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            setErr("");
          }}
          autoComplete="current-password"
          className="w-full rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-3 text-lg font-bold focus:border-indigo-500 focus:bg-white"
        />
        <p role="alert" className="mt-2 min-h-6 text-sm font-bold text-rose-600">
          {err}
        </p>
        <button
          type="submit"
          className="btn-press mt-2 w-full rounded-2xl bg-indigo-600 px-5 py-3.5 text-lg font-extrabold text-white shadow-[0_5px_0_0_rgba(49,46,129,0.6)] hover:bg-indigo-500"
        >
          Enter Teacher Area
        </button>
        <a href="#/" className="mt-4 block text-center text-sm font-bold text-indigo-500 underline underline-offset-4">
          ← Back to the exam
        </a>
      </form>
    </div>
  );
}

function AnswerKey() {
  const lessonCounts = [1, 2, 3, 4, 5, 6].map((n) => ({
    lesson: n,
    count: ALL_BRANCHES.filter(({ b }) => b.source.lesson === n).length,
  }));
  const vocabBranches = ALL_BRANCHES.filter(({ b }) => b.kind === "translate").map(({ b }) => b);
  const typeCount = (k: Branch["kind"]) => ALL_BRANCHES.filter(({ b }) => b.kind === k).length;
  return (
    <div className="space-y-6">
      <div className="chunky print-break rounded-3xl border-2 border-indigo-100 bg-white p-5">
        <h2 className="mb-3 text-xl font-black text-indigo-950">Exam blueprint</h2>
        <ul className="grid gap-1 text-[15px] font-semibold text-indigo-900 sm:grid-cols-2">
          <li>Main questions: {QUESTIONS.length}</li>
          <li>Graded branches: {ALL_BRANCHES.length} (3 per question)</li>
          <li>Marks per branch: 1</li>
          <li>Total possible score: {TOTAL_MARKS}</li>
          <li>Vocabulary translation words: {vocabBranches.length} (5 questions)</li>
          <li>Reading questions: 2 (True/False passage + comprehension passage)</li>
          <li>Additional mixed questions: 8</li>
          <li>
            Branch types: translate {typeCount("translate")}, true/false {typeCount("tf")}, multiple choice {typeCount("mcq")},
            written answer {typeCount("text")}, matching {typeCount("match")}, word order {typeCount("order")}
          </li>
        </ul>
        <p className="mt-3 text-sm font-bold text-indigo-600">
          Branches by lesson: {lessonCounts.map((l) => `Lesson ${l.lesson}: ${l.count}`).join(" · ")}
        </p>
      </div>

      <div className="chunky print-break rounded-3xl border-2 border-indigo-100 bg-white p-5">
        <h2 className="mb-3 text-xl font-black text-indigo-950">General marking rules</h2>
        <ul className="list-disc space-y-1 pl-5 text-[15px] text-indigo-900">
          <li>Every branch is worth 1 mark; each main question is worth 3 marks; the exam is worth {TOTAL_MARKS} marks.</li>
          <li>Partial marks are given in half marks (0.5) only where the task genuinely allows them (see each branch).</li>
          <li>Typed answers ignore capital letters, extra spaces and final punctuation.</li>
          <li>Blank answers are reported as “Unanswered” and score 0. There is no negative marking.</li>
          <li>Percentage = total score ÷ {TOTAL_MARKS} × 100, rounded to one decimal place.</li>
        </ul>
      </div>

      <div className="chunky print-break rounded-3xl border-2 border-indigo-100 bg-white p-5">
        <h2 className="mb-3 text-xl font-black text-indigo-950">The 15 vocabulary words</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[15px]">
            <thead>
              <tr className="border-b-2 border-indigo-100 text-xs font-extrabold uppercase tracking-wide text-indigo-500">
                <th className="py-2 pr-3">Q</th>
                <th className="py-2 pr-3">Arabic</th>
                <th className="py-2 pr-3">English</th>
                <th className="py-2">Source</th>
              </tr>
            </thead>
            <tbody>
              {ALL_BRANCHES.filter(({ b }) => b.kind === "translate").map(({ q, b }) =>
                b.kind === "translate" ? (
                  <tr key={b.id} className="border-b border-indigo-50 font-semibold text-indigo-950">
                    <td className="py-1.5 pr-3">
                      {q.number}
                      {b.label}
                    </td>
                    <td className="ar py-1.5 pr-3 text-lg" lang="ar">
                      {b.arabic}
                    </td>
                    <td className="py-1.5 pr-3">{b.accepted.join(" / ")}</td>
                    <td className="py-1.5 text-sm">Lesson {b.source.lesson} · Vocabulary and Grammar · Vocabulary list</td>
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
      </div>

      {QUESTIONS.map((q) => (
        <article key={q.id} className="chunky rounded-3xl border-2 border-indigo-100 bg-white p-4 sm:p-5">
          <header className="mb-3 flex flex-wrap items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-black text-white">
              {q.number}
            </span>
            <h2 className="text-lg font-black text-indigo-950">Question {q.number}</h2>
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-extrabold text-violet-800">{q.family}</span>
            <span className="ml-auto rounded-full bg-indigo-100 px-3 py-1 text-sm font-extrabold text-indigo-800">3 marks</span>
          </header>
          {q.passage && q.passageSource && (
            <div className="mb-4">
              <p className="mb-2 text-sm font-extrabold text-amber-800">
                Passage source: {srcText(q.passageSource)} — text copied verbatim from the curriculum file.
              </p>
              <PassageCard passage={q.passage} />
            </div>
          )}
          <div className="space-y-3">
            {q.branches.map((b) => (
              <div key={b.id} className="print-break rounded-2xl border-2 border-indigo-100 bg-indigo-50/40 p-3 sm:p-4">
                <p className="mb-2 flex items-center gap-2 font-extrabold text-indigo-950">
                  <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-indigo-950 px-2 text-sm text-white">
                    {q.number}
                    {b.label}
                  </span>
                  <span className="text-xs uppercase tracking-wide text-indigo-500">1 mark</span>
                </p>
                <dl className="grid gap-2 text-[15px]">
                  <Row label="Question" value={promptView(b)} />
                  <Row label="Correct answer" value={correctAnswerView(b)} strong />
                  <Row label="Explanation" value={b.explanation} />
                  <Row label="Marking criteria" value={b.criteria} />
                  <Row label="Partial credit" value={partialRule(b)} />
                  <Row label="Curriculum source" value={srcText(b.source)} />
                </dl>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <dt className="text-xs font-extrabold uppercase tracking-wide text-indigo-500">{label}</dt>
      <dd className={`whitespace-pre-line ${strong ? "font-extrabold text-emerald-800" : "text-indigo-950"}`}>{value}</dd>
    </div>
  );
}

function Attempts() {
  const [attempts, setAttempts] = useState<Attempt[]>(() => loadAttempts());
  const [openId, setOpenId] = useState<number | null>(null);
  const open = attempts.find((a) => a.id === openId) ?? null;

  const remove = (id: number) => {
    const next = attempts.filter((a) => a.id !== id);
    saveAttempts(next);
    setAttempts(next);
    if (openId === id) setOpenId(null);
  };

  if (open)
    return (
      <div className="space-y-5">
        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setOpenId(null)}
            className="btn-press rounded-xl border-2 border-indigo-200 bg-white px-4 py-2 text-sm font-extrabold text-indigo-800"
          >
            ← All attempts
          </button>
          <button
            type="button"
            onClick={() => downloadReport(open.name, open.answers)}
            className="btn-press rounded-xl bg-indigo-600 px-4 py-2 text-sm font-extrabold text-white"
          >
            Download TXT Report
          </button>
        </div>
        <p className="text-sm font-extrabold text-indigo-500">Attempt #{open.id}</p>
        <ScoreSummary name={open.name} answers={open.answers} />
        <ResultsDetail name={open.name} answers={open.answers} />
      </div>
    );

  return (
    <div className="chunky rounded-3xl border-2 border-indigo-100 bg-white p-4 sm:p-5">
      <h2 className="mb-3 text-xl font-black text-indigo-950">Student attempts and results</h2>
      {attempts.length === 0 ? (
        <p className="rounded-2xl bg-indigo-50 p-4 font-semibold text-indigo-700">
          No attempts have been submitted on this device yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[15px]" data-testid="attempts-table">
            <thead>
              <tr className="border-b-2 border-indigo-100 text-xs font-extrabold uppercase tracking-wide text-indigo-500">
                <th className="py-2 pr-3">#</th>
                <th className="py-2 pr-3">Student</th>
                <th className="py-2 pr-3">Score</th>
                <th className="py-2 pr-3">%</th>
                <th className="py-2 pr-3">Correct</th>
                <th className="py-2 pr-3">Partly</th>
                <th className="py-2 pr-3">Incorrect</th>
                <th className="py-2 pr-3">Unanswered</th>
                <th className="no-print py-2" />
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.id} className="border-b border-indigo-50 font-semibold text-indigo-950">
                  <td className="py-2 pr-3">{a.id}</td>
                  <td className="py-2 pr-3">{a.name}</td>
                  <td className="py-2 pr-3">
                    {fmtMarks(a.score)} / {a.total}
                  </td>
                  <td className="py-2 pr-3">{a.percent}%</td>
                  <td className="py-2 pr-3">{a.counts.correct}</td>
                  <td className="py-2 pr-3">{a.counts.partial}</td>
                  <td className="py-2 pr-3">{a.counts.incorrect}</td>
                  <td className="py-2 pr-3">{a.counts.unanswered}</td>
                  <td className="no-print whitespace-nowrap py-2 text-right">
                    <button
                      type="button"
                      onClick={() => setOpenId(a.id)}
                      className="mr-2 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(a.id)}
                      className="rounded-lg bg-rose-100 px-3 py-1.5 text-xs font-extrabold text-rose-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Settings() {
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (pw.trim().length < 4) {
      setMsg("The new password must have at least 4 characters.");
      return;
    }
    setTeacherPassword(pw.trim());
    setPw("");
    setMsg("Password updated.");
  };
  return (
    <form onSubmit={save} className="chunky max-w-md space-y-3 rounded-3xl border-2 border-indigo-100 bg-white p-5">
      <h2 className="text-xl font-black text-indigo-950">Change password</h2>
      <label htmlFor="newpw" className="block text-sm font-extrabold text-indigo-950">
        New password
      </label>
      <input
        id="newpw"
        type="password"
        value={pw}
        onChange={(e) => {
          setPw(e.target.value);
          setMsg("");
        }}
        autoComplete="new-password"
        className="w-full rounded-2xl border-2 border-indigo-100 bg-indigo-50/60 px-4 py-3 font-bold focus:border-indigo-500 focus:bg-white"
      />
      <p role="status" className="min-h-6 text-sm font-bold text-indigo-700">
        {msg}
      </p>
      <button
        type="submit"
        className="btn-press rounded-2xl bg-indigo-600 px-5 py-3 font-extrabold text-white shadow-[0_4px_0_0_rgba(49,46,129,0.6)]"
      >
        Save password
      </button>
    </form>
  );
}

export default function Teacher() {
  const [authed, setAuthed] = useState<boolean>(() => isTeacherSession());
  const [tab, setTab] = useState<"key" | "attempts" | "settings">("key");

  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  const tabs: { id: typeof tab; label: string }[] = [
    { id: "key", label: "Answer Key" },
    { id: "attempts", label: "Student Attempts" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-grid">
      <header className="no-print bg-gradient-to-r from-indigo-900 to-violet-800 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-4 py-4">
          <div className="mr-auto">
            <h1 className="text-xl font-black">Teacher Area</h1>
            <p className="text-sm font-semibold text-indigo-200">{EXAM_TITLE}</p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-press rounded-xl bg-white/15 px-4 py-2 text-sm font-extrabold ring-1 ring-white/30 hover:bg-white/25"
          >
            Print
          </button>
          <a href="#/" className="rounded-xl bg-white/15 px-4 py-2 text-sm font-extrabold ring-1 ring-white/30 hover:bg-white/25">
            Student exam
          </a>
          <button
            type="button"
            onClick={() => {
              setTeacherSession(false);
              setAuthed(false);
            }}
            className="btn-press rounded-xl bg-orange-400 px-4 py-2 text-sm font-extrabold text-indigo-950"
          >
            Log out
          </button>
        </div>
        <nav className="mx-auto flex max-w-5xl gap-2 px-4 pb-3" aria-label="Teacher Area tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-extrabold transition ${
                tab === t.id ? "bg-white text-indigo-900" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 pb-10 pt-6">
        <h1 className="mb-4 hidden text-2xl font-black print:block">{EXAM_TITLE} – Teacher copy</h1>
        {tab === "key" && <AnswerKey />}
        {tab === "attempts" && <Attempts />}
        {tab === "settings" && <Settings />}
      </main>
    </div>
  );
}
