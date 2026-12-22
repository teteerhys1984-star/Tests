import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/* Light client-side gate (convenience only — not real security).
   Only a salted hash of the pass-phrase is kept in the source. */
const cyrb53 = (str: string, seed = 7) => {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};

const TARGET = 3173469969648255;
const KEY = "geo8-teacher-session";

type Ctx = { unlocked: boolean; unlock: (pw: string) => boolean; lock: () => void };
const TeacherCtx = createContext<Ctx>({ unlocked: false, unlock: () => false, lock: () => {} });

export function TeacherProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  });
  const unlock = useCallback((pw: string) => {
    const ok = cyrb53(pw.trim()) === TARGET;
    if (ok) {
      setUnlocked(true);
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* ignore */
      }
    }
    return ok;
  }, []);
  const lock = useCallback(() => {
    setUnlocked(false);
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);
  const value = useMemo(() => ({ unlocked, unlock, lock }), [unlocked, unlock, lock]);
  return <TeacherCtx.Provider value={value}>{children}</TeacherCtx.Provider>;
}

export const useTeacher = () => useContext(TeacherCtx);
