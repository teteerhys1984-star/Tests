import { useCallback, useEffect, useState } from "react";
import { QUESTIONS } from "./data/exam";
import ContactBar from "./components/ContactBar";
import Exam from "./components/Exam";
import Intro from "./components/Intro";
import Results from "./components/Results";
import Teacher from "./components/Teacher";
import { markExam, type AnswerValue } from "./lib/grading";
import { playStartSound, playSubmitSound, setSoundMuted } from "./lib/sound";
import {
  emptyProgress,
  loadAttempts,
  loadMuted,
  loadProgress,
  nextAttemptId,
  saveAttempts,
  saveMuted,
  saveProgress,
  type Progress,
} from "./lib/storage";

const isTeacherRoute = () => window.location.hash.startsWith("#/teacher");

function Student() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMuted();
    setSoundMuted(m);
    return m;
  });
  const [restored, setRestored] = useState<boolean>(() => {
    const p = loadProgress();
    return p.phase === "exam" && p.name.trim().length > 0;
  });

  // Auto-save every change.
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      setSoundMuted(next);
      saveMuted(next);
      return next;
    });
  }, []);

  const start = (name: string) => {
    setRestored(false);
    setProgress((p) => ({ ...p, name, phase: "exam", current: 0 }));
    playStartSound();
    window.scrollTo(0, 0);
  };

  const answer = (id: string, v: AnswerValue) => setProgress((p) => ({ ...p, answers: { ...p.answers, [id]: v } }));

  const goto = (i: number) =>
    setProgress((p) => ({ ...p, current: Math.max(0, Math.min(QUESTIONS.length - 1, i)) }));

  const submit = () => {
    if (progress.phase !== "exam") return;
    const r = markExam(progress.answers);
    const id = progress.attemptId ?? nextAttemptId();
    const attempts = loadAttempts().filter((a) => a.id !== id);
    attempts.push({
      id,
      name: progress.name,
      answers: progress.answers,
      score: r.score,
      total: r.total,
      percent: r.percent,
      counts: r.counts,
    });
    saveAttempts(attempts);
    setRestored(false);
    setProgress((p) => ({ ...p, phase: "results", attemptId: id }));
    playSubmitSound();
    window.scrollTo(0, 0);
  };

  const restart = () => {
    setProgress({ ...emptyProgress(), name: progress.name });
    window.scrollTo(0, 0);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex-1">
        {progress.phase === "intro" && (
          <div className="relative">
            <a
              href="#/teacher"
              className="absolute left-4 top-4 z-10 rounded-full bg-white/15 px-3 py-2 text-xs font-extrabold text-white ring-1 ring-white/30 hover:bg-white/25"
            >
              Teacher Area
            </a>
            <Intro initialName={progress.name} muted={muted} onToggleMute={toggleMute} onStart={start} />
          </div>
        )}
        {progress.phase === "exam" && (
          <Exam
            name={progress.name}
            current={progress.current}
            answers={progress.answers}
            muted={muted}
            restored={restored}
            onDismissRestored={() => setRestored(false)}
            onAnswer={answer}
            onGoto={goto}
            onSubmit={submit}
            onToggleMute={toggleMute}
          />
        )}
        {progress.phase === "results" && (
          <Results name={progress.name} answers={progress.answers} onRestart={restart} />
        )}
      </div>
      <ContactBar />
    </div>
  );
}

export default function App() {
  const [teacher, setTeacher] = useState<boolean>(isTeacherRoute());

  useEffect(() => {
    const on = () => {
      setTeacher(isTeacherRoute());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  return teacher ? <Teacher /> : <Student />;
}
