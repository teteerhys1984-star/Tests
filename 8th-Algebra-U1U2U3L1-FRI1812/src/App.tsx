import { useCallback, useEffect, useRef, useState } from "react";
import Home from "./pages/Home";
import Exam from "./pages/Exam";
import Results from "./pages/Results";
import Teacher from "./pages/Teacher";
import { BrandHeader } from "./components/Chrome";
import ContactBar from "./components/ContactBar";
import { emptyState, loadState, newId, saveState, upsertAttempt, type ExamState } from "./lib/storage";
import { playStart, playSubmit } from "./lib/sound";

function useHash() {
  const [h, setH] = useState(window.location.hash);
  useEffect(() => {
    const f = () => setH(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

function Student() {
  const [st, setSt] = useState<ExamState>(() => loadState());
  const stRef = useRef(st);
  stRef.current = st;

  useEffect(() => {
    saveState(st);
  }, [st]);

  const start = useCallback(() => {
    playStart();
    setSt((s) => ({ ...s, name: s.name.trim(), phase: "exam", q: s.phase === "exam" ? s.q : 0 }));
  }, []);

  const submit = useCallback(() => {
    playSubmit();
    const s = stRef.current;
    const id = s.attemptId ?? newId();
    upsertAttempt({ id, name: s.name, answers: s.answers });
    setSt({ ...s, phase: "done", attemptId: id });
    window.scrollTo({ top: 0 });
  }, []);

  const fresh = useCallback(() => {
    setSt({ ...emptyState() });
    window.scrollTo({ top: 0 });
  }, []);

  if (st.phase === "home") {
    return <Home name={st.name} setName={(name) => setSt((s) => ({ ...s, name }))} onStart={start} />;
  }

  if (st.phase === "exam") {
    return (
      <Exam
        name={st.name}
        answers={st.answers}
        q={st.q}
        setQ={(q) => setSt((s) => ({ ...s, q }))}
        setAnswer={(id, v) => setSt((s) => ({ ...s, answers: { ...s.answers, [id]: v } }))}
        onSubmit={submit}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <BrandHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-3 py-5 sm:px-4">
        <Results name={st.name} answers={st.answers} onNew={fresh} />
      </main>
      <ContactBar />
    </div>
  );
}

export default function App() {
  const hash = useHash();
  if (hash.startsWith("#/teacher")) return <Teacher />;
  return <Student />;
}
