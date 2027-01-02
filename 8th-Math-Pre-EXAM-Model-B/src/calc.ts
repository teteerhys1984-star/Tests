// Safe tiny math evaluator + converter of typed math into TeX.

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export function normalize(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/[−–—]/g, "-")
    .replace(/[×·✕]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/sqrt/gi, "√")
    .replace(/(\d)\s*[xX]\s*(?=\d|\()/g, "$1*")
    .replace(/\s+/g, "");
}

type Tok = string;
function tokenize(s: string): Tok[] | null {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      out.push(s.slice(i, j));
      i = j;
    } else if ("+-*/^()√".includes(c)) {
      out.push(c);
      i++;
    } else if (c === "x" || c === "X") {
      out.push("x");
      i++;
    } else if (c === "π") {
      out.push(String(Math.PI));
      i++;
    } else return null;
  }
  return out;
}

export function ev(src: string, x = 0): number | null {
  const s = normalize(src).replace(/[.,،;:]+$/, "");
  if (!s) return null;
  const tk = tokenize(s);
  if (!tk) return null;
  const t: Tok[] = tk;
  let p = 0;
  const peek = () => t[p];
  const isStart = (k?: Tok) =>
    k !== undefined && (/^[0-9.]/.test(k) || k === "x" || k === "(" || k === "√");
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
      const k = peek();
      if (k === "*" || k === "/") {
        p++;
        const r = unary();
        v = k === "*" ? v * r : v / r;
      } else if (isStart(k)) {
        v = v * unary();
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
      return Math.pow(b, signedPower());
    }
    return b;
  }
  function signedPower(): number {
    if (peek() === "-") {
      p++;
      return -signedPower();
    }
    if (peek() === "+") {
      p++;
      return signedPower();
    }
    return power();
  }
  function atom(): number {
    const k = t[p++];
    if (k === undefined) throw new Error("eof");
    if (k === "(") {
      const v = expr();
      if (t[p++] !== ")") throw new Error("paren");
      return v;
    }
    if (k === "√") {
      const a = atom();
      if (a < 0) throw new Error("neg");
      return Math.sqrt(a);
    }
    if (k === "x") return x;
    if (/^[0-9.]/.test(k)) {
      const n = Number(k);
      if (Number.isNaN(n)) throw new Error("num");
      return n;
    }
    throw new Error("tok");
  }
  try {
    const v = expr();
    if (p !== t.length || !Number.isFinite(v)) return null;
    return v;
  } catch {
    return null;
  }
}

/** Split a free-form answer into candidate math segments. */
export function segs(s: string): string[] {
  return s
    .split(/[=\n،;⇒←→]|:/)
    .map((v) => v.trim())
    .filter(Boolean);
}

export function near(a: number, b: number, tol = 1e-6): boolean {
  return Math.abs(a - b) <= Math.max(1e-9, Math.abs(b) * tol, tol === 1e-6 ? 0 : tol);
}

/** true if any segment of the text evaluates to the target value */
export function anyVal(s: string, target: number, tol = 1e-6): boolean {
  return segs(s).some((g) => {
    const v = ev(g);
    return v !== null && near(v, target, tol);
  });
}

/** any segment (without parentheses) equals polynomial fn for sample points */
export function polySeg(
  s: string,
  fn: (x: number) => number,
  maxTerms: number,
  noParens = true,
): boolean {
  return segs(s).some((g) => {
    const n = normalize(g).replace(/[.,،]+$/, "");
    if (!/x/i.test(n) && maxTerms > 0 && !/^[0-9.+\-*]+$/.test(n)) return false;
    if (noParens && /[()]/.test(n)) return false;
    const terms = n.split(/(?=[+-])/).filter(Boolean).length;
    if (terms > maxTerms) return false;
    return [-3, -2, -1, 0, 1, 2, 3].every((x) => {
      const v = ev(g, x);
      return v !== null && Math.abs(v - fn(x)) < 1e-6;
    });
  });
}

export const flat = (s: string) => normalize(s).replace(/[\[\]]/g, (m) => m);

// ---------- typed math -> TeX ----------
type A = { t: string; atom: boolean; raw?: string };

export function toTex(input: string): string {
  const s = input
    .replace(/[\\${}&#_~]/g, "")
    .replace(/−/g, "-")
    .replace(/sqrt/gi, "√")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/\/\//g, "∥");
  let i = 0;
  function matching(from: number): number {
    let d = 0;
    for (let j = from; j < s.length; j++) {
      if (s[j] === "(") d++;
      else if (s[j] === ")") {
        d--;
        if (d === 0) return j;
      }
    }
    return -1;
  }
  function primary(): A | null {
    const c = s[i];
    if (c === undefined) return null;
    let base: A | null = null;
    if (c === "(") {
      const e = matching(i);
      const inner = e < 0 ? s.slice(i + 1) : s.slice(i + 1, e);
      i = e < 0 ? s.length : e + 1;
      const tx = toTex(inner);
      base = { t: `\\left(${tx}\\right)`, atom: true, raw: tx };
    } else if (c === "√") {
      i++;
      const a = primary0();
      base = { t: `\\sqrt{${a ? a.raw ?? a.t : ""}}`, atom: true };
    } else if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      base = { t: s.slice(i, j), atom: true };
      i = j;
    } else if (/[A-Za-z]/.test(c)) {
      let j = i;
      while (j < s.length && /[A-Za-z]/.test(s[j])) j++;
      const w = s.slice(i, j);
      i = j;
      base =
        w === "cm"
          ? { t: "\\,\\mathrm{cm}", atom: false }
          : { t: w, atom: true };
    } else return null;
    // exponent
    if (base.atom && s[i] === "^") {
      i++;
      let ex = "";
      if (s[i] === "(") {
        const e = matching(i);
        ex = toTex(e < 0 ? s.slice(i + 1) : s.slice(i + 1, e));
        i = e < 0 ? s.length : e + 1;
      } else {
        const m = /^-?[0-9.]+|^-?[A-Za-z]/.exec(s.slice(i));
        if (m) {
          ex = m[0];
          i += m[0].length;
        }
      }
      base = { t: `${base.t}^{${ex || " "}}`, atom: true };
    }
    return base;
  }
  function primary0(): A | null {
    const c = s[i];
    if (c === "(") {
      const e = matching(i);
      const inner = e < 0 ? s.slice(i + 1) : s.slice(i + 1, e);
      i = e < 0 ? s.length : e + 1;
      const tx = toTex(inner);
      return { t: tx, atom: true, raw: tx };
    }
    if (c && /[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const r = s.slice(i, j);
      i = j;
      return { t: r, atom: true };
    }
    if (c && /[A-Za-z]/.test(c)) {
      i++;
      return { t: c, atom: true };
    }
    return null;
  }
  const out: A[] = [];
  const map: Record<string, string> = {
    "×": "\\times ",
    "*": "\\times ",
    "÷": "\\div ",
    "∥": "\\parallel ",
    "≅": "\\cong ",
    "∠": "\\angle ",
    "△": "\\triangle ",
    "≤": "\\le ",
    "≥": "\\ge ",
    "π": "\\pi ",
    "%": "\\%",
    "⊥": "\\perp ",
    "∈": "\\in ",
    "∴": "\\therefore ",
    "≠": "\\ne ",
  };
  while (i < s.length) {
    const c = s[i];
    if (c === "/") {
      i++;
      const prev = out[out.length - 1];
      const next = primary();
      if (prev && prev.atom && next) {
        out[out.length - 1] = {
          t: `\\dfrac{${prev.raw ?? prev.t}}{${next.raw ?? next.t}}`,
          atom: false,
        };
      } else {
        out.push({ t: "/", atom: false });
        if (next) out.push(next);
      }
      continue;
    }
    const pr = primary();
    if (pr) {
      out.push(pr);
      continue;
    }
    i++;
    if (c === " ") out.push({ t: "\\ ", atom: false });
    else out.push({ t: map[c] ?? c, atom: false });
  }
  return out.map((a) => a.t).join("");
}

/** Convert authored LaTeX into readable plain text (for the TXT report). */
export function plain(s: string): string {
  let r = s.replace(/@/g, "");
  for (let k = 0; k < 4; k++) {
    r = r
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_m, a: string, b: string) => {
        const w = (x: string) => (/^[\w.]+$/.test(x) ? x : `(${x})`);
        return `${w(a)}/${w(b)}`;
      })
      .replace(/\\sqrt\{([^{}]*)\}/g, "√($1)")
      .replace(/\^\{([^{}]*)\}/g, (_m, a: string) => (/^[\w.-]+$/.test(a) ? `^${a}` : `^(${a})`))
      .replace(/\\(?:text|mathrm)\{([^{}]*)\}/g, "$1");
  }
  return r
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\parallel/g, "∥")
    .replace(/\\mathbin\{\/\\!\/\}/g, "//")
    .replace(/\\cong/g, "≅")
    .replace(/\\angle/g, "∠")
    .replace(/\\triangle/g, "△")
    .replace(/\\(?:ge|geq)/g, "≥")
    .replace(/\\(?:le|leq)/g, "≤")
    .replace(/\\(?:Rightarrow|Longrightarrow)/g, "⇒")
    .replace(/\\(?:left|right)/g, "")
    .replace(/\\[,;!: ]/g, " ")
    .replace(/\\quad/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
