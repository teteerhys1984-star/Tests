import { ALL_SUBS, LETTERS, subMarks, type Clock, type Sub } from "../data/exam";

/* ------------------------------------------------------------ normalising */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[\u2018\u2019`´]/g, "'")
    .replace(/[.!?,;:]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function normWord(s: string): string {
  return norm(s).replace(/^(it's|it is|its|at|the|a|an)\s+/, "").replace(/^(the|a|an)\s+/, "");
}

const NUM_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};
function hourOf(w: string): number | null {
  if (/^\d{1,2}$/.test(w)) {
    const n = parseInt(w, 10);
    return n >= 1 && n <= 12 ? n : n === 0 ? 12 : null;
  }
  return NUM_WORDS[w] ?? null;
}
const prevHour = (h: number) => (h === 1 ? 12 : h - 1);

/** Reads a time written in words or digits. Returns null when it cannot be read. */
export function parseTime(input: string): Clock | null {
  let s = input
    .toLowerCase()
    .replace(/[\u2018\u2019`´']/g, "")
    .replace(/[.!?,;]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  s = s.replace(/^(its|it is|the time is|at)\s+/, "").replace(/^(its|it is|at)\s+/, "");
  s = s.replace(/^a quarter/, "quarter").replace(/\boclock\b/, "oclock").replace(/o clock/, "oclock");
  if (!s) return null;
  let m = s.match(/^(\d{1,2})\s*[:.]\s*(\d{2})$/);
  if (m) {
    const h = hourOf(m[1]);
    const mm = parseInt(m[2], 10);
    if (h && mm < 60) return { h, m: mm };
    return null;
  }
  m = s.match(/^(quarter|half) (past|to) (\w+)$/);
  if (m) {
    const h = hourOf(m[3]);
    if (!h) return null;
    if (m[2] === "past") return { h, m: m[1] === "half" ? 30 : 15 };
    return m[1] === "half" ? { h: prevHour(h), m: 30 } : { h: prevHour(h), m: 45 };
  }
  m = s.match(/^(\w+?)\s*oclock$/) || s.match(/^(\w+) oclock$/);
  if (m) {
    const h = hourOf(m[1]);
    return h ? { h, m: 0 } : null;
  }
  m = s.match(/^(\w+) (fifteen|thirty|forty five|forty-five|fortyfive)$/);
  if (m) {
    const h = hourOf(m[1]);
    if (!h) return null;
    return { h, m: m[2] === "fifteen" ? 15 : m[2] === "thirty" ? 30 : 45 };
  }
  m = s.match(/^(\w+)$/);
  if (m) {
    const h = hourOf(m[1]);
    return h ? { h, m: 0 } : null;
  }
  return null;
}
const sameHour = (a: number, b: number) => a % 12 === b % 12;

export function timeToWords(c: Clock): string {
  const names = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
  const w = (h: number) => names[h % 12];
  if (c.m === 0) return `${w(c.h)} o'clock`;
  if (c.m === 15) return `quarter past ${w(c.h)}`;
  if (c.m === 30) return `half past ${w(c.h)}`;
  return `quarter to ${w(c.h + 1)}`;
}
export const timeToDigits = (c: Clock) => `${c.h}:${String(c.m).padStart(2, "0")}`;

/* ---------------------------------------------------------------- results */
export type Status = "correct" | "partial" | "wrong" | "blank";
export interface Row {
  prompt: string;
  student: string;
  correct: string;
  earned: number;
  max: number;
  status: Status;
  explain: string;
}
export interface SubResult {
  sub: Sub;
  rows: Row[];
  earned: number;
  max: number;
  state: "correct" | "incorrect" | "unanswered";
  partly: boolean;
}
export type Answers = Record<string, unknown>;

const NONE = "(no answer)";
function mk(prompt: string, student: string | null, correct: string, earned: number, max: number, explain: string): Row {
  const status: Status = student === null ? "blank" : earned >= max ? "correct" : earned > 0 ? "partial" : "wrong";
  return { prompt, student: student === null ? NONE : student, correct, earned, max, status, explain };
}

function capitalChecks(answer: string): string[] {
  return answer.replace(/[.!?]+$/, "").split(" ").filter((w) => /^[A-Z]/.test(w));
}
const stripEnd = (w: string) => w.replace(/[.,!?]+$/g, "");

export function evalSub(sub: Sub, raw: unknown): Row[] {
  const a = raw as unknown[] | undefined;
  switch (sub.kind) {
    case "wordbank":
      return sub.items.map((it, i) => {
        const v = (a?.[i] as string | null | undefined) ?? null;
        const prompt = `${it.before} ____ ${it.after}`;
        return mk(prompt, v, it.answer, v !== null && norm(v) === norm(it.answer) ? it.marks : 0, it.marks, it.explain);
      });
    case "match":
      return sub.stems.map((st, i) => {
        const v = (a?.[i] as number | null | undefined) ?? null;
        const fmt = (n: number) => `${LETTERS[n]}. ${sub.options[n]}`;
        const label = st.text ?? `Item ${i + 1}`;
        return mk(label, v === null ? null : fmt(v), fmt(st.answer), v === st.answer ? st.marks : 0, st.marks, st.explain);
      });
    case "mcq":
      return sub.items.map((it, i) => {
        const v = (a?.[i] as number | null | undefined) ?? null;
        const fmt = (n: number) => `${LETTERS[n]}. ${it.options[n]}`;
        return mk(it.prompt, v === null ? null : fmt(v), fmt(it.answer), v === it.answer ? it.marks : 0, it.marks, it.explain);
      });
    case "tf":
      return sub.items.map((it, i) => {
        const v = (a?.[i] as boolean | null | undefined) ?? null;
        const f = (b: boolean) => (b ? "True" : "False");
        return mk(it.prompt, v === null ? null : f(v), f(it.answer), v === it.answer ? it.marks : 0, it.marks, it.explain);
      });
    case "order":
      return sub.items.map((it, i) => {
        const idx = (a?.[i] as number[] | undefined) ?? [];
        const words = idx.map((k) => it.tiles[k]);
        const sentence = words.join(" ");
        const target = it.answer.split(" ").map(norm);
        const valid = [it.answer, ...(it.alts ?? [])];
        let earned = 0;
        if (idx.length > 0) {
          if (valid.some((v) => norm(v) === norm(sentence))) earned = it.marks;
          else if (idx.length === it.tiles.length) {
            const mism = words.filter((w, k) => norm(w) !== target[k]).length;
            const altOk = (it.alts ?? []).some((alt) => {
              const t = alt.split(" ").map(norm);
              return words.filter((w, k) => norm(w) !== t[k]).length <= 2;
            });
            if (mism <= 2 || altOk) earned = 1;
          }
        }
        return mk(it.tiles.join(" / "), idx.length === 0 ? null : sentence, it.answer, earned, it.marks, it.explain);
      });
    case "rewrite":
      return sub.items.map((it, i) => {
        const v = ((a?.[i] as string | undefined) ?? "").replace(/[\u2018\u2019`´]/g, "'").replace(/\s+/g, " ").trim();
        if (!v) return mk(it.text, null, it.answer, 0, it.marks, it.explain);
        const target = it.answer.split(" ");
        const got = v.split(" ");
        let earned = 0;
        const sameWords = got.length === target.length && got.every((w, k) => stripEnd(w).toLowerCase() === stripEnd(target[k]).toLowerCase());
        if (sameWords) {
          const caps = capitalChecks(it.answer);
          let ok = 0;
          caps.forEach((c) => {
            const idx = target.findIndex((t) => stripEnd(t) === c);
            if (idx >= 0 && stripEnd(got[idx]) === c) ok += 1;
          });
          if (/\.$/.test(v)) ok += 1;
          const total = caps.length + 1;
          earned = ok === total ? it.marks : ok > 0 ? Math.max(1, Math.round(it.marks / 2)) : 0;
        }
        return mk(it.text, v, it.answer, earned, it.marks, it.explain);
      });
    case "fill": {
      const rows: Row[] = [];
      let k = 0;
      sub.items.forEach((it) => {
        // evaluate each blank, build one row per sentence
        let earned = 0;
        let max = 0;
        let anyAnswer = false;
        const studentParts: string[] = [];
        const correctParts: string[] = [];
        const promptParts: string[] = [];
        const usedDistinct: string[] = [];
        it.segments.forEach((seg) => {
          if (typeof seg === "string") {
            studentParts.push(seg);
            correctParts.push(seg);
            promptParts.push(seg);
            return;
          }
          const v = ((a?.[k] as string | undefined) ?? "").trim();
          k += 1;
          max += seg.marks;
          promptParts.push("____");
          if (v) anyAnswer = true;
          studentParts.push(v ? `[${v}]` : "[ ]");
          if (seg.time) {
            correctParts.push(`[${timeToWords(seg.time)} / ${timeToDigits(seg.time)}]`);
            const p = parseTime(v);
            if (p && sameHour(p.h, seg.time.h) && p.m === seg.time.m) earned += seg.marks;
            else if (p && (sameHour(p.h, seg.time.h) || p.m === seg.time.m)) earned += 1;
          } else {
            const acc = seg.accept ?? [];
            correctParts.push(`[${acc[0]}${seg.distinct ? " or " + acc[1] : ""}]`);
            const nv = normWord(v);
            const ok = v !== "" && acc.some((x) => normWord(x) === nv);
            if (ok && (!seg.distinct || !usedDistinct.includes(nv))) earned += seg.marks;
            if (ok && seg.distinct) usedDistinct.push(nv);
          }
        });
        rows.push(mk(promptParts.join(""), anyAnswer ? studentParts.join("") : null, correctParts.join(""), earned, max, it.explain));
      });
      return rows;
    }
  }
}

export function markSub(sub: Sub, raw: unknown): SubResult {
  const rows = evalSub(sub, raw);
  const earned = rows.reduce((t, r) => t + r.earned, 0);
  const max = subMarks(sub);
  const answered = rows.some((r) => r.status !== "blank");
  const state = !answered ? "unanswered" : earned >= max ? "correct" : "incorrect";
  return { sub, rows, earned, max, state, partly: state === "incorrect" && earned > 0 };
}

export interface ExamResult {
  subs: SubResult[];
  score: number;
  total: number;
  percent: number;
  correct: number;
  incorrect: number;
  partly: number;
  unanswered: number;
}
export function markExam(answers: Answers): ExamResult {
  const subs = ALL_SUBS.map((s) => markSub(s, answers[s.id]));
  const score = subs.reduce((t, r) => t + r.earned, 0);
  const total = subs.reduce((t, r) => t + r.max, 0);
  return {
    subs,
    score,
    total,
    percent: Math.round((score / total) * 1000) / 10,
    correct: subs.filter((s) => s.state === "correct").length,
    incorrect: subs.filter((s) => s.state === "incorrect").length,
    partly: subs.filter((s) => s.partly).length,
    unanswered: subs.filter((s) => s.state === "unanswered").length,
  };
}

/* --------------------------------------------------------------- progress */
/** For each item: is it answered? (used for the progress indicators) */
export function itemProgress(sub: Sub, raw: unknown): { done: number; total: number } {
  const a = raw as unknown[] | undefined;
  switch (sub.kind) {
    case "wordbank":
      return { total: sub.items.length, done: sub.items.filter((_, i) => a?.[i]).length };
    case "match":
      return { total: sub.stems.length, done: sub.stems.filter((_, i) => typeof a?.[i] === "number").length };
    case "mcq":
      return { total: sub.items.length, done: sub.items.filter((_, i) => typeof a?.[i] === "number").length };
    case "tf":
      return { total: sub.items.length, done: sub.items.filter((_, i) => typeof a?.[i] === "boolean").length };
    case "order":
      return { total: sub.items.length, done: sub.items.filter((it, i) => ((a?.[i] as number[]) ?? []).length === it.tiles.length).length };
    case "rewrite":
      return { total: sub.items.length, done: sub.items.filter((_, i) => String(a?.[i] ?? "").trim()).length };
    case "fill": {
      const blanks = sub.items.flatMap((it) => it.segments.filter((s) => typeof s !== "string"));
      return { total: blanks.length, done: blanks.filter((_, i) => String(a?.[i] ?? "").trim()).length };
    }
  }
}
export function subStatus(sub: Sub, raw: unknown): "empty" | "some" | "done" {
  const { done, total } = itemProgress(sub, raw);
  return done === 0 ? "empty" : done >= total ? "done" : "some";
}
export const fmtMarks = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
