/* Text helpers + grading primitives. Everything runs locally in the browser. */

export const norm = (s: string): string =>
  (s || "")
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\bdont\b/g, "don't")
    .replace(/\bdoesnt\b/g, "doesn't")
    .replace(/\bhasnt\b/g, "hasn't")
    .replace(/\bhavent\b/g, "haven't")
    .replace(/[.!?,;:"()]/g, " ")
    .replace(/[-–—]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** remove a leading article / "to" / "my" (used for vocabulary answers) */
export const stripLead = (n: string): string => n.replace(/^(a|an|the|to|my)\s+/, "").trim();

export function lev(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[m][n];
}

export const isBlank = (r: string | undefined): boolean => !r || r.trim() === "";

/* ───────── "have to / has to" rule grader (4 marks) ─────────
   1 mark  correct kind of rule (necessary vs. not necessary)
   1 mark  have / has (don't / doesn't) agrees with the subject
   1 mark  the rule is about the situation (key idea present)
   1 mark  a complete sentence: a base verb follows "to"            */
const PLURAL_SUBJ = new Set(["i", "we", "you", "they", "pupils", "students", "children", "girls", "boys", "kids", "people", "everyone's"]);

export function gradeRule(
  resp: string,
  spec: { polarity: "pos" | "neg"; content: RegExp },
): number {
  const n = norm(resp);
  if (!n) return 0;
  const negRe = /\b(don't|do not|doesn't|does not) (have|has) to\b/;
  const hasNeg = /\b(don't|do not|doesn't|does not) have to\b/.test(n);
  const withoutNeg = n.replace(/\b(don't|do not|doesn't|does not) have to\b/g, " ");
  const hasPos = /\b(have|has) to\b/.test(withoutNeg) && !negRe.test(n);
  let score = 0;

  // 1 — polarity
  if (spec.polarity === "pos" ? hasPos && !hasNeg : hasNeg) score += 1;

  // 2 — agreement between subject and auxiliary
  const words = n.split(" ");
  let agree = false;
  for (let i = 1; i < words.length - 1; i++) {
    if (!(words[i + 1] === "to" && (words[i] === "have" || words[i] === "has"))) continue;
    let s = i - 1;
    let neg = false;
    let negPlural = false;
    if (words[s] === "don't" || words[s] === "doesn't") {
      neg = true;
      negPlural = words[s] === "don't";
      s -= 1;
    } else if (words[s] === "not" && (words[s - 1] === "do" || words[s - 1] === "does")) {
      neg = true;
      negPlural = words[s - 1] === "do";
      s -= 2;
    }
    if (s < 0) continue;
    const subjPlural = isPlural(words[s]);
    const formPlural = neg ? negPlural && words[i] === "have" : words[i] === "have";
    const formSingular = neg ? !negPlural && words[i] === "have" : words[i] === "has";
    if ((formPlural && subjPlural) || (formSingular && !subjPlural)) agree = true;
  }
  if (agree) score += 1;

  // 3 — about the situation
  if (spec.content.test(n)) score += 1;

  // 4 — complete: a base verb after "to"
  const m = n.match(/\bto ([a-z']+)/);
  if (m) {
    const v = m[1];
    const okVerb = !(v.length >= 6 && v.endsWith("ing")) && !(v.length >= 5 && v.endsWith("ed")) && !(v.endsWith("s") && !v.endsWith("ss") && v.length > 3) && v !== "to";
    if (okVerb && words.length >= 4) score += 1;
  }
  return score;
}

function isPlural(w: string): boolean {
  if (!w) return false;
  if (PLURAL_SUBJ.has(w)) return true;
  if (["he", "she", "it"].includes(w)) return false;
  // regular plural nouns (pupils, students …) but not names such as "sara"
  return w.endsWith("s") && !["miss", "mrs", "charles", "james", "chris"].includes(w) && w.length > 3;
}

/** one-letter spelling slip (used for vocabulary / plurals) */
export function slipOf(n: string, expected: string[]): boolean {
  if (n.length < 5) return false;
  return expected.some((e) => {
    if (e.length < 5) return false;
    if (lev(n, e) !== 1) return false;
    if (!e.endsWith("s") && n.endsWith("s")) return false; // "childrens" is not a slip
    return true;
  });
}
