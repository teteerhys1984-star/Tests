import { useCallback, useEffect, useState } from "react";
import ContactStrip from "@/components/ContactStrip";
import Welcome from "@/screens/Welcome";
import Exam from "@/screens/Exam";
import Review from "@/screens/Review";
import Results from "@/screens/Results";
import Teacher from "@/screens/Teacher";
import { clearState, loadState, saveAttemptLocal, saveState, type ExamState } from "@/exam/storage";
import { playSubmitSound } from "@/exam/sound";
import { makePayload, resendLastSubmission, retryPending, sendWithRetry, type SendStatus } from "@/exam/submission";

type Screen = "welcome" | "exam" | "review" | "results" | "teacher";

function initialScreen(): Screen {
  const s = loadState();
  if (s?.phase === "review") return "review";
  if (s?.phase === "inprogress") return "exam";
  if (s?.phase === "submitted") return "results";
  return "welcome";
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(() => initialScreen());
  const [state, setState] = useState<ExamState | null>(() => loadState());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");

  // Re-send any submissions that were stored locally when the network failed.
  useEffect(() => {
    void retryPending().catch(() => 0);
  }, []);

  const onStart = useCallback((s: ExamState) => {
    setState(s);
    setScreen("exam");
  }, []);

  const onResume = useCallback((s: ExamState) => {
    setState(s);
    if (s.phase === "submitted") setScreen("results");
    else if (s.phase === "review") setScreen("review");
    else setScreen("exam");
  }, []);

  const onChange = useCallback((s: ExamState) => setState(s), []);

  const goReview = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, phase: "review" as const };
      saveState(next);
      return next;
    });
    setScreen("review");
  }, []);

  const backToExam = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, phase: "inprogress" as const };
      saveState(next);
      return next;
    });
    setScreen("exam");
  }, []);

  const backToQuestion = useCallback((index: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, phase: "inprogress" as const, current: index };
      saveState(next);
      return next;
    });
    setScreen("exam");
  }, []);

  const submit = useCallback(() => {
    setState((prev) => {
      if (!prev) return prev;
      const submitAt = Date.now();
      const done: ExamState = { ...prev, phase: "submitted", submitAt };
      saveState(done);
      saveAttemptLocal({ id: done.attemptId, studentName: done.studentName, answers: done.answers });
      playSubmitSound();
      setSendStatus("sending");
      try {
        const payload = makePayload({
          attemptId: done.attemptId,
          studentName: done.studentName,
          startAt: new Date(done.startAt),
          submitAt: new Date(submitAt),
          answers: done.answers,
        });
        sendWithRetry(payload)
          .then((ok) => setSendStatus(ok ? "success" : "failed"))
          .catch(() => setSendStatus("failed"));
      } catch {
        setSendStatus("failed");
      }
      setScreen("results");
      return done;
    });
  }, []);

  const onResend = useCallback(async () => {
    setSendStatus("sending");
    try {
      const ok = await resendLastSubmission();
      setSendStatus(ok ? "success" : "failed");
      return ok;
    } catch {
      setSendStatus("failed");
      return false;
    }
  }, []);

  const newExam = useCallback(() => {
    clearState();
    setState(null);
    setSendStatus("idle");
    setScreen("welcome");
  }, []);

  return (
    <div className="app-shell">
      <div className="app-main">
        {screen === "welcome" && <Welcome onStart={onStart} onTeacher={() => setScreen("teacher")} onResume={onResume} />}
        {screen === "exam" && state && <Exam state={state} onChange={onChange} onFinish={goReview} />}
        {screen === "exam" && !state && <Welcome onStart={onStart} onTeacher={() => setScreen("teacher")} onResume={onResume} />}
        {screen === "review" && state && <Review state={state} onBackToQuestion={backToQuestion} onSubmit={submit} onBack={backToExam} />}
        {screen === "review" && !state && <Welcome onStart={onStart} onTeacher={() => setScreen("teacher")} onResume={onResume} />}
        {screen === "results" && state && <Results state={state} sendStatus={sendStatus} onResend={onResend} onNewExam={newExam} />}
        {screen === "results" && !state && <Welcome onStart={onStart} onTeacher={() => setScreen("teacher")} onResume={onResume} />}
        {screen === "teacher" && <Teacher onHome={() => setScreen("welcome")} />}
      </div>
      <ContactStrip />
    </div>
  );
}
