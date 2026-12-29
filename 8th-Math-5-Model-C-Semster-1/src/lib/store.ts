import { useCallback, useEffect, useRef, useState } from "react";

export function usePersist<T>(key: string, init: () => T): [T, (v: T | ((p: T) => T)) => void] {
  const [val, setVal] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return { ...(init() as object), ...(JSON.parse(raw) as object) } as T;
    } catch {
      /* ignore */
    }
    return init();
  });
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      /* ignore */
    }
  }, [key, val]);
  const set = useCallback((v: T | ((p: T) => T)) => setVal(v), []);
  return [val, set];
}

export interface SavedResult {
  id: string;
  name: string;
  at: string;
  mcq: number;
  mcqScore: number;
  answered: string;
  text: string;
}

export function loadResults(): SavedResult[] {
  try {
    return JSON.parse(localStorage.getItem("m8:results") || "[]");
  } catch {
    return [];
  }
}
export function saveResults(r: SavedResult[]) {
  try {
    localStorage.setItem("m8:results", JSON.stringify(r));
  } catch {
    /* ignore */
  }
}
