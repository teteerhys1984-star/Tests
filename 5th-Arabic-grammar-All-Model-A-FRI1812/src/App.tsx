import { useCallback, useEffect, useState } from "react";
import { ContactBar } from "./components/ContactBar";
import { Quiz } from "./components/Quiz";
import { Results } from "./components/Results";
import { Teacher } from "./components/Teacher";
import { Welcome } from "./components/Welcome";
import { QUESTIONS } from "./data";
import type { AnswerValue } from "./data/types";
import {
  addAttempt,
  clearState,
  isMuted,
  loadState,
  saveState,
  setMuted,
  type QuizState,
} from "./lib/store";
import { playStart, playSubmit } from "./lib/sound";

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

function Student() {
  const [state, setState] = useState<QuizState | null>(() => {
    const s = loadState();
    return s && s.name ? s : null;
  });
  const [muted, setMutedState] = useState(isMuted());

  // الحفظ التلقائي
  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const start = (name: string) => {
    playStart();
    setState({ name, answers: {}, qi: 0, submitted: false });
    window.scrollTo({ top: 0 });
  };

  const answer = useCallback((id: string, v: AnswerValue) => {
    setState((s) => (s ? { ...s, answers: { ...s.answers, [id]: v } } : s));
  }, []);

  const goto = useCallback((qi: number) => {
    setState((s) => (s ? { ...s, qi: Math.max(0, Math.min(QUESTIONS.length - 1, qi)) } : s));
  }, []);

  const submit = () => {
    if (!state) return;
    const att = addAttempt(state.name, state.answers);
    playSubmit();
    setState({ ...state, submitted: true, attemptId: att.id });
    window.scrollTo({ top: 0 });
  };

  const restart = () => {
    clearState();
    setState(null);
    window.scrollTo({ top: 0 });
  };

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    setMutedState(m);
  };

  if (!state) {
    return (
      <div className="flex min-h-screen flex-col">
        <Welcome onStart={start} />
        <ContactBar />
      </div>
    );
  }

  if (state.submitted) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-5 sm:px-4">
          <Results name={state.name} answers={state.answers} onRestart={restart} />
        </main>
        <ContactBar />
      </div>
    );
  }

  return (
    <Quiz
      name={state.name}
      answers={state.answers}
      qi={state.qi}
      muted={muted}
      onToggleMute={toggleMute}
      onAnswer={answer}
      onGoto={goto}
      onSubmit={submit}
    />
  );
}

export default function App() {
  const hash = useHash();
  if (hash.startsWith("#/teacher")) return <Teacher />;
  return <Student />;
}
