import type { Branch } from "../data/exam";

export function normalize(s: string): string {
  return (s || "")
    .toLowerCase()
    .trim()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/\s+/g, " ")
    .replace(/[.!?;:,]+$/g, "")
    .trim();
}

export function normalizeStrict(s: string): string {
  return normalize(s).replace(/[-_]/g, " ").replace(/\s+/g, " ").trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export interface ScoreResult {
  score: number;
  max: number;
  status: "correct" | "partial" | "wrong" | "unanswered";
}

export function scoreBranch(branch: Branch, rawAnswer: string | string[] | undefined): ScoreResult {
  const max = branch.marks;
  if (rawAnswer === undefined || rawAnswer === null) return { score: 0, max, status: "unanswered" };
  if (Array.isArray(rawAnswer)) {
    // ordering
    if (rawAnswer.length === 0) return { score: 0, max, status: "unanswered" };
    const correct = (branch.correctOrder || []).map((w) => normalize(w));
    const given = rawAnswer.map((w) => normalize(w));
    if (given.length !== correct.length) {
      // partial if most words present
      const setC = new Set(correct);
      const hits = given.filter((w) => setC.has(w)).length;
      if (hits >= correct.length - 1 && hits > 0) return { score: 1, max, status: "partial" };
      return { score: 0, max, status: "wrong" };
    }
    let exact = true;
    for (let i = 0; i < correct.length; i++) if (correct[i] !== given[i]) { exact = false; break; }
    if (exact) return { score: max, max, status: "correct" };
    // count correct positions
    let pos = 0;
    for (let i = 0; i < correct.length; i++) if (correct[i] === given[i]) pos++;
    const ratio = pos / correct.length;
    if (ratio >= 0.7) return { score: 1, max, status: "partial" };
    // one swap away?
    const joinedG = given.join(" ");
    const joinedC = correct.join(" ");
    if (levenshtein(joinedG, joinedC) <= 4) return { score: 1, max, status: "partial" };
    return { score: 0, max, status: "wrong" };
  }
  const ans = (rawAnswer as string).trim();
  if (ans === "") return { score: 0, max, status: "unanswered" };

  const normAns = normalizeStrict(ans);
  const acceptedNorm = branch.accepted.map((a) => normalizeStrict(a));

  if (acceptedNorm.includes(normAns)) return { score: max, max, status: "correct" };

  // TF / MCQ exact (no partial)
  if (branch.type === "tf" || branch.type === "mcq" || branch.type === "matching") {
    // also try plain normalize for mcq with punctuation
    const plain = normalize(ans);
    const accPlain = branch.accepted.map((a) => normalize(a));
    if (accPlain.includes(plain)) return { score: max, max, status: "correct" };
    return { score: 0, max, status: "wrong" };
  }

  // short / vocab: allow small typo partial + keyword partial
  // check edit distance to accepted
  for (const acc of acceptedNorm) {
    const d = levenshtein(normAns, acc);
    if (d === 1 || d === 2) {
      // only grant partial if length reasonable (avoid short words false partial)
      if (acc.length >= 5) return { score: 1, max, status: "partial" };
      if (d === 1 && acc.length >= 4) return { score: 1, max, status: "partial" };
    }
  }
  // keyword partial for short answers
  if (branch.keywords && branch.keywords.length > 0) {
    const low = normAns;
    const hits = branch.keywords.filter((k) => low.includes(normalizeStrict(k))).length;
    if (hits === branch.keywords.length) return { score: max, max, status: "correct" };
    if (hits > 0) return { score: 1, max, status: "partial" };
  }
  // for short: if answer contains accepted as substring (e.g. extra words) give partial? check
  for (const acc of acceptedNorm) {
    if (normAns.includes(acc) || acc.includes(normAns)) {
      if (branch.type === "short") return { score: 1, max, status: "partial" };
    }
  }
  return { score: 0, max, status: "wrong" };
}

export function isAnswered(v: string | string[] | undefined): boolean {
  if (v === undefined || v === null) return false;
  if (Array.isArray(v)) return v.length > 0;
  return v.trim() !== "";
}
