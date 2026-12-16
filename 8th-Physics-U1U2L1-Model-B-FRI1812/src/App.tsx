import { useCallback, useEffect, useState } from "react";
import type { BranchAnswer } from "@/data/types";
import { gradeExam } from "@/lib/grade";
import { playStart, playSubmit } from "@/lib/sound";
import { addAttempt, emptySession, loadSession, saveSession, type Session } from "@/lib/storage";
import { Teacher } from "@/components/Teacher";
import { Results, TestView, Welcome } from "@/components/Student";

const isTeacher = () => window.location.hash.startsWith("#/teacher");

export default function App() {
  const [teacher, setTeacher] = useState(isTeacher());
  const [s, setS] = useState<Session>(loadSession);

  useEffect(() => {
    const h = () => { setTeacher(isTeacher()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  useEffect(() => { saveSession(s); }, [s]);

  const setAnswer = useCallback((id: string, a: BranchAnswer) => {
    setS((p) => ({ ...p, answers: { ...p.answers, [id]: a } }));
  }, []);

  if (teacher) return <Teacher />;

  const start = () => {
    playStart();
    setS((p) => ({ ...p, name: p.name.trim(), phase: "test" }));
    window.scrollTo(0, 0);
  };
  const submit = () => {
    const g = gradeExam(s.answers);
    const att = addAttempt({ name: s.name.trim(), total: g.total, max: g.max, answers: s.answers, counts: g.counts });
    playSubmit();
    setS((p) => ({ ...p, phase: "results", attemptId: att.id }));
    window.scrollTo(0, 0);
  };
  const restart = () => {
    const n = s.name;
    setS({ ...emptySession(), name: n });
    window.scrollTo(0, 0);
  };

  if (s.phase === "results") return <Results name={s.name} answers={s.answers} onRestart={restart} />;
  if (s.phase === "test") {
    return (
      <TestView
        name={s.name}
        answers={s.answers}
        setAnswer={setAnswer}
        q={Math.min(s.q, 9)}
        setQ={(i) => setS((p) => ({ ...p, q: i }))}
        onSubmit={submit}
      />
    );
  }
  return <Welcome name={s.name} setName={(n) => setS((p) => ({ ...p, name: n }))} onStart={start} hasProgress={false} />;
}
