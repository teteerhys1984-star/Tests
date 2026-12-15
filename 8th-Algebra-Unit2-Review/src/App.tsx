import { useEffect, useState } from "react";
import StudentApp from "./components/StudentApp";
import TeacherArea from "./components/TeacherArea";

export default function App() {
  const [teacher, setTeacher] = useState(
    () => window.location.hash === "#teacher",
  );

  useEffect(() => {
    const onHash = () => setTeacher(window.location.hash === "#teacher");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const go = (to: "teacher" | "student") => {
    if (to === "teacher") window.location.hash = "#teacher";
    else window.location.hash = "";
    setTeacher(to === "teacher");
    window.scrollTo({ top: 0 });
  };

  if (teacher) return <TeacherArea onExit={() => go("student")} />;
  return <StudentApp />;
}
