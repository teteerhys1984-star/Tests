import { useEffect, useState } from "react";
import { StudentApp } from "./components/Student";
import { TeacherApp } from "./components/Teacher";

const isTeacherHash = () => window.location.hash.startsWith("#/teacher") || window.location.hash === "#teacher";

export default function App() {
  const [teacher, setTeacher] = useState(isTeacherHash());
  useEffect(() => {
    const h = () => setTeacher(isTeacherHash());
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  return teacher ? <TeacherApp /> : <StudentApp />;
}
