import { keys, keyById, type Key } from "./keys";
import { allParts, questions, SEP } from "./exam";

type Env = Record<string, number>;

export function clean(raw: string, numeric: boolean): string {
  let s = raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[−–—]/g, "-")
    .replace(/[×·⋅]/g, "*")
    .replace(/÷/g, "/")
    .replace(/٫/g, ".")
    .replace(/\[/g, "(")
    .replace(/\]/g, ")")
    .replace(/[\s\u200e\u200f]/g, "");
  if (s.includes("=")) s = s.slice(s.lastIndexOf("=") + 1);
  if (numeric) {
    s = s.replace(/cm|km|°|ليرة|ليره|s$/gi, "");
    s = s.replace(/(?<=[\d)])x(?=[\d(])/gi, "*");
  }
  return s;
}

type Tok = { t: "num"; v: number } | { t: "id"; v: string } | { t: "op"; v: string };
function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/[\d.]/.test(ch)) {
      let j = i;
      while (j < s.length && /[\d.]/.test(s[j])) j++;
      const v = Number(s.slice(i, j));
      if (Number.isNaN(v)) throw new Error("num");
      out.push({ t: "num", v });
      i = j;
    } else if (/[a-zA-Z]/.test(ch)) {
      out.push({ t: "id", v: ch.toLowerCase() });
      i++;
    } else if ("+-*/^()√".includes(ch)) {
      out.push({ t: "op", v: ch });
      i++;
    } else throw new Error("char");
  }
  return out;
}

export function evaluate(raw: string, env: Env, numeric = false): number {
  const toks = tokenize(clean(raw, numeric));
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === "op" && (peek() as { v: string }).v === v;
  function atom(): number {
    const t = toks[p++];
    if (!t) throw new Error("eof");
    if (t.t === "num") return t.v;
    if (t.t === "id") {
      if (!(t.v in env)) throw new Error("var");
      return env[t.v];
    }
    if (t.v === "(") {
      const v = expr();
      if (!isOp(")")) throw new Error("paren");
      p++;
      return v;
    }
    if (t.v === "√") return Math.sqrt(atom());
    throw new Error("atom");
  }
  function power(): number {
    const b = atom();
    if (isOp("^")) {
      p++;
      let neg = false;
      if (isOp("-")) {
        neg = true;
        p++;
      }
      const e = atom();
      return Math.pow(b, neg ? -e : e);
    }
    return b;
  }
  const startsAtom = () => {
    const t = peek();
    return !!t && (t.t === "num" || t.t === "id" || (t.t === "op" && (t.v === "(" || t.v === "√")));
  };
  function run(): number {
    let neg = false;
    while (isOp("-") || isOp("+")) {
      if (isOp("-")) neg = !neg;
      p++;
    }
    let v = power();
    while (startsAtom()) v *= power();
    return neg ? -v : v;
  }
  function term(): number {
    let v = run();
    while (isOp("*") || isOp("/")) {
      const o = (toks[p++] as { v: string }).v;
      const r = run();
      v = o === "*" ? v * r : v / r;
    }
    return v;
  }
  function expr(): number {
    let v = term();
    while (isOp("+") || isOp("-")) {
      const o = (toks[p++] as { v: string }).v;
      const r = term();
      v = o === "+" ? v + r : v - r;
    }
    return v;
  }
  const v = expr();
  if (p < toks.length) throw new Error("trailing");
  return v;
}

const safe = (raw: string, env: Env, numeric: boolean): number => {
  try {
    return evaluate(raw, env, numeric);
  } catch {
    return NaN;
  }
};
const close = (a: number, b: number, tol = 1e-7) => Number.isFinite(a) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

function formOk(form: string | undefined, raw: string): boolean {
  if (!form) return true;
  const s = clean(raw, true);
  if (form === "reduced") {
    const t = s.replace(/[()]/g, "");
    if (/^-?\d+$/.test(t)) return true;
    const m = /^-?(\d+)\/(\d+)$/.exec(t);
    return !!m && Number(m[2]) > 1 && gcd(Number(m[1]), Number(m[2])) === 1;
  }
  if (form === "std") {
    const m = /^(-?\d+(?:\.\d+)?)\*10\^\(?(-?\d+)\)?$/.exec(s);
    if (!m) return false;
    const a = Math.abs(Number(m[1]));
    return a >= 1 && a < 10;
  }
  if (form === "sqrt") {
    if (!s.includes("√")) return false;
    const rs = [...s.matchAll(/√\(?(\d+)\)?/g)].map((x) => Number(x[1]));
    return rs.every((n) => {
      for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false;
      return true;
    });
  }
  return true;
}

function varsOf(s: string): string[] {
  return [...new Set((clean(s, false).match(/[a-zA-Z]/g) ?? []).map((c) => c.toLowerCase()))];
}
function termsCount(s: string): number {
  let depth = 0;
  let n = 1;
  for (let i = 1; i < s.length; i++) {
    const ch = s[i];
    if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if ((ch === "+" || ch === "-") && depth === 0 && !"+-*/^(√".includes(s[i - 1])) n++;
  }
  return n;
}

export const nz = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[−–—]/g, "-")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/\s+/g, "");

/** يعيد علامة الفرع الآلية، وعلامة كل معيار عند البراهين. */
export function gradePart(k: Key, answer: string): number {
  const a = (answer ?? "").trim();
  if (!a) return 0;
  const sp = k.spec;
  if (sp.t === "c") return Number.parseInt(a) === sp.i ? k.marks : 0;
  if (sp.t === "n") {
    const v = safe(a, {}, true);
    if (!close(v, sp.v)) return 0;
    if (formOk(sp.form, a)) return k.marks;
    return Math.max(0, k.marks - 1);
  }
  if (sp.t === "e") {
    const names = [...new Set([...varsOf(sp.e), ...varsOf(a)])];
    const samples = [-3, -1.5, 0.5, 2, 4, 7];
    for (let j = 0; j < samples.length; j++) {
      const env: Env = {};
      names.forEach((n, idx) => (env[n] = samples[(j + idx * 2) % samples.length] + idx * 0.25));
      const want = evaluate(sp.e, env);
      const got = safe(a, env, false);
      if (!close(got, want, 1e-6)) return 0;
    }
    const s = clean(a, false);
    const simple = !/[()]/.test(s) && (sp.maxTerms === undefined || termsCount(s) <= sp.maxTerms);
    return simple ? k.marks : Math.max(0, k.marks - 1);
  }
  const text = nz(a.split(SEP).join(" "));
  if (text.length < 6) return 0;
  return k.crit.reduce((sum, c) => (c.re && new RegExp(c.re).test(text) ? sum + c.m : sum), 0);
}

/** تفاصيل علامات المعايير (للعرض في منطقة المعلم). */
export function critHits(k: Key, answer: string): boolean[] {
  const a = (answer ?? "").trim();
  if (k.spec.t !== "p") {
    const sc = gradePart(k, a);
    if (k.crit.length === 1) return [sc === k.marks];
    return [sc >= k.marks - 1 && sc > 0, sc === k.marks];
  }
  const text = nz(a.split(SEP).join(" "));
  return k.crit.map((c) => !!c.re && text.length >= 6 && new RegExp(c.re).test(text));
}

export function gradeAll(answers: Record<string, string>) {
  const scores: Record<string, number> = {};
  for (const k of keys) scores[k.id] = gradePart(k, answers[k.id] ?? "");
  return { scores, ...totals(scores) };
}
export function totals(scores: Record<string, number>) {
  let geo = 0;
  let alg = 0;
  for (const q of questions) {
    for (const p of q.parts) {
      if (q.section === 0) geo += scores[p.id] ?? 0;
      else alg += scores[p.id] ?? 0;
    }
  }
  return { geo, alg, total: geo + alg };
}
export function validAnswers(a: unknown): a is Record<string, string> {
  if (!a || typeof a !== "object") return false;
  const o = a as Record<string, unknown>;
  return allParts.every(({ p }) => o[p.id] === undefined || (typeof o[p.id] === "string" && (o[p.id] as string).length <= 2500));
}
export { keyById };
