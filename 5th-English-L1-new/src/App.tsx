import { useEffect, useState } from "react";
import { ContactBar } from "./components/ContactBar";
import { ExamScreen } from "./components/ExamScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { StartScreen } from "./components/StartScreen";
import { TeacherArea } from "./components/TeacherArea";
import { EXAM } from "./data/exam";
import { gradeAttempt, type Answers, type ExamResult } from "./lib/grading";
import { playStart, playSubmit, setMuted } from "./lib/sound";
import {
  clearState,
  loadSound,
  loadState,
  saveAttempt,
  saveSound,
  saveState,
} from "./lib/store";

type Screen = "start" | "exam" | "results" | "teacher";

/** Read once, at module load, so a restored attempt is there on the first paint. */
const savedAttempt = loadState();

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [name, setName] = useState(savedAttempt?.name ?? "");
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(savedAttempt?.index ?? 0, 0), EXAM.length - 1),
  );
  const [answers, setAnswers] = useState<Answers>(savedAttempt?.answers ?? {});
  const [submitted, setSubmitted] = useState(Boolean(savedAttempt?.submitted));
  const [result, setResult] = useState<ExamResult | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSound());
  const [hasSaved, setHasSaved] = useState(
    Boolean(savedAttempt && !savedAttempt.submitted && savedAttempt.name.trim()),
  );
  const [ready, setReady] = useState(false);
  const [fromTeacher, setFromTeacher] = useState<Screen>("start");

  /* restore a previous attempt — including the exact question order */
  useEffect(() => {
    setMuted(!soundOn);
    if (savedAttempt && savedAttempt.submitted && savedAttempt.name.trim()) {
      setResult(gradeAttempt(savedAttempt.name, savedAttempt.answers));
      setScreen("results");
    }
    if (window.location.hash === "#teacher") {
      setFromTeacher(savedAttempt?.submitted ? "results" : savedAttempt ? "exam" : "start");
      setScreen("teacher");
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* autosave */
  useEffect(() => {
    if (!ready || !name || screen === "teacher") return;
    saveState({ name, index, answers, submitted });
  }, [ready, name, index, answers, submitted, screen]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    saveSound(next);
    setMuted(!next);
  };

  const start = (givenName: string) => {
    setName(givenName);
    setIndex(0);
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setHasSaved(false);
    setScreen("exam");
    playStart();
  };

  const resume = () => setScreen("exam");

  const answer = (key: string, value: string | number | string[]) =>
    setAnswers((prev) => ({ ...prev, [key]: value }));

  const goTo = (i: number) => setIndex(Math.min(Math.max(i, 0), EXAM.length - 1));

  const submit = () => {
    const r = gradeAttempt(name, answers);
    setResult(r);
    setSubmitted(true);
    setScreen("results");
    saveAttempt({
      name: r.name,
      score: r.score,
      total: r.total,
      percent: r.percent,
      correct: r.correct,
      wrong: r.wrong,
      unanswered: r.unanswered,
    });
    saveState({ name, index, answers, submitted: true });
    playSubmit();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const restart = () => {
    clearState();
    setName("");
    setAnswers({});
    setIndex(0);
    setSubmitted(false);
    setResult(null);
    setHasSaved(false);
    setScreen("start");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openTeacher = () => {
    setFromTeacher(screen === "teacher" ? fromTeacher : screen);
    setScreen("teacher");
    window.scrollTo({ top: 0 });
  };

  const closeTeacher = () => {
    setScreen(fromTeacher);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <main className="flex-1">
        {screen === "start" && (
          <StartScreen
            savedName={name}
            hasSavedAttempt={hasSaved}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onStart={start}
            onResume={resume}
          />
        )}

        {screen === "exam" && (
          <ExamScreen
            name={name}
            index={index}
            answers={answers}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onIndex={goTo}
            onAnswer={answer}
            onSubmit={submit}
          />
        )}

        {screen === "results" && result && (
          <ResultsScreen
            result={result}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onRestart={restart}
          />
        )}

        {screen === "teacher" && <TeacherArea onBack={closeTeacher} />}
      </main>

      <ContactBar onOpenTeacher={screen === "teacher" ? undefined : openTeacher} />
    </div>
  );
}
