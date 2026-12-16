/* مفسّر تعابير رياضية بسيط: يحوّل ما يكتبه الطالب إلى شجرة، ثم إلى LaTeX للعرض، ويقيّمه عددياً للتصحيح. */

export type Node =
  | { t: "num"; v: number; raw: string }
  | { t: "var"; key: string; name: string; sub: string; prime: boolean }
  | { t: "unit"; name: string; factor: number }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "^"; l: Node; r: Node; implicit?: boolean }
  | { t: "neg"; x: Node }
  | { t: "sqrt"; x: Node }
  | { t: "group"; x: Node };

type Tok =
  | { k: "num"; v: number; raw: string }
  | { k: "id"; name: string; sub: string; prime: boolean }
  | { k: "unit"; name: string; factor: number }
  | { k: "op"; v: string };

const SUP: Record<string, string> = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-", "⁺": "+",
};
const SUB: Record<string, string> = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
};

export function normalize(input: string): string {
  let s = input;
  s = s.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
  s = s.replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
  s = s.replace(/(\d)[,٫](\d)/g, "$1.$2");
  s = s.replace(/[−–—‐]/g, "-");
  s = s.replace(/[×·⋅∙✕]/g, "*");
  s = s.replace(/÷/g, "/");
  s = s.replace(/≈|≃|＝/g, "=");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => "^(" + [...m].map((c) => SUP[c]).join("") + ")");
  s = s.replace(/[₀-₉]+/g, (m) => [...m].map((c) => SUB[c]).join(""));
  s = s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");
  return s;
}

const isDigit = (c: string) => c >= "0" && c <= "9";
const isLatin = (c: string) => /[A-Za-z]/.test(c);

function tokenize(src: string): Tok[] | null {
  const s = normalize(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === " " || c === "\t" || c === "\u00a0" || c === "،") { i++; continue; }
    if (isDigit(c) || (c === "." && isDigit(s[i + 1] ?? ""))) {
      let j = i;
      while (j < s.length && isDigit(s[j])) j++;
      if (s[j] === ".") { j++; while (j < s.length && isDigit(s[j])) j++; }
      if ((s[j] === "e" || s[j] === "E") && /^[eE][+-]?\d/.test(s.slice(j, j + 4))) {
        let k = j + 1;
        if (s[k] === "+" || s[k] === "-") k++;
        while (k < s.length && isDigit(s[k])) k++;
        j = k;
      }
      const raw = s.slice(i, j);
      out.push({ k: "num", v: parseFloat(raw), raw });
      i = j;
      continue;
    }
    if (c === "√") { out.push({ k: "op", v: "sqrt" }); i++; continue; }
    if (/^sqrt/i.test(s.slice(i, i + 4))) { out.push({ k: "op", v: "sqrt" }); i += 4; continue; }
    if (/^cm(?![A-Za-z])/.test(s.slice(i, i + 3))) { out.push({ k: "unit", name: "cm", factor: 1 }); i += 2; continue; }
    if (/^(μC|uC)/.test(s.slice(i, i + 2))) { out.push({ k: "unit", name: "μC", factor: 1e-6 }); i += 2; continue; }
    if (isLatin(c)) {
      let j = i + 1;
      if (s[j] === "_") j++;
      const ds = j;
      while (j < s.length && isDigit(s[j])) j++;
      const sub = s.slice(ds, j);
      let prime = false;
      if (s[j] === "'" || s[j] === "′") { prime = true; j++; }
      out.push({ k: "id", name: c, sub, prime });
      i = j;
      continue;
    }
    if ("+-*/^()[]=".includes(c)) { out.push({ k: "op", v: c === "[" ? "(" : c === "]" ? ")" : c }); i++; continue; }
    return null;
  }
  // الحرف x بين رقمين يُعدّ ضرباً (3x4)
  for (let q = 1; q < out.length - 1; q++) {
    const t = out[q];
    if (t.k === "id" && t.name === "x" && !t.sub && !t.prime) {
      const a = out[q - 1];
      const b = out[q + 1];
      const left = a.k === "num" || (a.k === "op" && a.v === ")");
      const right = b.k === "num" || (b.k === "op" && b.v === "(");
      if (left && right) out[q] = { k: "op", v: "*" };
    }
  }
  return out;
}

const UNIT_IDS = new Set(["N", "m", "C", "s"]);

class Parser {
  p = 0;
  constructor(private toks: Tok[]) {}
  peek(): Tok | undefined { return this.toks[this.p]; }
  isOp(v: string): boolean { const t = this.peek(); return !!t && t.k === "op" && t.v === v; }
  parseExpr(): Node {
    let l = this.parseTerm();
    while (this.isOp("+") || this.isOp("-")) {
      const op = (this.peek() as { v: string }).v as "+" | "-";
      this.p++;
      const r = this.parseTerm();
      l = { t: "bin", op, l, r };
    }
    return l;
  }
  startsAtom(): boolean {
    const t = this.peek();
    if (!t) return false;
    if (t.k === "num" || t.k === "id" || t.k === "unit") return true;
    return t.k === "op" && (t.v === "(" || t.v === "sqrt");
  }
  parseTerm(): Node {
    let l = this.parseUnary();
    for (;;) {
      if (this.isOp("*") || this.isOp("/")) {
        const op = (this.peek() as { v: string }).v as "*" | "/";
        this.p++;
        const r = this.parseUnary();
        l = { t: "bin", op, l, r };
      } else if (this.startsAtom()) {
        const r = this.parsePower();
        l = { t: "bin", op: "*", l, r, implicit: true };
      } else break;
    }
    return l;
  }
  parseUnary(): Node {
    if (this.isOp("-")) { this.p++; return { t: "neg", x: this.parseUnary() }; }
    if (this.isOp("+")) { this.p++; return this.parseUnary(); }
    return this.parsePower();
  }
  parsePower(): Node {
    const base = this.parseAtom();
    if (this.isOp("^")) {
      this.p++;
      let e: Node;
      if (this.isOp("-")) { this.p++; e = { t: "neg", x: this.parseAtom() }; }
      else e = this.parseAtom();
      return { t: "bin", op: "^", l: base, r: e };
    }
    return base;
  }
  parseAtom(): Node {
    const t = this.peek();
    if (!t) throw new Error("eof");
    if (t.k === "num") { this.p++; return { t: "num", v: t.v, raw: t.raw }; }
    if (t.k === "unit") { this.p++; return { t: "unit", name: t.name, factor: t.factor }; }
    if (t.k === "id") {
      this.p++;
      return { t: "var", key: t.name + t.sub + (t.prime ? "'" : ""), name: t.name, sub: t.sub, prime: t.prime };
    }
    if (t.k === "op" && t.v === "(") {
      this.p++;
      const x = this.parseExpr();
      if (!this.isOp(")")) throw new Error("paren");
      this.p++;
      return { t: "group", x };
    }
    if (t.k === "op" && t.v === "sqrt") {
      this.p++;
      const x = this.parseAtom();
      return { t: "sqrt", x };
    }
    throw new Error("atom");
  }
}

export interface ParsedLine { sides: Node[] }

export function parseLine(src: string): ParsedLine | null {
  const toks = tokenize(src);
  if (!toks || toks.length === 0) return null;
  const parts: Tok[][] = [[]];
  let depth = 0;
  for (const t of toks) {
    if (t.k === "op" && t.v === "(") depth++;
    if (t.k === "op" && t.v === ")") depth--;
    if (t.k === "op" && t.v === "=" && depth === 0) parts.push([]);
    else parts[parts.length - 1].push(t);
  }
  if (depth !== 0) return null;
  try {
    const sides: Node[] = [];
    for (const p of parts) {
      if (p.length === 0) return null;
      const ps = new Parser(p);
      const n = ps.parseExpr();
      if (ps.p !== p.length) return null;
      sides.push(n);
    }
    return { sides };
  } catch {
    return null;
  }
}

export function evalNode(n: Node, env: Record<string, number> = {}): number {
  switch (n.t) {
    case "num": return n.v;
    case "unit": return n.factor;
    case "var": {
      if (n.key in env) return env[n.key];
      if (UNIT_IDS.has(n.key)) return 1;
      return NaN;
    }
    case "neg": return -evalNode(n.x, env);
    case "group": return evalNode(n.x, env);
    case "sqrt": return Math.sqrt(evalNode(n.x, env));
    case "bin": {
      const a = evalNode(n.l, env);
      const b = evalNode(n.r, env);
      switch (n.op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return b === 0 ? NaN : a / b;
        case "^": return Math.pow(a, b);
      }
    }
  }
  return NaN;
}

export function freeVars(n: Node, acc: Set<string> = new Set()): Set<string> {
  switch (n.t) {
    case "var": if (!UNIT_IDS.has(n.key)) acc.add(n.key); break;
    case "neg": case "group": case "sqrt": freeVars(n.x, acc); break;
    case "bin": freeVars(n.l, acc); freeVars(n.r, acc); break;
    default: break;
  }
  return acc;
}

function countNums(n: Node): number {
  switch (n.t) {
    case "num": return 1;
    case "neg": case "group": case "sqrt": return countNums(n.x);
    case "bin": return countNums(n.l) + countNums(n.r);
    default: return 0;
  }
}

function nonTrivial(n: Node): boolean {
  switch (n.t) {
    case "bin": case "sqrt": return true;
    case "neg": case "group": return nonTrivial(n.x);
    default: return false;
  }
}

/* ---------- LaTeX ---------- */

function numTex(raw: string): string {
  const m = raw.match(/^(.*?)[eE]([+-]?\d+)$/);
  if (m) return `${m[1]}\\times10^{${parseInt(m[2], 10)}}`;
  return raw;
}

function strip(n: Node): Node { return n.t === "group" ? strip(n.x) : n; }

export function toTex(n: Node): string {
  switch (n.t) {
    case "num": return numTex(n.raw);
    case "unit": return n.name === "μC" ? "\\mu\\mathrm{C}" : `\\mathrm{${n.name}}`;
    case "var":
      if (UNIT_IDS.has(n.key)) return `\\mathrm{${n.key}}`;
      return n.name + (n.sub ? `_{${n.sub}}` : "") + (n.prime ? "'" : "");
    case "neg": return "-" + toTex(n.x);
    case "group": return `\\left(${toTex(n.x)}\\right)`;
    case "sqrt": return `\\sqrt{${toTex(strip(n.x))}}`;
    case "bin": {
      if (n.op === "/") return `\\frac{${toTex(strip(n.l))}}{${toTex(strip(n.r))}}`;
      if (n.op === "^") {
        const base = n.l.t === "bin" || n.l.t === "neg" ? `\\left(${toTex(n.l)}\\right)` : toTex(n.l);
        return `${base}^{${toTex(strip(n.r))}}`;
      }
      if (n.op === "*") {
        if (n.implicit) {
          const sep = n.r.t === "unit" || (n.r.t === "var" && UNIT_IDS.has(n.r.key)) ? "\\," : "\\,";
          return `${toTex(n.l)}${sep}${toTex(n.r)}`;
        }
        return `${toTex(n.l)}\\times ${toTex(n.r)}`;
      }
      return `${toTex(n.l)} ${n.op === "-" ? "-" : "+"} ${toTex(n.r)}`;
    }
  }
  return "";
}

export function lineToTex(src: string): string | null {
  const p = parseLine(src);
  if (!p) return null;
  return p.sides.map(toTex).join(" = ");
}

/* ---------- القيم العددية ---------- */

export function parseNumber(src: string): number | null {
  if (!src || !src.trim()) return null;
  const p = parseLine(src);
  if (!p || p.sides.length !== 1) return null;
  if (freeVars(p.sides[0]).size > 0) return null;
  const v = evalNode(p.sides[0]);
  return Number.isFinite(v) ? v : null;
}

export function closeTo(a: number, b: number, rel = 0.01): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  if (b === 0) return Math.abs(a) < 1e-9;
  return Math.abs(a - b) <= Math.abs(b) * rel;
}

/* ---------- تصحيح سطر القانون ---------- */

export interface LawRef {
  vars: string[];
  alias?: Record<string, string>;
  sample: () => Record<string, number>;
}

export function lawMatches(line: string, refs: LawRef[]): boolean {
  const p = parseLine(line);
  if (!p || p.sides.length < 2) return false;
  for (const ref of refs) {
    const keys = new Set<string>();
    p.sides.forEach((s) => freeVars(s, keys));
    const mapped = [...keys].map((k) => ref.alias?.[k] ?? k);
    if (mapped.some((k) => !ref.vars.includes(k))) continue;
    if (new Set(mapped).size < 2) continue;
    let ok = true;
    for (let i = 0; i < 4 && ok; i++) {
      const base = ref.sample();
      const env: Record<string, number> = { ...base };
      if (ref.alias) for (const [from, to] of Object.entries(ref.alias)) env[from] = base[to];
      const vals = p.sides.map((s) => evalNode(s, env));
      if (vals.some((v) => !Number.isFinite(v))) { ok = false; break; }
      for (let j = 1; j < vals.length; j++) {
        const sc = Math.max(Math.abs(vals[0]), Math.abs(vals[j]), 1e-30);
        if (Math.abs(vals[0] - vals[j]) > 1e-6 * sc) ok = false;
      }
    }
    if (ok) return true;
  }
  return false;
}

/* ---------- تصحيح سطر التعويض ---------- */

export function substMatches(line: string, targets: number[], useAbs = false): boolean {
  const p = parseLine(line);
  if (!p) return false;
  const lits = p.sides.reduce((a, s) => a + countNums(s), 0);
  if (lits < 2) return false;
  if (!p.sides.some(nonTrivial)) return false;
  const norm = (v: number) => (useAbs ? Math.abs(v) : v);
  const hit = (v: number) => targets.some((t) => closeTo(norm(v), norm(t), 0.002));
  const keys = new Set<string>();
  p.sides.forEach((s) => freeVars(s, keys));
  if (keys.size === 0) {
    return p.sides.some((s) => nonTrivial(s) && hit(evalNode(s)));
  }
  if (keys.size === 1) {
    const key = [...keys][0];
    for (const t of targets) {
      for (const cand of useAbs ? [t, -t] : [t]) {
        const v = p.sides.map((s) => evalNode(s, { [key]: cand }));
        const eq = v.every((x) => Number.isFinite(x) && closeTo(x, v[0], 0.002));
        if (!eq) continue;
        const other = p.sides.map((s) => evalNode(s, { [key]: cand * 1.7 + 3.1 }));
        const identity = other.every((x) => Number.isFinite(x) && closeTo(x, other[0], 1e-9));
        if (!identity) return true;
      }
    }
    return false;
  }
  return p.sides.some((s) => freeVars(s).size === 0 && nonTrivial(s) && hit(evalNode(s)));
}

/* ---------- تنسيق للعرض ---------- */

export function fmtNum(v: number): string {
  if (!Number.isFinite(v)) return "";
  const a = Math.abs(v);
  if (a !== 0 && (a < 1e-3 || a >= 1e6)) {
    const e = Math.floor(Math.log10(a));
    const m = +(v / Math.pow(10, e)).toFixed(6);
    return `${m}\\times10^{${e}}`;
  }
  return String(+v.toFixed(6));
}
