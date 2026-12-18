import { useEffect, useState } from "react";
import { BookHeart, ShieldCheck, Volume2, VolumeX } from "lucide-react";
import type { ExamResult, StudentAnswers } from "./types/exam";
import { STORAGE_KEYS } from "./config";
import { gradeExam } from "./utils/grading";
import {
  rememberLastSubmission,
  resendLastSubmission,
  retryPending,
  sendExamSubmission,
  newAttemptId,
  type SendStatus,
} from "./utils/submission";
import { playStartSound, playSubmitSound } from "./utils/sound";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { ExamView } from "./components/ExamView";
import { ResultsView } from "./components/ResultsView";
import { TeacherArea } from "./components/TeacherArea";
import { ContactBar } from "./components/ContactBar";

type ScreenMode = "welcome" | "exam" | "results";

interface SavedSession {
  screen: ScreenMode;
  studentName: string;
  currentIndex: number;
  answers: StudentAnswers;
  startAt: string;
  lastResult: ExamResult | null;
}

function loadSession(): SavedSession {
  const empty: SavedSession = {
    screen: "welcome",
    studentName: "",
    currentIndex: 0,
    answers: {},
    startAt: "",
    lastResult: null,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.session);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<SavedSession>;
    return {
      screen:
        parsed.screen === "exam" || parsed.screen === "results"
          ? parsed.screen
          : "welcome",
      studentName: typeof parsed.studentName === "string" ? parsed.studentName : "",
      currentIndex:
        typeof parsed.currentIndex === "number" &&
        parsed.currentIndex >= 0 &&
        parsed.currentIndex < 15
          ? parsed.currentIndex
          : 0,
      answers:
        parsed.answers && typeof parsed.answers === "object"
          ? parsed.answers
          : {},
      startAt: typeof parsed.startAt === "string" ? parsed.startAt : "",
      lastResult: parsed.lastResult || null,
    };
  } catch {
    return empty;
  }
}

function loadAttempts(): ExamResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.attempts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExamResult[]) : [];
  } catch {
    return [];
  }
}

function loadMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.muted) === "true";
  } catch {
    return false;
  }
}

export function App() {
  const [session, setSession] = useState<SavedSession>(() => loadSession());
  const [attempts, setAttempts] = useState<ExamResult[]>(() => loadAttempts());
  const [isMuted, setIsMuted] = useState<boolean>(() => loadMuted());
  const [showTeacherArea, setShowTeacherArea] = useState(false);
  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [isSending, setIsSending] = useState(false);

  // Auto-save student session to localStorage (isolated by EXAM_ID)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors
    }
  }, [session]);

  // Auto-save attempts for Teacher Area (isolated by EXAM_ID)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(attempts));
    } catch {
      // Ignore storage quota errors
    }
  }, [attempts]);

  // Save mute preference (isolated by EXAM_ID)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.muted, String(isMuted));
    } catch {
      // Ignore
    }
  }, [isMuted]);

  // Re-send any failed submission stored under `pending:<EXAM_ID>:<attemptId>`
  useEffect(() => {
    void retryPending();
  }, []);

  const handleStartExam = (name: string) => {
    playStartSound(isMuted);
    setSendStatus("idle");
    setSession((prev) => ({
      ...prev,
      screen: "exam",
      studentName: name,
      currentIndex: 0,
      answers: {},
      startAt: new Date().toISOString(),
      lastResult: null,
    }));
    window.scrollTo(0, 0);
  };

  const handleSelectQuestion = (index: number) => {
    if (index < 0 || index >= 15) return;
    setSession((prev) => ({ ...prev, currentIndex: index }));
    window.scrollTo(0, 0);
  };

  const handleAnswerChange = (subQuestionId: string, value: string) => {
    setSession((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [subQuestionId]: value,
      },
    }));
  };

  const handleSubmitExam = () => {
    playSubmitSound(isMuted);
    const attemptNumber = attempts.length + 1;
    const submitAt = new Date().toISOString();
    const startAt = session.startAt || submitAt;
    const result = gradeExam(
      session.studentName,
      session.answers,
      attemptNumber,
      startAt,
      submitAt,
      newAttemptId()
    );
    setAttempts((prev) => [result, ...prev]);
    setSession((prev) => ({
      ...prev,
      screen: "results",
      lastResult: result,
    }));
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Send to Google Sheets in the background (3 attempts: immediate, +2s, +5s)
    rememberLastSubmission(result);
    setSendStatus("sending");
    setIsSending(true);
    void sendExamSubmission({
      attemptId: result.attemptId,
      studentName: result.studentName,
      startAt: result.startAt,
      submitAt: result.submitAt,
      answers: result.answers,
    })
      .then((ok) => setSendStatus(ok ? "success" : "failed"))
      .catch(() => setSendStatus("failed"))
      .finally(() => setIsSending(false));
  };

  const handleResendResults = () => {
    if (isSending) return;
    setSendStatus("sending");
    setIsSending(true);
    // Same attemptId as the original submission — the server deduplicates.
    void resendLastSubmission()
      .then((ok) => setSendStatus(ok ? "success" : "failed"))
      .catch(() => setSendStatus("failed"))
      .finally(() => setIsSending(false));
  };

  const handleRetake = () => {
    setSendStatus("idle");
    setSession({
      screen: "welcome",
      studentName: session.studentName,
      currentIndex: 0,
      answers: {},
      startAt: "",
      lastResult: null,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="soft-pattern-bg flex min-h-screen flex-col">
      {/* Header */}
      <header className="no-print sticky top-0 z-30 border-b border-rose-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-violet-500 text-white shadow-xs">
              <BookHeart className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold text-[#2d2438] sm:text-xl">
              English Exam – Grade 5
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? "Unmute sound" : "Mute sound"}
              title={isMuted ? "Unmute sound" : "Mute sound"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50/70 px-3 py-1.5 text-xs font-bold text-violet-800 transition hover:bg-violet-100 sm:text-sm"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-rose-500" />
              ) : (
                <Volume2 className="h-4 w-4 text-violet-600" />
              )}
              <span className="hidden sm:inline">
                {isMuted ? "Sound Off" : "Sound On"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowTeacherArea((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                showTeacherArea
                  ? "border-violet-600 bg-violet-600 text-white"
                  : "border-rose-200 bg-rose-50/70 text-rose-800 hover:bg-rose-100"
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Teacher Area</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {showTeacherArea ? (
          <TeacherArea
            attempts={attempts}
            isUnlocked={teacherUnlocked}
            onUnlock={() => setTeacherUnlocked(true)}
            onLockAndExit={() => {
              setTeacherUnlocked(false);
              setShowTeacherArea(false);
            }}
            onClearAttempts={() => setAttempts([])}
            onResendResults={handleResendResults}
            sendStatus={sendStatus}
          />
        ) : session.screen === "welcome" ? (
          <WelcomeScreen
            initialName={session.studentName}
            onStart={handleStartExam}
          />
        ) : session.screen === "exam" ? (
          <ExamView
            studentName={session.studentName}
            currentIndex={session.currentIndex}
            answers={session.answers}
            onSelectQuestion={handleSelectQuestion}
            onAnswerChange={handleAnswerChange}
            onSubmitExam={handleSubmitExam}
          />
        ) : session.lastResult ? (
          <ResultsView
            result={session.lastResult}
            onRetake={handleRetake}
            sendStatus={sendStatus}
            onResend={handleResendResults}
            isSending={isSending}
          />
        ) : (
          <WelcomeScreen
            initialName={session.studentName}
            onStart={handleStartExam}
          />
        )}
      </main>

      {/* Bottom Contact Bar on student interface */}
      {!showTeacherArea && <ContactBar />}
    </div>
  );
}

export default App;
