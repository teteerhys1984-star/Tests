/**
 * Exact rational arithmetic + expression evaluation.
 * Every answer in the exam is compared as an exact rational number,
 * never as a string.
 */

export interface Frac {
  n: number;
  d: number;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a;
}

/** Build a reduced fraction. Throws on non-finite values or a zero denominator. */
export function frac(n: number, d = 1): Frac {
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) {
    throw new Error("invalid fraction");
  }
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
}

export const fr = (n: number, d = 1): Frac => frac(n, d);

export function fracEq(a: Frac, b: Frac): boolean {
  return a.n === b.n && a.d === b.d;
}

export function addFrac(a: Frac, b: Frac): Frac {
  return frac(a.n * b.d + b.n * a.d, a.d * b.d);
}
export function subFrac(a: Frac, b: Frac): Frac {
  return frac(a.n * b.d - b.n * a.d, a.d * b.d);
}
export function mulFrac(a: Frac, b: Frac): Frac {
  return frac(a.n * b.n, a.d * b.d);
}
export function divFrac(a: Frac, b: Frac): Frac | null {
  if (b.n === 0) return null;
  return frac(a.n * b.d, a.d * b.n);
}

/** Reciprocal of a non-zero rational number; null for 0. */
export function reciprocal(a: Frac): Frac | null {
  if (a.n === 0) return null;
  return frac(a.d, a.n);
}

/** Integer power of a rational number. Negative exponent => reciprocal. */
export function powFrac(base: Frac, exp: number): Frac | null {
  if (!Number.isInteger(exp)) return null;
  const e = Math.abs(exp);
  let n = 1;
  let d = 1;
  for (let i = 0; i < e; i++) {
    n *= base.n;
    d *= base.d;
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) return null;
  }
  let res: Frac;
  try {
    res = frac(n, d);
  } catch {
    return null;
  }
  if (exp >= 0) return res;
  if (res.n === 0) return null;
  return frac(res.d, res.n);
}

const NUM_RE = /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/;

function decimalToFrac(s: string): Frac | null {
  const neg = s.startsWith("-");
  const body = s.replace(/^[+-]/, "");
  const dot = body.indexOf(".");
  if (dot < 0) {
    const v = parseInt(body, 10);
    if (!Number.isFinite(v)) return null;
    return frac(neg ? -v : v, 1);
  }
  const intPart = body.slice(0, dot) || "0";
  const fracPart = body.slice(dot + 1);
  const denom = Math.pow(10, fracPart.length);
  const numer = parseInt(intPart + fracPart, 10);
  if (!Number.isFinite(numer) || !Number.isFinite(denom)) return null;
  return frac(neg ? -numer : numer, denom);
}

/** Parse a plain rational literal: integer, decimal or fraction. */
export function parseRational(raw: string): Frac | null {
  if (typeof raw !== "string") return null;
  const s = raw.replace(/\u2212/g, "-").replace(/\s+/g, "");
  if (!s) return null;
  const m = s.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (m) {
    const n = decimalToFrac(m[1]);
    const d = decimalToFrac(m[2]);
    if (!n || !d || d.n === 0) return null;
    try {
      // (n.n / n.d) / (d.n / d.d)
      return frac(n.n * d.d, n.d * d.n);
    } catch {
      return null;
    }
  }
  if (!NUM_RE.test(s)) return null;
  return decimalToFrac(s);
}

function stripBraces(s: string): string {
  let out = s.replace(/[{}]/g, "");
  // remove one pair of redundant outer parentheses
  let guard = 0;
  while (guard++ < 8 && out.startsWith("(") && out.endsWith(")") && balanced(out.slice(1, -1))) {
    out = out.slice(1, -1).trim();
  }
  return out;
}

function balanced(s: string): boolean {
  let depth = 0;
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (depth < 0) return false;
  }
  return depth === 0;
}

/**
 * Parse a student answer. Accepts rationals, decimal literals and
 * integer powers such as `10^7` or `(-2)^3`.
 */
export function parseAnswer(raw: string): Frac | null {
  if (typeof raw !== "string") return null;
  const s = stripBraces(raw.replace(/\u2212/g, "-"));
  const direct = parseRational(s);
  if (direct) return direct;
  const p = s.match(/^([+-]?\d+)\^\s*([+-]?\d+)$/);
  if (p) {
    const base = decimalToFrac(p[1]);
    const exp = parseInt(p[2], 10);
    if (!base || !Number.isFinite(exp)) return null;
    return powFrac(base, exp);
  }
  const q = s.match(/^\(\s*([+-]?\d+(?:\.\d+)?)\s*\)\s*\^\s*([+-]?\d+)$/);
  if (q) {
    const base = decimalToFrac(q[1]);
    const exp = parseInt(q[2], 10);
    if (!base || !Number.isFinite(exp)) return null;
    return powFrac(base, exp);
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Expression evaluator (strict left-to-right maths, correct priority) */
/* ------------------------------------------------------------------ */

type Tok =
  | { t: "num"; v: Frac }
  | { t: "op"; v: string }
  | { t: "lp" }
  | { t: "rp" };

function tokenize(src: string): Tok[] | null {
  const s = src
    .replace(/\u2212/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\s+/g, "");
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const lit = s.slice(i, j);
      if (!NUM_RE.test(lit)) return null;
      const f = decimalToFrac(lit);
      if (!f) return null;
      out.push({ t: "num", v: f });
      i = j;
      continue;
    }
    if ("+-*/^".includes(c)) {
      out.push({ t: "op", v: c });
      i++;
      continue;
    }
    if (c === "(") {
      out.push({ t: "lp" });
      i++;
      continue;
    }
    if (c === ")") {
      out.push({ t: "rp" });
      i++;
      continue;
    }
    return null;
  }
  return out;
}

export function evalRationalExpr(src: string): Frac | null {
  const parsed = tokenize(src);
  if (!parsed || parsed.length === 0) return null;
  const toks: Tok[] = parsed;
  let pos = 0;

  const peek = (): Tok | undefined => toks[pos];

  function parseExpr(): Frac | null {
    let left = parseTerm();
    if (!left) return null;
    while (pos < toks.length && toks[pos].t === "op" && (toks[pos] as { v: string }).v in { "+": 1, "-": 1 }) {
      const op = (toks[pos] as { v: string }).v;
      pos++;
      const right = parseTerm();
      if (!right) return null;
      left = op === "+" ? addFrac(left, right) : subFrac(left, right);
    }
    return left;
  }

  function parseTerm(): Frac | null {
    let left = parseUnary();
    if (!left) return null;
    while (
      pos < toks.length &&
      toks[pos].t === "op" &&
      ((toks[pos] as { v: string }).v === "*" || (toks[pos] as { v: string }).v === "/")
    ) {
      const op = (toks[pos] as { v: string }).v;
      pos++;
      const right = parseUnary();
      if (!right) return null;
      if (op === "*") left = mulFrac(left, right);
      else {
        const q = divFrac(left, right);
        if (!q) return null;
        left = q;
      }
    }
    return left;
  }

  function parseUnary(): Frac | null {
    const t = peek();
    if (t && t.t === "op" && t.v === "-") {
      pos++;
      const v = parseUnary();
      if (!v) return null;
      return frac(-v.n, v.d);
    }
    if (t && t.t === "op" && t.v === "+") {
      pos++;
      return parseUnary();
    }
    return parsePower();
  }

  function parsePower(): Frac | null {
    const base = parsePrimary();
    if (!base) return null;
    const t = peek();
    if (t && t.t === "op" && t.v === "^") {
      pos++;
      const expTok = peek();
      // exponent must be an integer literal (possibly signed) or a parenthesised value
      let expVal: Frac | null = null;
      if (expTok && expTok.t === "num") {
        expVal = expTok.v;
        pos++;
      } else if (expTok && expTok.t === "lp") {
        expVal = parseUnary();
        if (!expVal) return null;
      } else if (expTok && expTok.t === "op" && expTok.v === "-") {
        pos++;
        const nt = peek();
        if (nt && nt.t === "num") {
          expVal = frac(-nt.v.n, nt.v.d);
          pos++;
        } else return null;
      } else {
        return null;
      }
      if (!expVal || expVal.d !== 1) return null;
      return powFrac(base, expVal.n);
    }
    return base;
  }

  function parsePrimary(): Frac | null {
    const t = peek();
    if (!t) return null;
    if (t.t === "num") {
      pos++;
      return t.v;
    }
    if (t.t === "lp") {
      pos++;
      const v = parseExpr();
      if (!v) return null;
      const close = peek();
      if (!close || close.t !== "rp") return null;
      pos++;
      return v;
    }
    return null;
  }

  const result = parseExpr();
  if (!result || pos !== toks.length) return null;
  return result;
}

/* ------------------------------------------------------------------ */
/* Square roots                                                        */
/* ------------------------------------------------------------------ */

export function extractSqrt(x: number): { c: number; r: number } {
  let c = 1;
  let m = Math.abs(Math.trunc(x));
  if (m === 0) return { c: 0, r: 0 };
  for (let p = 2; p * p <= m; p++) {
    while (m % (p * p) === 0) {
      c *= p;
      m /= p * p;
    }
  }
  return { c, r: m };
}

export interface SqrtForm {
  coef: Frac;
  rad: number;
}

/**
 * Simplify √(n/d) into coef·√rad.
 * Returns null when the radicand is negative (no real square root).
 */
export function simplifySqrt(f: Frac): SqrtForm | null {
  if (f.n < 0) return null;
  if (f.n === 0) return { coef: frac(0), rad: 0 };
  const product = f.n * f.d;
  const { c, r } = extractSqrt(product);
  return { coef: frac(c, f.d), rad: r };
}

/** Simplify √(integer) directly. */
export function simplifySqrtInt(x: number): SqrtForm | null {
  if (x < 0) return null;
  return simplifySqrt(frac(x, 1));
}

export function isPerfectSquare(x: number): boolean {
  if (x < 0) return false;
  const r = Math.round(Math.sqrt(x));
  return r * r === x;
}

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

/** Exact LaTeX for a rational number (used for the answer key). */
export function fracToTex(f: Frac): string {
  if (f.d === 1) return String(f.n);
  const sign = f.n < 0 ? "-" : "";
  return `${sign}\\frac{${Math.abs(f.n)}}{${f.d}}`;
}

export function fracToText(f: Frac): string {
  return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`;
}

/** Parse an answer key entry written as LaTeX-free text such as "1/12". */
export function keyFrac(s: string): Frac | null {
  return parseAnswer(s);
}

export function answersEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  const fa = a ? parseAnswer(a) : null;
  const fb = b ? parseAnswer(b) : null;
  if (!fa || !fb) return false;
  return fracEq(fa, fb);
}
