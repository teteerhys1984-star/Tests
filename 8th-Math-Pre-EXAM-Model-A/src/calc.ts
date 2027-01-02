// Small, safe expression evaluator used for marking student input.
// Supports + - * / ^ ( ) [ ] √ , decimals, implicit multiplication and variables.
export function clean(s: string) {
  return s
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[−–—]/g, "-")
    .replace(/[×·∙]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[٫،]/g, ".")
    .replace(/ل\.?\s?س|ليرة|سم|cm/gi, "")
    .replace(/\s+/g, "")
    .toLowerCase();
}
type Env = Record<string, number>;
export function evaluate(src: string, env: Env = {}): number {
  let s = clean(src);
  const eq = s.split("=");
  if (eq.length === 2 && /^[a-z']{1,2}$/.test(eq[0]) && eq[0] !== "x") s = eq[1];
  else if (eq.length > 2 || eq.length === 2) throw new Error("eq");
  const t = s.match(/\d+\.?\d*|\.\d+|[a-z]|√|[-+*/^()[\]]/g) || [];
  if (t.join("") !== s) throw new Error("bad");
  let p = 0;
  const peek = () => t[p];
  const isStart = (x?: string) => !!x && /^(\d|\.|[a-z]|√|\(|\[)/.test(x);
  function expr(): number {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const o = t[p++];
      const r = term();
      v = o === "+" ? v + r : v - r;
    }
    return v;
  }
  function term(): number {
    let v = unary();
    for (;;) {
      const x = peek();
      if (x === "*" || x === "/") {
        p++;
        const r = unary();
        v = x === "*" ? v * r : v / r;
      } else if (isStart(x) && !/^[\d.]/.test(x!)) {
        v *= unary();
      } else break;
    }
    return v;
  }
  function unary(): number {
    if (peek() === "-") {
      p++;
      return -unary();
    }
    if (peek() === "+") {
      p++;
      return unary();
    }
    return power();
  }
  function power(): number {
    const b = atom();
    if (peek() === "^") {
      p++;
      return Math.pow(b, unary());
    }
    return b;
  }
  function atom(): number {
    const x = t[p++];
    if (x === undefined) throw new Error("eof");
    if (x === "√") {
      if (peek() === "(" || peek() === "[") return Math.sqrt(atom());
      return Math.sqrt(atom());
    }
    if (x === "(" || x === "[") {
      const v = expr();
      const c = t[p++];
      if (c !== (x === "(" ? ")" : "]")) throw new Error("paren");
      return v;
    }
    if (/^[\d.]/.test(x)) return parseFloat(x);
    if (/^[a-z]$/.test(x) && x in env) return env[x];
    throw new Error("tok");
  }
  const v = expr();
  if (p !== t.length) throw new Error("trail");
  if (!isFinite(v)) throw new Error("inf");
  return v;
}
export function tryEval(s: string, env: Env = {}): number | null {
  try {
    return evaluate(s, env);
  } catch {
    return null;
  }
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
/** plain number or reduced fraction a/b */
export function isSimple(s: string) {
  const c = clean(s).replace(/^[a-z']{1,2}=/, "");
  if (/^-?\d+\.?\d*$/.test(c)) return true;
  const m = c.match(/^-?(\d+)\/(\d+)$/);
  return !!m && gcd(+m[1], +m[2]) === 1;
}
export const near = (a: number | null, b: number, e = 1e-9) =>
  a !== null && Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
/** compare as functions of x */
export function sameFn(s: string, f: (x: number) => number) {
  for (const x of [-2, -1, 0, 1, 2, 3, 0.5]) {
    const v = tryEval(s, { x });
    if (!near(v, f(x), 1e-7)) return false;
  }
  return true;
}
