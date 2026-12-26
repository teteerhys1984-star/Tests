// Linear-text math → AST → (KaTeX LaTeX | exact value | equivalence | form checks)
export type Node =
  | { t: "num"; v: string }
  | { t: "var"; v: string }
  | { t: "text"; v: string }
  | { t: "empty" }
  | { t: "neg"; a: Node }
  | { t: "pos"; a: Node }
  | { t: "add" | "sub"; a: Node; b: Node }
  | { t: "mul"; a: Node; b: Node; ex: boolean }
  | { t: "div"; a: Node; b: Node; sym: boolean }
  | { t: "pow"; a: Node; b: Node }
  | { t: "sqrt"; a: Node }
  | { t: "par"; a: Node; br: boolean }
  | { t: "pct"; a: Node }
  | { t: "dots" }
  | { t: "list"; items: Node[] }
  | { t: "rel"; op: string; a: Node; b: Node };

const AR = "٠١٢٣٤٥٦٧٨٩";
export function normalize(s: string, evalMode: boolean): string {
  let r = s
    .replace(/[٠-٩]/g, (c) => String(AR.indexOf(c)))
    .replace(/[−–—‒]/g, "-")
    .replace(/[·⋅∗]/g, "*")
    .replace(/٫/g, ".")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/<=/g, "≤")
    .replace(/>=/g, "≥")
    .replace(/!=/g, "≠")
    .replace(/[$\\]/g, "");
  if (evalMode) r = r.replace(/(\d)[,،](?=\d)/g, "$1.").replace(/\s+/g, "");
  return r.trim();
}

type Tok = { k: string; v: string };
const RELS = ["=", "≠", "<", ">", "≤", "≥", "≈"];
function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const rest = s.slice(i);
    const m = rest.match(
      /^(?:\d{1,3}(?: \d{3})+(?!\d)(?:\.\d+(?: \d+)*)?|\d+(?:\.\d+(?: \d+)*)?|\.\d+)/,
    );
    if (m) {
      out.push({ k: "num", v: m[0] });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z]/.test(c)) {
      out.push({ k: "id", v: c });
      i++;
      continue;
    }
    if (c === "{") {
      const e = s.indexOf("}", i);
      if (e < 0) throw new Error("brace");
      out.push({ k: "text", v: s.slice(i + 1, e) });
      i = e + 1;
      continue;
    }
    if ("+-*/×÷^()[]√%…,،".includes(c) || RELS.includes(c)) {
      out.push({ k: c, v: c });
      i++;
      continue;
    }
    throw new Error("char " + c);
  }
  return out;
}

export function parse(src: string, evalMode = true): Node {
  const toks = tokenize(normalize(src, evalMode));
  let p = 0;
  const peek = () => toks[p]?.k;
  const next = () => toks[p++];
  const startsAtom = (k?: string) =>
    k === "num" || k === "id" || k === "text" || k === "(" || k === "[" || k === "√" || k === "…";
  function rel(): Node {
    let a: Node = RELS.includes(peek() || "") ? { t: "empty" } : expr();
    while (RELS.includes(peek() || "")) {
      const op = next().k;
      const b: Node =
        startsAtom(peek()) || peek() === "-" || peek() === "+" ? expr() : { t: "empty" };
      a = { t: "rel", op, a, b };
    }
    return a;
  }
  function expr(): Node {
    let a = term();
    while (peek() === "+" || peek() === "-") {
      const op = next().k;
      const b = term();
      a = { t: op === "+" ? "add" : "sub", a, b };
    }
    return a;
  }
  function term(): Node {
    let a = unary();
    for (;;) {
      const k = peek();
      if (k === "*" || k === "×") {
        next();
        a = { t: "mul", a, b: unary(), ex: true };
      } else if (k === "/" || k === "÷") {
        next();
        a = { t: "div", a, b: unary(), sym: k === "÷" };
      } else if (startsAtom(k)) {
        a = { t: "mul", a, b: power(), ex: false };
      } else break;
    }
    return a;
  }
  function unary(): Node {
    if (peek() === "-") {
      next();
      return { t: "neg", a: unary() };
    }
    if (peek() === "+") {
      next();
      return { t: "pos", a: unary() };
    }
    return power();
  }
  function power(): Node {
    const base = postfix();
    if (peek() === "^") {
      next();
      return { t: "pow", a: base, b: expo() };
    }
    return base;
  }
  function expo(): Node {
    if (peek() === "-") {
      next();
      return { t: "neg", a: expo() };
    }
    if (peek() === "+") {
      next();
      return expo();
    }
    return power();
  }
  function postfix(): Node {
    let a = atom();
    while (peek() === "%") {
      next();
      a = { t: "pct", a };
    }
    return a;
  }
  function atom(): Node {
    const tk = next();
    if (!tk) throw new Error("eof");
    if (tk.k === "num") return { t: "num", v: tk.v };
    if (tk.k === "id") return { t: "var", v: tk.v };
    if (tk.k === "text") return { t: "text", v: tk.v };
    if (tk.k === "…") return { t: "dots" };
    if (tk.k === "(" || tk.k === "[") {
      const a = expr();
      const close = next();
      if (!close || close.k !== (tk.k === "(" ? ")" : "]")) throw new Error("close");
      return { t: "par", a, br: tk.k === "[" };
    }
    if (tk.k === "√") {
      if (peek() === "(") {
        next();
        const a = expr();
        if (next()?.k !== ")") throw new Error("close");
        return { t: "sqrt", a };
      }
      if (peek() === "num" || peek() === "id") return { t: "sqrt", a: atom() };
      throw new Error("sqrt");
    }
    throw new Error("atom " + tk.k);
  }
  const first = rel();
  let r: Node = first;
  if (peek() === "," || peek() === "،") {
    const items = [first];
    while (peek() === "," || peek() === "،") {
      next();
      items.push(rel());
    }
    r = { t: "list", items };
  }
  if (p < toks.length) throw new Error("trailing");
  return r;
}

export function tryParse(s: string, evalMode = true): Node | null {
  try {
    if (!s || !s.trim()) return null;
    return parse(s, evalMode);
  } catch {
    return null;
  }
}

/* ------------------------------ LaTeX ------------------------------ */
const strip = (n: Node): Node => (n.t === "par" ? strip(n.a) : n);
const has = (n: Node, t: string): boolean => {
  if (n.t === t) return true;
  if ("a" in n && has(n.a, t)) return true;
  return "b" in n && (n as { b: Node }).b !== undefined && has((n as { b: Node }).b, t);
};
const REL_TEX: Record<string, string> = {
  "=": "=",
  "≠": "\\neq",
  "<": "<",
  ">": ">",
  "≤": "\\leq",
  "≥": "\\geq",
  "≈": "\\approx",
};
export function toTex(n: Node): string {
  switch (n.t) {
    case "num":
      return n.v.replace(/ /g, "\\,");
    case "var":
      return n.v;
    case "text":
      return `\\text{${n.v}}`;
    case "empty":
      return "";
    case "dots":
      return "\\ldots";
    case "list":
      return n.items.map(toTex).join(",\\;\\;");
    case "neg":
      return "-" + toTex(n.a);
    case "pos":
      return "+" + toTex(n.a);
    case "add":
      return toTex(n.a) + "+" + toTex(n.b);
    case "sub":
      return toTex(n.a) + "-" + toTex(n.b);
    case "mul": {
      const l = toTex(n.a);
      const r = toTex(n.b);
      if (n.ex) return `${l}\\times ${r}`;
      if (n.b.t === "text") return `${l}\\,${r}`;
      if (n.b.t === "num") return `${l}\\cdot ${r}`;
      return `${l}${r}`;
    }
    case "div":
      return n.sym
        ? `${toTex(n.a)}\\div ${toTex(n.b)}`
        : `\\dfrac{${toTex(strip(n.a))}}{${toTex(strip(n.b))}}`;
    case "pow":
      return `${toTex(n.a)}^{${toTex(strip(n.b))}}`;
    case "sqrt":
      return `\\sqrt{${toTex(strip(n.a))}}`;
    case "par": {
      const big = has(n.a, "div") || has(n.a, "sqrt");
      const [o, c] = n.br ? ["[", "]"] : ["(", ")"];
      return big ? `\\left${o}${toTex(n.a)}\\right${c}` : `${o}${toTex(n.a)}${c}`;
    }
    case "pct":
      return toTex(n.a) + "\\%";
    case "rel":
      return `${toTex(n.a)}\\;${REL_TEX[n.op]}\\;${toTex(n.b)}`;
  }
}

/* ------------------------- exact rational arithmetic ------------------------- */
export interface Q {
  n: bigint;
  d: bigint;
}
const babs = (x: bigint) => (x < 0n ? -x : x);
const gcd = (a: bigint, b: bigint): bigint => {
  a = babs(a);
  b = babs(b);
  while (b) [a, b] = [b, a % b];
  return a;
};
const q = (n: bigint, d: bigint = 1n): Q => {
  if (d === 0n) throw new Error("div0");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
};
const qadd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
const qmul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
const qinv = (a: Q) => q(a.d, a.n);
const qpow = (a: Q, e: number): Q => {
  if (e < 0) return qpow(qinv(a), -e);
  let r = q(1n);
  for (let i = 0; i < e; i++) r = qmul(r, a);
  return r;
};
const qzero = (a: Q) => a.n === 0n;
function numToQ(v: string): Q {
  const s = v.replace(/ /g, "");
  const [i, f = ""] = s.split(".");
  return q(BigInt((i || "0") + f), 10n ** BigInt(f.length));
}
function isqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = BigInt(Math.floor(Math.sqrt(Number(n))));
  while (x * x > n) x--;
  while ((x + 1n) * (x + 1n) <= n) x++;
  return x;
}

/* ------------------------------- polynomials ------------------------------- */
type Poly = Map<string, Q>; // key: "x2y1" sorted, "" = constant
class NotPoly extends Error {}
const pconst = (c: Q): Poly => (qzero(c) ? new Map() : new Map([["", c]]));
function padd(a: Poly, b: Poly): Poly {
  const r = new Map(a);
  for (const [k, v] of b) {
    const s = r.has(k) ? qadd(r.get(k)!, v) : v;
    if (qzero(s)) r.delete(k);
    else r.set(k, s);
  }
  return r;
}
const pscale = (a: Poly, c: Q): Poly => {
  const r: Poly = new Map();
  if (qzero(c)) return r;
  for (const [k, v] of a) r.set(k, qmul(v, c));
  return r;
};
function mkey(a: string, b: string): string {
  const m: Record<string, number> = {};
  for (const s of [a, b])
    for (const x of s.matchAll(/([A-Za-z])(\d+)/g)) m[x[1]] = (m[x[1]] || 0) + Number(x[2]);
  return Object.keys(m)
    .sort()
    .map((k) => k + m[k])
    .join("");
}
function pmul(a: Poly, b: Poly): Poly {
  let r: Poly = new Map();
  for (const [ka, va] of a)
    for (const [kb, vb] of b) r = padd(r, new Map([[mkey(ka, kb), qmul(va, vb)]]));
  return r;
}
const isConst = (p: Poly) => p.size === 0 || (p.size === 1 && p.has(""));
const constOf = (p: Poly): Q => p.get("") ?? q(0n);

export function toPoly(n: Node): Poly {
  switch (n.t) {
    case "num":
      return pconst(numToQ(n.v));
    case "var":
      return new Map([[n.v + "1", q(1n)]]);
    case "par":
      return toPoly(n.a);
    case "neg":
      return pscale(toPoly(n.a), q(-1n));
    case "pos":
      return toPoly(n.a);
    case "add":
      return padd(toPoly(n.a), toPoly(n.b));
    case "sub":
      return padd(toPoly(n.a), pscale(toPoly(n.b), q(-1n)));
    case "mul":
      return pmul(toPoly(n.a), toPoly(n.b));
    case "pct":
      return pscale(toPoly(n.a), q(1n, 100n));
    case "div": {
      const d = toPoly(n.b);
      if (!isConst(d) || qzero(constOf(d))) throw new NotPoly();
      return pscale(toPoly(n.a), qinv(constOf(d)));
    }
    case "pow": {
      const e = toPoly(n.b);
      if (!isConst(e)) throw new NotPoly();
      const ev = constOf(e);
      if (ev.d !== 1n || babs(ev.n) > 200n) throw new NotPoly();
      const ei = Number(ev.n);
      const b = toPoly(n.a);
      if (ei === 0) {
        if (b.size === 0) throw new NotPoly();
        return pconst(q(1n));
      }
      if (ei < 0) {
        if (!isConst(b) || qzero(constOf(b))) throw new NotPoly();
        return pconst(qpow(constOf(b), ei));
      }
      if (isConst(b)) return pconst(qpow(constOf(b), ei));
      if (ei > 12) throw new NotPoly();
      let r = pconst(q(1n));
      for (let i = 0; i < ei; i++) r = pmul(r, b);
      return r;
    }
    case "sqrt": {
      const p = toPoly(n.a);
      if (!isConst(p)) throw new NotPoly();
      const c = constOf(p);
      if (c.n < 0n) throw new NotPoly();
      const a = isqrt(c.n);
      const b = isqrt(c.d);
      if (a * a === c.n && b * b === c.d) return pconst(q(a, b));
      throw new NotPoly();
    }
    default:
      throw new NotPoly();
  }
}
const polyEq = (a: Poly, b: Poly) => {
  if (a.size !== b.size) return false;
  for (const [k, v] of a) {
    const w = b.get(k);
    if (!w || w.n !== v.n || w.d !== v.d) return false;
  }
  return true;
};

/* ------------------------------ numeric fallback ------------------------------ */
function evalNum(n: Node, env: Record<string, number>): number {
  switch (n.t) {
    case "num":
      return Number(n.v.replace(/ /g, ""));
    case "var":
      return env[n.v] ?? NaN;
    case "par":
      return evalNum(n.a, env);
    case "neg":
      return -evalNum(n.a, env);
    case "pos":
      return evalNum(n.a, env);
    case "add":
      return evalNum(n.a, env) + evalNum(n.b, env);
    case "sub":
      return evalNum(n.a, env) - evalNum(n.b, env);
    case "mul":
      return evalNum(n.a, env) * evalNum(n.b, env);
    case "div":
      return evalNum(n.a, env) / evalNum(n.b, env);
    case "pow":
      return Math.pow(evalNum(n.a, env), evalNum(n.b, env));
    case "sqrt":
      return Math.sqrt(evalNum(n.a, env));
    case "pct":
      return evalNum(n.a, env) / 100;
    default:
      return NaN;
  }
}
function varsOf(n: Node, s: Set<string>) {
  if (n.t === "var") s.add(n.v);
  else {
    if ("a" in n) varsOf(n.a, s);
    if ("b" in n) varsOf((n as { b: Node }).b, s);
  }
}
const SAMPLES = [2, 3, -1.5, 0.7, 5, -2.25];

/** rightmost side of a chain  x = y = z  → z  (lets students write "A = 3/4") */
export function answerSide(n: Node): Node {
  let cur = n;
  while (cur.t === "rel" && cur.op === "=" && cur.b.t !== "empty") cur = cur.b;
  return cur.t === "rel" ? { t: "empty" } : cur;
}

export function equivalent(a: Node, b: Node): boolean {
  if (a.t === "empty" || b.t === "empty" || a.t === "rel" || b.t === "rel") return false;
  try {
    return polyEq(toPoly(a), toPoly(b));
  } catch {
    /* fall back to numeric */
  }
  const vs = new Set<string>();
  varsOf(a, vs);
  varsOf(b, vs);
  const names = [...vs];
  const rounds = names.length ? SAMPLES.length : 1;
  for (let r = 0; r < rounds; r++) {
    const env: Record<string, number> = {};
    names.forEach((nm, i) => (env[nm] = SAMPLES[(r + i * 2) % SAMPLES.length]));
    const x = evalNum(a, env);
    const y = evalNum(b, env);
    if (!isFinite(x) || !isFinite(y)) return false;
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(y))) return false;
  }
  return true;
}

/* ---------------------------------- forms ---------------------------------- */
export type Form = "reduced" | "sqfree" | "std" | "pow10" | "power" | "poly" | "factored";
const intLit = (n: Node): bigint | null => {
  const s = strip(n);
  if (s.t === "num" && /^\d+$/.test(s.v.replace(/ /g, ""))) return BigInt(s.v.replace(/ /g, ""));
  if (s.t === "neg") {
    const v = intLit(s.a);
    return v === null ? null : -v;
  }
  return null;
};
const squarefree = (n: bigint) => {
  for (let i = 2n; i * i <= n; i++) if (n % (i * i) === 0n) return false;
  return true;
};
function countSqrt(n: Node): { ok: boolean; c: number } {
  if (n.t === "sqrt") {
    const v = intLit(n.a);
    return { ok: v !== null && v > 1n && squarefree(v), c: 1 };
  }
  let ok = true;
  let c = 0;
  for (const ch of ["a", "b"] as const) {
    const x = (n as { a?: Node; b?: Node })[ch];
    if (x) {
      const r = countSqrt(x);
      ok = ok && r.ok;
      c += r.c;
    }
  }
  return { ok, c };
}
function flattenSum(n: Node, sign = 1, out: { n: Node; s: number }[] = []) {
  if (n.t === "add") {
    flattenSum(n.a, sign, out);
    flattenSum(n.b, sign, out);
  } else if (n.t === "sub") {
    flattenSum(n.a, sign, out);
    flattenSum(n.b, -sign, out);
  } else if (n.t === "neg") flattenSum(n.a, -sign, out);
  else if (n.t === "pos") flattenSum(n.a, sign, out);
  else out.push({ n, s: sign });
  return out;
}
/** signature of a simple monomial (one numeric coefficient, each variable once) or null */
function mono(n: Node): string | null {
  const exps: Record<string, number> = {};
  let nums = 0;
  let ok = true;
  const walk = (m: Node) => {
    switch (m.t) {
      case "num":
        nums++;
        break;
      case "var":
        if (exps[m.v]) ok = false;
        exps[m.v] = 1;
        break;
      case "neg":
      case "pos":
        walk(m.a);
        break;
      case "par":
        if (m.a.t === "num" || m.a.t === "neg" || m.a.t === "var") walk(m.a);
        else ok = false;
        break;
      case "mul":
        walk(m.a);
        walk(m.b);
        break;
      case "div":
        if (m.a.t === "num" && m.b.t === "num") nums++;
        else if (m.b.t === "num") {
          nums++;
          walk(m.a);
        } else ok = false;
        break;
      case "pow": {
        const k = intLit(m.b);
        if (m.a.t === "var" && k !== null && k >= 2n) {
          if (exps[m.a.v]) ok = false;
          exps[m.a.v] = Number(k);
        } else ok = false;
        break;
      }
      default:
        ok = false;
    }
  };
  walk(n);
  if (!ok || nums > 1) return null;
  return Object.keys(exps)
    .sort()
    .map((k) => k + exps[k])
    .join(",");
}
export function isSimplifiedPoly(n: Node): boolean {
  const terms = flattenSum(strip(n));
  const sigs: string[] = [];
  for (const t of terms) {
    const m = mono(t.n);
    if (m === null) return false;
    sigs.push(m);
  }
  return new Set(sigs).size === sigs.length;
}
function isFactored(n: Node): boolean {
  const s = strip(n);
  const factors: Node[] = [];
  const walk = (m: Node) => {
    if (m.t === "mul") {
      walk(m.a);
      walk(m.b);
    } else if (m.t === "neg") walk(m.a);
    else factors.push(m);
  };
  walk(s);
  if (factors.length < 2) return false;
  const sums = factors.filter((f) => f.t === "par" && flattenSum(strip(f)).length > 1);
  if (sums.length !== 1) return false;
  try {
    const p = toPoly(strip(sums[0]));
    let g = 0n;
    for (const v of p.values()) {
      if (v.d !== 1n) return false;
      g = gcd(g, v.n);
    }
    return g === 1n; // greatest common factor must have been taken out
  } catch {
    return false;
  }
}

export function checkForm(n: Node, form: Form, base?: string): boolean {
  const s = strip(n);
  switch (form) {
    case "reduced": {
      let m = s;
      if (m.t === "neg") m = strip(m.a);
      if (intLit(m) !== null) return true;
      if (m.t !== "div" || m.sym) return false;
      const a = intLit(m.a);
      const b = intLit(m.b);
      if (a === null || b === null) return false;
      return babs(b) > 1n && gcd(a, b) === 1n;
    }
    case "sqfree": {
      const r = countSqrt(s);
      return r.ok && r.c <= 1;
    }
    case "std": {
      let m = s;
      if (m.t === "neg") m = strip(m.a);
      if (m.t !== "mul") return false;
      const a = strip(m.a);
      const b = strip(m.b);
      if (a.t !== "num" || b.t !== "pow") return false;
      const bs = strip(b.a);
      if (bs.t !== "num" || bs.v !== "10" || intLit(b.b) === null) return false;
      const v = Number(a.v.replace(/ /g, ""));
      return v >= 1 && v < 10;
    }
    case "pow10":
      return (
        s.t === "pow" &&
        strip(s.a).t === "num" &&
        (strip(s.a) as { v: string }).v === "10" &&
        intLit(s.b) !== null
      );
    case "power": {
      if (s.t !== "pow" || intLit(s.b) === null) return false;
      if (strip(s.a).t === "pow") return false;
      if (base) {
        const bn = tryParse(base);
        return !!bn && equivalent(strip(s.a), bn);
      }
      return true;
    }
    case "poly":
      return isSimplifiedPoly(s);
    case "factored":
      return isFactored(s);
  }
}
