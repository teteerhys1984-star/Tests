import { useCallback, useEffect, useState } from "react";
import { StartScreen } from "./components/StartScreen";
import { ExamScreen } from "./components/ExamScreen";
import { Results } from "./components/Results";
import { TeacherArea } from "./components/TeacherArea";
import { type Answers, isComplete } from "./lib/grade";
import { playStart, playSubmit } from "./lib/sounds";

type Screen = "start" | "exam" | "results";

interface Saved {
  name: string;
  answers: Answers;
  startTs: number | null;
  submittedAt: number | null;
  muted: boolean;
  screen: Screen;
}

const KEY = "g8-algebra-exam-v1";

const EMPTY: Saved = {
  name: "",
  answers: {},
  startTs: null,
  submittedAt: null,
  muted: false,
  screen: "start",
};

function load(): Saved {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Saved>;
    if (!parsed || typeof parsed !== "object") return EMPTY;
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      answers:
        parsed.answers && typeof parsed.answers === "object"
          ? (parsed.answers as Answers)
          : {},
      startTs: typeof parsed.startTs === "number" ? parsed.startTs : null,
      submittedAt: typeof parsed.submittedAt === "number" ? parsed.submittedAt : null,
      muted: !!parsed.muted,
      screen:
        parsed.screen === "exam" || parsed.screen === "results"
          ? parsed.screen
          : "start",
    };
  } catch {
    return EMPTY;
  }
}

export default function App() {
  const [state, setState] = useState<Saved>(() => load());
  const [teacherOpen, setTeacherOpen] = useState(false);

  // restore an interrupted attempt: the clock keeps running from the stored start
  useEffect(() => {
    setState((s) =>
      s.screen === "exam" && s.startTs === null
        ? { ...s, startTs: Date.now() }
        : s,
    );
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — keep the exam usable */
    }
  }, [state]);

  const setAnswer = useCallback((id: string, value: Answers[string]) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [id]: value } }));
  }, []);

  const start = useCallback(() => {
    if (!state.name.trim()) return;
    if (!state.muted) playStart();
    setState((s) => ({
      ...s,
      screen: "exam",
      startTs: s.startTs ?? Date.now(),
      submittedAt: null,
    }));
  }, [state.name, state.muted]);

  const submit = useCallback(() => {
    setState((s) => {
      if (s.screen !== "exam") return s;
      if (!isComplete(s.answers)) return s;
      if (!s.muted) playSubmit();
      return { ...s, screen: "results", submittedAt: Date.now() };
    });
  }, []);

  const toggleMute = useCallback(() => setState((s) => ({ ...s, muted: !s.muted })), []);

  const screen: Screen =
    state.screen === "exam" && state.startTs === null ? "start" : state.screen;

  return (
    <>
      {screen === "start" && (
        <StartScreen
          name={state.name}
          muted={state.muted}
          onName={(v) => setState((s) => ({ ...s, name: v }))}
          onStart={start}
          onToggleMute={toggleMute}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      {screen === "exam" && state.startTs !== null && (
        <ExamScreen
          name={state.name}
          answers={state.answers}
          startTs={state.startTs}
          muted={state.muted}
          onAnswer={setAnswer}
          onToggleMute={toggleMute}
          onSubmit={submit}
        />
      )}

      {screen === "results" && state.submittedAt !== null && (
        <Results
          name={state.name || "طالب"}
          answers={state.answers}
          startTs={state.startTs ?? state.submittedAt}
          submittedAt={state.submittedAt}
          muted={state.muted}
          onToggleMute={toggleMute}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      <TeacherArea open={teacherOpen} onClose={() => setTeacherOpen(false)} />
    </>
  );
}
