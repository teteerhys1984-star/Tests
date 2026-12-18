import { useEffect, useMemo, useRef, useState } from "react";
import { EXAM_QUESTIONS, TOTAL_MARKS, type Branch } from "./data/exam";
import { scoreBranch, isAnswered } from "./utils/examLogic";
import { playStartSound, playSubmitSound, playClickSound } from "./utils/sound";

type Screen = "start" | "exam" | "results" | "teacher-login" | "teacher";
type Answers = Record<string, string | string[]>;

const KEY_ANS = "g8e8_answers_v2";
const KEY_NAME = "g8e8_name_v2";
const KEY_MUTED = "g8e8_muted_v2";
const KEY_ATTEMPTS = "g8e8_attempts_v2";
const KEY_RESULT = "g8e8_result_v2";

interface Attempt {
  name: string;
  score: number;
  total: number;
  percentage: number;
  correct: number;
  wrong: number;
  unanswered: number;
  answers: Answers;
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.371-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function RocketArt() {
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full" aria-hidden="true">
      <ellipse cx="100" cy="140" rx="62" ry="10" fill="#0ea5e9" opacity="0.18" />
      <g>
        <path d="M100 12c22 18 30 44 26 72l-26 18-26-18c-4-28 4-54 26-72Z" fill="#fff" stroke="#0ea5e9" strokeWidth="4" />
        <circle cx="100" cy="52" r="12" fill="#0ea5e9" />
        <circle cx="100" cy="52" r="6" fill="#bae6fd" />
        <path d="M74 78 58 106l20-8M126 78l16 28-20-8" fill="#f97316" stroke="#ea580c" strokeWidth="3" strokeLinejoin="round" />
        <path d="M92 102h16l-3 22h-10l-3-22Z" fill="#fbbf24" stroke="#f59e0b" strokeWidth="3" />
        <circle cx="150" cy="30" r="4" fill="#fbbf24" />
        <circle cx="40" cy="44" r="3" fill="#38bdf8" />
        <circle cx="162" cy="88" r="3" fill="#a78bfa" />
        <path d="M30 100q6-6 12 0t12 0" stroke="#38bdf8" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function TrophyArt() {
  return (
    <svg viewBox="0 0 200 160" className="h-full w-full" aria-hidden="true">
      <ellipse cx="100" cy="140" rx="58" ry="9" fill="#f59e0b" opacity="0.2" />
      <path d="M72 26h56v34c0 20-12 34-28 34s-28-14-28-34V26Z" fill="#fbbf24" stroke="#d97706" strokeWidth="4" />
      <path d="M72 34H52c0 18 8 30 22 34M128 34h20c0 18-8 30-22 34" fill="none" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
      <rect x="92" y="94" width="16" height="18" fill="#f59e0b" stroke="#d97706" strokeWidth="3" />
      <rect x="78" y="112" width="44" height="14" rx="4" fill="#92400e" />
      <circle cx="100" cy="58" r="11" fill="#fffbeb" stroke="#d97706" strokeWidth="3" />
      <path d="M100 50l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8L100 50Z" fill="#f59e0b" />
    </svg>
  );
}

function OrderingInput({
  branch,
  value,
  onChange,
  disabled,
}: {
  branch: Branch;
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
}) {
  const shuffled = branch.shuffled || [];
  const picked = value || [];
  // Simpler: track remaining by removing one occurrence per picked
  const rem: string[] = [...shuffled];
  for (const p of picked) {
    const i = rem.indexOf(p);
    if (i >= 0) rem.splice(i, 1);
  }
  return (
    <div className="space-y-3">
      <div className="min-h-[3.5rem] rounded-xl border-2 border-dashed border-sky-200 bg-sky-50/60 p-2.5">
        {picked.length === 0 ? (
          <p className="px-1 py-2 text-sm text-slate-400">Tap the words below in order to build your sentence…</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {picked.map((w, i) => (
              <button
                key={i}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (disabled) return;
                  onChange(picked.filter((_, idx) => idx !== i));
                }}
                className="rounded-lg bg-sky-600 px-2.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-70"
                title="Tap to remove"
              >
                {w}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {rem.map((w, i) => (
          <button
            key={`${w}-${i}`}
            type="button"
            disabled={disabled}
            onClick={() => onChange([...picked, w])}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition hover:border-sky-400 hover:bg-sky-50 disabled:opacity-60"
          >
            {w}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={disabled || picked.length === 0}
          onClick={() => onChange([])}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-50"
        >
          Clear
        </button>
        <span className="self-center text-xs text-slate-400">{picked.length} words placed</span>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [studentName, setStudentName] = useState<string>(() => {
    try { return localStorage.getItem(KEY_NAME) || ""; } catch { return ""; }
  });
  const [nameError, setNameError] = useState("");
  const [answers, setAnswers] = useState<Answers>(() => loadJSON<Answers>(KEY_ANS, {}));
  const [muted, setMuted] = useState<boolean>(() => {
    try { return localStorage.getItem(KEY_MUTED) === "1"; } catch { return false; }
  });
  const [password, setPassword] = useState("");
  const [passError, setPassError] = useState("");
  const [attempts, setAttempts] = useState<Attempt[]>(() => loadJSON<Attempt[]>(KEY_ATTEMPTS, []));
  const [lastResult, setLastResult] = useState<Attempt | null>(() => loadJSON<Attempt | null>(KEY_RESULT, null));
  const [activeQ, setActiveQ] = useState<number>(1);
  const qRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // persist
  useEffect(() => {
    try { localStorage.setItem(KEY_ANS, JSON.stringify(answers)); } catch { /* ignore */ }
  }, [answers]);
  useEffect(() => {
    try { localStorage.setItem(KEY_NAME, studentName); } catch { /* ignore */ }
  }, [studentName]);
  useEffect(() => {
    try { localStorage.setItem(KEY_MUTED, muted ? "1" : "0"); } catch { /* ignore */ }
  }, [muted]);
  useEffect(() => {
    try { localStorage.setItem(KEY_ATTEMPTS, JSON.stringify(attempts)); } catch { /* ignore */ }
  }, [attempts]);
  useEffect(() => {
    try {
      if (lastResult) localStorage.setItem(KEY_RESULT, JSON.stringify(lastResult));
    } catch { /* ignore */ }
  }, [lastResult]);

  const stats = useMemo(() => {
    let answered = 0;
    for (const q of EXAM_QUESTIONS) {
      for (const b of q.branches) if (isAnswered(answers[b.id])) answered++;
    }
    return { answered, total: 45, remaining: 45 - answered };
  }, [answers]);

  const resultData = useMemo(() => {
    if (screen !== "results" || !lastResult) return null;
    const perQ = EXAM_QUESTIONS.map((q) => {
      const branchResults = q.branches.map((b) => {
        const raw = lastResult.answers[b.id];
        const r = scoreBranch(b, raw);
        let display = "";
        if (Array.isArray(raw)) display = raw.join(" ");
        else display = (raw as string) || "";
        return { branch: b, raw: display, ...r };
      });
      const qScore = branchResults.reduce((s, x) => s + x.score, 0);
      const qMax = branchResults.reduce((s, x) => s + x.max, 0);
      return { q, branchResults, qScore, qMax };
    });
    return perQ;
  }, [screen, lastResult]);

  const teacherStats = useMemo(() => {
    const perQ = EXAM_QUESTIONS.map((q) => {
      const branchResults = q.branches.map((b) => {
        const raw = answers[b.id];
        const r = scoreBranch(b, raw);
        let display = "";
        if (Array.isArray(raw)) display = raw.join(" ");
        else display = (raw as string) || "";
        return { branch: b, raw: display, ...r };
      });
      return { q, branchResults };
    });
    return perQ;
  }, [answers]);

  function scrollToQ(n: number) {
    setActiveQ(n);
    playClickSound(muted);
    const el = qRefs.current[n];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleStart() {
    if (!studentName.trim()) {
      setNameError("Please enter your name to start the exam.");
      return;
    }
    setNameError("");
    playStartSound(muted);
    setScreen("exam");
    window.scrollTo({ top: 0 });
  }

  function handleSubmit() {
    // submit immediately, no confirmation
    const name = studentName.trim() || "Student";
    let score = 0;
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    for (const q of EXAM_QUESTIONS) {
      for (const b of q.branches) {
        const r = scoreBranch(b, answers[b.id]);
        score += r.score;
        if (r.status === "correct") correct++;
        else if (r.status === "partial") correct++; // count partial as correct for summary? keep separate? spec wants correct/incorrect/unanswered
        else if (r.status === "wrong") wrong++;
        else unanswered++;
      }
    }
    // recount: partial should count as correct? Better: correct = full correct, partial counted separately but spec asks correct/incorrect/unanswered only.
    // Let's compute exact: correct = status correct, partial merged into correct count? To keep totals =45, treat partial as correct for headline but show partial in details.
    // Actually recompute headline: correctFull + partial as correct? We'll keep as above but display note.
    const total = TOTAL_MARKS;
    const percentage = Math.round((score / total) * 1000) / 10;
    // recount for display: need correct (full+partial), wrong, unanswered
    let fullCorrect = 0;
    let partial = 0;
    for (const q of EXAM_QUESTIONS) for (const b of q.branches) {
      const r = scoreBranch(b, answers[b.id]);
      if (r.status === "correct") fullCorrect++;
      else if (r.status === "partial") partial++;
    }
    const attempt: Attempt = {
      name,
      score,
      total,
      percentage,
      correct: fullCorrect + partial,
      wrong,
      unanswered,
      answers: { ...answers },
    };
    setAttempts((prev) => [...prev, attempt]);
    setLastResult(attempt);
    playSubmitSound(muted);
    setScreen("results");
    window.scrollTo({ top: 0 });
  }

  function handleRetake() {
    setAnswers({});
    try { localStorage.removeItem(KEY_ANS); } catch { /* ignore */ }
    setLastResult(null);
    try { localStorage.removeItem(KEY_RESULT); } catch { /* ignore */ }
    setActiveQ(1);
    setScreen("exam");
    window.scrollTo({ top: 0 });
  }

  function downloadReport() {
    if (!lastResult) return;
    const lines: string[] = [];
    lines.push("English Exam - Grade 8");
    lines.push("========================");
    lines.push(`Student Name: ${lastResult.name}`);
    lines.push(`Total Score: ${lastResult.score} / ${lastResult.total}`);
    lines.push(`Percentage: ${lastResult.percentage}%`);
    lines.push(`Correct Branches: ${lastResult.correct} / 45`);
    lines.push(`Incorrect Branches: ${lastResult.wrong} / 45`);
    lines.push(`Unanswered Branches: ${lastResult.unanswered} / 45`);
    lines.push("");
    lines.push("Detailed Results");
    lines.push("----------------");
    EXAM_QUESTIONS.forEach((q, qi) => {
      lines.push("");
      lines.push(`Question ${q.n} (${qi + 1} of 15)`);
      q.branches.forEach((b) => {
        const raw = lastResult.answers[b.id];
        const r = scoreBranch(b, raw);
        let stu = "";
        if (Array.isArray(raw)) stu = raw.join(" ");
        else stu = ((raw as string) || "").trim();
        if (!stu) stu = "(no answer)";
        lines.push(`  ${b.id}) ${b.prompt}${b.promptAr ? " [" + b.promptAr + "]" : ""}${b.leftTerm ? " [" + b.leftTerm + "]" : ""}`);
        lines.push(`     Your answer: ${stu}`);
        lines.push(`     Correct answer: ${b.answer}`);
        lines.push(`     Marks: ${r.score} / ${r.max}${r.status === "partial" ? " (partial credit)" : ""}`);
        lines.push(`     Explanation: ${b.explanation}`);
        lines.push(`     Source: ${b.source}`);
      });
    });
    lines.push("");
    lines.push("Marking: Each branch is worth 2 marks. Total 45 branches x 2 = 90 marks.");
    lines.push("Partial credit: 1 mark is given for a very close spelling in vocabulary/short answers (1-2 letters), for ordering with most words in place, or for short answers with some correct keywords.");
    lines.push("");
    lines.push("Contact: Engineer Somer Shaheen - Phone: 0930215022 - WhatsApp: https://wa.me/963930215022");
    const content = "﻿" + lines.join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const safe = lastResult.name.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "-").slice(0, 40) || "Student";
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safe}-Grade8-English-Report.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function setAnswer(id: string, v: string | string[]) {
    setAnswers((prev) => ({ ...prev, [id]: v }));
  }

  // ---------- RENDER ----------
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-indigo-50/60 to-amber-50 font-sans text-slate-800">
      {/* Top header */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                <path d="M22 10 12 5 2 10l10 5 10-5Z" />
                <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
                <path d="M22 10v6" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-500">Subject & Grade Title</p>
              <h1 className="text-lg font-extrabold leading-tight text-slate-900 sm:text-xl">English Exam – Grade 8</h1>
              <p className="text-xs text-slate-500">Lessons 1–6 · 15 questions · 45 parts · 90 marks</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMuted((m) => !m)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-700"
              aria-label={muted ? "Unmute sounds" : "Mute sounds"}
            >
              {muted ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path d="M11 5 6 9H2v6h4l5 4V5Z" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>
              )}
              <span className="hidden sm:inline">{muted ? "Muted" : "Sound On"}</span>
            </button>
            {(screen === "exam" || screen === "results") && (
              <button
                onClick={() => { setScreen("teacher-login"); setPassError(""); window.scrollTo({ top: 0 }); }}
                className="rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-slate-700"
              >
                Teacher Area
              </button>
            )}
          </div>
        </div>
        {screen === "exam" && (
          <div className="border-t border-slate-100 bg-white/70">
            <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 transition-all"
                  style={{ width: `${(stats.answered / 45) * 100}%` }}
                />
              </div>
              <p className="whitespace-nowrap text-xs font-bold text-slate-600">
                {stats.answered}/45 answered
              </p>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 pb-16">
        {screen === "start" && (
          <div className="pt-6 sm:pt-10">
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-br from-sky-600 via-indigo-600 to-violet-700 p-6 text-white shadow-xl shadow-indigo-200 sm:p-10">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />
                  Grade 8 · Lessons 1–6 · Interactive Exam
                </div>
                <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
                  Ready for an<br />English Mission?
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-indigo-100 sm:text-base">
                  15 mixed questions, 45 quick challenges: vocabulary, two real book passages, grammar, matching and word puzzles. Answer at your own pace — your work saves automatically.
                </p>
                <div className="mt-6 grid grid-cols-3 gap-2.5 text-center">
                  {[
                    { big: "15", small: "Questions" },
                    { big: "45", small: "Parts" },
                    { big: "90", small: "Marks" },
                  ].map((s) => (
                    <div key={s.small} className="rounded-2xl bg-white/12 p-3 backdrop-blur border border-white/20">
                      <p className="text-2xl font-black">{s.big}</p>
                      <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-100">{s.small}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-indigo-100">
                  <span className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">Work at your own pace</span>
                  <span className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">Auto-save on this device</span>
                  <span className="rounded-full bg-white/15 px-3 py-1.5 font-semibold">Instant results</span>
                </div>
              </div>
              <div className="flex flex-col gap-4">
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
                  <div className="mx-auto h-36 w-full max-w-[260px]"><RocketArt /></div>
                  <h3 className="mt-2 text-center text-xl font-extrabold text-slate-900">Start your exam</h3>
                  <p className="mt-1 text-center text-sm text-slate-500">Enter your name below. Only your name is needed.</p>
                  <label htmlFor="studentName" className="mt-5 block text-sm font-bold text-slate-700">
                    Student Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="studentName"
                    value={studentName}
                    onChange={(e) => { setStudentName(e.target.value); if (e.target.value.trim()) setNameError(""); }}
                    placeholder="Example: Ahmad Khalil"
                    className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-[15px] font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                  />
                  {nameError && <p className="mt-2 text-sm font-semibold text-rose-600">{nameError}</p>}
                  <button
                    onClick={handleStart}
                    className="mt-4 w-full rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-600 to-violet-600 px-6 py-3.5 text-base font-extrabold text-white shadow-lg shadow-indigo-200 transition hover:brightness-110 active:scale-[0.99]"
                  >
                    Start Exam
                  </button>
                  <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">
                    Your answers are saved automatically on this device. You can refresh and continue later before you submit.
                  </p>
                  <div className="mt-4 border-t border-dashed border-slate-200 pt-4 text-center">
                    <button
                      onClick={() => { setScreen("teacher-login"); setPassError(""); }}
                      className="text-sm font-bold text-slate-500 underline decoration-indigo-300 decoration-2 underline-offset-4 hover:text-indigo-700"
                    >
                      Go to Teacher Area
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                    <p className="text-sm font-extrabold text-amber-800">How it works</p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-700">Tap a question number to jump. Blue means answered. Finish all 45 parts, then press Submit Exam.</p>
                  </div>
                  <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
                    <p className="text-sm font-extrabold text-sky-800">Fair marking</p>
                    <p className="mt-1 text-xs leading-relaxed text-sky-700">Each part = 2 marks. Small spelling slips can still earn 1 mark. Alternatives are accepted.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { t: "Real book passages", d: "Two original readings from Lessons 1 and 4.", e: "📖" },
                { t: "Playful challenges", d: "Word puzzles and fun tasks — not just choice.", e: "🧩" },
                { t: "Instant report", d: "Score, answers and a downloadable report.", e: "🏆" },
              ].map((c) => (
                <div key={c.t} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                  <p className="text-2xl">{c.e}</p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900">{c.t}</p>
                  <p className="text-xs text-slate-500">{c.d}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {screen === "exam" && (
          <div className="pt-5">
            <div className="rounded-3xl border border-indigo-100 bg-white/90 p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-indigo-500">Good luck, {studentName.trim() || "champion"}!</p>
                  <p className="text-sm font-semibold text-slate-700">Answer all 15 questions. Each question has 3 parts. Use the numbers to move quickly.</p>
                </div>
                <p className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">{stats.remaining} parts left</p>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-15 sm:gap-2">
                {EXAM_QUESTIONS.map((q) => {
                  const answeredCount = q.branches.filter((b) => isAnswered(answers[b.id])).length;
                  const done = answeredCount === 3;
                  const partial = answeredCount > 0 && answeredCount < 3;
                  return (
                    <button
                      key={q.n}
                      onClick={() => scrollToQ(q.n)}
                      className={[
                        "flex h-10 items-center justify-center rounded-xl text-sm font-extrabold transition border-2",
                        activeQ === q.n ? "ring-4 ring-indigo-100 " : "",
                        done
                          ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-200"
                          : partial
                            ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 bg-white text-slate-500 hover:border-indigo-300",
                      ].join(" ")}
                      title={done ? `Question ${q.n}: answered` : `Question ${q.n}: ${answeredCount}/3 answered`}
                    >
                      {q.n}
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center gap-4 text-[11px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-md bg-indigo-600 inline-block" /> Answered</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-md border-2 border-slate-200 bg-white inline-block" /> Unanswered</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-md bg-indigo-100 border border-indigo-300 inline-block" /> Partly answered</span>
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {EXAM_QUESTIONS.map((q) => (
                <div
                  key={q.n}
                  ref={(el) => { qRefs.current[q.n] = el; }}
                  className="scroll-mt-36 overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-lg shadow-slate-200/50"
                >
                  <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-slate-900 via-indigo-900 to-indigo-700 px-5 py-3.5 text-white">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/15 text-base font-black backdrop-blur">{q.n}</span>
                      <div>
                        <p className="text-sm font-extrabold tracking-wide">Question {q.n}</p>
                        <p className="text-[11px] text-indigo-200">3 parts · 6 marks</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
                      {q.branches.filter((b) => isAnswered(answers[b.id])).length}/3 done
                    </span>
                  </div>

                  {q.passageParagraphs && (
                    <div className="border-b border-slate-100 bg-amber-50/60 px-5 py-4 sm:px-7">
                      <p className="text-sm font-extrabold text-amber-900">{q.passageTitle}</p>
                      <p className="text-xs text-amber-700">{q.passageIntro}</p>
                      <div className="mt-3 space-y-2.5 rounded-2xl border border-amber-100 bg-white p-4 text-[14px] leading-relaxed text-slate-700">
                        {q.passageParagraphs.map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                        {q.passageBullets && (
                          <ul className="list-disc space-y-1 pl-5 text-slate-600">
                            {q.passageBullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4 px-4 py-5 sm:px-7">
                    {q.branches.map((b, bi) => (
                      <div key={b.id} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-indigo-700 shadow-sm border border-indigo-100">
                            {String.fromCharCode(97 + bi)}
                          </span>
                          <div className="flex-1">
                            <p className="text-[14px] font-bold leading-snug text-slate-800">
                              {b.prompt}
                              {b.leftTerm && <span className="ml-1 rounded-md bg-indigo-100 px-1.5 py-0.5 font-extrabold text-indigo-800">“{b.leftTerm}”</span>}
                            </p>
                            {b.promptAr && (
                              <div className="mt-2 inline-block rounded-xl border border-violet-200 bg-violet-50 px-4 py-2 text-xl font-bold text-slate-900" dir="rtl" lang="ar">
                                {b.promptAr}
                              </div>
                            )}
                            <div className="mt-3">
                              {(b.type === "vocab" || b.type === "short") && (
                                <input
                                  value={(answers[b.id] as string) || ""}
                                  onChange={(e) => setAnswer(b.id, e.target.value)}
                                  placeholder={b.type === "vocab" ? "Type the English word…" : "Type your answer…"}
                                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5 text-[15px] font-medium outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                  autoComplete="off"
                                />
                              )}
                              {b.type === "mcq" && (
                                <div className="space-y-2">
                                  {b.options!.map((opt) => {
                                    const sel = (answers[b.id] as string) || "";
                                    const active = sel === opt;
                                    return (
                                      <button
                                        key={opt}
                                        onClick={() => setAnswer(b.id, active ? "" : opt)}
                                        className={[
                                          "flex w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-semibold transition",
                                          active
                                            ? "border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50",
                                        ].join(" ")}
                                      >
                                        <span className={[
                                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[11px]",
                                          active ? "border-white bg-white/20" : "border-slate-300",
                                        ].join(" ")}>
                                          {active && <span className="h-2 w-2 rounded-full bg-current" />}
                                        </span>
                                        {opt}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              {b.type === "tf" && (
                                <div className="grid grid-cols-2 gap-2">
                                  {(b.options || ["True", "False"]).map((opt) => {
                                    const sel = (answers[b.id] as string) || "";
                                    const active = sel === opt;
                                    return (
                                      <button
                                        key={opt}
                                        onClick={() => setAnswer(b.id, active ? "" : opt)}
                                        className={[
                                          "rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold transition",
                                          active
                                            ? "border-indigo-600 bg-indigo-600 text-white shadow-md"
                                            : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300",
                                        ].join(" ")}
                                      >
                                        {opt}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              {b.type === "matching" && (
                                <div className="space-y-2">
                                  {b.options!.map((opt) => {
                                    const sel = (answers[b.id] as string) || "";
                                    const active = sel === opt;
                                    return (
                                      <button
                                        key={opt}
                                        onClick={() => setAnswer(b.id, active ? "" : opt)}
                                        className={[
                                          "flex w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-sm font-medium transition",
                                          active
                                            ? "border-indigo-600 bg-indigo-600 text-white shadow-md"
                                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300",
                                        ].join(" ")}
                                      >
                                        <span className={[
                                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                                          active ? "border-white" : "border-slate-300",
                                        ].join(" ")}>
                                          {active && <span className="text-[10px] font-black">✓</span>}
                                        </span>
                                        {opt}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                              {b.type === "ordering" && (
                                <OrderingInput
                                  branch={b}
                                  value={(answers[b.id] as string[]) || []}
                                  onChange={(v) => setAnswer(b.id, v)}
                                />
                              )}
                            </div>
                            <p className="mt-2 text-[11px] font-semibold text-slate-400">Part {b.id} · 2 marks</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-3xl border border-indigo-100 bg-white p-5 text-center shadow-lg sm:p-7">
              <p className="text-sm font-bold text-slate-600">
                {stats.answered === 45
                  ? "All 45 parts are answered. Great work — submit when you are ready."
                  : `You have answered ${stats.answered} of 45 parts. You can still submit now — unanswered parts score 0.`}
              </p>
              <button
                onClick={handleSubmit}
                className="mt-3 w-full rounded-2xl bg-gradient-to-r from-emerald-500 via-green-600 to-emerald-600 px-8 py-4 text-lg font-black text-white shadow-xl shadow-emerald-200 transition hover:brightness-110 active:scale-[0.99] sm:w-auto sm:min-w-[320px]"
              >
                Submit Exam
              </button>
              <p className="mt-2 text-xs text-slate-400">Results appear immediately after you press the button.</p>
            </div>
          </div>
        )}

        {screen === "results" && lastResult && (
          <div className="pt-6">
            <div className="overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-br from-emerald-500 via-teal-600 to-indigo-700 p-6 text-white shadow-xl sm:p-10">
              <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-100">Results · English Exam – Grade 8</p>
                  <h2 className="mt-1 text-2xl font-black sm:text-4xl">Well done, {lastResult.name}!</h2>
                  <p className="mt-1 text-sm text-emerald-50">Here is your full report with answers and explanations.</p>
                  <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="rounded-2xl bg-white/15 p-3 text-center backdrop-blur border border-white/20">
                      <p className="text-2xl font-black">{lastResult.score}/{lastResult.total}</p>
                      <p className="text-[11px] font-bold uppercase tracking-widest">Total Score</p>
                    </div>
                    <div className="rounded-2xl bg-white/15 p-3 text-center backdrop-blur border border-white/20">
                      <p className="text-2xl font-black">{lastResult.percentage}%</p>
                      <p className="text-[11px] font-bold uppercase tracking-widest">Percentage</p>
                    </div>
                    <div className="rounded-2xl bg-white/15 p-3 text-center backdrop-blur border border-white/20">
                      <p className="text-2xl font-black">{lastResult.correct}/45</p>
                      <p className="text-[11px] font-bold uppercase tracking-widest">Correct</p>
                    </div>
                    <div className="rounded-2xl bg-white/15 p-3 text-center backdrop-blur border border-white/20">
                      <p className="text-2xl font-black">{lastResult.wrong + lastResult.unanswered}/45</p>
                      <p className="text-[11px] font-bold uppercase tracking-widest">To Review</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                    <span className="rounded-full bg-white/20 px-3 py-1.5">Correct: {lastResult.correct}</span>
                    <span className="rounded-full bg-white/20 px-3 py-1.5">Incorrect: {lastResult.wrong}</span>
                    <span className="rounded-full bg-white/20 px-3 py-1.5">Unanswered: {lastResult.unanswered}</span>
                  </div>
                </div>
                <div className="mx-auto h-40 w-48"><TrophyArt /></div>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <button onClick={downloadReport} className="rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-slate-900 shadow-lg transition hover:bg-indigo-50">
                  Download TXT Report
                </button>
                <button onClick={handleRetake} className="rounded-2xl border-2 border-white/40 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/10">
                  Retake Exam
                </button>
                <button onClick={() => window.print()} className="rounded-2xl border-2 border-white/40 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-white/10">
                  Print Results
                </button>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {resultData!.map(({ q, branchResults, qScore, qMax }) => (
                <div key={q.n} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-md">
                  <div className="flex items-center justify-between bg-slate-900 px-5 py-3 text-white">
                    <p className="text-sm font-extrabold">Question {q.n}</p>
                    <p className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">{qScore}/{qMax} marks</p>
                  </div>
                  <div className="space-y-3 p-4 sm:p-6">
                    {branchResults.map(({ branch, raw, score, max, status }) => (
                      <div
                        key={branch.id}
                        className={[
                          "rounded-2xl border-2 p-4",
                          status === "correct" ? "border-emerald-200 bg-emerald-50/70" : status === "partial" ? "border-amber-200 bg-amber-50/70" : status === "unanswered" ? "border-slate-200 bg-slate-50" : "border-rose-200 bg-rose-50/60",
                        ].join(" ")}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-sm font-bold text-slate-800">Part {branch.id}: {branch.prompt} {branch.promptAr && <span dir="rtl" className="font-extrabold">[{branch.promptAr}]</span>}</p>
                          <span className={[
                            "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wide",
                            status === "correct" ? "bg-emerald-600 text-white" : status === "partial" ? "bg-amber-500 text-white" : status === "unanswered" ? "bg-slate-400 text-white" : "bg-rose-500 text-white",
                          ].join(" ")}>
                            {status === "correct" ? "Correct" : status === "partial" ? "Partial" : status === "unanswered" ? "Unanswered" : "Incorrect"}
                          </span>
                        </div>
                        <div className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
                          <div className="rounded-xl bg-white/80 p-3 border border-slate-100">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Your answer</p>
                            <p className="mt-0.5 font-semibold text-slate-800">{raw || "(no answer)"}</p>
                          </div>
                          <div className="rounded-xl bg-white/80 p-3 border border-slate-100">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Correct answer</p>
                            <p className="mt-0.5 font-semibold text-emerald-700">{branch.answer}</p>
                          </div>
                        </div>
                        <p className="mt-2 text-[13px] leading-relaxed text-slate-600"><span className="font-bold">Why:</span> {branch.explanation}</p>
                        <p className="mt-1 text-xs font-bold text-slate-500">Marks: {score}/{max} · Source: {branch.source}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {screen === "teacher-login" && (
          <div className="mx-auto max-w-md pt-10">
            <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6"><rect x="3" y="11" width="18" height="10" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              </div>
              <h2 className="mt-4 text-center text-xl font-extrabold">Teacher Area</h2>
              <p className="mt-1 text-center text-sm text-slate-500">Enter the teacher password to view the answer key and results.</p>
              <label className="mt-5 block text-sm font-bold">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setPassError(""); }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (password === "somer173") { setScreen("teacher"); setPassword(""); window.scrollTo({ top: 0 }); }
                    else setPassError("Incorrect password. Please try again.");
                  }
                }}
                placeholder="Enter password…"
                className="mt-1.5 w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-900 focus:bg-white"
              />
              {passError && <p className="mt-2 text-sm font-semibold text-rose-600">{passError}</p>}
              <button
                onClick={() => {
                  if (password === "somer173") { setScreen("teacher"); setPassword(""); window.scrollTo({ top: 0 }); }
                  else setPassError("Incorrect password. Please try again.");
                }}
                className="mt-4 w-full rounded-2xl bg-slate-900 py-3 font-extrabold text-white hover:bg-slate-700"
              >
                Open Teacher Area
              </button>
              <button onClick={() => setScreen("start")} className="mt-3 w-full text-sm font-bold text-slate-500 hover:text-slate-800">
                Back to Start
              </button>
            </div>
          </div>
        )}

        {screen === "teacher" && (
          <div className="pt-6">
            <div className="rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Teacher Area · Answer Key & Marking</p>
                  <h2 className="text-2xl font-black">Grade 8 · Lessons 1–6 · Complete Key</h2>
                  <p className="text-sm text-slate-300">15 main questions · 45 branches · 90 marks (2 per branch). Sources trace every branch to its lesson.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-slate-900 hover:bg-slate-100">Print</button>
                  <button onClick={() => setScreen("start")} className="rounded-xl border border-white/30 px-4 py-2.5 text-sm font-bold hover:bg-white/10">Exit</button>
                </div>
              </div>
              <div className="mt-4 grid gap-2 rounded-2xl bg-white/5 p-4 text-[13px] leading-relaxed text-slate-200 sm:grid-cols-2">
                <div>
                  <p className="font-extrabold text-white">Marking criteria</p>
                  <p>Each branch = 2 marks. Total = 45 × 2 = 90. True/False, multiple choice and matching: 2 or 0, no partial. Vocabulary, short and completion: 2 for exact/accepted alternative, 1 for a very close spelling (1–2 letters) or a short answer with some correct keywords, else 0. Ordering: 2 for perfect order, 1 if at least 70% of words are in the correct places, else 0. Unanswered = 0.</p>
                </div>
                <div>
                  <p className="font-extrabold text-white">Partial-credit rules</p>
                  <p>Accept listed alternatives (plurals, hyphen variants like self-esteem/self esteem, “to evaluate”/“evaluate”, “haven't”/“have not”). Ignore case, extra spaces and final punctuation. For Q7c accept any answer containing “magnificent”. For Q13c accept “finished” or “had finished”.</p>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-3xl border border-slate-100 bg-white p-5 shadow-sm">
              <h3 className="text-base font-extrabold">Student Attempts and Results ({attempts.length})</h3>
              {attempts.length === 0 ? (
                <p className="mt-1 text-sm text-slate-500">No attempts yet on this device. Attempts appear here after a student presses Submit Exam.</p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b text-xs uppercase tracking-wide text-slate-400">
                        <th className="py-2 pr-3">Student</th>
                        <th className="py-2 pr-3">Score</th>
                        <th className="py-2 pr-3">Percentage</th>
                        <th className="py-2 pr-3">Correct</th>
                        <th className="py-2 pr-3">Incorrect</th>
                        <th className="py-2">Unanswered</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempts.map((a, i) => (
                        <tr key={i} className="border-b border-slate-50">
                          <td className="py-2 pr-3 font-bold">{a.name}</td>
                          <td className="py-2 pr-3">{a.score}/{a.total}</td>
                          <td className="py-2 pr-3">{a.percentage}%</td>
                          <td className="py-2 pr-3">{a.correct}</td>
                          <td className="py-2 pr-3">{a.wrong}</td>
                          <td className="py-2">{a.unanswered}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button onClick={() => { setAttempts([]); }} className="mt-3 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50">
                    Clear Attempts on This Device
                  </button>
                </div>
              )}
            </div>

            <div className="mt-5 space-y-4">
              {teacherStats.map(({ q, branchResults }) => (
                <div key={q.n} className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
                  <div className="bg-indigo-50 px-5 py-3">
                    <p className="text-sm font-extrabold text-indigo-900">Question {q.n} — 3 branches · 6 marks</p>
                    {q.passageParagraphs && <p className="text-xs text-indigo-700">{q.passageTitle} (passage shown to student above its branches)</p>}
                  </div>
                  <div className="space-y-3 p-4 sm:p-5">
                    {branchResults.map(({ branch }) => (
                      <div key={branch.id} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                        <p className="text-sm font-bold">Part {branch.id}: {branch.prompt} {branch.promptAr && <span dir="rtl">[Arabic prompt: {branch.promptAr}]</span>} {branch.leftTerm && <span>[Term: {branch.leftTerm}]</span>}</p>
                        {branch.options && <p className="mt-1 text-[13px] text-slate-600"><span className="font-bold">Options:</span> {branch.options.join(" | ")}</p>}
                        {branch.shuffled && <p className="mt-1 text-[13px] text-slate-600"><span className="font-bold">Shuffled:</span> {branch.shuffled.join(" / ")} → <span className="font-bold">Correct order:</span> {branch.correctOrder!.join(" ")}</p>}
                        <p className="mt-1 text-[13px]"><span className="font-bold text-emerald-700">Correct answer:</span> <span className="font-semibold">{branch.answer}</span></p>
                        <p className="text-[13px]"><span className="font-bold">Accepted alternatives:</span> {branch.accepted.join(" ; ")}</p>
                        <p className="text-[13px] text-slate-600"><span className="font-bold">Explanation:</span> {branch.explanation}</p>
                        <p className="text-xs font-semibold text-slate-500"><span className="font-bold">Source:</span> {branch.source} · <span className="font-bold">Marks:</span> {branch.marks}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-3xl border border-slate-100 bg-white p-5 text-[13px] leading-relaxed text-slate-600">
              <p className="font-extrabold text-slate-800">Quality checklist (verified)</p>
              <ul className="mt-1 list-disc pl-5">
                <li>Exactly 15 main questions, each with exactly 3 branches = 45 graded branches.</li>
                <li>Exactly 15 distinct vocabulary words from Lessons 1–6 glossary/vocabulary sections, each shown in Arabic with English answer required.</li>
                <li>Two authentic passages: Lesson 1 “Schools in the Past, Present and Future” (True/False ×3) and Lesson 4 “Iguazu Falls” (comprehension ×3).</li>
                <li>Remaining 8 questions are varied (choosing form, completion, matching, ordering, transformation/error correction) and stay within Lessons 1–6.</li>
                <li>Questions are mixed across lessons and skills with neutral numbering only.</li>
                <li>Total 90 marks is mathematically correct (45 × 2).</li>
              </ul>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/70 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-sm font-extrabold text-slate-900">Engineer Somer Shaheen</p>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href="tel:0930215022"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.9.7a2 2 0 0 1 1.6 2Z" /></svg>
              Phone: 0930215022
            </a>
            <a
              href="https://wa.me/963930215022"
              target="_blank"
              rel="noreferrer"
              aria-label="Chat on WhatsApp"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-md shadow-emerald-200 transition hover:brightness-110"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
