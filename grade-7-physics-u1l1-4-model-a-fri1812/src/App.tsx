import { useCallback, useEffect, useRef, useState } from "react";
import { Student } from "./components/Student";
import { Teacher } from "./components/Teacher";
import { loadMute, loadState, saveMute, saveState, type StudentState } from "./lib/store";
import { isSubmissionPending, retryPending, sendWithRetry, type SendStatus, type SubmissionPayload } from "./lib/submit";

function useHash() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  const [state, setStateRaw] = useState<StudentState>(() => loadState());
  const [muted, setMutedRaw] = useState<boolean>(() => loadMute());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const sending = useRef(new Set<string>());
  const activeAttemptId = useRef<string | null>(null);

  const setState = useCallback((update: (state: StudentState) => StudentState) => {
    setStateRaw((current) => {
      const next = update(current);
      saveState(next);
      return next;
    });
  }, []);

  const setMuted = useCallback((value: boolean) => {
    setMutedRaw(value);
    saveMute(value);
  }, []);

  // أعد إرسال المحاولات المعلّقة لهذا الاختبار وحده عند فتحه مجدداً.
  useEffect(() => {
    const attemptId = state.attemptId;
    const wasPending = attemptId ? isSubmissionPending(attemptId) : false;
    void retryPending().then(() => {
      if (wasPending && attemptId && !isSubmissionPending(attemptId)) {
        activeAttemptId.current = attemptId;
        setSendStatus("success");
      }
    });
  }, [state.attemptId]);

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current.has(payload.attemptId)) return;
    activeAttemptId.current = payload.attemptId;
    sending.current.add(payload.attemptId);
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      sending.current.delete(payload.attemptId);
      if (activeAttemptId.current === payload.attemptId) setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  // عند الطباعة تُفتح جميع التفاصيل كما في التصميم الأصلي.
  useEffect(() => {
    const open = () => document.querySelectorAll("details").forEach((detail) => { detail.open = true; });
    window.addEventListener("beforeprint", open);
    return () => window.removeEventListener("beforeprint", open);
  }, []);

  if (hash.startsWith("#/teacher")) return <Teacher />;
  return (
    <Student
      state={state}
      setState={setState}
      muted={muted}
      setMuted={setMuted}
      sendStatus={sendStatus}
      sendResult={sendResult}
    />
  );
}
