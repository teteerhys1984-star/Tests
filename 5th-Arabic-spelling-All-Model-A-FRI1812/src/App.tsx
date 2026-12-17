import { useCallback, useEffect, useRef, useState } from "react";
import ContactBar from "./components/ContactBar";
import Quiz from "./components/Quiz";
import ResultsView from "./components/Results";
import Teacher from "./components/Teacher";
import Welcome from "./components/Welcome";
import { QUESTIONS } from "./data";
import type { AnswerValue, Answers } from "./data/types";
import { playStart, playSubmit, setMuted } from "./lib/sound";
import {
  addAttempt,
  clearSession,
  loadMute,
  loadSession,
  saveMute,
  saveSession,
  type Session,
} from "./lib/storage";

const useHash = () => {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setHash(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
};

export default function App() {
  const hash = useHash();
  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [muted, setMutedState] = useState<boolean>(() => {
    const m = loadMute();
    setMuted(m);
    return m;
  });
  const first = useRef(true);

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

  const start = (name: string) => {
    playStart();
    const s: Session = { name, answers: {}, q: 0, submitted: false, attemptId: null };
    saveSession(s);
    setSession(s);
  };

  const onAnswer = (id: string, v: AnswerValue) =>
    setSession((s) => (s ? { ...s, answers: { ...s.answers, [id]: v } as Answers } : s));

  const goto = (q: number) =>
    setSession((s) => (s ? { ...s, q: Math.max(0, Math.min(QUESTIONS.length - 1, q)) } : s));

  const submit = () => {
    if (!session) return;
    playSubmit();
    const id = session.attemptId ?? addAttempt(session.name, session.answers);
    const next = { ...session, submitted: true, attemptId: id };
    saveSession(next);
    setSession(next);
    window.scrollTo({ top: 0 });
  };

  const reset = () => {
    clearSession();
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
          <ResultsView name={session.name} answers={session.answers} onNew={reset} />
        ) : (
          <Quiz
            name={session.name}
            answers={session.answers}
            q={session.q}
            muted={muted}
            onToggleMute={toggleMute}
            onAnswer={onAnswer}
            onGoto={goto}
            onSubmit={submit}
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
