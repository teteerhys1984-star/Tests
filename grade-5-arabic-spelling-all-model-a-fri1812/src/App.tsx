import { useCallback, useEffect, useRef, useState } from "react";
import ContactBar from "./components/ContactBar";
import Quiz from "./components/Quiz";
import ResultsView from "./components/Results";
import SubmitReview from "./components/SubmitReview";
import Teacher from "./components/Teacher";
import Welcome from "./components/Welcome";
import { QUESTIONS } from "./data";
import type { AnswerValue, Answers } from "./data/types";
import { buildReport } from "./lib/report";
import { playStart, playSubmit, setMuted } from "./lib/sound";
import {
  addAttempt,
  clearSession,
  loadLastStatus,
  loadMute,
  loadSession,
  saveLastStatus,
  saveMute,
  saveSession,
  type Session,
} from "./lib/storage";
import {
  buildPayload,
  getPending,
  hasPending,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

const useHash = () => {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
};

function initialSendStatus(s: Session | null): SendStatus {
  if (!s?.submitted || !s.attemptId) return "idle";
  if (hasPending(s.attemptId)) return "failed";
  const last = loadLastStatus();
  if (last && last.attemptId === s.attemptId) {
    return last.status === "sending" ? "failed" : last.status;
  }
  return "idle";
}

export default function App() {
  const hash = useHash();
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [reviewing, setReviewing] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>(() => initialSendStatus(loadSession()));
  const [muted, setMutedState] = useState<boolean>(() => {
    const m = loadMute();
    setMuted(m);
    return m;
  });
  const first = useRef(true);
  const mountedRef = useRef(true);
  const activeAttemptRef = useRef<string | null>(session?.attemptId ?? null);
  const sendingRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    const current = loadSession();
    const pendingId =
      current?.submitted && current.attemptId && hasPending(current.attemptId) ? current.attemptId : null;
    if (pendingId) {
      setSendStatus("sending");
    }
    void retryPending().then(() => {
      if (!mountedRef.current || !pendingId) return;
      if (activeAttemptRef.current !== pendingId) return;
      if (!hasPending(pendingId)) {
        saveLastStatus({ attemptId: pendingId, status: "success" });
        setSendStatus("success");
      } else {
        saveLastStatus({ attemptId: pendingId, status: "failed" });
        setSendStatus("failed");
      }
    });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // حفظ تلقائي لكل تغيير
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (session) saveSession(session);
  }, [session]);

  const toggleMute = useCallback(() => {
    setMutedState((m) => {
      saveMute(!m);
      setMuted(!m);
      return !m;
    });
  }, []);

  const dispatchPayload = useCallback(async (payload: SubmissionPayload) => {
    if (sendingRef.current) return;
    sendingRef.current = true;
    activeAttemptRef.current = payload.attemptId;
    saveLastStatus({ attemptId: payload.attemptId, status: "sending" });
    setSendStatus("sending");
    try {
      const ok = await sendWithRetry(payload);
      const next: SendStatus = ok ? "success" : "failed";
      saveLastStatus({ attemptId: payload.attemptId, status: next });
      if (mountedRef.current && activeAttemptRef.current === payload.attemptId) {
        setSendStatus(next);
      }
    } finally {
      sendingRef.current = false;
    }
  }, []);

  const start = (name: string) => {
    playStart();
    const s: Session = {
      name,
      answers: {},
      q: 0,
      submitted: false,
      startAt: new Date().toISOString(),
      submitAt: null,
      attemptId: null,
      localAttemptId: null,
    };
    activeAttemptRef.current = null;
    setReviewing(false);
    setSendStatus("idle");
    saveSession(s);
    setSession(s);
  };

  const onAnswer = (id: string, v: AnswerValue) =>
    setSession((s) => (s ? { ...s, answers: { ...s.answers, [id]: v } as Answers } : s));

  const goto = (q: number) =>
    setSession((s) => (s ? { ...s, q: Math.max(0, Math.min(QUESTIONS.length - 1, q)) } : s));

  const openReview = () => {
    if (!session || session.submitted) return;
    setReviewing(true);
  };

  const confirmSubmit = () => {
    if (!session || session.submitted) return;
    playSubmit();
    const startDate = new Date(session.startAt);
    const submitDate = new Date();
    const submitIso = submitDate.toISOString();
    const attemptUuid = session.attemptId ?? newAttemptId();
    const localId =
      session.localAttemptId ??
      addAttempt(session.name, session.answers, {
        startAt: session.startAt,
        submitAt: submitIso,
        attemptUuid,
      });
    const next: Session = {
      ...session,
      submitted: true,
      submitAt: submitIso,
      attemptId: attemptUuid,
      localAttemptId: localId,
    };
    setReviewing(false);
    saveSession(next);
    setSession(next);
    window.scrollTo({ top: 0 });

    const elapsedSec = Math.max(0, Math.floor((submitDate.getTime() - startDate.getTime()) / 1000));
    const reportText = buildReport(next.name, next.answers, {
      startAt: startDate,
      submitAt: submitDate,
      elapsedSec,
    });
    const payload = buildPayload({
      attemptId: attemptUuid,
      studentName: next.name,
      startAt: startDate,
      submitAt: submitDate,
      answers: next.answers,
      reportText,
    });
    void dispatchPayload(payload);
  };

  const retrySend = () => {
    if (!session || !session.submitted || !session.attemptId || sendingRef.current) return;
    const saved = getPending(session.attemptId);
    if (saved) {
      void dispatchPayload({ ...saved, attemptId: session.attemptId });
      return;
    }
    const startDate = new Date(session.startAt);
    const submitDate = session.submitAt ? new Date(session.submitAt) : new Date();
    const elapsedSec = Math.max(0, Math.floor((submitDate.getTime() - startDate.getTime()) / 1000));
    const reportText = buildReport(session.name, session.answers, {
      startAt: startDate,
      submitAt: submitDate,
      elapsedSec,
    });
    const payload = buildPayload({
      attemptId: session.attemptId,
      studentName: session.name,
      startAt: startDate,
      submitAt: submitDate,
      answers: session.answers,
      reportText,
    });
    void dispatchPayload(payload);
  };

  const reset = () => {
    clearSession();
    activeAttemptRef.current = null;
    setReviewing(false);
    setSendStatus("idle");
    setSession(null);
    window.scrollTo({ top: 0 });
  };

  const changeStudent = () => {
    if (window.confirm("سيتم حذف إجابات الطالبة الحالية والبدء من جديد. هل تريدين المتابعة؟")) reset();
  };

  if (hash.startsWith("#/teacher")) {
    return (
      <div dir="rtl" className="flex min-h-screen flex-col">
        <main className="flex-1">
          <Teacher />
        </main>
      </div>
    );
  }

  return (
    <div dir="rtl" className="flex min-h-screen flex-col">
      <main className="flex-1">
        {!session ? (
          <Welcome muted={muted} onToggleMute={toggleMute} onStart={start} />
        ) : session.submitted ? (
          <ResultsView
            name={session.name}
            answers={session.answers}
            reportMeta={{
              startAt: new Date(session.startAt),
              submitAt: session.submitAt ? new Date(session.submitAt) : undefined,
            }}
            sendStatus={sendStatus}
            onRetrySend={retrySend}
            onNew={reset}
          />
        ) : reviewing ? (
          <SubmitReview
            name={session.name}
            answers={session.answers}
            onEdit={(qi) => {
              goto(qi);
              setReviewing(false);
            }}
            onBack={() => setReviewing(false)}
            onConfirm={confirmSubmit}
          />
        ) : (
          <Quiz
            name={session.name}
            answers={session.answers}
            q={session.q}
            muted={muted}
            onToggleMute={toggleMute}
            onAnswer={onAnswer}
            onGoto={goto}
            onSubmit={openReview}
            onChangeStudent={changeStudent}
          />
        )}
      </main>
      <div className={session && !session.submitted ? "pb-20" : ""}>
        <ContactBar />
      </div>
    </div>
  );
}
