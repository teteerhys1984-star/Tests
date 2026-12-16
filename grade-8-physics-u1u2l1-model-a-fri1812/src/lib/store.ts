import type { Answers } from '../data/types';
import { STORAGE_KEYS, TEACHER_PASSWORD } from '../config';

// لا تُخزَّن هنا أي بيانات شخصية سوى اسم الطالب. مفاتيح التخزين معزولة بوسم EXAM_ID.
const K_SESSION = STORAGE_KEYS.state;
const K_ATT = STORAGE_KEYS.attempts;
const K_MUTE = STORAGE_KEYS.mute;
const K_PW = STORAGE_KEYS.teacherPw;
const S_TEACHER = STORAGE_KEYS.teacherSession;

export interface Session {
  name: string;
  started: boolean;
  q: number;
  answers: Answers;
  attemptId: number | null;
  /** شاشة مراجعة الإجابات قبل التسليم */
  reviewing: boolean;
  /** طابع بداية المحاولة (يُستعمل في حمولة الإرسال فقط) */
  startedAt: string | null;
}
export interface Attempt {
  id: number;
  /** معرّف المحاولة العام المستعمل في حمولة Google Sheets وفي مفاتيح pending */
  publicId: string;
  name: string;
  answers: Answers;
  overrides: Record<string, number>;
  startedAt: string;
  submittedAt: string;
}
interface AttStore {
  seq: number;
  list: Attempt[];
}

const safeGet = (k: string, s: Storage = localStorage) => {
  try {
    return s.getItem(k);
  } catch {
    return null;
  }
};
const safeSet = (k: string, v: string, s: Storage = localStorage) => {
  try {
    s.setItem(k, v);
  } catch {
    /* التخزين غير متاح */
  }
};

export const emptySession = (): Session => ({
  name: '',
  started: false,
  q: 0,
  answers: {},
  attemptId: null,
  reviewing: false,
  startedAt: null,
});

export function newAttemptId(): string {
  try {
    const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  } catch {
    /* متصفح قديم أو سياق غير آمن */
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now()}-${rand()}${rand()}`;
}

export function loadSession(): Session {
  try {
    const raw = safeGet(K_SESSION);
    if (!raw) return emptySession();
    const s = JSON.parse(raw);
    return {
      name: typeof s.name === 'string' ? s.name : '',
      started: !!s.started,
      q: Number.isInteger(s.q) ? s.q : 0,
      answers: s.answers && typeof s.answers === 'object' ? s.answers : {},
      attemptId: typeof s.attemptId === 'number' ? s.attemptId : null,
      reviewing: !!s.reviewing,
      startedAt: typeof s.startedAt === 'string' ? s.startedAt : null,
    };
  } catch {
    return emptySession();
  }
}
export const saveSession = (s: Session) => safeSet(K_SESSION, JSON.stringify(s));

export function loadAttempts(): AttStore {
  try {
    const raw = safeGet(K_ATT);
    if (!raw) return { seq: 0, list: [] };
    const a = JSON.parse(raw);
    const list: Attempt[] = Array.isArray(a.list) ? a.list : [];
    return {
      seq: a.seq ?? 0,
      list: list.filter((x) => x && typeof x.id === 'number' && typeof x.name === 'string' && x.answers),
    };
  } catch {
    return { seq: 0, list: [] };
  }
}
const saveAttempts = (a: AttStore) => safeSet(K_ATT, JSON.stringify(a));

export function addAttempt(name: string, answers: Answers, startedAt: string): Attempt {
  const st = loadAttempts();
  const att: Attempt = {
    id: st.seq + 1,
    publicId: newAttemptId(),
    name,
    answers: JSON.parse(JSON.stringify(answers)),
    overrides: {},
    startedAt,
    submittedAt: new Date().toISOString(),
  };
  st.seq = att.id;
  st.list.push(att);
  saveAttempts(st);
  return att;
}
export function getAttempt(id: number): Attempt | undefined {
  return loadAttempts().list.find((a) => a.id === id);
}
export function updateAttempt(id: number, patch: Partial<Attempt>) {
  const st = loadAttempts();
  st.list = st.list.map((a) => (a.id === id ? { ...a, ...patch } : a));
  saveAttempts(st);
}
export function deleteAttempt(id: number) {
  const st = loadAttempts();
  st.list = st.list.filter((a) => a.id !== id);
  saveAttempts(st);
}

export const isMuted = () => safeGet(K_MUTE) === '1';
export const setMutedPref = (m: boolean) => safeSet(K_MUTE, m ? '1' : '0');

// ---------- كلمة مرور المعلم: حاجز واجهة فقط، وليست حماية حقيقية ----------
function cyrb53(str: string, seed = 7): string {
  let h1 = 0xdeadbeef ^ seed,
    h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
const DEFAULT_PW_HASH = cyrb53(TEACHER_PASSWORD);
export const checkTeacherPassword = (pw: string) => cyrb53(pw) === (safeGet(K_PW) || DEFAULT_PW_HASH);
export const changeTeacherPassword = (pw: string) => safeSet(K_PW, cyrb53(pw));
export const resetTeacherPassword = () => {
  try {
    localStorage.removeItem(K_PW);
  } catch {
    /* ignore */
  }
};
export const isTeacherUnlocked = () => safeGet(S_TEACHER, sessionStorage) === '1';
export const setTeacherUnlocked = (v: boolean) => {
  if (v) safeSet(S_TEACHER, '1', sessionStorage);
  else
    try {
      sessionStorage.removeItem(S_TEACHER);
    } catch {
      /* ignore */
    }
};
