import { useEffect, useMemo, useRef, useState } from "react";
import "katex/dist/katex.min.css";
import { EXAM, TOTAL_MARKS, TOTAL_SUBPARTS, TOTAL_TIME_SEC } from "./data/exam";
import { Tex } from "./components/Tex";
import { playClickSound, playStartSound, playSubmitSound } from "./utils/audio";
import { EXAM_ID } from "./config";
import { summarize } from "./lib/grade";
import { buildReportFromResults, gradeLabel, lessonTotals, type AttemptMeta } from "./lib/report";
import { countUnanswered, questionReadiness } from "./lib/review";
import {
  newAttemptId,
  buildPayload,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

type View = "welcome" | "exam" | "results" | "teacher";

/* مفاتيح الحفظ مستقلة لهذا الاختبار (EXAM_ID) — لا تتداخل مع أي اختبار آخر. */
const LS = {
  name: `${EXAM_ID}:name`,
  section: `${EXAM_ID}:section`,
  answers: `${EXAM_ID}:answers`,
  start: `${EXAM_ID}:start`,
  current: `${EXAM_ID}:current`,
  muted: `${EXAM_ID}:muted`,
  submitted: `${EXAM_ID}:submitted`,
  taken: `${EXAM_ID}:timetaken`,
  attempts: `${EXAM_ID}:attempts`,
  lastAttemptId: `${EXAM_ID}:last-attempt-id`,
};

interface Attempt {
  name: string;
  section: string;
  score: number;
  total: number;
  pct: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  timeTaken: number;
  date: string;
  attemptId: string;
  answers: Record<string, string>;
}

function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}
function fmtTaken(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m} min ${String(r).padStart(2, "0")} sec`;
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

const LETTERS = ["A", "B", "C", "D"];
const LETTER_COLORS = ["bg-cyan-400 text-slate-950", "bg-lime-300 text-slate-950", "bg-amber-300 text-slate-950", "bg-orange-400 text-slate-950"];

function RocketBadge() {
  return (
    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 text-white game-card rotate-3">
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" />
        <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" />
        <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
        <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
      </svg>
    </span>
  );
}

export default function App() {
  const [view, setView] = useState<View>("welcome");
  const [name, setName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [section, setSection] = useState("");
  const [sectionInput, setSectionInput] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [current, setCurrent] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SEC);
  const [timeTaken, setTimeTaken] = useState(0);
  const [muted, setMuted] = useState(false);
  const [teacherPw, setTeacherPw] = useState("");
  const [teacherTab, setTeacherTab] = useState<"key" | "criteria" | "attempts">("key");
  const [pwError, setPwError] = useState("");
  const [nameError, setNameError] = useState("");
  const [showReview, setShowReview] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [lastPayload, setLastPayload] = useState<SubmissionPayload | null>(null);
  const timerRef = useRef<number | null>(null);
  /* مرجع حيّ للإجابات: يستعمله المؤقت عند التسليم التلقائي لتفادي إغلاق قديم (stale closure). */
  const answersRef = useRef<Record<string, string>>({});

  useEffect(() => {
    const n = localStorage.getItem(LS.name) || "";
    const sec = localStorage.getItem(LS.section) || "";
    const a = loadJSON<Record<string, string>>(LS.answers, {});
    const st = localStorage.getItem(LS.start);
    const cur = parseInt(localStorage.getItem(LS.current) || "0", 10);
    const mu = localStorage.getItem(LS.muted) === "1";
    const sub = localStorage.getItem(LS.submitted) === "1";
    const tk = parseInt(localStorage.getItem(LS.taken) || "0", 10);
    setName(n);
    setNameInput(n);
    setSection(sec);
    setSectionInput(sec);
    setAnswers(a);
    answersRef.current = a;
    setMuted(mu);
    /* إعادة إرسال بصمت لأي نتيجة معلّقة من جلسة سابقة لهذا الاختبار. */
    void retryPending();
    if (st) {
      const startNum = parseInt(st, 10);
      setStartedAt(startNum);
      if (!Number.isNaN(cur) && cur >= 0 && cur < 10) setCurrent(cur);
      const elapsed = Math.floor((Date.now() - startNum) / 1000);
      const left = TOTAL_TIME_SEC - elapsed;
      if (sub) {
        setTimeTaken(tk || elapsed);
        if (n) setView("results");
      } else if (left <= 0) {
        // will auto submit after mount if name exists
      } else {
        setTimeLeft(left);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LS.muted, muted ? "1" : "0");
  }, [muted]);

  useEffect(() => {
    if (view !== "exam" || startedAt == null) return;
    timerRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const left = TOTAL_TIME_SEC - elapsed;
      if (left <= 0) {
        setTimeLeft(0);
        if (timerRef.current) window.clearInterval(timerRef.current);
        doSubmit(answersRef.current, startedAt, true);
      } else {
        setTimeLeft(left);
      }
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, startedAt]);

  const scoring = useMemo(() => {
    const sum = summarize(answers);
    const perQ = sum.results.map((r) => ({
      n: r.n,
      got: r.got,
      max: r.max,
      rows: r.subparts.map((s) => ({ id: s.sp.id, ok: s.ok, empty: s.empty, got: s.got, max: s.max })),
    }));
    return {
      score: sum.score,
      correct: sum.correct,
      incorrect: sum.incorrect,
      unanswered: sum.unanswered,
      perQ,
      pct: sum.pct,
      results: sum.results,
    };
  }, [answers]);

  function persistAnswers(next: Record<string, string>) {
    setAnswers(next);
    answersRef.current = next;
    try {
      localStorage.setItem(LS.answers, JSON.stringify(next));
    } catch { /* ignore */ }
  }

  function handleAnswer(subId: string, val: string) {
    const next = { ...answers, [subId]: val };
    persistAnswers(next);
    playClickSound(muted);
  }

  function startExam() {
    const v = nameInput.trim();
    if (!v) {
      setNameError("Please type your hero name to start the mission.");
      return;
    }
    setNameError("");
    const now = Date.now();
    const sec = sectionInput.trim();
    setName(v);
    setSection(sec);
    setStartedAt(now);
    setTimeLeft(TOTAL_TIME_SEC);
    setTimeTaken(0);
    try {
      localStorage.setItem(LS.name, v);
      localStorage.setItem(LS.section, sec);
      localStorage.setItem(LS.start, String(now));
      localStorage.setItem(LS.current, "0");
      localStorage.setItem(LS.submitted, "0");
      localStorage.setItem(LS.taken, "0");
    } catch { /* ignore */ }
    setCurrent(0);
    playStartSound(muted);
    setView("exam");
    window.scrollTo(0, 0);
  }

  function resumeExam() {
    if (!name) return;
    playStartSound(muted);
    setView("exam");
    window.scrollTo(0, 0);
  }

  function doSubmit(curAnswers: Record<string, string>, start: number | null, auto = false) {
    void auto;
    const elapsed = start ? Math.floor((Date.now() - start) / 1000) : TOTAL_TIME_SEC - timeLeft;
    const taken = Math.min(Math.max(0, elapsed), TOTAL_TIME_SEC);
    setTimeTaken(taken);
    const sum = summarize(curAnswers);
    const pctRounded = Math.round(sum.pct * 10) / 10;
    const submittedAt = Date.now();
    const attemptId = newAttemptId();
    const attempt: Attempt = {
      name: name || nameInput.trim(),
      section: section || sectionInput.trim(),
      score: sum.score,
      total: TOTAL_MARKS,
      pct: pctRounded,
      correct: sum.correct,
      incorrect: sum.incorrect,
      unanswered: sum.unanswered,
      timeTaken: taken,
      date: new Date(submittedAt).toISOString(),
      attemptId,
      answers: { ...curAnswers },
    };
    try {
      const prev = loadJSON<Attempt[]>(LS.attempts, []);
      prev.push(attempt);
      localStorage.setItem(LS.attempts, JSON.stringify(prev));
      localStorage.setItem(LS.submitted, "1");
      localStorage.setItem(LS.taken, String(taken));
      localStorage.setItem(LS.lastAttemptId, attemptId);
    } catch { /* ignore */ }

    /* إرسال النتيجة إلى Google Sheets بعقد grade5-math-unit1 — في الخلفية. */
    const meta: AttemptMeta = {
      studentName: attempt.name,
      section: attempt.section,
      startedAt: start ?? submittedAt,
      submittedAt,
      elapsedSec: taken,
    };
    const payload = buildPayload({
      attemptId,
      meta,
      answers: curAnswers,
      results: sum.results,
      reportText: buildReportFromResults(meta, curAnswers, sum.results),
    });
    setLastPayload(payload);
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => setSendStatus(ok ? "success" : "failed"));

    playSubmitSound(muted);
    if (timerRef.current) window.clearInterval(timerRef.current);
    setShowReview(false);
    setView("results");
    window.scrollTo(0, 0);
  }

  function handleSubmitClick() {
    /* المراجعة قبل التسليم: تعرض الأسئلة غير المجابة دون كشف أي إجابة. */
    setShowReview(true);
    window.scrollTo(0, 0);
    playClickSound(muted);
  }

  function confirmSubmit() {
    doSubmit(answers, startedAt, false);
  }

  function resendResult() {
    if (!lastPayload) return;
    setSendStatus("sending");
    /* نفس attemptId — الخادم يتجاهل التكرار. */
    void sendWithRetry(lastPayload).then((ok) => setSendStatus(ok ? "success" : "failed"));
    playClickSound(muted);
  }

  function handleCurrent(n: number) {
    setCurrent(n);
    try {
      localStorage.setItem(LS.current, String(n));
    } catch { /* ignore */ }
    window.scrollTo(0, 0);
    playClickSound(muted);
  }

  function retake() {
    try {
      localStorage.removeItem(LS.answers);
      localStorage.removeItem(LS.start);
      localStorage.removeItem(LS.lastAttemptId);
      localStorage.setItem(LS.current, "0");
      localStorage.setItem(LS.submitted, "0");
      localStorage.setItem(LS.taken, "0");
    } catch { /* ignore */ }
    setAnswers({});
    answersRef.current = {};
    setCurrent(0);
    setStartedAt(null);
    setTimeLeft(TOTAL_TIME_SEC);
    setTimeTaken(0);
    setSendStatus("idle");
    setLastPayload(null);
    setView("welcome");
    window.scrollTo(0, 0);
  }

  function tryTeacher() {
    if (teacherPw === "somer173") {
      setPwError("");
      setView("teacher");
      window.scrollTo(0, 0);
    } else {
      setPwError("Incorrect password. Please try again.");
    }
  }

  function downloadTXT() {
    /* تقرير عربي UTF-8 (مع BOM) — نفس نص الحمولة المرسلة إلى المعلّم حرفياً. */
    const meta: AttemptMeta = {
      studentName: name || nameInput.trim() || "طالب",
      section: section || sectionInput.trim(),
      startedAt: startedAt ?? Date.now(),
      submittedAt: Date.now(),
      elapsedSec: timeTaken,
    };
    const text = buildReportFromResults(meta, answers, scoring.results);
    const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Grade8-English-Report-${(name || "student").replace(/\s+/g, "-")}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const answeredCount = useMemo(() => {
    return EXAM.reduce((s, q) => s + q.subparts.filter((sp) => (answers[sp.id] || "").trim() !== "").length, 0);
  }, [answers]);

  const progressPct = Math.round((answeredCount / TOTAL_SUBPARTS) * 100);

  function isQAnswered(idx: number) {
    const q = EXAM[idx];
    return q.subparts.every((sp) => (answers[sp.id] || "").trim() !== "");
  }
  function isQPartial(idx: number) {
    const q = EXAM[idx];
    const c = q.subparts.filter((sp) => (answers[sp.id] || "").trim() !== "").length;
    return c > 0 && c < q.subparts.length;
  }

  const lowTime = view === "exam" && timeLeft < 5 * 60;

  return (
    <div className="relative min-h-screen bg-[#0b1026] text-slate-100 antialiased" dir="ltr">
      {/* playful space background */}
      <div className="space-dots pointer-events-none fixed inset-0 opacity-60" />
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="anim-floaty absolute -left-10 top-24 h-28 w-28 rounded-full bg-cyan-400/20 blur-2xl" />
        <div className="anim-floaty2 absolute right-[-30px] top-[320px] h-36 w-36 rounded-full bg-lime-300/20 blur-2xl" />
        <div className="anim-drift absolute left-[12%] top-[540px] hidden sm:block">
          <svg viewBox="0 0 24 24" className="h-8 w-8 text-amber-300/50" fill="currentColor"><path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2-6.3-4.5-6.3 4.5L8 13.8 2 9.2h7.6z" /></svg>
        </div>
        <div className="anim-floaty absolute right-[14%] top-20 hidden sm:block">
          <svg viewBox="0 0 24 24" className="h-10 w-10 text-cyan-300/40" fill="none" stroke="currentColor" strokeWidth={1.6}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><circle cx="18.5" cy="5.5" r="1.5" fill="currentColor" /></svg>
        </div>
        <div className="anim-floaty2 absolute bottom-40 left-[6%] hidden md:block">
          <svg viewBox="0 0 24 24" className="h-12 w-12 text-violet-400/40" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z" /><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z" /></svg>
        </div>
      </div>

      {/* top bar */}
      <div className="sticky top-0 z-40 border-b-4 border-slate-800 bg-[#0b1026]/92 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <RocketBadge />
            <div>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-lime-300 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-950">
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor"><path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2-6.3-4.5-6.3 4.5L8 13.8 2 9.2h7.6z" /></svg>
                English Adventure
              </p>
              <h1 className="font-display text-[15px] font-semibold leading-tight text-white sm:text-lg">Grade 8 Mission — Unit 1 Lessons 1 to 4</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMuted(!muted)}
              aria-label={muted ? "Unmute sounds" : "Mute sounds"}
              className="game-btn inline-flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-slate-700 bg-slate-800 text-amber-300"
            >
              {muted ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z" /><line x1="23" y1="9" x2="17" y2="15" /><line x1="17" y1="9" x2="23" y2="15" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>
              )}
            </button>
            {(view === "exam" || view === "results") && (
              <div className={`game-card flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2 ${lowTime && view==="exam" ? "border-rose-400 bg-rose-500 text-white anim-wiggle" : "border-slate-700 bg-slate-800"}`}>
                <svg viewBox="0 0 24 24" className={`h-5 w-5 ${lowTime && view==="exam" ? "text-white" : "text-lime-300"}`} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round"><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 1.5M9 2h6" /></svg>
                <span className="font-mono text-[15px] font-black tabular-nums">{view === "exam" ? fmtTime(timeLeft) : fmtTaken(timeTaken)}</span>
              </div>
            )}
          </div>
        </div>
        {view === "exam" && (
          <div className="border-t-2 border-slate-800 bg-slate-900/70">
            <div className="mx-auto max-w-5xl px-4 py-2.5">
              <div className="flex items-center justify-between text-[12px] font-bold">
                <span className="text-cyan-200">XP {answeredCount} / {TOTAL_SUBPARTS} — {progressPct}% powered up</span>
                <span className="hidden rounded-full bg-slate-800 px-2.5 py-0.5 text-slate-300 sm:inline-block">10 missions total</span>
              </div>
              <div className="relative mt-2 h-4 overflow-hidden rounded-full border-2 border-slate-700 bg-slate-950">
                <div className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-lime-300 to-amber-300 transition-all duration-500" style={{ width: `${progressPct}%` }} />
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-slate-950/60">Keep going, hero</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <main className="relative mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6">
        {view === "welcome" && (
          <div className="anim-pop space-y-5">
            <div className="game-card overflow-hidden rounded-[28px] border-4 border-slate-800 bg-gradient-to-b from-slate-900 to-[#131a3a]">
              <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-cyan-400 px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-950 -rotate-2">New Season</span>
                    <span className="rounded-full bg-violet-400 px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-950 rotate-2">Grade 8</span>
                    <span className="rounded-full bg-lime-300 px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-950 -rotate-1">Unit 1</span>
                  </div>
                  <h2 className="font-display mt-4 text-3xl font-bold leading-[1.05] text-white sm:text-[42px]">Your English<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-lime-300 to-amber-300">Adventure Starts</span><br />Right Here!</h2>
                  <p className="mt-3 max-w-md text-[14.5px] font-semibold leading-relaxed text-slate-300">Hey explorer! Travel through future schools, beat school challenges, discover Spain and Australia, and unlock secret destinations. Complete all 10 missions and collect the stars.</p>
                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div className="game-card rounded-2xl border-2 border-cyan-300/40 bg-slate-950/70 p-3">
                      <p className="font-display text-2xl font-bold text-cyan-300">10</p>
                      <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">Missions</p>
                    </div>
                    <div className="game-card rounded-2xl border-2 border-lime-300/40 bg-slate-950/70 p-3">
                      <p className="font-display text-2xl font-bold text-lime-300">60</p>
                      <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">Stars</p>
                    </div>
                    <div className="game-card rounded-2xl border-2 border-amber-300/40 bg-slate-950/70 p-3">
                      <p className="font-display text-2xl font-bold text-amber-300">60:00</p>
                      <p className="text-[11px] font-black uppercase tracking-wide text-slate-400">Minutes</p>
                    </div>
                  </div>
                  <div className="mt-6 rounded-2xl border-2 border-slate-700 bg-slate-950/80 p-4">
                    <label htmlFor="studentName" className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-lime-200">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></svg>
                      Your hero name
                    </label>
                    <input
                      id="studentName"
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Type your cool name here..."
                      autoComplete="off"
                      className="mt-2 w-full rounded-2xl border-2 border-slate-600 bg-slate-900 px-4 py-3.5 text-[16px] font-bold text-white placeholder:font-semibold placeholder:text-slate-500 outline-none transition focus:border-lime-300 focus:ring-4 focus:ring-lime-300/20"
                    />
                    <label htmlFor="studentSection" className="mt-3 flex items-center gap-2 text-sm font-black uppercase tracking-wide text-cyan-200">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round"><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 9h8M8 13h5" /></svg>
                      Your class (optional)
                    </label>
                    <input
                      id="studentSection"
                      type="text"
                      value={sectionInput}
                      onChange={(e) => setSectionInput(e.target.value)}
                      placeholder="e.g. 8-B ..."
                      autoComplete="off"
                      className="mt-2 w-full rounded-2xl border-2 border-slate-600 bg-slate-900 px-4 py-3.5 text-[16px] font-bold text-white placeholder:font-semibold placeholder:text-slate-500 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-300/20"
                    />
                    {nameError && <p className="mt-2 rounded-xl bg-rose-500/15 px-3 py-2 text-sm font-bold text-rose-200">{nameError}</p>}
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                      <button onClick={startExam} className="game-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-lime-300 to-cyan-300 px-6 py-4 text-[16px] font-black text-slate-950">
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                        Start Mission
                      </button>
                      {name && localStorage.getItem(LS.start) && localStorage.getItem(LS.submitted) !== "1" && (
                        <button onClick={resumeExam} className="game-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-300/15 px-6 py-4 text-[15px] font-black text-amber-200">
                          Continue Saved Game
                        </button>
                      )}
                    </div>
                    <p className="mt-2.5 text-center text-[12px] font-semibold text-slate-500">Timer starts only after you press Start Mission. Your progress saves like a video game.</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="anim-floaty game-card relative overflow-hidden rounded-3xl border-4 border-slate-700 bg-[#1a2145] p-5 text-center">
                    <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-cyan-400/20" />
                    <div className="absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-lime-300/15" />
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-slate-700 bg-gradient-to-br from-cyan-400 to-violet-500 text-5xl game-card">🧑‍🚀</div>
                    <p className="font-display mt-3 text-lg font-bold text-white">Captain Explorer</p>
                    <p className="text-[12.5px] font-bold text-cyan-200">will guide you through every mission!</p>
                    <div className="mt-3 flex justify-center gap-1.5">
                      {[1,2,3,4,5].map(i=>(<svg key={i} viewBox="0 0 24 24" className="h-5 w-5 text-amber-300" fill="currentColor"><path d="M12 2l2.4 7.2H22l-6 4.6 2.3 7.2-6.3-4.5-6.3 4.5L8 13.8 2 9.2h7.6z" /></svg>))}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="game-card rounded-2xl border-2 border-slate-700 bg-slate-950 p-3.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M2 9l10-5 10 5-10 5L2 9Z" /><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5" /><path d="M22 9v5" /></svg></div>
                      <p className="mt-2 text-[13px] font-black text-white">Future Schools</p><p className="text-[11.5px] font-bold text-slate-400">Robots and cool classes</p>
                    </div>
                    <div className="game-card rounded-2xl border-2 border-slate-700 bg-slate-950 p-3.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-400/20 text-orange-300"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" /><path d="M9 12l2 2 4-4" /></svg></div>
                      <p className="mt-2 text-[13px] font-black text-white">Beat Challenges</p><p className="text-[11.5px] font-bold text-slate-400">Confidence power-up</p>
                    </div>
                    <div className="game-card rounded-2xl border-2 border-slate-700 bg-slate-950 p-3.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-300/20 text-lime-300"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" /></svg></div>
                      <p className="mt-2 text-[13px] font-black text-white">Discover</p><p className="text-[11.5px] font-bold text-slate-400">Spain and Australia</p>
                    </div>
                    <div className="game-card rounded-2xl border-2 border-slate-700 bg-slate-950 p-3.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-300/20 text-amber-300"><svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M3 20h18L14 8l-3 5-2-3-6 10Z" /><circle cx="17.5" cy="4.5" r="1.8" /></svg></div>
                      <p className="mt-2 text-[13px] font-black text-white">Destinations</p><p className="text-[11.5px] font-bold text-slate-400">Falls and fortresses</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="game-card rounded-[24px] border-4 border-slate-800 bg-slate-900 p-6">
                <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-lime-300 text-slate-950 text-lg">?</span>
                  Mission Briefing
                </h3>
                <ul className="mt-4 space-y-2.5 text-[13.5px] font-semibold leading-relaxed text-slate-300">
                  <li className="flex gap-2.5 rounded-2xl border-2 border-slate-800 bg-slate-950 px-3.5 py-2.5"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-400 text-[12px] font-black text-slate-950">1</span>Play all 10 missions in any order you like.</li>
                  <li className="flex gap-2.5 rounded-2xl border-2 border-slate-800 bg-slate-950 px-3.5 py-2.5"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime-300 text-[12px] font-black text-slate-950">2</span>No peeking at answers — real heroes play fair.</li>
                  <li className="flex gap-2.5 rounded-2xl border-2 border-slate-800 bg-slate-950 px-3.5 py-2.5"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-300 text-[12px] font-black text-slate-950">3</span>One secret story hides in Mission 6. Read it well.</li>
                  <li className="flex gap-2.5 rounded-2xl border-2 border-slate-800 bg-slate-950 px-3.5 py-2.5"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-400 text-[12px] font-black text-slate-950">4</span>Mission 5 has 8 secret code words to crack.</li>
                  <li className="flex gap-2.5 rounded-2xl border-2 border-slate-800 bg-slate-950 px-3.5 py-2.5"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-400 text-[12px] font-black text-slate-950">5</span>Hit Submit Exam when you finish to claim your stars.</li>
                </ul>
              </div>
              <div className="game-card rounded-[24px] border-4 border-slate-800 bg-slate-900 p-6">
                <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-400 text-slate-950"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round"><rect x="4" y="10" width="16" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg></span>
                  Secret Teacher Base
                </h3>
                <p className="mt-2 text-[13px] font-semibold text-slate-400">Only teachers with the secret password can enter and see the answer treasure chest.</p>
                <div className="mt-3 flex gap-2">
                  <input type="password" value={teacherPw} onChange={(e) => { setTeacherPw(e.target.value); setPwError(""); }} placeholder="Secret password" className="min-w-0 flex-1 rounded-2xl border-2 border-slate-700 bg-slate-950 px-4 py-3 text-sm font-bold text-white placeholder:text-slate-600 outline-none focus:border-violet-300 focus:ring-4 focus:ring-violet-400/20" />
                  <button onClick={tryTeacher} className="game-btn shrink-0 rounded-2xl bg-violet-400 px-5 py-3 text-sm font-black text-slate-950">Open</button>
                </div>
                {pwError && <p className="mt-2 rounded-xl bg-rose-500/15 px-3 py-2 text-[13px] font-bold text-rose-200">{pwError}</p>}
                <div className="mt-4 flex items-center gap-3 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/60 px-4 py-3">
                  <span className="anim-bounce-soft text-2xl">🎒</span>
                  <p className="text-[12.5px] font-bold text-slate-400">Tip for heroes: use English numbers 0-9 and read every choice A, B, C, D carefully.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === "exam" && (
          <div className="grid gap-5 lg:grid-cols-[230px_1fr]">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <div className="game-card rounded-[24px] border-4 border-slate-800 bg-slate-900 p-4">
                <p className="font-display text-[12px] font-bold uppercase tracking-[0.14em] text-amber-300">Level Map</p>
                <div className="mt-3 grid grid-cols-5 gap-2 lg:grid-cols-2">
                  {EXAM.map((q, i) => {
                    const full = isQAnswered(i);
                    const part = isQPartial(i);
                    const active = i === current;
                    return (
                      <button key={q.n} onClick={() => handleCurrent(i)} className={`game-btn flex h-12 items-center justify-center rounded-2xl border-2 font-display text-[16px] font-bold ${active ? "border-white bg-white text-slate-950 scale-105" : full ? "border-lime-300 bg-lime-300 text-slate-950" : part ? "border-amber-300 bg-amber-300/20 text-amber-200" : "border-slate-700 bg-slate-950 text-slate-400"}`}>
                        {full && !active ? "★ " : ""}{q.n}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-4 space-y-1.5 text-[11.5px] font-bold text-slate-400">
                  <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-lime-300" /> Mission done</p>
                  <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-300" /> Started</p>
                  <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full border-2 border-slate-600 bg-slate-950" /> Not yet</p>
                </div>
                <div className="mt-4 rounded-2xl border-2 border-slate-700 bg-slate-950 p-3 text-center">
                  <p className="text-[11px] font-black uppercase tracking-widest text-slate-500">Hero</p>
                  <p className="font-display truncate text-[15px] font-bold text-white">{name}</p>
                  {section && <p className="truncate text-[11.5px] font-bold text-cyan-200">Class: {section}</p>}
                </div>
              </div>
            </div>

            <div>
              <div className="game-card anim-pop rounded-[28px] border-4 border-slate-800 bg-slate-900 p-5 sm:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-lime-300 px-3 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-slate-950">Mission {EXAM[current].n} of 10</p>
                    <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-[28px]">{EXAM[current].title}</h2>
                    <p className="mt-1 text-[13px] font-bold text-cyan-200">{EXAM[current].skill}</p>
                  </div>
                  <span className="hidden shrink-0 -rotate-3 rounded-2xl border-2 border-amber-300 bg-amber-300/15 px-3 py-1.5 text-[12px] font-black text-amber-200 sm:inline-block">{EXAM[current].subparts.length} quests</span>
                </div>
                <p className="mt-4 rounded-2xl border-2 border-cyan-300/30 bg-cyan-400/10 px-4 py-3 text-[13.5px] font-semibold leading-relaxed text-cyan-100">{EXAM[current].instruction}</p>

                {EXAM[current].n === 6 && (
                  <div className="mt-5 overflow-hidden rounded-[22px] border-4 border-amber-300/60 bg-[#fff8e6] game-card">
                    <div className="flex items-center gap-3 bg-gradient-to-r from-amber-300 to-orange-300 px-5 py-3.5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-xl">🗺️</span>
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.16em] text-slate-800">Secret Story — Read like a detective</p>
                        <h3 className="font-display text-lg font-bold text-slate-950">An Unforgettable School Trip</h3>
                      </div>
                    </div>
                    <div className="space-y-3 px-5 py-5 text-[14.5px] font-semibold leading-[1.8] text-slate-800">
                      <p>Last spring, our school organized an unforgettable three-day trip to a coastal city. Our teachers wanted us to learn outside the classroom and become more independent and confident.</p>
                      <p>The bus covered <Tex latex="240\ \text{km}" /> in about <Tex latex="4\ \text{hours}" /> and the temperature at the coast was <Tex latex="28^{\circ}\text{C}" />. Our guide said the city was famous for its ancient citadel on a hill and its lively open market. After we checked in at the hotel, we visited the market and bought small souvenirs for our families. We enjoyed kind interaction with local people and learned about their traditions.</p>
                      <p>On the second day, we explored a nature reserve with a humid climate and green rainforest. We went trekking in the morning and tried delicious grilled seafood for lunch. Our teacher told us that scientists had protected the area many years before, so rare birds still lived there.</p>
                      <p>On the last day, we visited a modern school in the city. The students showed us their technology-focused classrooms with 3D screens. They said that they were learning through virtual reality and added that flexible lessons had increased their confidence and self-esteem.</p>
                      <p>The trip increased our knowledge about the world and taught us that learning can be an adventure.</p>
                    </div>
                  </div>
                )}

                {EXAM[current].n === 10 && (
                  <div className="mt-5 overflow-hidden rounded-[22px] border-4 border-slate-700 bg-slate-950 game-card">
                    <div className="flex items-center gap-2.5 bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-lg">🧭</span>
                      <p className="font-display text-[15px] font-bold text-white">Treasure Table — School Weekend Trip</p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[560px] text-left text-[13px]">
                        <thead>
                          <tr className="bg-slate-800 text-[11px] font-black uppercase tracking-wider text-lime-200">
                            <th className="px-4 py-3">Day</th>
                            <th className="px-4 py-3">Destination</th>
                            <th className="px-4 py-3">Transport</th>
                            <th className="px-4 py-3">Distance</th>
                            <th className="px-4 py-3">Activity</th>
                          </tr>
                        </thead>
                        <tbody className="font-semibold text-slate-100">
                          <tr className="border-b-2 border-slate-800 bg-cyan-400/10">
                            <td className="px-4 py-3 font-black text-cyan-200">Friday</td>
                            <td className="px-4 py-3">City Museum</td>
                            <td className="px-4 py-3">bus</td>
                            <td className="px-4 py-3"><Tex latex="15\ \text{km}" /></td>
                            <td className="px-4 py-3">guided tour with experts</td>
                          </tr>
                          <tr className="border-b-2 border-slate-800 bg-lime-300/10">
                            <td className="px-4 py-3 font-black text-lime-200">Saturday</td>
                            <td className="px-4 py-3">Coastal Nature Reserve</td>
                            <td className="px-4 py-3">ferry</td>
                            <td className="px-4 py-3"><Tex latex="120\ \text{km}" /></td>
                            <td className="px-4 py-3">trekking and canoeing</td>
                          </tr>
                          <tr className="bg-amber-300/10">
                            <td className="px-4 py-3 font-black text-amber-200">Sunday</td>
                            <td className="px-4 py-3">Ancient Fortress</td>
                            <td className="px-4 py-3">train</td>
                            <td className="px-4 py-3"><Tex latex="90\ \text{km}" /></td>
                            <td className="px-4 py-3">visit the citadel, buy souvenirs</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="border-t-2 border-slate-800 bg-slate-900 px-5 py-3 text-[12.5px] font-bold text-slate-300">Hotel clue: Check-in after 14:00. Single rooms with air-conditioning and free Wi-fi. Pay in cash only.</p>
                  </div>
                )}

                <div className="mt-6 space-y-4">
                  {EXAM[current].subparts.map((sp) => (
                    <div key={sp.id} className="rounded-[20px] border-2 border-slate-700 bg-slate-950/80 p-4 sm:p-5">
                      <p className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-2.5 py-1 text-[12px] font-black text-amber-300">Quest {sp.id}</p>
                      {sp.kind === "translation" ? (
                        <div className="mt-2.5">
                          <p className="text-[14px] font-bold text-slate-200">{sp.prompt}</p>
                          <div className="mt-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-violet-300/50 bg-violet-400/10 px-4 py-3.5">
                            <span className="rounded-lg bg-violet-400 px-2.5 py-1 text-[11px] font-black text-slate-950">CODE</span>
                            <span lang="ar" dir="rtl" className="text-2xl font-bold text-white">{sp.vocabAr}</span>
                          </div>
                          <input type="text" value={answers[sp.id] || ""} onChange={(e) => handleAnswer(sp.id, e.target.value)} placeholder="Crack the code: type in English..." autoComplete="off" className="mt-3 w-full rounded-2xl border-2 border-slate-600 bg-slate-900 px-4 py-3.5 text-[15px] font-bold text-white placeholder:font-semibold placeholder:text-slate-500 outline-none transition focus:border-lime-300 focus:ring-4 focus:ring-lime-300/20" />
                        </div>
                      ) : sp.kind === "choice2" ? (
                        <div className="mt-2.5">
                          <p className="text-[15px] font-bold text-white">Mystery word: <span className="rounded-xl border-2 border-slate-600 bg-slate-900 px-3 py-1.5 font-mono text-[16px]">{sp.prompt}</span></p>
                          <p className="mt-1.5 text-[12.5px] font-bold text-slate-400">Tap the correct sound, sound detective!</p>
                          <div className="mt-3 grid grid-cols-2 gap-3">
                            {sp.options!.map((op, oi) => {
                              const val = oi === 0 ? "A" : "B";
                              const sel = (answers[sp.id] || "").toUpperCase() === val;
                              return (
                                <button key={op} onClick={() => handleAnswer(sp.id, val)} className={`game-btn rounded-2xl border-2 px-4 py-4 font-mono text-xl font-black ${sel ? "border-white bg-gradient-to-r from-cyan-300 to-lime-300 text-slate-950 scale-[1.02]" : "border-slate-600 bg-slate-900 text-white hover:border-cyan-300"}`}>{op}</button>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="mt-2.5">
                          <p className="text-[14.5px] font-bold leading-relaxed text-slate-100">{sp.prompt}</p>
                          <div className="mt-3 space-y-2.5">
                            {sp.options!.map((op, oi) => {
                              const L = LETTERS[oi];
                              const sel = (answers[sp.id] || "").toUpperCase() === L;
                              return (
                                <button key={L} onClick={() => handleAnswer(sp.id, L)} className={`game-btn flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left ${sel ? "border-white bg-gradient-to-r from-cyan-400/25 to-lime-300/25 text-white" : "border-slate-700 bg-slate-900 text-slate-100 hover:border-cyan-300/60"}`}>
                                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[14px] font-black ${sel ? "bg-white text-slate-950" : LETTER_COLORS[oi]}`}>{L}</span>
                                  <span className="text-[14px] font-bold leading-relaxed">{op}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex items-center justify-between gap-3">
                  <button onClick={() => handleCurrent(Math.max(0, current - 1))} disabled={current === 0} className="game-btn inline-flex items-center gap-2 rounded-2xl border-2 border-slate-600 bg-slate-800 px-4 py-3 text-sm font-black text-slate-100 enabled:hover:border-white disabled:opacity-40">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                    Back
                  </button>
                  {current < 9 ? (
                    <button onClick={() => handleCurrent(current + 1)} className="game-btn inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-black text-slate-950">
                      Next Mission
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </button>
                  ) : (
                    <button onClick={handleSubmitClick} className="game-btn inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-lime-300 via-cyan-300 to-amber-300 px-7 py-4 text-[16px] font-black text-slate-950">Submit Exam</button>
                  )}
                </div>
                {current !== 9 && (
                  <div className="mt-4 flex justify-end">
                    <button onClick={handleSubmitClick} className="game-btn rounded-2xl border-2 border-rose-300 bg-rose-500/15 px-5 py-2.5 text-sm font-black text-rose-200">Submit Exam</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === "exam" && showReview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Review before submit">
            <div className="game-card anim-pop max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border-4 border-amber-300/60 bg-slate-900 p-5 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-300 text-xl text-slate-950">🔍</span>
                <div>
                  <p className="inline-flex rounded-full bg-amber-300 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[0.14em] text-slate-950">Review Before Submit</p>
                  <h2 className="font-display mt-1 text-xl font-bold text-white sm:text-2xl">Check your quests, {name}!</h2>
                </div>
              </div>
              <p className="mt-4 rounded-2xl border-2 border-cyan-300/30 bg-cyan-400/10 px-4 py-3 text-[13.5px] font-semibold leading-relaxed text-cyan-100">
                Here is your progress before the final submit. Unanswered quests are listed below — no answers are shown. Once you submit, your answers are locked.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="game-card rounded-2xl border-2 border-emerald-300/50 bg-emerald-400/10 p-3">
                  <p className="font-display text-2xl font-bold text-emerald-300">{TOTAL_SUBPARTS - countUnanswered(answers)}</p>
                  <p className="text-[11px] font-black uppercase text-slate-300">Answered</p>
                </div>
                <div className="game-card rounded-2xl border-2 border-rose-300/50 bg-rose-400/10 p-3">
                  <p className="font-display text-2xl font-bold text-rose-300">{countUnanswered(answers)}</p>
                  <p className="text-[11px] font-black uppercase text-slate-300">Unanswered</p>
                </div>
                <div className="game-card rounded-2xl border-2 border-slate-600 bg-slate-950 p-3">
                  <p className="font-display text-2xl font-bold text-slate-200">{TOTAL_SUBPARTS}</p>
                  <p className="text-[11px] font-black uppercase text-slate-400">Total quests</p>
                </div>
              </div>
              {countUnanswered(answers) > 0 ? (
                <div className="mt-4 rounded-2xl border-2 border-rose-300/40 bg-rose-500/10 p-4">
                  <p className="text-[13px] font-black text-rose-200">Unanswered quests ({countUnanswered(answers)}) — jump to them before submitting:</p>
                  <div className="mt-3 space-y-2">
                    {questionReadiness(answers).filter((q) => !q.complete).map((q) => (
                      <div key={q.n} className="rounded-xl border-2 border-slate-700 bg-slate-950 px-3 py-2">
                        <p className="text-[12.5px] font-bold text-white">Mission {q.n}: {q.title} <span className="text-slate-400">({q.answeredCount}/{q.totalCount})</span></p>
                        <p className="mt-1 flex flex-wrap gap-1.5">
                          {q.unansweredIds.map((id) => (
                            <button key={id} onClick={() => { handleCurrent(q.n - 1); setShowReview(false); }} className="game-btn rounded-lg border-2 border-amber-300/60 bg-amber-300/15 px-2 py-1 font-mono text-[11.5px] font-black text-amber-200">Quest {id}</button>
                          ))}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-[12px] font-semibold text-rose-200/80">You can still submit with unanswered quests — they will be scored as skipped.</p>
                </div>
              ) : (
                <p className="mt-4 rounded-2xl border-2 border-emerald-300/50 bg-emerald-400/10 px-4 py-3 text-[13.5px] font-black text-emerald-200">All {TOTAL_SUBPARTS} quests answered. Great work, hero!</p>
              )}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button onClick={() => { setShowReview(false); playClickSound(muted); }} className="game-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-slate-600 bg-slate-800 px-6 py-3.5 text-sm font-black text-white">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                  Keep Playing
                </button>
                <button onClick={confirmSubmit} className="game-btn inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-lime-300 via-cyan-300 to-amber-300 px-6 py-3.5 text-[15px] font-black text-slate-950">
                  Submit Exam
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
              </div>
              <p className="mt-3 text-center text-[11.5px] font-semibold text-slate-500">Review shows which quests are unanswered only — it never reveals answers.</p>
            </div>
          </div>
        )}

        {view === "results" && (
          <div className="anim-pop space-y-5">
            <div className="game-card relative overflow-hidden rounded-[28px] border-4 border-slate-800 bg-gradient-to-b from-[#1b2350] to-slate-900">
              <div className="pointer-events-none absolute inset-0">
                {["left-[8%] bg-cyan-300","left-[25%] bg-lime-300","left-[55%] bg-amber-300","left-[75%] bg-rose-400","left-[90%] bg-violet-400"].map((c,i)=>(
                  <span key={i} className={`absolute top-0 h-3 w-2 rounded-sm ${c}`} style={{ animation: `confetti-fall ${1.8+i*0.3}s ease-in infinite`, animationDelay: `${i*0.4}s` }} />
                ))}
              </div>
              <div className="relative px-6 py-7 text-center sm:px-8">
                <div className="anim-bounce-soft mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-amber-300 bg-gradient-to-br from-amber-300 to-orange-400 text-4xl game-card">🏆</div>
                <p className="mt-3 inline-flex rounded-full bg-lime-300 px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-slate-950">Mission Complete</p>
                <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">Awesome job, {name}!</h2>
                {section && <p className="mt-1 text-sm font-bold text-cyan-200">Class: {section}</p>}
                <p className="mt-1 text-sm font-bold text-slate-300">You finished all 10 missions. Here is your treasure!</p>
                <div className="mx-auto mt-5 flex max-w-md items-center justify-center gap-4">
                  <div className="game-card flex h-32 w-32 flex-col items-center justify-center rounded-full border-4 border-white bg-slate-950">
                    <p className="font-display text-3xl font-bold text-white">{scoring.score}<span className="text-[15px] text-slate-400">/{TOTAL_MARKS}</span></p>
                    <p className="text-[10px] font-black uppercase tracking-widest text-amber-300">Stars</p>
                  </div>
                  <div className="game-card rounded-3xl border-2 border-slate-700 bg-slate-950 px-5 py-4">
                    <p className="font-display text-3xl font-bold text-lime-300">{scoring.pct.toFixed(1)}%</p>
                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">Power score</p>
                  </div>
                </div>
                <div className="mx-auto mt-5 grid max-w-2xl grid-cols-3 gap-3">
                  <div className="game-card rounded-2xl border-2 border-emerald-300/50 bg-emerald-400/10 p-3"><p className="font-display text-2xl font-bold text-emerald-300">{scoring.correct}</p><p className="text-[11px] font-black uppercase text-slate-300">Bullseyes</p></div>
                  <div className="game-card rounded-2xl border-2 border-rose-300/50 bg-rose-400/10 p-3"><p className="font-display text-2xl font-bold text-rose-300">{scoring.incorrect}</p><p className="text-[11px] font-black uppercase text-slate-300">Oopsies</p></div>
                  <div className="game-card rounded-2xl border-2 border-slate-600 bg-slate-950 p-3"><p className="font-display text-2xl font-bold text-slate-200">{scoring.unanswered}</p><p className="text-[11px] font-black uppercase text-slate-400">Skipped</p></div>
                </div>
                <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border-2 border-slate-700 bg-slate-950 px-4 py-2 text-[13px] font-bold text-slate-300">Time on mission: <span className="font-mono font-black text-white">{fmtTaken(timeTaken)}</span></p>
                <p className="mx-auto mt-2 inline-flex items-center gap-2 rounded-full border-2 border-violet-300/50 bg-violet-400/10 px-4 py-2 text-[13px] font-bold text-violet-100">
                  التقدير:
                  <span className="rounded-full bg-violet-400 px-3 py-0.5 font-black text-slate-950" data-testid="grade-label">{gradeLabel(scoring.pct)}</span>
                </p>
                <div className="mx-auto mt-4 max-w-2xl rounded-2xl border-2 border-slate-700 bg-slate-950/80 p-4 text-left">
                  <p className="text-[12px] font-black uppercase tracking-[0.14em] text-amber-300">Marks by lesson — توزيع العلامات حسب الدروس</p>
                  <p className="mt-1 text-[11px] font-semibold text-slate-500">Questions covering more than one lesson are counted in each lesson they cover.</p>
                  <div className="mt-3 space-y-2">
                    {lessonTotals(scoring.results).map((l) => (
                      <div key={l.title} className="flex items-center gap-3">
                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-bold text-slate-200">{l.title}</span>
                        <span className="h-3 w-28 overflow-hidden rounded-full border-2 border-slate-700 bg-slate-900">
                          <span className="block h-full rounded-full bg-gradient-to-r from-cyan-400 to-lime-300" style={{ width: `${l.max === 0 ? 0 : Math.round((l.awarded / l.max) * 100)}%` }} />
                        </span>
                        <span className="w-16 text-left font-mono text-[12px] font-black text-amber-300">{l.awarded} / {l.max}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mx-auto mt-4 flex max-w-2xl items-center justify-between gap-3 rounded-2xl border-2 border-slate-700 bg-slate-900 px-4 py-3">
                  <p className="text-[12.5px] font-bold text-slate-300">
                    {sendStatus === "sending" && <span className="text-cyan-200">Sending your result to the teacher…</span>}
                    {sendStatus === "success" && <span className="text-emerald-300">✓ Your result was sent to the teacher.</span>}
                    {sendStatus === "failed" && <span className="text-amber-200">Could not send now — it is saved and will retry automatically.</span>}
                    {sendStatus === "idle" && <span className="text-slate-400">Result delivery status.</span>}
                  </p>
                  {lastPayload && (
                    <button onClick={resendResult} className="game-btn shrink-0 rounded-2xl border-2 border-cyan-300/60 bg-cyan-400/15 px-4 py-2 text-[12px] font-black text-cyan-100">Resend Result</button>
                  )}
                </div>
                <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
                  <button onClick={downloadTXT} className="game-btn inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-lime-300 to-cyan-300 px-6 py-3.5 text-sm font-black text-slate-950">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></svg>
                    Get My Star Report
                  </button>
                  <button onClick={retake} className="game-btn inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-slate-600 bg-slate-800 px-6 py-3.5 text-sm font-black text-white">Play Again</button>
                  <button onClick={() => { setView("welcome"); window.scrollTo(0,0); }} className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-400 hover:text-white">Home Base</button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {EXAM.map((q) => {
                const pq = scoring.perQ.find((x) => x.n === q.n)!;
                const allGood = pq.got === pq.max;
                return (
                  <div key={q.n} className="game-card rounded-[24px] border-4 border-slate-800 bg-slate-900 p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-[16px] font-bold text-white"><span className={`mr-2 inline-flex h-7 w-7 items-center justify-center rounded-xl text-[13px] ${allGood ? "bg-lime-300 text-slate-950" : "bg-slate-700 text-white"}`}>{allGood ? "★" : q.n}</span>Mission {q.n}: {q.title}</h3>
                      <span className="rounded-full border-2 border-slate-700 bg-slate-950 px-3 py-1 font-mono text-xs font-black text-amber-300">{pq.got} / {pq.max} stars</span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {q.subparts.map((sp) => {
                        const row = pq.rows.find((r) => r.id === sp.id)!;
                        const stuRaw = (answers[sp.id] || "").trim();
                        const fmtCorrect = sp.kind === "translation" ? sp.correct : sp.kind === "choice2" ? (sp.correct === "A" ? "/s/" : "/k/") : `${sp.correct} - ${sp.options?.[LETTERS.indexOf(sp.correct)]}`;
                        let fmtStu = stuRaw === "" ? "(no answer)" : stuRaw;
                        if (stuRaw !== "" && sp.kind !== "translation") {
                          if (sp.kind === "choice2") fmtStu = stuRaw.toUpperCase() === "A" ? "/s/" : stuRaw.toUpperCase() === "B" ? "/k/" : stuRaw;
                          else {
                            const idx = LETTERS.indexOf(stuRaw.toUpperCase());
                            fmtStu = idx >= 0 && sp.options ? `${stuRaw.toUpperCase()} - ${sp.options[idx]}` : stuRaw;
                          }
                        }
                        if (sp.kind === "translation" && stuRaw !== "") fmtStu = stuRaw;
                        return (
                          <div key={sp.id} className={`rounded-2xl border-2 p-4 ${row.empty ? "border-slate-700 bg-slate-950" : row.ok ? "border-emerald-300/60 bg-emerald-400/10" : "border-orange-300/60 bg-orange-400/10"}`}>
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[13px] font-black text-white">Quest {sp.id} {row.empty ? "💤" : row.ok ? "⭐" : "💪"} {sp.vocabAr && (<span lang="ar" dir="rtl" className="ml-2 rounded-lg bg-slate-800 px-2 py-0.5 text-[14px]">{sp.vocabAr}</span>)}</p>
                              <span className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-black ${row.empty ? "bg-slate-800 text-slate-400" : row.ok ? "bg-emerald-300 text-slate-950" : "bg-orange-300 text-slate-950"}`}>{row.got} / {row.max}</span>
                            </div>
                            <p className="mt-1.5 text-[13.5px] font-semibold text-slate-300">{sp.prompt}</p>
                            <div className="mt-2.5 grid gap-2 text-[13px] sm:grid-cols-2">
                              <div className="rounded-xl border-2 border-slate-700 bg-slate-900 px-3 py-2"><p className="text-[11px] font-black uppercase tracking-wide text-slate-500">Your move</p><p className="mt-0.5 font-bold text-slate-100">{fmtStu}</p></div>
                              <div className="rounded-xl border-2 border-slate-700 bg-slate-900 px-3 py-2"><p className="text-[11px] font-black uppercase tracking-wide text-slate-500">Star answer</p><p className="mt-0.5 font-bold text-lime-200">{fmtCorrect}{sp.kind==="translation" && sp.alternatives?.length ? <span className="block text-[12px] font-semibold text-slate-400">Also OK: {sp.alternatives.join(", ")}</span> : null}</p></div>
                            </div>
                            <p className="mt-2.5 rounded-xl bg-slate-950/80 px-3 py-2 text-[12.5px] font-semibold leading-relaxed text-slate-300"><span className="font-black text-cyan-200">Coach says: </span>{sp.explanation}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view === "teacher" && (
          <div className="space-y-5">
            <div className="game-card rounded-[24px] border-4 border-amber-300/50 bg-slate-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="inline-flex rounded-full bg-amber-300 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-slate-950">Teacher Base</p>
                  <h2 className="font-display mt-2 text-2xl font-bold text-white">Treasure Chest + Score Board</h2>
                  <p className="mt-1 text-[13px] font-semibold text-slate-400">Password barrier only — front-end interface protection, not server security.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="game-btn rounded-2xl border-2 border-slate-600 bg-slate-950 px-4 py-2.5 text-sm font-black text-white">Print Report</button>
                  <button onClick={() => { setView("welcome"); window.scrollTo(0,0); }} className="game-btn rounded-2xl bg-white px-4 py-2.5 text-sm font-black text-slate-950">Exit</button>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(["key", "criteria", "attempts"] as const).map((t) => (
                  <button key={t} onClick={() => setTeacherTab(t)} className={`game-btn rounded-full px-4 py-2 text-[13px] font-black ${teacherTab===t ? "bg-amber-300 text-slate-950" : "border-2 border-slate-700 bg-slate-950 text-slate-300"}`}>
                    {t==="key" ? "Answer Key (10 Questions)" : t==="criteria" ? "Marking Guide" : `Players (${loadJSON<Attempt[]>(LS.attempts, []).length})`}
                  </button>
                ))}
              </div>
            </div>

            {teacherTab === "key" && (
              <div className="space-y-4">
                {EXAM.map((q) => (
                  <div key={q.n} className="rounded-[22px] border-2 border-slate-700 bg-slate-900 p-5 sm:p-6">
                    <h3 className="font-display text-[15px] font-bold text-white">Question {q.n}: {q.title} — {q.subparts.reduce((s,x)=>s+x.marks,0)} marks</h3>
                    <p className="mt-1 text-[12.5px] font-bold text-cyan-200">Coverage: {q.lessons}</p>
                    <p className="mt-0.5 text-[12px] text-slate-500">Source: {q.sourceRef}</p>
                    <p className="mt-1 text-[12.5px] italic text-slate-400">{q.instruction}</p>
                    {q.n===6 && <p className="mt-2 rounded-xl border-2 border-amber-300/40 bg-amber-300/10 px-3 py-2 text-[12.5px] font-semibold text-slate-200">Passage: An Unforgettable School Trip (original, 5 paragraphs). Scientific expressions rendered with KaTeX: 240 km, 4 hours, 28°C.</p>}
                    {q.n===10 && <p className="mt-2 rounded-xl border-2 border-slate-700 bg-slate-950 px-3 py-2 text-[12.5px] font-semibold text-slate-200">Table: Friday City Museum / bus / 15 km; Saturday Coastal Reserve / ferry / 120 km; Sunday Ancient Fortress / train / 90 km. Hotel: check-in after 14:00, single rooms, pay in cash only.</p>}
                    <div className="mt-3 space-y-2.5">
                      {q.subparts.map((sp) => (
                        <div key={sp.id} className="rounded-2xl border-2 border-slate-800 bg-slate-950 p-4 text-[13px]">
                          <p className="font-bold text-slate-100">Part {sp.id} ({sp.marks} mark{sp.marks>1?"s":""}) — {sp.kind==="translation" ? `Translate ${sp.vocabAr}` : sp.kind==="choice2" ? `Word: ${sp.prompt}` : sp.prompt}</p>
                          {sp.options && sp.kind==="mcq" && (
                            <ul className="mt-2 space-y-1 font-semibold text-slate-300">
                              {sp.options.map((op,i)=>(<li key={i} className={LETTERS[i]===sp.correct ? "font-black text-lime-200" : ""}>{LETTERS[i]}. {op} {LETTERS[i]===sp.correct ? "✓ correct" : ""}</li>))}
                            </ul>
                          )}
                          {sp.kind==="choice2" && <p className="mt-1 font-black text-lime-200">Correct: {sp.correct==="A" ? "/s/" : "/k/"} {sp.correct==="A" ? "(A)" : "(B)"}</p>}
                          {sp.kind==="translation" && <p className="mt-1">Correct: <span className="font-mono font-black text-lime-200">{sp.correct}</span>{sp.alternatives?.length ? <span className="text-slate-400"> — also accepted: {sp.alternatives.join(", ")}</span> : null}</p>}
                          {sp.kind==="mcq" && <p className="mt-1">Correct: <span className="font-black text-lime-200">{sp.correct}</span></p>}
                          <p className="mt-1.5 leading-relaxed text-slate-400"><span className="font-bold text-slate-300">Explanation: </span>{sp.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {teacherTab === "criteria" && (
              <div className="rounded-[22px] border-2 border-slate-700 bg-slate-900 p-6 text-[13.5px] font-semibold leading-relaxed text-slate-300">
                <h3 className="font-display text-lg font-bold text-white">Marking Guide — Total 60 marks, 54 parts</h3>
                <ul className="mt-3 space-y-2">
                  <li>• Q1 Travel and Transport: 4 parts x 1 = 4 marks. Q2 Future Plans: 5 x 1 = 5. Q3 Hotel Words: 4 x 1 = 4. Q4 School Challenges: 5 x 1 = 5.</li>
                  <li>• Q5 Translation: 8 x 1 = 8 marks. Each Arabic prompt 1 mark. Normalization: lowercase, trim, strip leading to, unify hyphens/spaces. Accepted: innovations/innovation; flexible; self-esteem/self esteem/selfesteem; hesitate/to hesitate/hesitates; opportunity; continent; fortress; magnificent. Spelling and capitalization variations accepted. No partial credit: 1 or 0.</li>
                  <li>• Q6 Reading: 6 parts x 2 = 12 marks. 2 marks correct, 0 otherwise. No partial. Tests factual (6.1, 6.2), vocabulary in context (6.3), inference with Past Perfect cause (6.4), reported speech interpretation (6.5), main idea (6.6).</li>
                  <li>• Q7 Present Perfect: 5 x 1 = 5. Q8 Pronunciation c: 6 x 1 = 6. Q9 Past Perfect + Reported: 6 x 1 = 6. Q10 Table: 5 x 1 = 5.</li>
                  <li>• MCQ and /s/-/k/ choice: exact option required. No partial credit. Empty = unanswered = 0.</li>
                  <li>• Percentage = score / 60 x 100, rounded to 1 decimal. Counts are at subpart level: correct + incorrect + unanswered = 54.</li>
                  <li>• Order is mixed, not lesson order: Q1 L3, Q2 L1, Q3 L4, Q4 L2, Q5 All, Q6 All, Q7 L3, Q8 L4, Q9 L3+L4, Q10 L3+L4+L2. All four lessons represented with balanced coverage.</li>
                  <li>• No writing or free composition is assessed. Grammar transformation only via selection.</li>
                </ul>
                <h4 className="font-display mt-5 font-bold text-white">Grammar reference for teachers</h4>
                <ul className="mt-2 space-y-1.5 text-slate-400">
                  <li>• Present Simple: facts/habits + frequency adverbs. He/she/it + verb-s.</li>
                  <li>• Present Progressive: am/is/are + verb-ing for now/temporary.</li>
                  <li>• Future: will for decisions/promises/general predictions; going to for prior plans and evidence-based predictions.</li>
                  <li>• Past Simple: completed past, duration irrelevant. Past Progressive: was/were + verb-ing for background; interrupted by Past Simple.</li>
                  <li>• Present Perfect: have/has + past participle with just/already/ever/never.</li>
                  <li>• Past Perfect: had + past participle for earlier of two past events.</li>
                  <li>• Reported Speech backshift: am sitting → was sitting; will → would; have tried → had tried; here/now → there/then.</li>
                  <li>• Pronunciation c: /s/ before i, e, y (city, face, cinema, icy, fancy); /k/ otherwise (corn, cake, cook, cat, cloud).</li>
                  <li>• Conjunctions: and adds, but contrasts, or gives choice.</li>
                </ul>
              </div>
            )}

            {teacherTab === "attempts" && (
              <div className="rounded-[22px] border-2 border-slate-700 bg-slate-900 p-6">
                <h3 className="font-display text-lg font-bold text-white">Players and Scores</h3>
                {(() => {
                  const atts = loadJSON<Attempt[]>(LS.attempts, []);
                  if (!atts.length) return <p className="mt-3 text-sm font-semibold text-slate-400">No completed missions stored on this device yet.</p>;
                  return (
                    <div className="mt-4 space-y-3">
                      {[...atts].reverse().map((a, i) => (
                        <div key={i} className="rounded-2xl border-2 border-slate-700 bg-slate-950 p-4 text-[13px]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-black text-white">{a.name}{a.section ? <span className="ml-2 rounded-lg bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-cyan-200">Class: {a.section}</span> : null}</p>
                            <span className="font-mono font-black text-lime-200">{a.score} / {a.total} — {a.pct} %</span>
                          </div>
                          <p className="mt-1 font-semibold text-slate-400">Correct {a.correct} | Incorrect {a.incorrect} | Unanswered {a.unanswered} | Time {fmtTaken(a.timeTaken)} | {new Date(a.date).toLocaleString()}</p>
                        </div>
                      ))}
                      <button onClick={() => { if(window.confirm("Clear all stored attempts?")) { localStorage.removeItem(LS.attempts); setTeacherTab("key"); setTimeout(()=>setTeacherTab("attempts"),50); } }} className="rounded-2xl border-2 border-rose-300/50 bg-rose-500/10 px-4 py-2 text-[13px] font-black text-rose-200">Clear Attempts</button>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="relative border-t-4 border-slate-800 bg-[#0f1533]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-lime-300 text-slate-950 font-black game-card">S</span>
            <div className="text-[13px]">
              <p className="font-display text-[15px] font-bold text-white">Eng. Somer Shaheen</p>
              <p className="font-bold text-slate-400">Phone: <a href="tel:0930215022" className="font-mono font-black text-lime-300 underline-offset-4 hover:underline">0930215022</a></p>
            </div>
          </div>
          <a href="https://wa.me/963930215022" target="_blank" rel="noreferrer" className="game-btn inline-flex items-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3 text-sm font-black text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.198.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" /></svg>
            Chat on WhatsApp
          </a>
        </div>
      </footer>
    </div>
  );
}
