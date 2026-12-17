// محرك رياضي حتمي: تحليل صيغة الإدخال الخطية، التقييم بالكسور الدقيقة، التكافؤ، والتحويل إلى LaTeX.
export type Fr = { n: number; d: number };

const gcd = (a: number, b: number): number => {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
};
export const fr = (n: number, d = 1): Fr => {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
};
const add = (a: Fr, b: Fr) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a: Fr, b: Fr) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a: Fr, b: Fr) => fr(a.n * b.n, a.d * b.d);
const div = (a: Fr, b: Fr) => {
  if (b.n === 0) throw new Error("div0");
  return fr(a.n * b.d, a.d * b.n);
};
export const feq = (a: Fr, b: Fr) => a.n === b.n && a.d === b.d;

export function parseLit(s: string): Fr {
  const m = s.match(/^(\d*)\.?(\d*)$/);
  if (!m) throw new Error("lit");
  const frac = m[2] || "";
  return fr(parseInt((m[1] || "0") + frac, 10), Math.pow(10, frac.length));
}

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export function cleanInput(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/[−–—‐]/g, "-")
    .replace(/[×✕·∙⋅]/g, "*")
    .replace(/[÷:]/g, "/")
    .replace(/٫/g, ".")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/≠/g, "!=")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3");
}

function stripNoise(s: string): string {
  return s
    .replace(/(\d),(?=\d{3}(\D|$))/g, "$1")
    .replace(/°\s*[CcFf]?/g, "")
    .replace(/[\u0600-\u06FF]+/g, " ")
    .replace(/(^|[\d)\s])(cm|mm|km|kg|m|g|L|l|SYP)(\^\(?\d\)?)?(?![a-zA-Z])/g, "$1 ")
    .replace(/[\\$]/g, "");
}

type Tok = { t: "n" | "i" | "o" | "(" | ")"; v: string };
function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  const re = /\s+|\d+\.?\d*|\.\d+|[A-Za-z]|[-+*\/^%]|[(\[{]|[)\]}]|./g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const x = m[0];
    if (/^\s+$/.test(x)) continue;
    if (/^[\d.]/.test(x) && /\d/.test(x)) out.push({ t: "n", v: x });
    else if (/^[A-Za-z]$/.test(x)) out.push({ t: "i", v: x });
    else if (/^[-+*\/^%]$/.test(x)) out.push({ t: "o", v: x });
    else if (/^[(\[{]$/.test(x)) out.push({ t: "(", v: "(" });
    else if (/^[)\]}]$/.test(x)) out.push({ t: ")", v: ")" });
  }
  return out;
}

export function evalSide(raw: string, env: Record<string, Fr> = {}): Fr | null {
  try {
    const toks = tokenize(stripNoise(cleanInput(raw)).toLowerCase());
    if (!toks.length) return null;
    let p = 0;
    const peek = () => toks[p];
    const startsAtom = (t?: Tok) => !!t && (t.t === "n" || t.t === "i" || t.t === "(");
    const expr = (): Fr => {
      let v = term();
      while (peek() && peek().t === "o" && (peek().v === "+" || peek().v === "-")) {
        const o = toks[p++].v;
        const r = term();
        v = o === "+" ? add(v, r) : sub(v, r);
      }
      return v;
    };
    const term = (): Fr => {
      let v = unary();
      for (;;) {
        const t = peek();
        if (t && t.t === "o" && (t.v === "*" || t.v === "/")) {
          p++;
          const r = unary();
          v = t.v === "*" ? mul(v, r) : div(v, r);
        } else if (startsAtom(t)) {
          v = mul(v, unary());
        } else break;
      }
      return v;
    };
    const unary = (): Fr => {
      const t = peek();
      if (t && t.t === "o" && (t.v === "-" || t.v === "+")) {
        p++;
        const r = unary();
        return t.v === "-" ? fr(-r.n, r.d) : r;
      }
      return power();
    };
    const power = (): Fr => {
      let b = post();
      const t = peek();
      if (t && t.t === "o" && t.v === "^") {
        p++;
        const e = unary();
        if (e.d !== 1 || Math.abs(e.n) > 12) throw new Error("exp");
        let r = fr(1);
        for (let i = 0; i < Math.abs(e.n); i++) r = mul(r, b);
        b = e.n < 0 ? div(fr(1), r) : r;
      }
      return b;
    };
    const post = (): Fr => {
      let v = atom();
      while (peek() && peek().t === "o" && peek().v === "%") {
        p++;
        v = div(v, fr(100));
      }
      return v;
    };
    const atom = (): Fr => {
      const t = toks[p++];
      if (!t) throw new Error("eof");
      if (t.t === "n") return parseLit(t.v);
      if (t.t === "i") {
        const v = env[t.v];
        if (!v) throw new Error("free");
        return v;
      }
      if (t.t === "(") {
        const v = expr();
        if (peek() && peek().t === ")") p++;
        return v;
      }
      throw new Error("atom");
    };
    const v = expr();
    if (p < toks.length) throw new Error("trail");
    return v;
  } catch {
    return null;
  }
}

const REL = /(<=|>=|!=|=|<|>)/;
export function splitRel(raw: string): { sides: string[]; rels: string[] } {
  const parts = cleanInput(raw).split(REL);
  const sides: string[] = [];
  const rels: string[] = [];
  parts.forEach((x, i) => (i % 2 === 0 ? sides.push(x) : rels.push(x)));
  return { sides, rels };
}

export function sideValues(raw: string): Fr[] {
  return splitRel(raw)
    .sides.map((s) => evalSide(s))
    .filter((x): x is Fr => !!x);
}

export function parseFr(v: number | string): Fr {
  if (typeof v === "number") {
    if (Number.isInteger(v)) return fr(v);
    return evalSide(String(v))!;
  }
  return evalSide(v)!;
}

export function hasValue(raw: string, v: number | string): boolean {
  const t = parseFr(v);
  return sideValues(raw).some((x) => feq(x, t));
}

const SAMPLES = ["2", "-3", "5", "7/2", "-1/3", "11", "1/2", "-7"];
function envs(vars: string[]): Record<string, Fr>[] {
  return SAMPLES.map((_, k) => {
    const e: Record<string, Fr> = {};
    vars.forEach((v, i) => (e[v] = evalSide(SAMPLES[(k + i * 3) % SAMPLES.length])!));
    return e;
  });
}
export function varsOf(raw: string): string[] {
  const s = stripNoise(cleanInput(raw)).toLowerCase();
  return Array.from(new Set(s.match(/[a-z]/g) || []));
}

/** هل العبارة a تكافئ العبارة b (بعد التعويض بقيم عدة للمتغيرات)؟ */
export function equivExpr(a: string, b: string): boolean {
  const vars = Array.from(new Set([...varsOf(a), ...varsOf(b)]));
  for (const e of envs(vars)) {
    const x = evalSide(a, e);
    const y = evalSide(b, e);
    if (!x || !y || !feq(x, y)) return false;
  }
  return true;
}

/** هل المعادلة a مكافئة للمعادلة b (طرفاهما الفرق متناسب)؟ */
export function equivEq(a: string, b: string): boolean {
  const sa = splitRel(a);
  const sb = splitRel(b);
  if (sa.sides.length !== 2 || sb.sides.length !== 2 || sa.rels[0] !== "=" || sb.rels[0] !== "=") return false;
  const vars = Array.from(new Set([...varsOf(a), ...varsOf(b)]));
  let ratio: Fr | null = null;
  for (const e of envs(vars)) {
    const l1 = evalSide(sa.sides[0], e),
      r1 = evalSide(sa.sides[1], e),
      l2 = evalSide(sb.sides[0], e),
      r2 = evalSide(sb.sides[1], e);
    if (!l1 || !r1 || !l2 || !r2) return false;
    const f1 = sub(l1, r1),
      f2 = sub(l2, r2);
    if (f2.n === 0) {
      if (f1.n !== 0) return false;
      continue;
    }
    if (f1.n === 0) return false;
    const q = div(f1, f2);
    if (ratio && !feq(ratio, q)) return false;
    ratio = q;
  }
  return true;
}

export function squash(s: string): string {
  return cleanInput(s).replace(/\s+/g, "").toLowerCase();
}

/* ======================= LaTeX preview ======================= */
const UNIT_WORDS = new Set(["cm", "mm", "km", "kg", "m", "g", "L", "SYP"]);
type DTok = { t: string; v: string };
function dTokenize(s: string): DTok[] {
  const out: DTok[] = [];
  const re = /\s+|\d+\.?\d*|\.\d+|[A-Za-z]+|[\u0600-\u06FF][\u0600-\u06FF\s]*|<=|>=|!=|./g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const x = m[0];
    if (/^\s+$/.test(x)) continue;
    if (/^\d|^\.\d/.test(x)) out.push({ t: "n", v: x });
    else if (/^[A-Za-z]+$/.test(x)) {
      if (UNIT_WORDS.has(x)) out.push({ t: "u", v: x });
      else x.split("").forEach((c) => out.push({ t: "i", v: c }));
    } else if (/^[\u0600-\u06FF]/.test(x)) out.push({ t: "a", v: x.trim() });
    else out.push({ t: "o", v: x });
  }
  return out;
}

export function toTex(raw: string): string {
  const s = raw.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d))).replace(/[−–—]/g, "-");
  const toks = dTokenize(s);
  let p = 0;
  type At = { tex: string; inner?: string };
  const SYM: Record<string, string> = {
    "*": "\\times ",
    "×": "\\times ",
    "÷": "\\div ",
    ":": "\\div ",
    "<=": "\\le ",
    "≤": "\\le ",
    ">=": "\\ge ",
    "≥": "\\ge ",
    "!=": "\\ne ",
    "≠": "\\ne ",
    "°": "^{\\circ}",
    "%": "\\%",
    "π": "\\pi ",
    ",": ",\\,",
    "′": "'",
    "'": "'",
  };
  const group = (): At => {
    p++;
    const inner = seq(true);
    if (toks[p] && toks[p].v === ")") p++;
    return { tex: inner === "" ? "(\\,)" : `(${inner})`, inner: inner === "" ? "\\square" : inner };
  };
  const base = (): At | null => {
    const t = toks[p];
    if (!t) return null;
    let a: At;
    if (t.t === "n") {
      p++;
      a = { tex: t.v };
    } else if (t.t === "i") {
      p++;
      a = { tex: t.v };
    } else if (t.t === "u") {
      p++;
      a = { tex: `\\text{${t.v}}` };
    } else if (t.t === "o" && (t.v === "(" || t.v === "[" || t.v === "{")) {
      a = group();
    } else return null;
    if (toks[p] && toks[p].v === "^") {
      p++;
      let neg = "";
      if (toks[p] && toks[p].v === "-") {
        neg = "-";
        p++;
      }
      const e = base();
      const ex = e ? (e.inner !== undefined ? e.inner : e.tex) : "\\square";
      a = { tex: `${a.tex}^{${neg}${ex}}` };
    }
    return a;
  };
  const seq = (inGroup: boolean): string => {
    const parts: (At | string)[] = [];
    while (p < toks.length) {
      const t = toks[p];
      if (t.v === ")" || t.v === "]" || t.v === "}") {
        if (inGroup) break;
        p++;
        continue;
      }
      if (t.v === "/") {
        const prev = parts[parts.length - 1];
        const save = p;
        p++;
        const next = base();
        if (prev && typeof prev !== "string" && next) {
          parts.pop();
          const n1 = prev.inner !== undefined ? prev.inner : prev.tex;
          const d1 = next.inner !== undefined ? next.inner : next.tex;
          parts.push({ tex: `\\frac{${n1}}{${d1}}` });
        } else {
          p = save + 1;
          parts.push("\\div ");
        }
        continue;
      }
      const b = base();
      if (b) {
        parts.push(b);
        continue;
      }
      p++;
      if (t.t === "a") parts.push(`\\text{${t.v}}`);
      else if (t.v === "-") parts.push("-");
      else parts.push(SYM[t.v] ?? (/^[=+<>]$/.test(t.v) ? t.v : `\\text{${t.v}}`));
    }
    return parts.map((x) => (typeof x === "string" ? x : x.tex)).join(" ");
  };
  try {
    return seq(false);
  } catch {
    return "";
  }
}
