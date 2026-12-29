import { models, type Branch, type Model, type Part, type Pt } from "./exams";

export type Val = string | number | number[] | Record<string, Pt> | undefined;
export type Ans = { parts: Val[]; steps?: string };
export type Attempt = {
  model: string;
  name: string;
  work: Record<string, Ans>;
  adjust?: Record<string, number>;
  date?: string;
};

export const blank = (model: string, name = ""): Attempt => ({ model, name, work: {} });
export const bkey = (g: number, b: number) => `${g}-${b}`;

export function norm(s = "") {
  return s
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/٫/g, ".")
    .replace(/سم|متر|درجة|[°\s,،]/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .toLowerCase()
    .replace(/^[a-z∠]+=(?=.)/, "");
}

/** محلّل حسابي بسيط: العمليات من اليسار إلى اليمين مع أولوية الضرب والقسمة */
export function calc(input: string, x = 0, y = 0): number {
  const s = norm(input).replace(/\[/g, "(").replace(/\]/g, ")");
  let p = 0;
  function atom(): number {
    const c = s[p];
    if (c === "-" || c === "+") {
      p++;
      return (c === "-" ? -1 : 1) * atom();
    }
    let v: number;
    if (c === "(") {
      p++;
      v = expr();
      if (s[p++] !== ")") return NaN;
    } else if (c === "x" || c === "y") {
      p++;
      v = c === "x" ? x : y;
    } else {
      const m = s.slice(p).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);
      if (!m) return NaN;
      p += m[0].length;
      v = Number(m[0]);
    }
    if (s[p] === "^") {
      p++;
      v = v ** atom();
    }
    return v;
  }
  function prod(): number {
    let v = atom();
    for (;;) {
      const c = s[p];
      if (c === "*" || c === "/") {
        p++;
        const w = atom();
        v = c === "*" ? v * w : v / w;
      } else if (c && /[xy(]/.test(c)) v *= atom();
      else return v;
    }
  }
  function expr(): number {
    let v = prod();
    while (s[p] === "+" || s[p] === "-") {
      const op = s[p++];
      const w = prod();
      v = op === "+" ? v + w : v - w;
    }
    return v;
  }
  if (!s) return NaN;
  const v = expr();
  return p === s.length ? v : NaN;
}

const close = (a: number, b: number) => Number.isFinite(a) && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
const terms = (s: string) => norm(s).replace(/^[+-]/, "").split(/(?<![*/^(])[+-]/).length;

/** نسبة صحة الجزء بين 0 و 1 */
export function checkPart(part: Part, v: Val, simplify = false): number {
  if (v === undefined || v === "") return 0;
  switch (part.t) {
    case "one":
      return v === part.ans ? 1 : 0;
    case "many": {
      const picked = v as number[];
      const good = picked.filter((i) => part.ans.includes(i)).length;
      return Math.max(0, good - (picked.length - good)) / part.ans.length;
    }
    case "num": {
      const s = norm(v as string);
      const simple = /^[+-]?\(?-?\d+(\.\d+)?(\/-?\d+(\.\d+)?)?\)?$/.test(s);
      return simple && close(calc(s), calc(part.ans)) ? 1 : 0;
    }
    case "expr": {
      const s = v as string;
      const same = [
        [2, 3],
        [-5, 7],
        [11, -2],
      ].every(([x, y]) => close(calc(s, x, y), calc(part.ans, x, y)));
      if (!same) return 0;
      if (!simplify) return 1;
      const t = norm(s);
      const reduced = !t.includes("(") || !/[xy]/.test(t);
      const once = (t.match(/x/g)?.length ?? 0) <= 1 && (t.match(/y/g)?.length ?? 0) <= 1;
      return reduced && once && terms(t) <= terms(part.ans) ? 1 : 0.5;
    }
    case "sci": {
      const m = norm(v as string).match(/^(-?\d+(?:\.\d+)?)\*10\^\(?(-?\d+)\)?$/);
      if (!m) return 0;
      const a = Math.abs(Number(m[1]));
      return a >= 1 && a < 10 && close(Number(m[1]) * 10 ** Number(m[2]), part.ans) ? 1 : 0;
    }
    case "between": {
      const x = calc(v as string);
      return x > part.lo && x < part.hi ? 1 : 0;
    }
    case "pts": {
      const got = v as Record<string, Pt>;
      const keys = Object.keys(part.ans);
      const ok = keys.filter((k) => got[k]?.[0] === part.ans[k][0] && got[k]?.[1] === part.ans[k][1]).length;
      return ok / keys.length;
    }
  }
}

export function partFilled(part: Part, v: Val) {
  if (v === undefined || v === "") return false;
  if (part.t === "many") return (v as number[]).length > 0;
  if (part.t === "pts") return Object.keys(part.ans).every((k) => (v as Record<string, Pt>)[k]);
  return true;
}
export const answered = (b: Branch, a?: Ans) => b.parts.every((p, i) => partFilled(p, a?.parts[i]));

export function branchScore(a: Attempt, gi: number, bi: number, b: Branch) {
  const k = bkey(gi, bi);
  if (a.adjust?.[k] != null) return a.adjust[k];
  const w = a.work[k];
  if (!w) return 0;
  const f = b.parts.reduce((s, p, i) => s + checkPart(p, w.parts[i], !!b.work), 0) / b.parts.length;
  return Math.round(b.m * f);
}

export const modelOf = (id: string): Model => models.find((m) => m.id === id) ?? models[0];
export const totalScore = (a: Attempt) =>
  modelOf(a.model).groups.reduce((s, g, gi) => s + g.branches.reduce((t, b, bi) => t + branchScore(a, gi, bi, b), 0), 0);

/** الإجابة النموذجية كاملة (للمعلم وللفحص) */
export function solutionVal(p: Part): Val {
  switch (p.t) {
    case "one":
    case "many":
    case "pts":
      return p.ans;
    case "num":
    case "expr":
      return p.ans;
    case "sci":
      return p.tex.replace(/\\times/g, "*").replace(/[{}]/g, "");
    case "between":
      return String((p.lo + p.hi) / 2);
  }
}

export function load<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
}
