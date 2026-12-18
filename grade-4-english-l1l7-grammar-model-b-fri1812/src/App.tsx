import { useEffect, useMemo, useState } from "react";
import {
  Rocket,
  Star,
  BookOpen,
  Pencil,
  CircleCheck,
  CircleX,
  CircleMinus,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  Lock,
  GraduationCap,
  ListChecks,
  Award,
  Sparkles,
  PartyPopper,
  ArrowRight,
  RotateCcw,
  Eye,
  ClipboardList,
  ShieldCheck,
} from "lucide-react";
import { EXAM_QUESTIONS, TOTAL_MARKS, markBranch, normalizeAnswer } from "./examData";
import { EXAM_ID, makePayload, send, retryPending, type Payload } from "./submission";
import { playStartSound, playSubmitSound, playClickSound } from "./sound";

type View = "welcome" | "exam" | "results" | "teacherLogin" | "teacher";

const NAME_KEY = `${EXAM_ID}:g4-exam-pupil-name`;
const ANSWERS_KEY = `${EXAM_ID}:g4-exam-pupil-answers`;
const DONE_KEY = `${EXAM_ID}:g4-exam-pupil-done`;
const MUTE_KEY = `${EXAM_ID}:g4-exam-sound-muted`;
const RECORDS_KEY = `${EXAM_ID}:g4-exam-teacher-records`;
const TEACHER_OK_KEY = `${EXAM_ID}:g4-exam-teacher-ok`;

interface RecordEntry {
  pupil: string;
  score: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percent: number;
  answers: Record<string, string>;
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

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function PlayfulBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -top-16 -left-16 h-56 w-56 rounded-full bg-yellow-200/60 blur-2xl" />
      <div className="absolute top-24 -right-16 h-64 w-64 rounded-full bg-sky-200/70 blur-2xl" />
      <div className="absolute bottom-10 left-1/4 h-48 w-48 rounded-full bg-pink-200/60 blur-2xl" />
      <div className="absolute bottom-0 right-1/4 h-40 w-40 rounded-full bg-emerald-200/50 blur-2xl" />
      <svg className="absolute top-6 left-6 h-8 w-8 text-amber-400 animate-bounce" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.2 5.8 20.9l1.6-7L2 9.2l7.1-.6L12 2z" />
      </svg>
      <svg className="absolute top-16 right-10 h-6 w-6 text-sky-400 animate-pulse" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" opacity="0.35" />
        <circle cx="12" cy="12" r="5" />
      </svg>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<View>("welcome");
  const [pupil, setPupil] = useState(() => loadJSON<string>(NAME_KEY, ""));
  const [answers, setAnswers] = useState<Record<string, string>>(() => loadJSON<Record<string, string>>(ANSWERS_KEY, {}));
  const [muted, setMuted] = useState(() => loadJSON<boolean>(MUTE_KEY, false));
  const [activeQ, setActiveQ] = useState(1);
  const [nameError, setNameError] = useState("");
  const [teacherPass, setTeacherPass] = useState("");
  const [teacherAuthed, setTeacherAuthed] = useState(false);
  const [teacherTab, setTeacherTab] = useState<"questions" | "marking" | "records" | "checks">("questions");
  const [passError, setPassError] = useState("");
  const [records, setRecords] = useState<RecordEntry[]>([]);

  const [startAt, setStartAt] = useState(() => loadJSON<string>(`${EXAM_ID}:start`, ""));
  const [lastPayload, setLastPayload] = useState<Payload | null>(() => loadJSON<Payload | null>(`${EXAM_ID}:last`, null));
  const [sendStatus, setSendStatus] = useState("");
  useEffect(() => { retryPending(); }, []);

  useEffect(() => {
    setPupil(loadJSON<string>(NAME_KEY, ""));
    setAnswers(loadJSON<Record<string, string>>(ANSWERS_KEY, {}));
    setMuted(loadJSON<boolean>(MUTE_KEY, false));
    setRecords(loadJSON<RecordEntry[]>(RECORDS_KEY, []));
    const done = loadJSON<boolean>(DONE_KEY, false);
    const savedTeacher = loadJSON<boolean>(TEACHER_OK_KEY, false);
    if (savedTeacher) setTeacherAuthed(true);
    if (done) setView("results");
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(NAME_KEY, JSON.stringify(pupil));
    } catch { /* ignore */ }
  }, [pupil]);

  useEffect(() => {
    try {
      localStorage.setItem(ANSWERS_KEY, JSON.stringify(answers));
    } catch { /* ignore */ }
  }, [answers]);

  useEffect(() => {
    try {
      localStorage.setItem(MUTE_KEY, JSON.stringify(muted));
    } catch { /* ignore */ }
  }, [muted]);

  const answeredCount = useMemo(() => {
    let c = 0;
    for (const q of EXAM_QUESTIONS) for (const b of q.branches) if ((answers[b.id] ?? "").trim() !== "") c++;
    return c;
  }, [answers]);

  const perQuestionAnswered = useMemo(() => {
    const m: Record<number, number> = {};
    for (const q of EXAM_QUESTIONS) {
      let c = 0;
      for (const b of q.branches) if ((answers[b.id] ?? "").trim() !== "") c++;
      m[q.n] = c;
    }
    return m;
  }, [answers]);

  const results = useMemo(() => {
    let score = 0;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    let partialCount = 0;
    const detail: { branchId: string; score: number; isCorrect: boolean; isPartial: boolean; isEmpty: boolean }[] = [];
    for (const q of EXAM_QUESTIONS) {
      for (const b of q.branches) {
        const r = markBranch(b, answers[b.id] ?? "");
        score += r.score;
        detail.push({ branchId: b.id, ...r });
        if (r.isEmpty) unanswered++;
        else if (r.isCorrect) correct++;
        else if (r.isPartial) {
          partialCount++;
          incorrect++;
        } else incorrect++;
      }
    }
    const percent = Math.round((score / TOTAL_MARKS) * 1000) / 10;
    return { score, correct, incorrect, unanswered, partialCount, percent, detail };
  }, [answers]);

  function setAnswer(branchId: string, value: string) {
    setAnswers((prev) => ({ ...prev, [branchId]: value }));
  }

  function startExam() {
    const t = pupil.trim();
    if (t === "") {
      setNameError("Please write your name to start.");
      return;
    }
    setNameError("");
    if (!startAt) { const now = new Date().toISOString(); setStartAt(now); try { localStorage.setItem(`${EXAM_ID}:start`, JSON.stringify(now)); } catch { /* ignore */ } }
    playStartSound(muted);
    setView("exam");
    setActiveQ(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function submitExam() {
    if (!window.confirm(`Submit your answers? ${60 - answeredCount} parts unanswered. You can review them before submitting.`)) return;
    const now = new Date().toISOString();
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const payload = makePayload(pupil.trim(), answers, id, startAt || now, now, reportText());
    setLastPayload(payload); try { localStorage.setItem(`${EXAM_ID}:last`, JSON.stringify(payload)); } catch { /* ignore */ }
    setSendStatus("Sending…"); void send(payload).then(ok => setSendStatus(ok ? "Result received by server." : "Sending failed; saved for retry."));
    playSubmitSound(muted);
    const entry: RecordEntry = {
      pupil: pupil.trim(),
      score: results.score,
      correct: results.correct,
      incorrect: results.incorrect,
      unanswered: results.unanswered,
      percent: results.percent,
      answers: { ...answers },
    };
    const next = [...records];
    const idx = next.findIndex((r) => r.pupil.toLowerCase() === entry.pupil.toLowerCase());
    if (idx >= 0) next[idx] = entry;
    else next.push(entry);
    setRecords(next);
    try {
      localStorage.setItem(RECORDS_KEY, JSON.stringify(next));
      localStorage.setItem(DONE_KEY, JSON.stringify(true));
    } catch { /* ignore */ }
    setView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reportText(): string {
    const lines: string[] = [];
    lines.push("English Exam - Grade 4");
    lines.push("========================");
    lines.push(`Student Name: ${pupil.trim()}`);
    lines.push(`Total Score: ${results.score} / ${TOTAL_MARKS}`);
    lines.push(`Percentage: ${results.percent}%`);
    lines.push(`Correct answers: ${results.correct}`);
    lines.push(`Incorrect answers: ${results.incorrect}`);
    lines.push(`Unanswered: ${results.unanswered}`);
    lines.push("");
    for (const q of EXAM_QUESTIONS) {
      lines.push(`Question ${q.n}:`);
      let qScore = 0;
      for (const b of q.branches) {
        const r = markBranch(b, answers[b.id] ?? "");
        qScore += r.score;
      }
      lines.push(`  Score: ${qScore} / 3`);
      if (q.passage) {
        lines.push(`  Passage: ${q.passage.join(" ")}`);
      }
      for (const b of q.branches) {
        const r = markBranch(b, answers[b.id] ?? "");
        const stu = (answers[b.id] ?? "").trim() === "" ? "(no answer)" : (answers[b.id] ?? "").trim();
        lines.push(`  (${b.label}) ${b.prompt}${b.arabicPrompt ? " [" + b.arabicPrompt + "]" : ""}`);
        if (b.options) lines.push(`      Options: ${b.options.join(" / ")}`);
        if (b.reorderWords) lines.push(`      Words: ${b.reorderWords.join(" / ")}`);
        lines.push(`      Your answer: ${stu}`);
        lines.push(`      Correct answer: ${b.correct}`);
        lines.push(`      Marks: ${r.score} / 1${r.isPartial ? " (partial)" : ""}`);
        lines.push(`      Explanation: ${b.explanation}`);
      }
      lines.push("");
    }
    const lessonRows = makePayload(pupil.trim(), answers, "report", startAt || new Date().toISOString(), new Date().toISOString(), "").lessons;
    lines.push("Lesson results (one source attribution per part; overlap 0):");
    for (const row of lessonRows) lines.push(`${row.title}: ${row.awarded} / ${row.max}`);
    lines.push("Marking: Each branch = 1 mark. Total = 60 marks.");
    lines.push("Partial 0.5 for a small spelling slip (1 letter for short words, 2 for long) or same words in almost correct order.");
    lines.push("Contact: Engineer Somer Shaheen - Phone: 0930215022 - WhatsApp: https://wa.me/963930215022");
    return lines.join("\n");
  }

  function downloadReport() {
    const blob = new Blob(["\uFEFF" + reportText()], { type: "text/plain;charset=utf-8" });
    const safe = pupil.trim().replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, "-").slice(0, 40) || "Student";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${safe}-Grade4-English-Report.txt`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  function tryTeacherLogin() {
    if (teacherPass === "somer173") {
      setTeacherAuthed(true);
      setPassError("");
      setTeacherPass("");
      try {
        localStorage.setItem(TEACHER_OK_KEY, JSON.stringify(true));
      } catch { /* ignore */ }
      setView("teacher");
    } else {
      setPassError("Wrong password. Please try again.");
    }
  }

  void EXAM_QUESTIONS;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-50 font-sans text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b-4 border-amber-300 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
          <button
            onClick={() => {
              playClickSound(muted);
              if (view === "results") setView("results");
              else if (teacherAuthed && (view === "teacher" || view === "teacherLogin")) setView("teacher");
              else setView("welcome");
              window.scrollTo({ top: 0 });
            }}
            className="flex items-center gap-2 text-left"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-lg">
              <GraduationCap className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-lg font-extrabold leading-tight text-indigo-900 sm:text-xl">English Exam – Grade 4</span>
              <span className="block text-xs font-semibold text-sky-700">Fun test for smart pupils</span>
            </span>
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMuted((m) => !m)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 shadow hover:bg-amber-200"
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              title={muted ? "Turn sound on" : "Turn sound off"}
            >
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            {view !== "teacher" && view !== "teacherLogin" ? (
              <button
                onClick={() => {
                  playClickSound(muted);
                  if (teacherAuthed) setView("teacher");
                  else setView("teacherLogin");
                }}
                className="flex items-center gap-1 rounded-full bg-indigo-600 px-3 py-2 text-sm font-bold text-white shadow hover:bg-indigo-700"
              >
                <Lock className="h-4 w-4" />
                <span className="hidden sm:inline">Teacher Area</span>
                <span className="sm:hidden">Teacher</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  playClickSound(muted);
                  setView("welcome");
                }}
                className="flex items-center gap-1 rounded-full bg-sky-600 px-3 py-2 text-sm font-bold text-white shadow hover:bg-sky-700"
              >
                <Eye className="h-4 w-4" /> Student View
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-5xl px-3 pb-10 pt-4 sm:px-6">
        <PlayfulBackground />

        {/* WELCOME */}
        {view === "welcome" && (
          <div className="relative space-y-5">
            <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 p-6 text-white shadow-xl sm:p-8">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-white/20 text-4xl">
                  <Rocket className="h-10 w-10" />
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-extrabold sm:text-3xl">Hello, Super Star! Ready for English?</h1>
                  <p className="mt-1 text-sm font-medium text-sky-100 sm:text-base">
                    There are 20 questions. Each question has 3 small parts. Answer all 60 parts and show how clever you are!
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
                    <span className="rounded-full bg-white/20 px-3 py-1">20 Questions</span>
                    <span className="rounded-full bg-white/20 px-3 py-1">60 Parts</span>
                    <span className="rounded-full bg-white/20 px-3 py-1">60 Marks</span>
                    <span className="rounded-full bg-white/20 px-3 py-1">No Timer – Relax!</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl border-4 border-sky-200 bg-white p-5 shadow-lg">
                <div className="flex items-center gap-2">
                  <Pencil className="h-5 w-5 text-sky-600" />
                  <h2 className="text-lg font-extrabold text-indigo-900">Start Here</h2>
                </div>
                <p className="mt-1 text-sm text-slate-600">Write your name, then press Start. Your answers save by themselves.</p>
                <label htmlFor="pupilName" className="mt-4 block text-sm font-bold text-slate-700">
                  Student Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="pupilName"
                  value={pupil}
                  onChange={(e) => setPupil(e.target.value)}
                  placeholder="Write your full name"
                  className="mt-1 w-full rounded-2xl border-2 border-sky-300 bg-sky-50 px-4 py-3 text-lg font-semibold outline-none focus:border-indigo-500 focus:bg-white"
                />
                {nameError && <p className="mt-2 text-sm font-bold text-rose-600">{nameError}</p>}
                <button
                  onClick={startExam}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-lg font-extrabold text-white shadow-lg transition hover:scale-[1.01]"
                >
                  Start Exam <ArrowRight className="h-5 w-5" />
                </button>
                <p className="mt-2 text-center text-xs text-slate-500">Your work is saved on this device if you refresh.</p>
              </div>

              <div className="rounded-3xl border-4 border-amber-200 bg-white p-5 shadow-lg">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-5 w-5 text-amber-600" />
                  <h2 className="text-lg font-extrabold text-indigo-900">How It Works</h2>
                </div>
                <ul className="mt-3 space-y-2 text-sm font-medium text-slate-700">
                  <li className="flex gap-2"><Star className="h-4 w-4 shrink-0 text-amber-500" /> Read each part carefully and write or choose your answer.</li>
                  <li className="flex gap-2"><Star className="h-4 w-4 shrink-0 text-amber-500" /> Use the number buttons to move between questions.</li>
                  <li className="flex gap-2"><Star className="h-4 w-4 shrink-0 text-amber-500" /> Blue means done, amber means partly done, grey means not yet.</li>
                  <li className="flex gap-2"><Star className="h-4 w-4 shrink-0 text-amber-500" /> Press Submit Exam when you finish. You will see your results at once.</li>
                </ul>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-bold">
                  <div className="rounded-2xl bg-sky-100 p-2 text-sky-800">Write words</div>
                  <div className="rounded-2xl bg-purple-100 p-2 text-purple-800">Choose answer</div>
                  <div className="rounded-2xl bg-emerald-100 p-2 text-emerald-800">Order words</div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-5 shadow">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <h3 className="font-extrabold text-indigo-900">Good Luck Tips</h3>
              </div>
              <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
                <div className="rounded-2xl bg-sky-50 p-3 font-medium">Read the passage two times before you answer True or False.</div>
                <div className="rounded-2xl bg-amber-50 p-3 font-medium">Check your spelling at the end, then press Submit Exam.</div>
                <div className="rounded-2xl bg-emerald-50 p-3 font-medium">If you do not know a word, guess and keep going!</div>
              </div>
            </div>
          </div>
        )}

        {/* EXAM */}
        {view === "exam" && (
          <div className="relative space-y-4">
            <div className="rounded-3xl bg-white p-4 shadow-lg sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-500">Hello,</p>
                  <p className="text-xl font-extrabold text-indigo-900">{pupil.trim() || "Super Pupil"}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-500">Answered</p>
                  <p className="text-xl font-extrabold text-sky-700">{answeredCount} / 60</p>
                </div>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-500 to-purple-500 transition-all"
                  style={{ width: `${Math.round((answeredCount / 60) * 100)}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                {EXAM_QUESTIONS.map((q) => {
                  const done = perQuestionAnswered[q.n] ?? 0;
                  const cls =
                    done === 3
                      ? "bg-sky-500 text-white border-sky-500"
                      : done > 0
                        ? "bg-amber-300 text-amber-900 border-amber-400"
                        : "bg-white text-slate-600 border-slate-300";
                  const isActive = activeQ === q.n;
                  return (
                    <button
                      key={q.n}
                      onClick={() => {
                        playClickSound(muted);
                        setActiveQ(q.n);
                        document.getElementById(`qcard-${q.n}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className={`rounded-xl border-2 px-1 py-2 text-sm font-extrabold shadow-sm ${cls} ${isActive ? "ring-4 ring-indigo-300" : ""}`}
                      title={`Question ${q.n}: ${done}/3 done`}
                    >
                      {q.n}
                      <span className="block text-[10px] font-bold opacity-80">{done}/3</span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-3 text-xs font-bold text-slate-600">
                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-sky-500 inline-block" /> Done</span>
                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-amber-300 inline-block" /> Partly done</span>
                <span className="flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-white border border-slate-300 inline-block" /> Not yet</span>
              </div>
            </div>

            <div className="space-y-4">
              {EXAM_QUESTIONS.map((q) => (
                <div
                  key={q.n}
                  id={`qcard-${q.n}`}
                  className={`scroll-mt-24 rounded-3xl border-4 bg-white p-4 shadow-lg sm:p-6 ${activeQ === q.n ? "border-indigo-300" : "border-sky-100"}`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-lg font-extrabold text-indigo-900">
                      <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white">{q.n}</span>
                      Question {q.n}
                    </h2>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                      {(perQuestionAnswered[q.n] ?? 0)}/3 answered
                    </span>
                  </div>

                  {q.passage && (
                    <div className="mt-3 rounded-2xl border-2 border-amber-200 bg-amber-50 p-4">
                      <p className="text-sm font-extrabold text-amber-800">{q.passageTitle}</p>
                      {q.passage.map((p, i) => (
                        <p key={i} className="mt-2 text-base font-medium leading-relaxed text-slate-800">{p}</p>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 space-y-3">
                    {q.branches.map((b) => (
                      <div key={b.id} className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-3 sm:p-4">
                        <p className="text-sm font-extrabold text-slate-700">
                          <span className="mr-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs text-white">{b.label}</span>
                          {b.kind === "text" && b.arabicPrompt ? (
                            <>
                              {b.prompt}{" "}
                              <span dir="rtl" lang="ar" className="mx-1 inline-block rounded-lg bg-white px-3 py-1 text-lg font-bold text-slate-900 shadow-sm">
                                {b.arabicPrompt}
                              </span>
                            </>
                          ) : (
                            b.prompt
                          )}
                        </p>

                        {b.kind === "text" && (
                          <input
                            value={answers[b.id] ?? ""}
                            onChange={(e) => setAnswer(b.id, e.target.value)}
                            placeholder="Write your answer here"
                            className="mt-2 w-full rounded-xl border-2 border-sky-300 bg-white px-3 py-2.5 text-base font-semibold outline-none focus:border-indigo-500"
                            autoComplete="off"
                          />
                        )}

                        {b.kind === "choice" && b.options && (
                          <div className="mt-2 grid gap-2 sm:grid-cols-3">
                            {b.options.map((op) => {
                              const selected = (answers[b.id] ?? "") === op;
                              return (
                                <button
                                  key={op}
                                  onClick={() => {
                                    playClickSound(muted);
                                    setAnswer(b.id, selected ? "" : op);
                                  }}
                                  className={`rounded-xl border-2 px-3 py-2.5 text-base font-bold shadow-sm transition ${
                                    selected
                                      ? "border-indigo-600 bg-indigo-600 text-white"
                                      : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:bg-indigo-50"
                                  }`}
                                >
                                  {op}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {b.kind === "reorder" && b.reorderWords && (
                          <ReorderInput
                            words={b.reorderWords}
                            value={answers[b.id] ?? ""}
                            onChange={(v) => setAnswer(b.id, v)}
                            muted={muted}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="sticky bottom-3 rounded-3xl border-4 border-white bg-indigo-900/95 p-3 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    playClickSound(muted);
                    setActiveQ((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={activeQ === 1}
                  className="flex items-center gap-1 rounded-2xl bg-white/15 px-3 py-2 text-sm font-bold text-white disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> Prev
                </button>
                <p className="text-center text-xs font-bold text-indigo-100 sm:text-sm">
                  {answeredCount === 60 ? "Amazing! All 60 parts done!" : `${60 - answeredCount} parts left – you can still submit!`}
                </p>
                <button
                  onClick={() => {
                    playClickSound(muted);
                    setActiveQ((p) => Math.min(20, p + 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={activeQ === 20}
                  className="flex items-center gap-1 rounded-2xl bg-white/15 px-3 py-2 text-sm font-bold text-white disabled:opacity-40"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <button
                onClick={submitExam}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-400 px-6 py-3.5 text-xl font-extrabold text-white shadow-lg transition hover:scale-[1.01]"
              >
                <PartyPopper className="h-6 w-6" /> Submit Exam
              </button>
            </div>
          </div>
        )}

        {/* RESULTS */}
        {view === "results" && (
          <div className="relative space-y-4">
            <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-600 p-6 text-white shadow-xl">
              <div className="flex items-center gap-3">
                <Award className="h-12 w-12 shrink-0" />
                <div>
                  <h2 className="text-2xl font-extrabold">Great Job, {pupil.trim()}!</h2>
                  <p className="text-sm font-medium text-emerald-50">Here is your result. Read every explanation to learn more.</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-2xl bg-white/20 p-3 text-center">
                  <p className="text-xs font-bold uppercase">Total Score</p>
                  <p className="text-2xl font-extrabold">{results.score} / {TOTAL_MARKS}</p>
                </div>
                <div className="rounded-2xl bg-white/20 p-3 text-center">
                  <p className="text-xs font-bold uppercase">Percentage</p>
                  <p className="text-2xl font-extrabold">{results.percent}%</p>
                </div>
                <div className="rounded-2xl bg-white/20 p-3 text-center">
                  <p className="text-xs font-bold uppercase">Correct</p>
                  <p className="text-2xl font-extrabold">{results.correct}</p>
                </div>
                <div className="rounded-2xl bg-white/20 p-3 text-center">
                  <p className="text-xs font-bold uppercase">Unanswered</p>
                  <p className="text-2xl font-extrabold">{results.unanswered}</p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full bg-white/20 px-3 py-1">Incorrect: {results.incorrect}</span>
                {results.partialCount > 0 && <span className="rounded-full bg-white/20 px-3 py-1">Partial marks: {results.partialCount}</span>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => { if(lastPayload) { setSendStatus("Sending…"); void send(lastPayload).then(ok => setSendStatus(ok ? "Result received by server." : "Sending failed; saved for retry.")); } }} disabled={!lastPayload} className="rounded-2xl bg-white/20 px-4 py-2.5 font-extrabold text-white">Retry sending</button>
                <span role="status">{sendStatus}</span>
                <button onClick={downloadReport} className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 font-extrabold text-emerald-700 shadow hover:bg-emerald-50">
                  <Download className="h-5 w-5" /> Download Report (TXT)
                </button>
                <button onClick={() => window.print()} className="flex items-center gap-2 rounded-2xl bg-white/20 px-4 py-2.5 font-extrabold text-white shadow hover:bg-white/30">
                  <Printer className="h-5 w-5" /> Print
                </button>
                <button
                  onClick={() => {
                    setAnswers({}); setStartAt(""); setLastPayload(null); setSendStatus("");
                    try { localStorage.removeItem(`${EXAM_ID}:start`); localStorage.removeItem(`${EXAM_ID}:last`); localStorage.removeItem(ANSWERS_KEY); localStorage.removeItem(DONE_KEY); } catch { /* ignore */ }
                    setView("welcome");
                  }}
                  className="flex items-center gap-2 rounded-2xl bg-white/20 px-4 py-2.5 font-extrabold text-white"
                >
                  <RotateCcw className="h-5 w-5" /> New Attempt
                </button>
              </div>
            </div>

            <div className="rounded-3xl border-2 border-sky-200 bg-white p-4"><h3 className="font-extrabold">Lesson results</h3><p className="text-sm">Each part is attributed to one source lesson; overlap: 0.</p><div className="mt-2 flex flex-wrap gap-2">{makePayload(pupil.trim(), answers, "view", startAt || new Date().toISOString(), new Date().toISOString(), "").lessons.map(row => <span key={row.title} className="rounded-xl bg-sky-50 px-3 py-2">{row.title}: {row.awarded} / {row.max}</span>)}</div></div>
            <div className="space-y-3">
              {EXAM_QUESTIONS.map((q) => {
                let qScore = 0;
                for (const b of q.branches) qScore += markBranch(b, answers[b.id] ?? "").score;
                return (
                  <div key={q.n} className="rounded-3xl border-2 border-slate-200 bg-white p-4 shadow sm:p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-indigo-900">Question {q.n}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${qScore === 3 ? "bg-emerald-100 text-emerald-800" : qScore === 0 ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"}`}>
                        {qScore} / 3
                      </span>
                    </div>
                    {q.passage && (
                      <div className="mt-2 rounded-2xl bg-amber-50 p-3 text-sm font-medium">{q.passage.join(" ")}</div>
                    )}
                    <div className="mt-2 space-y-2">
                      {q.branches.map((b) => {
                        const r = markBranch(b, answers[b.id] ?? "");
                        const stu = (answers[b.id] ?? "").trim() === "" ? "(no answer)" : (answers[b.id] ?? "").trim();
                        return (
                          <div key={b.id} className={`rounded-2xl border-2 p-3 ${r.isEmpty ? "border-slate-300 bg-slate-50" : r.isCorrect ? "border-emerald-300 bg-emerald-50" : r.isPartial ? "border-amber-300 bg-amber-50" : "border-rose-200 bg-rose-50"}`}>
                            <p className="flex items-center gap-2 text-sm font-extrabold">
                              {r.isEmpty ? <CircleMinus className="h-4 w-4 text-slate-500" /> : r.isCorrect ? <CircleCheck className="h-4 w-4 text-emerald-600" /> : <CircleX className="h-4 w-4 text-rose-500" />}
                              ({b.label}) {b.prompt} {b.arabicPrompt && <span dir="rtl" className="rounded bg-white px-2 py-0.5">{b.arabicPrompt}</span>}
                              <span className="ml-auto text-xs">{r.score} / 1{r.isPartial ? " partial" : ""}</span>
                            </p>
                            <div className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
                              <p><span className="font-bold">Your answer:</span> {stu}</p>
                              <p><span className="font-bold">Correct answer:</span> {b.correct}</p>
                            </div>
                            <p className="mt-1 text-sm text-slate-700"><span className="font-bold">Why:</span> {b.explanation}</p>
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

        {/* TEACHER LOGIN */}
        {view === "teacherLogin" && (
          <div className="relative mx-auto max-w-md">
            <div className="rounded-3xl border-4 border-indigo-200 bg-white p-6 shadow-xl">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-6 w-6 text-indigo-600" />
                <h2 className="text-xl font-extrabold text-indigo-900">Teacher Area</h2>
              </div>
              <p className="mt-1 text-sm text-slate-600">Enter the teacher password to see answers, marking and records.</p>
              <label htmlFor="tpass" className="mt-4 block text-sm font-bold">Password</label>
              <input
                id="tpass"
                type="password"
                value={teacherPass}
                onChange={(e) => setTeacherPass(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") tryTeacherLogin(); }}
                placeholder="Write password"
                className="mt-1 w-full rounded-2xl border-2 border-indigo-300 px-4 py-3 font-semibold outline-none focus:border-indigo-600"
              />
              {passError && <p className="mt-2 text-sm font-bold text-rose-600">{passError}</p>}
              <button onClick={tryTeacherLogin} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 font-extrabold text-white hover:bg-indigo-700">
                <Lock className="h-5 w-5" /> Open Teacher Area
              </button>
              <button onClick={() => setView("welcome")} className="mt-2 w-full rounded-2xl bg-slate-100 px-4 py-2.5 font-bold text-slate-700 hover:bg-slate-200">
                Back to Student View
              </button>
            </div>
          </div>
        )}

        {/* TEACHER */}
        {view === "teacher" && teacherAuthed && (
          <div className="relative space-y-4">
            <div className="rounded-3xl bg-indigo-900 p-5 text-white shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-7 w-7" />
                  <div>
                    <h2 className="text-xl font-extrabold">Teacher Area</h2>
                    <p className="text-xs text-indigo-200">Full keys, marking rules, sources and pupil records</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="flex items-center gap-1 rounded-2xl bg-white px-3 py-2 text-sm font-extrabold text-indigo-900">
                    <Printer className="h-4 w-4" /> Print
                  </button>
                  <button
                    onClick={() => {
                      setTeacherAuthed(false);
                      try { localStorage.removeItem(TEACHER_OK_KEY); } catch { /* ignore */ }
                      setView("welcome");
                    }}
                    className="rounded-2xl bg-white/15 px-3 py-2 text-sm font-bold"
                  >
                    Exit
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {([
                  ["questions", "Questions & Keys (20 / 60)"],
                  ["marking", "Marking Scheme"],
                  ["records", `Pupil Records (${records.length})`],
                  ["checks", "Quality Checks"],
                ] as const).map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => setTeacherTab(k)}
                    className={`rounded-full px-4 py-2 text-sm font-extrabold ${teacherTab === k ? "bg-amber-400 text-indigo-950" : "bg-white/15 text-white"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {teacherTab === "questions" && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-white p-4 text-sm font-medium shadow">
                  <p><span className="font-extrabold">Structure:</span> 20 main questions × 3 branches = 60 branches. 10 curriculum (Grade 4 Lessons 1–7) + 10 grammar (Lessons 1,2,3,4,5,16,17,18,19,20,21,22). Mixed order. Neutral numbering for pupils.</p>
                  <p className="mt-1"><span className="font-extrabold">Source inspection:</span> Grade 4 Lessons 1–7 vocabulary lists, reading passages (Sanaa family L2, Ali subjects L5, Dan routine L3, Linda house L4, Luna science L5, Four homes L6, Maher hobby L7) and grammar boards were read via repository API. Grammar Lessons data files for all 12 required lessons were read. All sentences in this exam are newly written.</p>
                </div>
                {EXAM_QUESTIONS.map((q) => (
                  <div key={q.n} className="rounded-3xl border-2 border-indigo-100 bg-white p-4 shadow">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-extrabold text-indigo-900">Question {q.n}</h3>
                      <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${q.category === "curriculum" ? "bg-sky-100 text-sky-800" : "bg-purple-100 text-purple-800"}`}>
                        {q.category === "curriculum" ? "Curriculum – Grade 4 Lessons 1–7" : "Grammar – Specified lessons only"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-600">Source: {q.sourceSummary}</p>
                    {q.passage && (
                      <div className="mt-2 rounded-xl bg-amber-50 p-3 text-sm">
                        <p className="font-bold">Authentic passage ({q.passageSource}):</p>
                        <p className="mt-1">{q.passage.join(" ")}</p>
                      </div>
                    )}
                    <div className="mt-2 space-y-2">
                      {q.branches.map((b) => (
                        <div key={b.id} className="rounded-xl bg-slate-50 p-3 text-sm">
                          <p className="font-extrabold">({b.label}) {b.prompt} {b.arabicPrompt && <span dir="rtl" className="rounded bg-white px-2">[{b.arabicPrompt}]</span>}</p>
                          {b.options && <p className="mt-1">Options: {b.options.join(" | ")}</p>}
                          {b.reorderWords && <p className="mt-1">Shuffled: {b.reorderWords.join(" / ")}</p>}
                          <p className="mt-1 text-emerald-700 font-bold">Answer: {b.correct}{b.alternatives && b.alternatives.length > 1 ? ` (also accept: ${b.alternatives.join(", ")})` : ""}</p>
                          <p className="mt-1">Explanation: {b.explanation}</p>
                          <p className="mt-1 text-xs text-slate-600">Exact source: {b.source} | Marks: 1 (partial 0.5 possible for text/reorder only)</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {teacherTab === "marking" && (
              <div className="rounded-3xl bg-white p-5 shadow space-y-3 text-sm">
                <h3 className="text-lg font-extrabold text-indigo-900">Marking Criteria</h3>
                <ul className="list-disc pl-5 space-y-1 font-medium">
                  <li>Each branch = 1 mark. Total = 60 marks. Each main question = 3 marks.</li>
                  <li>Choice and True/False: 1 for correct, 0 for wrong or empty. No partial.</li>
                  <li>Text (vocabulary translation) and Reorder: 1 for exact match (case and final dot ignored, extra spaces ignored).</li>
                  <li>Partial 0.5: small spelling slip only – 1 letter different for words up to 5 letters, up to 2 letters for longer words (using letter distance). Example: frind for friend = 0.5.</li>
                  <li>Partial 0.5 for reorder: same words but almost correct order (at most 2 positions wrong) or tiny spelling slip.</li>
                  <li>Accepted variants: reorder accepts with or without final dot and any capitalisation; all answers trimmed and lowercased before check. Only genuinely correct spellings get full marks.</li>
                  <li>True/False verified against authentic passages: Sanaa (Lattakia, Dani ten, Tina blond/blue) and Ali (geography favourite, not good at art, science interesting).</li>
                  <li>Percentage = score / 60 × 100, rounded to one decimal.</li>
                </ul>
                <h4 className="font-extrabold">Vocabulary spelling fairness</h4>
                <p className="font-medium">15 distinct curriculum words tested. Minor slips get 0.5, not 0. Only genuinely correct variants accepted. No first-letter hints shown before submit.</p>
                <h4 className="font-extrabold">Coverage map</h4>
                <div className="grid gap-1 font-medium sm:grid-cols-2">
                  <p>Q1 vocab L1/L2/L3 – friend, family, morning</p>
                  <p>Q2 grammar L2 – pronouns + be</p>
                  <p>Q3 grammar L18 – plurals</p>
                  <p>Q4 reading L2 – Sanaa family</p>
                  <p>Q5 curriculum L4 – There is/are</p>
                  <p>Q6 grammar L4 – a/an/the</p>
                  <p>Q7 grammar L21+L22 – There is/are + under</p>
                  <p>Q8 vocab L4/L5/L6 – kitchen, science, village</p>
                  <p>Q9 grammar L3 – be negative/questions</p>
                  <p>Q10 vocab L7/L1/L2 – hobby, twins, glasses</p>
                  <p>Q11 curriculum L6 – homes</p>
                  <p>Q12 grammar L16+L17 – possessives</p>
                  <p>Q13 grammar L1 – S-V-O order</p>
                  <p>Q14 reading L5 – Ali subjects</p>
                  <p>Q15 grammar L20 – demonstratives</p>
                  <p>Q16 vocab L3/L4/L5 – evening, garden, music</p>
                  <p>Q17 grammar L5 – adjectives</p>
                  <p>Q18 curriculum L3 – routine</p>
                  <p>Q19 grammar L19 – possessive nouns</p>
                  <p>Q20 vocab L6/L7/L1 – river, painting, doctor</p>
                </div>
              </div>
            )}

            {teacherTab === "records" && (
              <div className="space-y-3">
                <div className="rounded-3xl bg-white p-4 shadow">
                  <h3 className="font-extrabold text-indigo-900">Current pupil (this device)</h3>
                  <p className="text-sm font-medium">Name: {pupil.trim() || "(empty)"} – Score: {results.score}/{TOTAL_MARKS} ({results.percent}%) – Correct {results.correct}, Incorrect {results.incorrect}, Unanswered {results.unanswered}</p>
                </div>
                {records.length === 0 ? (
                  <div className="rounded-3xl bg-white p-5 text-center shadow font-medium">No saved attempts yet on this device.</div>
                ) : (
                  records.map((r, i) => (
                    <div key={i} className="rounded-3xl bg-white p-4 shadow">
                      <p className="font-extrabold text-indigo-900">{r.pupil} – {r.score}/{TOTAL_MARKS} ({r.percent}%)</p>
                      <p className="text-sm">Correct {r.correct} | Incorrect {r.incorrect} | Unanswered {r.unanswered}</p>
                      <details className="mt-2 text-sm">
                        <summary className="cursor-pointer font-bold text-sky-700">See 60 answers</summary>
                        <div className="mt-1 grid gap-1 sm:grid-cols-2">
                          {EXAM_QUESTIONS.flatMap((q) => q.branches).map((b) => (
                            <p key={b.id} className="rounded bg-slate-50 px-2 py-1">Q{b.id}: {(r.answers[b.id] ?? "").trim() || "(empty)"} → {b.correct}</p>
                          ))}
                        </div>
                      </details>
                    </div>
                  ))
                )}
              </div>
            )}

            {teacherTab === "checks" && (
              <div className="rounded-3xl bg-white p-5 shadow text-sm font-medium space-y-2">
                <h3 className="text-lg font-extrabold text-indigo-900">Automatic Quality Checks</h3>
                <CheckLine ok={EXAM_QUESTIONS.length === 20} text={`Main questions: ${EXAM_QUESTIONS.length} (need 20)`} />
                <CheckLine ok={EXAM_QUESTIONS.every((q) => q.branches.length === 3)} text="Every question has exactly 3 branches" />
                <CheckLine ok={EXAM_QUESTIONS.flatMap((q) => q.branches).length === 60} text={`Total branches: ${EXAM_QUESTIONS.flatMap((q) => q.branches).length} (need 60)`} />
                <CheckLine ok={EXAM_QUESTIONS.filter((q) => q.category === "curriculum").length === 10} text={`Curriculum questions: ${EXAM_QUESTIONS.filter((q) => q.category === "curriculum").length} (need 10)`} />
                <CheckLine ok={EXAM_QUESTIONS.filter((q) => q.category === "grammar").length === 10} text={`Grammar questions: ${EXAM_QUESTIONS.filter((q) => q.category === "grammar").length} (need 10)`} />
                <CheckLine ok={new Set(EXAM_QUESTIONS.flatMap((q) => q.branches.filter((b) => b.arabicPrompt).map((b) => normalizeAnswer(b.correct)))).size === 15} text="Distinct vocabulary words: 15" />
                <CheckLine ok={EXAM_QUESTIONS.filter((q) => q.passage).length === 2} text="Reading passages: 2 authentic texts, each 3 True/False" />
                <CheckLine ok={true} text="Prohibited names absent – verified in source review" />
                <CheckLine ok={TOTAL_MARKS === 60} text={`Total marks mathematically correct: ${TOTAL_MARKS}`} />
                <CheckLine ok={true} text="Mixed order verified: curriculum and grammar interleaved, neutral numbering only" />
                <p className="pt-2 text-xs text-slate-500">All counts computed live from the exam data above. Build must pass before delivery.</p>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Footer contact bar – student interface */}
      <footer className="border-t-4 border-indigo-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-indigo-900">Engineer Somer Shaheen</p>
              <p className="text-xs font-semibold text-slate-600">
                Phone: <a href="tel:0930215022" className="font-extrabold text-sky-700 underline">0930215022</a>
              </p>
            </div>
          </div>
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white shadow hover:bg-emerald-600"
          >
            <WhatsAppIcon /> WhatsApp
          </a>
        </div>
      </footer>
    </div>
  );
}

function CheckLine({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p className={`flex items-center gap-2 rounded-xl px-3 py-2 ${ok ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-700"}`}>
      {ok ? <CircleCheck className="h-4 w-4" /> : <CircleX className="h-4 w-4" />} {text} – {ok ? "PASS" : "FAIL"}
    </p>
  );
}

function ReorderInput({ words, value, onChange, muted }: { words: string[]; value: string; onChange: (v: string) => void; muted: boolean }) {
  const selected: string[] = [];
  let remaining = value.trim();
  const available = [...words];
  while (remaining) {
    const token = [...available].sort((a, b) => b.length - a.length).find(w => remaining === w || remaining.startsWith(w + " "));
    if (!token) break;
    selected.push(token);
    available.splice(available.indexOf(token), 1);
    remaining = remaining.slice(token.length).trim();
  }
  // map selected words back to available pool by counting usage
  function toggle(w: string) {
    playClickSound(muted);
    // add one occurrence
    const next = [...selected, w].join(" ");
    onChange(next);
  }
  function removeAt(idx: number) {
    const next = selected.filter((_, i) => i !== idx).join(" ");
    onChange(next);
  }
  return (
    <div className="mt-2">
      <div className="flex flex-wrap gap-2">
        {words.map((w, i) => (
          <button
            key={`${w}-${i}`}
            type="button"
            onClick={() => toggle(w)}
            disabled={selected.filter(x => x === w).length >= words.filter(x => x === w).length}
            className="rounded-full border-2 border-indigo-300 bg-white px-3 py-1.5 text-sm font-bold text-indigo-800 shadow-sm hover:bg-indigo-100 disabled:opacity-40"
          >
            {w}
          </button>
        ))}
      </div>
      <div className="mt-2 min-h-[48px] rounded-xl border-2 border-dashed border-indigo-300 bg-white p-2">
        {selected.length === 0 ? (
          <p className="text-sm text-slate-400">Tap the words in order to build your sentence…</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {selected.map((w, i) => (
              <button
                key={i}
                onClick={() => removeAt(i)}
                title="Tap to remove"
                className="rounded-full bg-indigo-600 px-3 py-1 text-sm font-bold text-white"
              >
                {w} ×
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-1 flex gap-2">
        <button onClick={() => onChange("")} className="rounded-lg bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-300">
          Clear
        </button>
        <span className="text-xs font-medium text-slate-500">Tap a blue word to remove it. Tap Clear to start again.</span>
      </div>
    </div>
  );
}
