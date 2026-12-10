import { ExamWorkspace, type SubmittedAttempt } from "@/components/ExamWorkspace";
import { ResultsPageClient } from "@/components/ResultsPageClient";
import { StartScreen } from "@/components/StartScreen";
import { TeacherPortal } from "@/components/TeacherPortal";
import { STORAGE_KEYS } from "@/config";
import { getPublicQuestions } from "@/lib/exam-data";
import { setAttemptSendStatus } from "@/lib/local-api";
import {
  hasPending,
  resendPending,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "@/lib/submit";
import type { GradedAttempt } from "@/lib/types";
import { useCallback, useEffect, useState } from "react";

type Screen = "start" | "exam" | "results" | "teacher";
const SCREENS: Screen[] = ["start", "exam", "results", "teacher"];

function screenFromHash(): Screen {
  const value = window.location.hash.replace(/^#\/?/, "") as Screen;
  return SCREENS.includes(value) ? value : "start";
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

const PUBLIC_QUESTIONS = getPublicQuestions();

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => screenFromHash());
  const [result, setResult] = useState<GradedAttempt | null>(null);
  const [payload, setPayload] = useState<SubmissionPayload | null>(null);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [ready, setReady] = useState(false);

  const navigate = useCallback((next: Screen) => {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    setResult(readJson<GradedAttempt>(STORAGE_KEYS.lastResult));
    setPayload(readJson<SubmissionPayload>(STORAGE_KEYS.lastPayload));
    setReady(true);
    // إعادة إرسال تلقائية لأي محاولة فاشلة مخزّنة عند فتح الاختبار.
    const pendingPayload = readJson<SubmissionPayload>(STORAGE_KEYS.lastPayload);
    void retryPending().then(() => {
      if (!pendingPayload) return;
      setSendStatus(
        hasPending(pendingPayload.attemptId) ? "failed" : "success"
      );
    });
    const onHash = () => setScreen(screenFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (screen === "results" && !result) navigate("start");
  }, [ready, screen, result, navigate]);

  const handleSubmitSuccess = useCallback(
    (submitted: SubmittedAttempt) => {
      setResult(submitted.result);
      setPayload(submitted.payload);
      setSendStatus("sending");
      navigate("results");
      void sendWithRetry(submitted.payload).then((ok) => {
        setSendStatus(ok ? "success" : "failed");
        setAttemptSendStatus(submitted.payload.attemptId, ok ? "success" : "failed");
      });
    },
    [navigate]
  );

  const handleResend = useCallback(() => {
    if (!payload) return;
    setSendStatus("sending");
    void resendPending(payload.attemptId).then((ok) => {
      setSendStatus(ok ? "success" : "failed");
      setAttemptSendStatus(payload.attemptId, ok ? "success" : "failed");
    });
  }, [payload]);

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F8F7F2] text-sm text-[#778078]">
        جارٍ تحميل الاختبار…
      </div>
    );
  }

  if (screen === "exam") {
    return (
      <ExamWorkspace
        questions={PUBLIC_QUESTIONS}
        onSubmitted={handleSubmitSuccess}
        onExit={() => navigate("start")}
      />
    );
  }

  if (screen === "results") {
    return (
      <ResultsPageClient
        result={result}
        payload={payload}
        sendStatus={sendStatus}
        onResend={handleResend}
      />
    );
  }

  if (screen === "teacher") {
    let teacherAuthed = false;
    try {
      teacherAuthed =
        window.sessionStorage.getItem(STORAGE_KEYS.teacherSession) === "1";
    } catch {
      teacherAuthed = false;
    }
    return <TeacherPortal initiallyAuthenticated={teacherAuthed} />;
  }

  return (
    <StartScreen
      onStart={() => navigate("exam")}
      onResume={() => navigate("exam")}
      onTeacher={() => navigate("teacher")}
    />
  );
}
