// محلل تعابير رياضية بسيط: يدعم + - × ÷ / ^ والأقواس والجذر sqrt/√ والمتغير x
// يُستعمل في التصحيح (مقارنة القيم) وفي المعاينة الحية للإجابة (تحويل إلى LaTeX).

export type Node =
  | { t: "num"; v: number; s: string }
  | { t: "var"; n: string }
  | { t: "neg"; a: Node }
  | { t: "bin"; op: "+" | "-" | "*" | "/" | "imp"; a: Node; b: Node }
  | { t: "pow"; a: Node; b: Node }
  | { t: "sqrt"; a: Node }
  | { t: "paren"; a: Node };

type Tok = { k: "num" | "id" | "op"; v: string };

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const SUP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "⁻": "-" };

const LATEX_COMMANDS: Record<string, string> = {
  times: "*",
  cdot: "*",
  div: "/",
  parallel: "||",
  perp: "⊥",
  angle: "∠",
  cong: "≅",
  in: "∈",
  circ: "°",
};

/**
 * Convert the small LaTeX subset accepted by the answer editor to the plain
 * notation used by the grading parser. Nested fractions and radicals are
 * resolved from the inside out; unknown commands remain readable text.
 */
export function latexToPlain(raw: string): string {
  let s = raw.replace(/\$/g, "");
  for (let pass = 0; pass < 12; pass++) {
    const before = s;
    s = s
      .replace(/\\(?:frac|dfrac|tfrac)\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)")
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, "sqrt($1)")
      .replace(/\\(?:text|mathrm)\s*\{([^{}]*)\}/g, "$1");
    if (s === before) break;
  }
  return s
    .replace(/\\(?:left|right)\s*\./g, "")
    .replace(/\\(?:left|right)/g, "")
    .replace(/\\sqrt\s*([0-9.]+|[A-Za-z])/g, "sqrt($1)")
    .replace(/\\hat\s*\{([^{}]*)\}/g, "$1")
    .replace(/\\vec\s*\{([^{}]*)\}/g, "$1")
    .replace(/\\([A-Za-z]+)/g, (_command, name: string) => LATEX_COMMANDS[name] ?? name)
    .replace(/\\[^A-Za-z]/g, "");
}

export function normalize(raw: string, allowVars: boolean): string {
  let s = latexToPlain(raw);
  s = s.replace(/[٠-٩]/g, (c) => String(AR_DIGITS.indexOf(c)));
  s = s.replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
  s = s.replace(/[٫،]/g, ".");
  s = s.replace(/(\d),(\d{3})(?!\d)/g, "$1$2");
  s = s.replace(/,/g, ".");
  s = s.replace(/[−–—‐‑﹣－]/g, "-");
  s = s.replace(/[×·⋅∙✕✖⨯]/g, "*");
  s = s.replace(/[÷∕⁄]/g, "/");
  s = s.replace(/√/g, "sqrt");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => "^" + [...m].map((c) => SUP[c]).join(""));
  s = s.replace(/\*\*/g, "^");
  s = s.replace(/[{}]/g, (c) => (c === "{" ? "(" : ")"));
  s = s.replace(/\[/g, "(").replace(/\]/g, ")");
  s = s.replace(/\s+/g, "");
  if (!allowVars) {
    // x بين رقمين أو قوسين تُفهم كإشارة ضرب
    s = s.replace(/(?<=[0-9)])[xX](?=[0-9(]|sqrt)/g, "*");
    // حذف وحدة القياس في نهاية الإجابة
    s = s.replace(/(?<=[0-9)])(km|cm|mm|kg|m|s|g|l)(\^?[23])?$/i, "");
  }
  return s;
}

function tokenize(s: string, allowVars: boolean): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      let dots = 0;
      while (j < s.length && /[0-9.]/.test(s[j])) {
        if (s[j] === ".") dots++;
        j++;
      }
      const t = s.slice(i, j);
      if (dots > 1 || t === ".") throw new Error("num");
      out.push({ k: "num", v: t });
      i = j;
    } else if (/[a-zA-Z]/.test(c)) {
      if (s.startsWith("sqrt", i)) {
        out.push({ k: "id", v: "sqrt" });
        i += 4;
      } else if (allowVars && /[a-z]/.test(c)) {
        out.push({ k: "id", v: c });
        i += 1;
      } else throw new Error("id");
    } else if ("+-*/^()".includes(c)) {
      out.push({ k: "op", v: c });
      i++;
    } else throw new Error("char");
  }
  return out;
}

class Parser {
  p = 0;
  constructor(private toks: Tok[]) {}
  peek() {
    return this.toks[this.p];
  }
  isOp(v: string) {
    const t = this.peek();
    return !!t && t.k === "op" && t.v === v;
  }
  parse(): Node {
    const n = this.expr();
    if (this.p < this.toks.length) throw new Error("trailing");
    return n;
  }
  expr(): Node {
    let a = this.term();
    while (this.isOp("+") || this.isOp("-")) {
      const op = this.toks[this.p++].v as "+" | "-";
      const b = this.term();
      a = { t: "bin", op, a, b };
    }
    return a;
  }
  term(): Node {
    let a = this.unary();
    for (;;) {
      if (this.isOp("*") || this.isOp("/")) {
        const op = this.toks[this.p++].v as "*" | "/";
        const b = this.unary();
        a = { t: "bin", op, a, b };
      } else {
        const t = this.peek();
        if (t && ((t.k === "op" && t.v === "(") || t.k === "id")) {
          const b = this.power();
          a = { t: "bin", op: "imp", a, b };
        } else break;
      }
    }
    return a;
  }
  unary(): Node {
    if (this.isOp("-")) {
      this.p++;
      return { t: "neg", a: this.unary() };
    }
    if (this.isOp("+")) {
      this.p++;
      return this.unary();
    }
    return this.power();
  }
  power(): Node {
    const base = this.atom();
    if (this.isOp("^")) {
      this.p++;
      let neg = false;
      if (this.isOp("-")) {
        this.p++;
        neg = true;
      } else if (this.isOp("+")) this.p++;
      const e = this.power();
      return { t: "pow", a: base, b: neg ? { t: "neg", a: e } : e };
    }
    return base;
  }
  atom(): Node {
    const t = this.peek();
    if (!t) throw new Error("eof");
    if (t.k === "num") {
      this.p++;
      return { t: "num", v: parseFloat(t.v), s: t.v };
    }
    if (t.k === "op" && t.v === "(") {
      this.p++;
      const e = this.expr();
      if (!this.isOp(")")) throw new Error("paren");
      this.p++;
      return { t: "paren", a: e };
    }
    if (t.k === "id") {
      this.p++;
      if (t.v === "sqrt") {
        const nx = this.peek();
        if (!nx) throw new Error("sqrt");
        if (nx.k === "op" && nx.v === "(") return { t: "sqrt", a: this.atom() };
        if (nx.k === "num" || (nx.k === "id" && nx.v !== "sqrt")) return { t: "sqrt", a: this.atom() };
        if (nx.k === "id" && nx.v === "sqrt") return { t: "sqrt", a: this.atom() };
        throw new Error("sqrt");
      }
      return { t: "var", n: t.v };
    }
    throw new Error("atom");
  }
}

export type ParseResult = { ok: true; ast: Node } | { ok: false };

export function parseExpr(raw: string, allowVars = false): ParseResult {
  try {
    const s = normalize(raw, allowVars);
    if (!s) return { ok: false };
    const toks = tokenize(s, allowVars);
    if (!toks.length) return { ok: false };
    return { ok: true, ast: new Parser(toks).parse() };
  } catch {
    return { ok: false };
  }
}

export function evalNode(n: Node, env: Record<string, number> = {}): number {
  switch (n.t) {
    case "num":
      return n.v;
    case "var": {
      if (!(n.n in env)) throw new Error("unbound");
      return env[n.n];
    }
    case "neg":
      return -evalNode(n.a, env);
    case "paren":
      return evalNode(n.a, env);
    case "sqrt": {
      const v = evalNode(n.a, env);
      return v < 0 ? NaN : Math.sqrt(v);
    }
    case "pow":
      return Math.pow(evalNode(n.a, env), evalNode(n.b, env));
    case "bin": {
      const a = evalNode(n.a, env);
      const b = evalNode(n.b, env);
      if (n.op === "+") return a + b;
      if (n.op === "-") return a - b;
      if (n.op === "/") return b === 0 ? NaN : a / b;
      return a * b;
    }
  }
}

const SAMPLE_POINTS: Record<string, number>[] = [
  { x: -3, y: 2, a: 5, b: -2 },
  { x: 0.5, y: -4, a: 3, b: 7 },
  { x: 2, y: 1.5, a: -1, b: 4 },
  { x: 5, y: -0.5, a: 2, b: -6 },
  { x: -1.25, y: 6, a: -4, b: 0.5 },
];

/** قيم التعبير عند نقاط عيّنة (نقطة واحدة إن لم تكن هناك متغيرات) */
export function sampleValues(n: Node, symbolic: boolean): number[] | null {
  try {
    const pts = symbolic ? SAMPLE_POINTS : [{}];
    const out = pts.map((p) => evalNode(n, p));
    if (out.some((v) => !Number.isFinite(v))) return null;
    return out;
  } catch {
    return null;
  }
}

export function nearlyEqual(a: number, b: number): boolean {
  const d = Math.abs(a - b);
  return d <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

export function sameValues(a: number[] | null, b: number[] | null): boolean {
  if (!a || !b || a.length !== b.length) return false;
  return a.every((v, i) => nearlyEqual(v, b[i]));
}

// ───────────── فحص الصيغة المطلوبة ─────────────
function strip(n: Node): Node {
  while (n.t === "paren") n = n.a;
  return n;
}
function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
function isInt(v: number) {
  return Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-12;
}
function numLiteral(n: Node): number | null {
  n = strip(n);
  if (n.t === "num") return n.v;
  if (n.t === "neg") {
    const v = numLiteral(n.a);
    return v === null ? null : -v;
  }
  return null;
}
function squareFree(m: number): boolean {
  for (let d = 2; d * d <= m; d++) if (m % (d * d) === 0) return false;
  return true;
}
function constValue(n: Node): number | null {
  try {
    const v = evalNode(n, {});
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export function checkForm(ast: Node, form: string): boolean {
  const n = strip(ast);
  switch (form) {
    case "frac": {
      const v = numLiteral(n);
      if (v !== null) return isInt(v);
      let m = n;
      let sign = 1;
      while (m.t === "neg") {
        sign = -sign;
        m = strip(m.a);
      }
      if (m.t === "bin" && m.op === "/") {
        const p = numLiteral(m.a);
        const q = numLiteral(m.b);
        if (p === null || q === null) return false;
        void sign;
        return isInt(p) && isInt(q) && q > 1 && gcd(p, q) === 1;
      }
      return false;
    }
    case "power10": {
      if (n.t !== "pow") return false;
      const base = numLiteral(n.a);
      const e = constValue(n.b);
      return base === 10 && e !== null && isInt(e);
    }
    case "standard": {
      if (n.t !== "bin" || (n.op !== "*" && n.op !== "imp")) return false;
      const a = numLiteral(n.a);
      const right = strip(n.b);
      if (a === null || right.t !== "pow") return false;
      const base = numLiteral(right.a);
      const e = constValue(right.b);
      return base === 10 && e !== null && isInt(e) && Math.abs(a) >= 1 && Math.abs(a) < 10;
    }
    case "radical": {
      let m = n;
      while (m.t === "neg") m = strip(m.a);
      const asRad = (x: Node): number | null => {
        x = strip(x);
        if (x.t === "sqrt") {
          const v = numLiteral(x.a);
          return v !== null && isInt(v) && v > 1 && squareFree(v) ? v : null;
        }
        return null;
      };
      if (asRad(m) !== null) return true;
      if (m.t === "bin" && (m.op === "*" || m.op === "imp")) {
        const k1 = numLiteral(m.a);
        const k2 = numLiteral(m.b);
        if (k1 !== null && isInt(k1) && k1 >= 1 && asRad(m.b) !== null) return true;
        if (k2 !== null && isInt(k2) && k2 >= 1 && asRad(m.a) !== null) return true;
        return false;
      }
      const v = numLiteral(m);
      return v !== null && isInt(v);
    }
  }
  return true;
}

// ───────────── التحويل إلى LaTeX للمعاينة ─────────────
export function toTeX(n: Node): string {
  switch (n.t) {
    case "num":
      return n.s.startsWith(".") ? "0" + n.s : n.s;
    case "var":
      return n.n;
    case "neg": {
      const inner = n.a.t === "neg" ? `\\left(${toTeX(n.a)}\\right)` : toTeX(n.a);
      return `-${inner}`;
    }
    case "paren":
      return `\\left(${toTeX(n.a)}\\right)`;
    case "sqrt":
      return `\\sqrt{${toTeX(strip(n.a))}}`;
    case "pow": {
      const b = n.a;
      const bs = b.t === "num" || b.t === "var" || b.t === "paren" || b.t === "sqrt" ? toTeX(b) : `\\left(${toTeX(b)}\\right)`;
      return `${bs}^{${toTeX(strip(n.b))}}`;
    }
    case "bin": {
      if (n.op === "/") return `\\frac{${toTeX(strip(n.a))}}{${toTeX(strip(n.b))}}`;
      if (n.op === "*") return `${toTeX(n.a)}\\times ${toTeX(n.b)}`;
      if (n.op === "imp") return `${toTeX(n.a)}\\,${toTeX(n.b)}`;
      return `${toTeX(n.a)} ${n.op} ${toTeX(n.b)}`;
    }
  }
}
