import { useEffect, useState } from "react";
import StartScreen from "@/components/start-screen";
import ExamRunner from "@/components/exam-runner";
import ResultsPage from "@/components/results-page";
import TeacherArea from "@/components/teacher-area";
import { currentRoute } from "@/lib/router";
import { readCurrentAttempt } from "@/lib/exam-engine";
import { retryPending } from "@/lib/sheets";

export default function App() {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const update = () => setRoute(currentRoute());
    window.addEventListener("hashchange", update);
    void retryPending();
    return () => window.removeEventListener("hashchange", update);
  }, []);
  useEffect(() => {
    if (route === "") {
      const attempt = readCurrentAttempt();
      if (attempt) window.location.hash = attempt.status === "active" ? "#/exam" : "#/results";
    }
  }, [route]);
  if (route === "exam") return <ExamRunner />;
  if (route === "results") return <ResultsPage />;
  if (route === "teacher") return <TeacherArea />;
  return <StartScreen />;
}
