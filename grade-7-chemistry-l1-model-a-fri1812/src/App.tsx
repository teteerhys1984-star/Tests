import { useEffect, useState } from "react";
import StudentApp from "@/pages/StudentApp";
import TeacherApp from "@/pages/TeacherApp";
import { loadMuted, saveMuted } from "@/lib/storage";

function useHash() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const toggle = () => {
    const m = !muted;
    setMuted(m);
    saveMuted(m);
  };
  return hash.startsWith("#/teacher") ? (
    <TeacherApp muted={muted} onToggleMute={toggle} />
  ) : (
    <StudentApp muted={muted} onToggleMute={toggle} />
  );
}
