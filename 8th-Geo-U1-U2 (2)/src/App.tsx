import { useCallback, useEffect, useState } from "react";
import { store, type AnswersMap } from "./lib/storage";
import { buildAttempt } from "./data/grading";
import { playClick, playStart, playSubmit } from "./lib/sound";
import { Header } from "./components/Header";
import { StartScreen } from "./components/StartScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { TeacherArea } from "./components/TeacherArea";
import { ContactBar } from "./components/ContactBar";

type View = "start" | "quiz" | "results" | "teacher";

export default function App() {
  const [name, setName] = useState(() => store.getName());
  const [answers, setAnswers] = useState<AnswersMap>(() => store.getAnswers());
  const [submitted, setSubmitted] = useState<AnswersMap | null>(() => store.getSubmitted());
  const [muted, setMuted] = useState(() => store.getMuted());
  const [current, setCurrent] = useState(0);
  const [view, setView] = useState<View>(() =>
    store.getSubmitted() ? "results" : store.getName() ? "quiz" : "start"
  );
  const [returnView, setReturnView] = useState<View>("start");

  useEffect(() => {
    store.setAnswers(answers);
  }, [answers]);

  useEffect(() => {
    store.setMuted(muted);
  }, [muted]);

  const start = (n: string) => {
    setName(n);
    store.setName(n);
    playStart(muted);
    setView("quiz");
  };

  const answer = useCallback(
    (itemId: string, idx: number) => {
      playClick(muted);
      setAnswers((prev) => ({ ...prev, [itemId]: idx }));
    },
    [muted]
  );

  const submit = () => {
    const snapshot = { ...answers };
    setSubmitted(snapshot);
    store.setSubmitted(snapshot);
    store.addAttempt(buildAttempt(name, snapshot));
    playSubmit(muted);
    setView("results");
    window.scrollTo({ top: 0 });
  };

  const newAttempt = () => {
    store.resetAttempt();
    setAnswers({});
    setSubmitted(null);
    setCurrent(0);
    playStart(muted);
    setView("quiz");
    window.scrollTo({ top: 0 });
  };

  const openTeacher = () => {
    setReturnView(view);
    setView("teacher");
  };

  const closeTeacher = () => {
    setView(submitted ? "results" : returnView === "teacher" || returnView === "start" ? (name ? "quiz" : "start") : returnView);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="ambient-bg" aria-hidden="true" />
      <Header
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onTeacher={openTeacher}
        teacherMode={view === "teacher"}
      />

      <div className="flex-1">
        {view === "start" && (
          <StartScreen
            initialName={name}
            hasSavedProgress={Object.keys(answers).length > 0 && !submitted}
            onStart={start}
          />
        )}

        {view === "quiz" && (
          <QuizScreen
            answers={answers}
            onAnswer={answer}
            onSubmit={submit}
            current={current}
            onNavigate={setCurrent}
            name={name}
          />
        )}

        {view === "results" && submitted && (
          <ResultsScreen name={name} answers={submitted} onNewAttempt={newAttempt} />
        )}

        {view === "teacher" && <TeacherArea onBack={closeTeacher} />}
      </div>

      <ContactBar />
    </div>
  );
}
