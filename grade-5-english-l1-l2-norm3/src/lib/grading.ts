import { QUESTIONS } from "../data/testC";
import type {
  Answers, Question, QuestionResult, Sub, SubResult, TestResult, TextSub,
} from "./types";

/* ── Normalisation ──────────────────────────────────────────────── */

export function norm(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B`]/g, "'") // unify apostrophes
    .replace(/[?.!,;:()"\u201C\u201D\u2014\u2013_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const noApos = (s: string) => s.replace(/'/g, "");

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 3; // early exit — we only care about ≤ 2
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[n];
}

/* ── Display helpers ────────────────────────────────────────────── */

export function displayGiven(sub: Sub, value: unknown): string {
  if (value === null || value === undefined) return "Not answered";
  switch (sub.kind) {
    case "text": {
      const s = String(value).trim();
      return s === "" ? "Not answered" : s;
    }
    case "mcq": {
      const i = Number(value);
      return Number.isInteger(i) && sub.choices[i] !== undefined ? sub.choices[i] : "Not answered";
    }
    case "tf":
      return value === "true" ? "True" : value === "false" ? "False" : "Not answered";
    case "select": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return arr.length ? arr.join(", ") : "No words selected";
    }
  }
}

export function displayModel(sub: Sub): string {
  switch (sub.kind) {
    case "text":
      return sub.accepted[0];
    case "mcq":
      return sub.choices[sub.answer];
    case "tf":
      return sub.answer ? "True" : "False";
    case "select":
      return sub.options.filter((o) => o.silent).map((o) => o.word).join(", ");
  }
}

/* ── Scoring a single sub-question ──────────────────────────────── */

function gradeText(sub: TextSub, raw: string | null): { awarded: number; note?: string } {
  const answer = raw === null ? "" : String(raw).trim();
  if (answer === "") return { awarded: 0 };

  const a = norm(answer);
  const aNo = sub.punctuationSensitive ? a : noApos(a);
  const acceptedNorm = sub.accepted.map(norm);
  const acceptedComparable = sub.punctuationSensitive ? acceptedNorm : acceptedNorm.map(noApos);

  // Apostrophes are ignored generally, but remain essential on possessive-grammar items.
  if (acceptedComparable.includes(aNo)) return { awarded: sub.points };

  // 2) partial-credit fragment rules (fragments must appear as contiguous text,
  //    so word order inside a fragment is respected)
  if (sub.partial) {
    const sorted = [...sub.partial].sort((x, y) => y.points - x.points);
    for (const rule of sorted) {
      const matches = rule.contains.every((frag) => {
        const normalized = norm(frag);
        return sub.punctuationSensitive ? a.includes(normalized) : aNo.includes(noApos(normalized));
      });
      if (matches) {
        return { awarded: Math.min(rule.points, sub.points - 1) >= 1 ? rule.points : 1, note: rule.note };
      }
    }
  }

  // 3) spelling tolerance for short answers
  if (sub.fuzzy && a.split(" ").length <= 3) {
    let best = Infinity;
    for (const acc of acceptedNorm) {
      if (acc[0] !== a[0]) continue; // first letter must match
      best = Math.min(best, levenshtein(a, acc));
    }
    if (best <= 1) return { awarded: Math.max(1, sub.points - 1), note: "Correct with a minor spelling error." };
    if (best <= 2) return { awarded: Math.max(1, Math.floor(sub.points / 2)), note: "Close answer with a spelling error." };
  }

  return { awarded: 0 };
}

export function gradeSub(sub: Sub, value: unknown): { awarded: number; note?: string } {
  switch (sub.kind) {
    case "text":
      return gradeText(sub, value === null || value === undefined ? null : String(value));
    case "mcq": {
      if (value === null || value === undefined) return { awarded: 0 };
      return Number(value) === sub.answer ? { awarded: sub.points } : { awarded: 0 };
    }
    case "tf": {
      if (value !== "true" && value !== "false") return { awarded: 0 };
      return (value === "true") === sub.answer ? { awarded: sub.points } : { awarded: 0 };
    }
    case "select": {
      // never interacted with → no credit (otherwise the untouched words
      // would silently score points)
      if (!Array.isArray(value)) return { awarded: 0 };
      const chosen = new Set(value as string[]);
      const correct = sub.options.filter((o) => chosen.has(o.word) === o.silent).length;
      const awarded = correct * sub.perOption;
      return {
        awarded,
        note: correct === sub.options.length ? undefined : `You classified ${correct} of ${sub.options.length} words correctly.`,
      };
    }
  }
}

export function isSubAnswered(sub: Sub, value: unknown): boolean {
  switch (sub.kind) {
    case "text":
      return typeof value === "string" && value.trim() !== "";
    case "mcq":
    case "tf":
      return value !== null && value !== undefined;
    case "select":
      return Array.isArray(value);
  }
}

/* ── Whole-test grading ─────────────────────────────────────────── */

export function gradeTest(answers: Answers): TestResult {
  const counts = { full: 0, partial: 0, wrong: 0, empty: 0 };
  let total = 0;

  const questions: QuestionResult[] = QUESTIONS.map((q: Question) => {
    let awarded = 0;
    const subs: SubResult[] = q.subs.map((sub) => {
      const value = answers[sub.id] ?? null;
      const answered = isSubAnswered(sub, value);
      const { awarded: pts, note } = gradeSub(sub, value);
      awarded += pts;

      let status: SubResult["status"];
      if (!answered) status = "empty";
      else if (pts >= sub.points) status = "full";
      else if (pts > 0) status = "partial";
      else status = "wrong";
      counts[status]++;

      return {
        id: sub.id,
        label: sub.label,
        points: sub.points,
        awarded: pts,
        status,
        given: displayGiven(sub, value),
        model: displayModel(sub),
        note,
        explanation: sub.explanation,
      };
    });

    total += awarded;
    return {
      id: q.id, number: q.number, titleAr: q.titleAr, titleEn: q.titleEn,
      points: q.points, awarded, subs,
    };
  });

  const max = QUESTIONS.reduce((s, q) => s + q.points, 0);
  return {
    total,
    percent: Math.round((total / max) * 100),
    counts,
    questions,
  };
}

/* ── Navigator status (no correctness revealed) ─────────────────── */

export type QCompletion = "none" | "some" | "all";

export function questionCompletion(q: Question, answers: Answers): QCompletion {
  let answered = 0;
  for (const sub of q.subs) if (isSubAnswered(sub, answers[sub.id] ?? null)) answered++;
  if (answered === 0) return "none";
  if (answered === q.subs.length) return "all";
  return "some";
}
