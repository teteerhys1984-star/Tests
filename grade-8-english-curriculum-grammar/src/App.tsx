import { useCallback, useEffect, useMemo, useState } from "react";
import { buildPayload, retryPending, sendWithRetry } from "./lib/submit";
import Start from "./components/Start";
import Exam from "./components/Exam";
import Results from "./components/Results";
import Teacher from "./components/Teacher";
import {
  EXAM_ID,
  clearState,
  gradeExam,
  loadState,
  newAttemptId,
  playStart,
  playSubmit,
  saveAttempt,
  saveState,
  type AnswerMap,
  type ExamState,
} from "./lib/core";

type Screen = "start" | "exam" | "results" | "teacher";

const MUTE_KEY = `${EXAM_ID}:muted-v1`;

function readMute(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(() =>
    typeof window !== "undefined" && window.location.hash === "#teacher" ? "teacher" : "start"
  );
  const [state, setState] = useState<ExamState | null>(() => loadState());
  const [muted, setMuted] = useState<boolean>(readMute);

  useEffect(() => { void retryPending(); }, []);

  /* restore a previous attempt — unless the independent Teacher Area was requested */
  useEffect(() => {
    if (window.location.hash === "#teacher") return;
    if (state && state.submitted) {
      setScreen("results");
      return;
    }
    if (state && !state.submitted && state.name) setScreen("exam");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    try {
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [muted]);

  const report = useMemo(() => (state ? gradeExam(state.answers) : null), [state]);

  const patch = useCallback((updater: (prev: ExamState) => ExamState) => {
    setState((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  const handleStart = useCallback(
    (name: string) => {
      const existing = loadState();
      const fresh: ExamState =
        existing && existing.name === name && !existing.submitted
          ? existing
          : { name, answers: {}, index: 0, submitted: false, startAt: new Date().toISOString() };
      setState(fresh);
      saveState(fresh);
      setScreen("exam");
      if (!muted) playStart();
    },
    [muted]
  );

  const handleAnswer = useCallback(
    (subId: string, value: string | number | null) => {
      patch((prev) => ({
        ...prev,
        answers: { ...prev.answers, [subId]: value } as AnswerMap,
      }));
    },
    [patch]
  );

  const handleIndex = useCallback(
    (i: number) => {
      patch((prev) => ({ ...prev, index: Math.max(0, Math.min(14, i)) }));
    },
    [patch]
  );

  const handleSubmit = useCallback(() => {
    if (!state) return;
    const submitted: ExamState = { ...state, submitted: true };
    setState(submitted);
    saveState(submitted);
    const attemptId = newAttemptId(submitted.name);
    saveAttempt({
      id: attemptId,
      name: submitted.name,
      answers: submitted.answers,
    });
    void sendWithRetry(buildPayload(attemptId, submitted));
    if (!muted) playSubmit();
    setScreen("results");
    window.scrollTo({ top: 0 });
  }, [state, muted]);

  const handleRestart = useCallback(() => {
    clearState();
    setState(null);
    setScreen("start");
    window.scrollTo({ top: 0 });
  }, []);

  const goTeacher = useCallback(() => {
    window.location.hash = "teacher";
    setScreen("teacher");
    window.scrollTo({ top: 0 });
  }, []);

  const exitTeacher = useCallback(() => {
    window.location.hash = "";
    setScreen(state && state.submitted ? "results" : state ? "exam" : "start");
    window.scrollTo({ top: 0 });
  }, [state]);

  if (screen === "teacher") {
    return <Teacher onExit={exitTeacher} />;
  }

  if (screen === "results" && state && report) {
    return (
      <Results
        name={state.name}
        report={report}
        onRestart={handleRestart}
        onTeacher={goTeacher}
      />
    );
  }

  if (screen === "exam" && state) {
    return (
      <Exam
        index={state.index}
        answers={state.answers}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onSetIndex={handleIndex}
        onAnswer={handleAnswer}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <Start
      initialName={state?.name ?? ""}
      muted={muted}
      onToggleMute={() => setMuted((m) => !m)}
      onStart={handleStart}
      onTeacher={goTeacher}
    />
  );
}
