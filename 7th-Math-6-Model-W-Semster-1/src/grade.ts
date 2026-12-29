import { getModelItems, type FlattenedBranch } from "./data";
import type { ModelId } from "./themes";
import type { Attempt } from "./types";

export const blankAttempt = (modelId: ModelId): Attempt => ({
  id: `${modelId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  modelId,
  name: "",
  work: getModelItems(modelId).map(() => ({ fields: [] })),
  points: {},
});

export const norm = (s = "") =>
  s
    .replace(/(\d+)\s+\(?(\d+)\)?\/\(?(\d+)\)?/g, "($1+$2/$3)")
    .replace(/(\d+)\s+\((\d+)\)\/\((\d+)\)/g, "($1+$2/$3)")
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/[أإآ]/g, "ا")
    .replace(/[ً-ْ]/g, "")
    .replace(/،/g, ",")
    .toLowerCase();

export function calcExpr(t: string, vars: Record<string, number> = {}): number {
  let s = norm(t)
    .replace(/(\d|\)|x|y)(?=x|y|\()/g, "$1*")
    .replace(/([)xy])(?=\d)/g, "$1*");
  let p = 0;

  function atom(): number {
    const c = s[p];
    if (c === "-" || c === "+") {
      p++;
      return (c === "-" ? -1 : 1) * atom();
    }
    let v: number;
    if (c === "(" || c === "√" || c === "∛") {
      p++;
      if (c !== "(" && s[p++] !== "(") return NaN;
      v = expr();
      if (s[p++] !== ")") return NaN;
      if (c === "√") v = Math.sqrt(v);
      if (c === "∛") v = Math.cbrt(v);
    } else if (c === "x" || c === "y") {
      p++;
      v = vars[c] ?? 0;
    } else {
      const m = s.slice(p).match(/^(?:\d+\.?\d*|\.\d+)/);
      if (!m) return NaN;
      p += m[0].length;
      v = Number(m[0]);
    }
    if (s[p] === "^") {
      p++;
      v = v ** atom();
    }
    if (s[p] === "%") {
      p++;
      v /= 100;
    }
    return v;
  }

  function prod() {
    let n = atom();
    while (s[p] === "*" || s[p] === "/") {
      const op = s[p++];
      const v = atom();
      n = op === "*" ? n * v : n / v;
    }
    return n;
  }

  function expr() {
    let n = prod();
    while (s[p] === "+" || s[p] === "-") {
      const op = s[p++];
      n += (op === "+" ? 1 : -1) * prod();
    }
    return n;
  }

  if (!s || s.length > 300) return NaN;
  const v = expr();
  return p === s.length ? v : NaN;
}

const close = (a: number, b: number) =>
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-6;

export function isAnswered(a: Attempt, item: FlattenedBranch, i: number): boolean {
  const w = a.work[i] || { fields: [] };
  if (item.kind === "mcq") return w.choice != null;
  if (item.kind === "coords") {
    const keys = Object.keys(item.coordTarget || {});
    const hasPoints = keys.some((k) => Boolean(a.points[k]));
    return Boolean(w.fields[w.fields.length - 1]?.trim()) || hasPoints;
  }
  return w.fields.some((f) => Boolean(f?.trim()));
}

export function gradeItem(
  a: Attempt,
  item: FlattenedBranch,
  i: number,
): { steps: number; final: number; score: number; used: boolean } {
  const w = a.work[i] || { fields: [] };
  const m = item.m;
  const n = item.stepsWeight;
  const used = isAnswered(a, item, i);

  if (item.kind === "mcq") {
    const ok = w.choice === item.correctIndex;
    const score = a.adjust?.[i] ?? (ok ? m : 0);
    return { steps: 0, final: ok ? m : 0, score, used };
  }

  const rawLast = w.fields[item.stages.length - 1] || "";
  const val = norm(rawLast).replace(/cm²|cm2|cm|ليرة|وحدةمربعة|g|°/g, "");
  const work = norm(w.fields.slice(0, -1).join(";"));
  const ansNorm = norm(item.answer).replace(/cm²|cm2|cm|ليرة|وحدةمربعة|g|°/g, "");

  // Step credit evaluation
  let steps = 0;
  if (item.kind === "coords" && item.coordTarget) {
    const entries = Object.entries(item.coordTarget);
    const matched = entries.filter(
      ([k, [tx, ty]]) =>
        a.points[k] && a.points[k][0] === tx && a.points[k][1] === ty,
    ).length;
    steps = Math.round((matched / entries.length) * n);
    if (steps === 0 && item.stepPatterns?.some((p) => new RegExp(p).test(work))) {
      steps = Math.min(n, Math.round(n * 0.5));
    }
  } else if (n > 0) {
    const allWork = work || val;
    if (
      item.stepPatterns &&
      item.stepPatterns.some((pat) => new RegExp(pat).test(allWork)) &&
      !/(ليست|ليس|غيرمت|لاتت)/.test(allWork)
    ) {
      steps = n;
    } else if (
      (item.kind === "calc" || item.kind === "equation" || item.kind === "algebra") &&
      work
        .split(/[;=]/)
        .some(
          (t) =>
            t.length > 2 &&
            /[+*/-]/.test(t) &&
            Number.isFinite(calcExpr(t, item.evalVars?.[0])) &&
            close(
              calcExpr(t, item.evalVars?.[0]),
              calcExpr(ansNorm.replace(/^[xy]=/, ""), item.evalVars?.[0]),
            ),
        )
    ) {
      steps = n;
    }
  }

  // Final answer evaluation
  let correct = false;
  if (val) {
    if (item.kind === "fill-interval" && item.intervalBounds) {
      const v = calcExpr(val);
      const [lo, hi] = item.intervalBounds;
      correct = Number.isFinite(v) && v > lo && v < hi;
    } else if (item.kind === "fill-expr" || item.kind === "algebra") {
      const varSets = item.evalVars || [{ x: 2 }, { x: 5 }];
      const cleanVal = val.replace(/^[ab]=/, "");
      const cleanAns = ansNorm.replace(/^[ab]=/, "");
      const promptNorm = norm(item.text.split("|")[1] || "");
      correct =
        cleanVal !== promptNorm &&
        varSets.every((vs) =>
          close(calcExpr(cleanVal, vs), calcExpr(cleanAns, vs)),
        );
    } else if (item.kind === "equation") {
      const numVal = val.replace(/^[xy]=/, "");
      const numAns = ansNorm.replace(/^[xy]=/, "");
      correct = close(calcExpr(numVal), calcExpr(numAns));
    } else if (item.kind === "fill-sci") {
      const v1 = calcExpr(val);
      const v2 = calcExpr(ansNorm);
      correct =
        close(v1, v2) &&
        (/\^/.test(val) || /10/.test(val));
    } else if (item.kind === "coords") {
      const cleaned = val.replace(/^[di]/, "");
      const targetClean = ansNorm.replace(/^[di]/, "");
      correct = cleaned === targetClean;
    } else if (item.kind === "geometry") {
      const candidates = [ansNorm, ...(item.altAnswers || []).map(norm)].map((c) =>
        c.replace(/°|cm²|cm/g, ""),
      );
      if (candidates.some((c) => c && (val === c || val.includes(c)))) {
        correct = true;
      } else {
        const nv = calcExpr(val);
        const na = calcExpr(ansNorm);
        if (Number.isFinite(nv) && Number.isFinite(na) && close(nv, na)) {
          correct = true;
        }
      }
    } else {
      // calc, fill-number
      const nv = calcExpr(val);
      const na = calcExpr(ansNorm);
      if (Number.isFinite(nv) && Number.isFinite(na)) {
        correct = close(nv, na);
      } else if (item.altAnswers?.some((alt) => norm(alt) === val)) {
        correct = true;
      }
      // Also allow comma-separated multi-number answers like "60 , 38"
      if (!correct && item.altAnswers?.some((alt) => norm(alt) === val)) {
        correct = true;
      }
    }
  }

  // Fallback check against altAnswers
  if (!correct && val && item.altAnswers) {
    const strippedAlts = item.altAnswers.map((x) =>
      norm(x).replace(/cm²|cm2|cm|ليرة|وحدةمربعة|g|°/g, ""),
    );
    if (strippedAlts.some((alt) => alt === val)) {
      correct = true;
    }
  }

  // Give partial/full steps if final is completely correct and steps were entered
  if (correct && n > 0 && steps === 0 && work.trim().length >= 3) {
    steps = Math.max(steps, Math.round(n * 0.5));
  }

  const final = correct ? m - n : 0;
  const score = a.adjust?.[i] ?? steps + final;
  return { steps, final, score, used };
}
