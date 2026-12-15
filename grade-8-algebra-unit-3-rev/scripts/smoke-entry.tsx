import { renderToString } from "react-dom/server";
import App from "../src/App";
import StudentApp from "../src/components/StudentApp";
import { Results } from "../src/components/Results";
import TeacherArea from "../src/components/TeacherArea";
import { emptyAnswers, gradeAll } from "../src/lib/grading";

export function renderScreens(): Record<string, string> {
  const out: Record<string, string> = {};

  out.intro = renderToString(<App />);

  const a = emptyAnswers();
  a.name = "طالب الاختبار";
  a.started = true;
  a.current = 4;
  a.mcq[3] = "A";
  a.mcq[1] = "B";
  a.fill[7] = ["6^12"];
  a.fill[8] = ["11^5", "11^9"];
  a.parts[12] = [{ final: "13^7", steps: "نأخذ الجذر التربيعي √(13^14) = 13^7" }];
  a.parts[15] = [{ final: "9", steps: "مساحة المربع x^2 ومساحة المثلث 9x ثم x^2=9x" }];
  localStorage.setItem("alg8u3_state_v1", JSON.stringify({ ...a, phase: "test" }));
  out.test = renderToString(<StudentApp />);

  const b = { ...a, current: 11 };
  localStorage.setItem("alg8u3_state_v1", JSON.stringify({ ...b, phase: "test" }));
  out.testProblem = renderToString(<StudentApp />);

  out.results = renderToString(
    <Results
      report={gradeAll(a)}
      onRestart={() => {}}
      onToggleMute={() => {}}
      muted={false}
    />,
  );

  sessionStorage.setItem("alg8u3_teacher", "0");
  out.teacherLocked = renderToString(<TeacherArea onExit={() => {}} />);
  sessionStorage.setItem("alg8u3_teacher", "1");
  out.teacherUnlocked = renderToString(<TeacherArea onExit={() => {}} />);

  return out;
}
