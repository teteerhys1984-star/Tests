import { useCallback, useEffect, useState } from "react";
import { Student } from "./components/Student";
import { Teacher } from "./components/Teacher";
import { loadMute, loadState, saveMute, saveState, type StudentState } from "./lib/store";

function useHash() {
  const [h, setH] = useState(window.location.hash);
  useEffect(() => {
    const f = () => setH(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

export default function App() {
  const hash = useHash();
  const [state, setStateRaw] = useState<StudentState>(() => loadState());
  const [muted, setMutedRaw] = useState<boolean>(() => loadMute());

  const setState = useCallback((u: (s: StudentState) => StudentState) => {
    setStateRaw((s) => {
      const n = u(s);
      saveState(n);
      return n;
    });
  }, []);
  const setMuted = useCallback((m: boolean) => { setMutedRaw(m); saveMute(m); }, []);

  // عند الطباعة تُفتح جميع التفاصيل
  useEffect(() => {
    const open = () => document.querySelectorAll("details").forEach((d) => { d.open = true; });
    window.addEventListener("beforeprint", open);
    return () => window.removeEventListener("beforeprint", open);
  }, []);

  if (hash.startsWith("#/teacher")) return <Teacher />;
  return <Student state={state} setState={setState} muted={muted} setMuted={setMuted} />;
}
