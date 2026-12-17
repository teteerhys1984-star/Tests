import { useCallback, useEffect, useState } from "react";
import { Exam } from "./components/Exam";
import { Results } from "./components/Results";
import { Start } from "./components/Start";
import { Teacher } from "./components/Teacher";
import { QUESTIONS } from "./data/questions";
import { gradeExam } from "./lib/grade";
import { playStart, playSubmit } from "./lib/sound";
import { addAttempt, emptyState, isMuted, loadState, saveState, setMuted, type ExamState } from "./lib/store";

function useHash() {
  const [h, setH] = useState(() => window.location.hash);
  useEffect(() => {
    const f = () => setH(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

function Student() {
  const [st, setSt] = useState<ExamState>(() => loadState());
  const [muted, setMute] = useState(() => isMuted());

  useEffect(() => saveState(st), [st]);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    setMute(m);
  };

  const start = (name: string) => {
    setSt((s) => ({ ...s, name, phase: "exam" }));
    playStart();
    window.scrollTo(0, 0);
  };

  const answer = useCallback((branchId: number, idx: number, v: string) => {
    setSt((s) => {
      const br = QUESTIONS.flatMap((q) => q.branches).find((b) => b.id === branchId)!;
      const cur = [...(s.answers[String(branchId)] ?? [])];
      while (cur.length < br.blanks.length) cur.push("");
      cur[idx] = v;
      return { ...s, answers: { ...s.answers, [String(branchId)]: cur } };
    });
  }, []);

  const go = (q: number) => setSt((s) => ({ ...s, q: Math.max(0, Math.min(QUESTIONS.length - 1, q)) }));

  const submit = () => {
    const res = gradeExam(QUESTIONS, st.answers);
    const att = addAttempt({ name: st.name, answers: st.answers, total: res.total, percent: res.percent, counts: res.counts });
    setSt((s) => ({ ...s, phase: "result", attemptId: att.id }));
    playSubmit();
    window.scrollTo(0, 0);
  };

  const restart = () => {
    setSt(emptyState());
    window.scrollTo(0, 0);
  };

  if (st.phase === "result") return <Results name={st.name} answers={st.answers} onRestart={restart} />;
  if (st.phase === "exam")
    return <Exam answers={st.answers} q={st.q} muted={muted} onMute={toggleMute} onAnswer={answer} onGo={go} onSubmit={submit} />;
  return <Start name={st.name} hasProgress={Object.keys(st.answers).length > 0} muted={muted} onMute={toggleMute} onStart={start} />;
}

export default function App() {
  const hash = useHash();
  if (hash.startsWith("#/teacher")) return <Teacher />;
  return <Student />;
}
