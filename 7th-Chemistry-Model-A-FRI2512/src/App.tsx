import { useCallback, useEffect, useState } from "react";
import { loadState, saveState, type Persisted } from "./lib/store";
import { playStart, playSubmit } from "./lib/sound";
import { Welcome } from "./screens/Welcome";
import { QuizScreen } from "./screens/QuizScreen";
import { Results } from "./screens/Results";
import { Teacher } from "./screens/Teacher";

export default function App() {
  const [state, setState] = useState<Persisted>(() => loadState());

  useEffect(() => {
    saveState(state);
  }, [state]);

  const setAnswer = useCallback((branchId: string, value: unknown) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [branchId]: value } }));
  }, []);

  const start = useCallback(() => {
    playStart(state.muted);
    setState((s) => ({ ...s, screen: "quiz" }));
  }, [state.muted]);

  const toggleMute = useCallback(() => setState((s) => ({ ...s, muted: !s.muted })), []);

  const submit = useCallback(() => {
    playSubmit(state.muted);
    setState((s) => ({ ...s, submitted: true, screen: "results" }));
    window.scrollTo({ top: 0 });
  }, [state.muted]);

  const goTeacher = useCallback(() => {
    setState((s) => ({ ...s, screen: "teacher" }));
    window.scrollTo({ top: 0 });
  }, []);

  const goStudent = useCallback(() => {
    setState((s) => ({ ...s, screen: s.submitted ? "results" : "quiz" }));
    window.scrollTo({ top: 0 });
  }, []);

  const screen: Persisted["screen"] =
    state.screen === "results" && !state.submitted ? (state.name ? "quiz" : "welcome") : state.screen;

  return (
    <div className="min-h-[100svh] overflow-x-clip">
      {screen === "welcome" && (
        <Welcome
          name={state.name}
          setName={(n) => setState((s) => ({ ...s, name: n }))}
          muted={state.muted}
          onToggleMute={toggleMute}
          onStart={start}
          onTeacher={goTeacher}
        />
      )}

      {screen === "quiz" && (
        <QuizScreen
          name={state.name}
          answers={state.answers}
          setAnswer={setAnswer}
          muted={state.muted}
          onToggleMute={toggleMute}
          onSubmit={submit}
        />
      )}

      {screen === "results" && (
        <Results name={state.name} answers={state.answers} onTeacher={goTeacher} />
      )}

      {screen === "teacher" && (
        <Teacher name={state.name} answers={state.answers} onBack={goStudent} />
      )}
    </div>
  );
}
