import { useEffect, useMemo, useState } from "react";
import { Exam } from "./components/Exam";
import { Landing } from "./components/Landing";
import { Results } from "./components/Results";
import { Teacher } from "./components/Teacher";
import { gradeExam } from "./exam/grading";
import type { AnswerMap, AnswerValue, Attempt, Draft } from "./exam/types";
import { EXAM_ID } from "./config";
import { buildSubmissionPayload, sendWithRetry, retryPending } from "./lib/submit";

const DRAFT_KEY = `${EXAM_ID}:draft:v1`;
const ATTEMPTS_KEY = `${EXAM_ID}:attempts:v1`;
const MUTE_KEY = `${EXAM_ID}:muted:v1`;

type View = "home" | "exam" | "results" | "teacher";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

const emptyDraft: Draft = { studentName: "", answers: {}, currentQuestion: 0, status: "in-progress" };

function playLocalSound(kind: "start" | "submit", muted: boolean) {
  if (muted) return;
  try {
    const audioWindow = window as Window & { webkitAudioContext?: typeof AudioContext };
    const Context = window.AudioContext ?? audioWindow.webkitAudioContext;
    if (!Context) return;
    const context = new Context();
    if (context.state === "suspended") void context.resume();
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.025);
    master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + (kind === "submit" ? 0.55 : 0.32));
    master.connect(context.destination);
    const notes = kind === "submit" ? [392, 523.25, 659.25] : [330, 440];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      const start = context.currentTime + index * 0.11;
      oscillator.connect(gain);
      gain.connect(master);
      gain.gain.value = 0.65;
      oscillator.start(start);
      oscillator.stop(start + 0.18);
    });
    oscillatorCleanup(context);
  } catch {
    // الصوت إضافة اختيارية؛ يستمر الاختبار إذا منع المتصفح إنشاء سياق صوتي.
  }
}

function oscillatorCleanup(context: AudioContext) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  gain.gain.value = 0;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.65);
  oscillator.addEventListener("ended", () => void context.close());
}

export default function App() {
  const [draft, setDraft] = useState<Draft>(() => {
    const saved = readStorage<Draft>(DRAFT_KEY, emptyDraft);
    return {
      studentName: typeof saved.studentName === "string" ? saved.studentName : "",
      answers: saved.answers && typeof saved.answers === "object" ? saved.answers : {},
      currentQuestion: Math.max(0, Math.min(9, Number(saved.currentQuestion) || 0)),
      status: saved.status === "submitted" ? "submitted" : "in-progress",
      attemptId: saved.attemptId,
    };
  });
  const [attempts, setAttempts] = useState<Attempt[]>(() => readStorage<Attempt[]>(ATTEMPTS_KEY, []));
  const [muted, setMuted] = useState(() => readStorage<boolean>(MUTE_KEY, false));
  const [view, setView] = useState<View>(() => (draft.status === "submitted" && draft.attemptId ? "results" : "home"));

  useEffect(() => {
    void retryPending();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // يبقى الاختبار صالحاً للاستخدام حتى عند منع التخزين المحلي.
    }
  }, [draft]);

  useEffect(() => {
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
    } catch {
      // لا يؤثر تعذر التخزين في عرض النتيجة الحالية.
    }
  }, [attempts]);

  useEffect(() => {
    try {
      localStorage.setItem(MUTE_KEY, JSON.stringify(muted));
    } catch {
      // كتم الصوت يبقى فعالاً خلال الجلسة حتى دون تخزين.
    }
  }, [muted]);

  const currentAttempt = useMemo(
    () => attempts.find((attempt) => attempt.id === draft.attemptId) ?? attempts[attempts.length - 1],
    [attempts, draft.attemptId],
  );

  const updateAnswer = (branchId: string, value: AnswerValue) => {
    setDraft((current) => ({ ...current, answers: { ...current.answers, [branchId]: value } }));
  };

  const startExam = () => {
    if (!draft.studentName.trim()) return;
    setDraft((current) => ({ ...current, studentName: current.studentName.trim(), status: "in-progress", attemptId: undefined }));
    setView("exam");
    playLocalSound("start", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const submitExam = () => {
    const unanswered = 30 - Object.keys(draft.answers).filter((id) => Object.values(draft.answers[id] ?? {}).some(Boolean)).length;
    if (!window.confirm(`مراجعة نهائية: هل راجعت إجاباتك وجاهز للتسليم؟\nتذكير: قد توجد فروع غير مكتملة (حتى ${unanswered}).`)) return;
    const id = typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `attempt-${Math.random().toString(36).slice(2)}`;
    const attempt: Attempt = {
      id,
      studentName: draft.studentName.trim(),
      answers: draft.answers,
      grade: gradeExam(draft.answers),
    };
    const payload = buildSubmissionPayload(attempt, new Date().toISOString());
    void sendWithRetry(payload);
    setAttempts((current) => [...current, attempt]);
    setDraft((current) => ({ ...current, status: "submitted", attemptId: id }));
    setView("results");
    playLocalSound("submit", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const retake = () => {
    setDraft((current) => ({ ...current, answers: {} as AnswerMap, currentQuestion: 0, status: "in-progress", attemptId: undefined }));
    setView("exam");
    playLocalSound("start", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (view === "teacher") {
    return <Teacher attempts={attempts} onExit={() => setView(draft.status === "submitted" && currentAttempt ? "results" : "home")} />;
  }

  if (view === "results" && currentAttempt) {
    return <Results attempt={currentAttempt} onRetake={retake} onTeacher={() => setView("teacher")} onResend={() => void sendWithRetry(buildSubmissionPayload(currentAttempt, new Date().toISOString()))} />;
  }

  if (view === "exam") {
    return (
      <Exam
        studentName={draft.studentName}
        answers={draft.answers}
        currentQuestion={draft.currentQuestion}
        onAnswer={updateAnswer}
        onNavigate={(currentQuestion) => setDraft((current) => ({ ...current, currentQuestion }))}
        onSubmit={submitExam}
        muted={muted}
        onToggleMute={() => setMuted((value) => !value)}
      />
    );
  }

  return (
    <Landing
      name={draft.studentName}
      onNameChange={(studentName) => setDraft((current) => ({ ...current, studentName }))}
      onStart={startExam}
      onTeacher={() => setView("teacher")}
      hasDraft={draft.status === "in-progress" && Object.keys(draft.answers).length > 0}
      muted={muted}
      onToggleMute={() => setMuted((value) => !value)}
    />
  );
}
