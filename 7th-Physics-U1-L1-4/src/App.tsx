import { useEffect, useState } from "react";
import StartScreen from "./screens/Start";
import QuizScreen from "./screens/Quiz";
import ResultsScreen from "./screens/Results";
import TeacherScreen from "./screens/Teacher";
import { ContactBar } from "./components/Shell";
import { gradeTest, type Answers, type AnswerValue } from "./lib/grading";
import { playStart, playSubmit } from "./lib/sound";

const STATE_KEY = "phy7.state.v1";
const ATTEMPTS_KEY = "phy7.attempts.v1";

type Screen = "start" | "quiz" | "results";

interface Saved {
  screen: Screen;
  name: string;
  answers: Answers;
  index: number;
}

interface Attempt {
  name: string;
  total: number;
  max: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
}

const EMPTY: Saved = { screen: "start", name: "", answers: {}, index: 0 };

function loadState(): Saved {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return EMPTY;
    const p = JSON.parse(raw) as Partial<Saved>;
    if (!p || typeof p !== "object") return EMPTY;
    return {
      screen: p.screen === "quiz" || p.screen === "results" ? p.screen : "start",
      name: typeof p.name === "string" ? p.name : "",
      answers: p.answers && typeof p.answers === "object" ? (p.answers as Answers) : {},
      index: typeof p.index === "number" ? Math.min(Math.max(0, p.index), 9) : 0,
    };
  } catch {
    return EMPTY;
  }
}

function saveState(s: Saved) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(s));
  } catch {
    /* تجاهل */
  }
}

function recordAttempt(a: Attempt) {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    const list = raw ? (JSON.parse(raw) as Attempt[]) : [];
    const arr = Array.isArray(list) ? list : [];
    arr.unshift(a);
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(arr.slice(0, 60)));
  } catch {
    /* تجاهل */
  }
}

export default function App() {
  const [state, setState] = useState<Saved>(() => loadState());
  const [teacher, setTeacher] = useState(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.screen]);

  const start = (name: string) => {
    playStart();
    setState((s) => ({ ...s, name, screen: "quiz", answers: {}, index: 0 }));
  };

  const setAnswer = (branchId: string, value: AnswerValue) =>
    setState((s) => ({ ...s, answers: { ...s.answers, [branchId]: value } }));

  const submit = () => {
    playSubmit();
    const r = gradeTest(state.answers);
    recordAttempt({
      name: state.name || "بدون اسم",
      total: r.total,
      max: r.max,
      percent: r.percent,
      correct: r.correctBranches,
      wrong: r.wrongBranches,
      unanswered: r.unansweredBranches,
    });
    setState((s) => ({ ...s, screen: "results" }));
  };

  const restart = () => {
    setState((s) => ({ ...EMPTY, name: s.name, screen: "start" }));
  };

  if (teacher) {
    return <TeacherScreen onClose={() => setTeacher(false)} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <main className="flex-1">
        {state.screen === "start" && <StartScreen onStart={start} savedName={state.name} />}
        {state.screen === "quiz" && (
          <QuizScreen
            name={state.name}
            answers={state.answers}
            index={state.index}
            onIndex={(i) => setState((s) => ({ ...s, index: i }))}
            onAnswer={setAnswer}
            onSubmit={submit}
          />
        )}
        {state.screen === "results" && (
          <ResultsScreen name={state.name} answers={state.answers} onRestart={restart} />
        )}
      </main>

      <ContactBar onTeacher={() => setTeacher(true)} teacherOpen={false} />
    </div>
  );
}
