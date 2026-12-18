import { useCallback, useEffect, useState } from "react";
import { EXAM } from "./data/exam";
import { playStart, playSubmit, playTap } from "./lib/sound";
import { addAttempt, emptySession, loadSession, saveSession, type Session } from "./lib/storage";
import type { Answer } from "./lib/scoring";
import ExamScreen from "./screens/ExamScreen";
import Results from "./screens/Results";
import Start from "./screens/Start";
import Teacher from "./screens/Teacher";

const isTeacherHash = () => window.location.hash.startsWith("#/teacher");

export default function App() {
  const [session, setSession] = useState<Session>(() => loadSession());
  const [teacher, setTeacher] = useState(isTeacherHash());

  useEffect(() => {
    const onHash = () => setTeacher(isTeacherHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Automatic saving after every change
  useEffect(() => {
    saveSession(session);
  }, [session]);

  useEffect(() => {
    document.title = teacher ? "Teacher Area – Grade 3 English Exam" : "Grade 3 English Exam";
  }, [teacher]);

  const toggleMute = useCallback(() => {
    setSession((s) => {
      if (s.muted) playTap(false); // confirm that sound is back on
      return { ...s, muted: !s.muted };
    });
  }, []);

  const start = (name: string) => {
    playStart(session.muted);
    setSession((s) => ({ ...s, name, started: true, submitted: false, current: 0 }));
  };

  const go = (i: number) => {
    if (i < 0 || i >= EXAM.length) return;
    playTap(session.muted);
    setSession((s) => ({ ...s, current: i }));
  };

  const answer = (id: string, v: Answer) => setSession((s) => ({ ...s, answers: { ...s.answers, [id]: v } }));

  // Submit immediately: no confirmation dialog, no intermediate screen.
  const submit = () => {
    const attemptNo = addAttempt(session.name, session.answers);
    playSubmit(session.muted);
    window.scrollTo({ top: 0 });
    setSession((s) => ({ ...s, submitted: true, attemptNo }));
  };

  const restart = () => {
    window.scrollTo({ top: 0 });
    setSession(emptySession(session.muted));
  };

  if (teacher) return <Teacher />;

  if (!session.started) return <Start name={session.name} muted={session.muted} onToggleMute={toggleMute} onStart={start} />;

  if (session.submitted)
    return <Results name={session.name} answers={session.answers} muted={session.muted} onToggleMute={toggleMute} onRestart={restart} />;

  return (
    <ExamScreen
      name={session.name}
      answers={session.answers}
      current={session.current}
      muted={session.muted}
      onToggleMute={toggleMute}
      onGo={go}
      onAnswer={answer}
      onSubmit={submit}
    />
  );
}
