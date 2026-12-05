import type {
  Answers,
  AnswerValue,
  Branch,
  ExamResult,
  FracValue,
  Part,
  PartResult,
  PointValue,
  Question,
  QuestionResult,
} from "./types";

const EPS = 1e-6;

/** Normalize any user numeric input to Western digits / ASCII signs. */
export function normNum(raw: string): string {
  return raw
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0))
    .replace(/[٫]/g, ".")
    .replace(/[٬،,]/g, "")
    .replace(/[−–—﹣－]/g, "-")
    .replace(/\s+/g, "")
    .replace(/^\+/, "+");
}

export function parseNum(raw: string): number | null {
  const s = normNum(raw);
  if (!s) return null;
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
  const v = parseFloat(s);
  return Number.isFinite(v) ? v : null;
}

export function parseFrac(v: FracValue): number | null {
  const n = parseNum(v.n);
  const d = parseNum(v.d);
  if (n === null || d === null || Math.abs(d) < EPS) return null;
  return n / d;
}

/** Parse a linear expression ax+b accepting any equivalent ordering (5x+8, 8+5x, -6x+8...). */
export function parseLin(raw: string): { a: number; b: number } | null {
  const s = normNum(raw).toLowerCase().replace(/\*/g, "");
  if (!s) return null;
  let a = 0,
    b = 0,
    i = 0;
  const n = s.length;
  while (i < n) {
    let sign = 1;
    if (s[i] === "+") i++;
    else if (s[i] === "-") {
      sign = -1;
      i++;
    }
    let j = i;
    while (j < n && /[\d.]/.test(s[j])) j++;
    const numStr = s.slice(i, j);
    let coef: number | null = null;
    if (numStr) {
      if (!/^(\d+(\.\d*)?|\.\d+)$/.test(numStr)) return null;
      coef = parseFloat(numStr);
    }
    if (j < n && s[j] === "x") {
      a += sign * (coef === null ? 1 : coef);
      i = j + 1;
    } else {
      if (coef === null) return null;
      b += sign * coef;
      i = j;
    }
    if (i < n && s[i] !== "+" && s[i] !== "-") return null;
  }
  return { a, b };
}

export function isAnswered(part: Part, v: AnswerValue): boolean {
  if (v === null || v === undefined) return false;
  switch (part.kind) {
    case "mc":
      return typeof v === "number";
    case "tf":
      return typeof v === "boolean";
    case "num":
    case "lin":
      return typeof v === "string" && v.trim().length > 0;
    case "frac": {
      const f = v as FracValue;
      return !!(f.n && f.n.trim()) || !!(f.d && f.d.trim());
    }
    case "order":
      return Array.isArray(v) && v.length > 0;
    case "plot":
      return typeof v === "object" && v !== null && "x" in (v as object);
  }
}

const blank = (max: number): PartResult => ({ status: "blank", earned: 0, max });
const full = (max: number): PartResult => ({ status: "correct", earned: max, max });
const zero = (max: number): PartResult => ({ status: "wrong", earned: 0, max });

export function gradePart(part: Part, v: AnswerValue): PartResult {
  const max = part.marks;
  if (!isAnswered(part, v)) return blank(max);
  switch (part.kind) {
    case "mc":
      return v === part.correct ? full(max) : zero(max);
    case "tf":
      return v === part.correct ? full(max) : zero(max);
    case "num": {
      const p = parseNum(v as string);
      if (p === null) return zero(max);
      return Math.abs(p - part.expected) <= (part.tol ?? EPS) ? full(max) : zero(max);
    }
    case "frac": {
      const p = parseFrac(v as FracValue);
      if (p === null) return zero(max);
      return Math.abs(p - part.expected) <= EPS ? full(max) : zero(max);
    }
    case "lin": {
      const p = parseLin(v as string);
      if (!p) return zero(max);
      return Math.abs(p.a - part.a) <= EPS && Math.abs(p.b - part.b) <= EPS ? full(max) : zero(max);
    }
    case "order": {
      const arr = v as number[];
      const per = max / part.correctOrder.length;
      let hit = 0;
      part.correctOrder.forEach((idx, pos) => {
        if (arr[pos] === idx) hit++;
      });
      const earned = Math.round(per * hit * 100) / 100;
      if (hit === part.correctOrder.length) return full(max);
      if (hit === 0) return zero(max);
      return { status: "partial", earned, max };
    }
    case "plot": {
      const p = v as PointValue;
      const half = max / 2;
      const earned = (p.x === part.x ? half : 0) + (p.y === part.y ? half : 0);
      if (earned === max) return full(max);
      if (earned === 0) return zero(max);
      return { status: "partial", earned, max };
    }
  }
}

export function branchMarks(b: Branch): number {
  return b.parts.reduce((s, p) => s + p.marks, 0);
}
export function questionMarks(q: Question): number {
  return q.branches.reduce((s, b) => s + branchMarks(b), 0);
}
export function examTotal(qs: Question[]): number {
  return qs.reduce((s, q) => s + questionMarks(q), 0);
}

export function gradeExam(questions: Question[], answers: Answers): ExamResult {
  const counts = { correct: 0, partial: 0, wrong: 0, blank: 0 };
  const qres: ExamResult["questions"] = {};
  let score = 0,
    total = 0;
  for (const q of questions) {
    const branches: QuestionResult["branches"] = {};
    let qe = 0,
      qm = 0;
    for (const b of q.branches) {
      const parts: Record<string, PartResult> = {};
      let be = 0,
        bm = 0;
      for (const p of b.parts) {
        const r = gradePart(p, answers[p.id] ?? null);
        parts[p.id] = r;
        counts[r.status]++;
        be += r.earned;
        bm += r.max;
      }
      branches[b.id] = { earned: Math.round(be * 100) / 100, max: bm, parts };
      qe += be;
      qm += bm;
    }
    qres[q.n] = { earned: Math.round(qe * 100) / 100, max: qm, branches };
    score += qe;
    total += qm;
  }
  score = Math.round(score * 100) / 100;
  return {
    score,
    total,
    percent: total > 0 ? Math.round((score / total) * 1000) / 10 : 0,
    counts,
    questions: qres,
  };
}

export function answeredPartsInQuestion(q: Question, answers: Answers): { done: number; all: number } {
  let done = 0,
    all = 0;
  for (const b of q.branches)
    for (const p of b.parts) {
      all++;
      if (isAnswered(p, answers[p.id] ?? null)) done++;
    }
  return { done, all };
}

/** Plain-text linearization of a TeX string for the TXT report. */
export function texToPlain(tex: string): string {
  return tex
    .replace(/\\left|\\right/g, "")
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\parallel/g, "∥")
    .replace(/\\perp/g, "⊥")
    .replace(/\\neq/g, "≠")
    .replace(/\\le/g, "≤")
    .replace(/\\ge/g, "≥")
    .replace(/\\implies/g, "→")
    .replace(/\\widehat\{([^{}]*)\}/g, "∠$1")
    .replace(/\\angle/g, "∠")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\mathrm\{([^{}]*)\}/g, "$1")
    .replace(/\\mathbb\{N\}/g, "N")
    .replace(/\\mathbb\{Z\}/g, "Z")
    .replace(/\\mathbb\{Q\}/g, "Q")
    .replace(/\^\{?\\circ\}?/g, "°")
    .replace(/\^\{([^{}]*)\}/g, "^($1)")
    .replace(/\\ldots/g, "...")
    .replace(/\\qquad|\\quad|\\;|\\,|\\ /g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Split Arabic rich text into plain / math segments.
 * Handles nested LaTeX braces correctly: a math segment {{...}} ends only at a
 * double-close brace that sits at brace-depth zero (so \text{ cm} / \frac{3}{4}
 * followed by }} are not mis-split).
 */
export function splitRich(t: string): { m: boolean; t: string }[] {
  const out: { m: boolean; t: string }[] = [];
  let i = 0, buf = "";
  while (i < t.length) {
    if (t[i] === "{" && t[i + 1] === "{") {
      if (buf) { out.push({ m: false, t: buf }); buf = ""; }
      i += 2;
      const start = i;
      let depth = 0;
      while (i < t.length) {
        const c = t[i];
        if (c === "{") { depth++; i++; }
        else if (c === "}") {
          if (depth === 0 && t[i + 1] === "}") break;
          depth = Math.max(0, depth - 1); i++;
        } else i++;
      }
      out.push({ m: true, t: t.slice(start, i) });
      i += 2;
    } else { buf += t[i]; i++; }
  }
  if (buf) out.push({ m: false, t: buf });
  return out;
}

export function richToPlain(t: string): string {
  return splitRich(t).map((s) => (s.m ? texToPlain(s.t) : s.t)).join("");
}
