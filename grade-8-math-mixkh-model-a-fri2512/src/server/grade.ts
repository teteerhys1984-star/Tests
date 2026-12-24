import { Parser } from "expr-eval-fork";
import { bank, type B } from "./bank";
import { SEP } from "@/lib/types";

const parser = new Parser();

const toLatin = (s: string) =>
  s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660))
    .replace(/٫/g, ".");

/** تطبيع النص الكتابي (البراهين): حروف عربية موحّدة، بلا مسافات أو أقواس. */
export const nz = (s: string) =>
  toLatin(s)
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/(يساوي|تساوي|يساوى|تساوى)/g, "=")
    .replace(/(‖|\/\/|∥|يوازي|موازي|توازي)/g, "∥")
    .replace(/[−–—]/g, "-")
    .replace(/[×·∙]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[\s()[\]{}∠^،؛:!؟?"“”\u200e\u200f\u2066-\u2069]/g, "")
    .toUpperCase();

function toExpr(s: string) {
  let t = toLatin(s)
    .toLowerCase()
    .replace(/[−–—]/g, "-")
    .replace(/[×·∙]/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "3.141592653589793")
    .replace(/[\s\u200e\u200f\u2066-\u2069]/g, "")
    .replace(/(cm|سم|°)/g, "");
  t = t
    .replace(/√\(/g, "sqrt(")
    .replace(/√(\d+(?:\.\d+)?|[a-z])/g, "sqrt($1)")
    .replace(/\^-(\d+(?:\.\d+)?)/g, "^(-$1)")
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1")
    .replace(/sqrt/g, "§")
    .replace(/(\d|\)|[a-z])(?=[a-z(§])/g, "$1*")
    .replace(/\)(?=\d)/g, ")*")
    .replace(/§/g, "sqrt");
  return t;
}

const SCOPES = [
  { x: 2, y: 3, a: 5, b: 7, h: 1.5 },
  { x: -1.5, y: 0.5, a: 2, b: -3, h: 4 },
  { x: 0.7, y: -2, a: -4, b: 1.3, h: -1 },
  { x: 3.1, y: 1.7, a: 0.4, b: 6, h: 2.2 },
];

function ev(e: string, scope: Record<string, number> = {}) {
  try {
    const v = parser.evaluate(e, scope);
    return typeof v === "number" && Number.isFinite(v) ? v : NaN;
  } catch {
    return NaN;
  }
}
const close = (a: number, b: number, tol?: number) =>
  Number.isFinite(a) &&
  Number.isFinite(b) &&
  Math.abs(a - b) <= (tol ?? 1e-7 * Math.max(1, Math.abs(b)));
const rhs = (s: string) => {
  const p = s.split(/[=≈]/);
  return p[p.length - 1];
};

export function gradeBranch(b: B, ans: unknown): number {
  const s = typeof ans === "string" ? ans.trim() : "";
  if (!s) return 0;
  switch (b.k) {
    case "choice":
    case "select":
      return s === String(b.idx) ? b.w : 0;
    case "num": {
      const v = ev(toExpr(rhs(s)));
      return b.a!.some((x) => close(v, ev(toExpr(x)), b.tol)) ? b.w : 0;
    }
    case "expr": {
      const st = toExpr(rhs(s));
      return b.a!.some((x) =>
        SCOPES.every((sc) => close(ev(st, sc), ev(toExpr(x), sc), b.tol)),
      )
        ? b.w
        : 0;
    }
    case "pt": {
      const t = toLatin(s)
        .replace(/[−–—]/g, "-")
        .replace(/\s/g, "")
        .replace(/^[A-Za-z'’′"]*/, "");
      const m = /^\((.*)\)$/.exec(t);
      if (!m) return 0;
      const got = m[1].split(/[,;،]/);
      const exp = /^\((.*)\)$/.exec(b.a![0])![1].split(",");
      return got.length === 2 &&
        got.every((g, i) => close(ev(toExpr(g)), ev(toExpr(exp[i]))))
        ? b.w
        : 0;
    }
    case "sci": {
      const t = toLatin(s)
        .toLowerCase()
        .replace(/[−–—]/g, "-")
        .replace(/[×·∙x*]/g, "*")
        .replace(/[\s()]/g, "");
      const m = /^(\d+(?:\.\d+)?)\*10\^(-?\d+)$/.exec(t);
      if (!m) return 0;
      const coef = Number(m[1]);
      if (coef < 1 || coef >= 10) return 0;
      return close(coef * Math.pow(10, Number(m[2])), ev(toExpr(b.a![0])))
        ? b.w
        : 0;
    }
    case "rad": {
      const form = toLatin(s).replace(/[\s()*×·]/g, "");
      return close(ev(toExpr(rhs(s))), ev(toExpr(b.a![0]))) &&
        new RegExp(b.form!).test(rhs(form))
        ? b.w
        : 0;
    }
    case "proof": {
      const text = nz(s.split(SEP).join(" "));
      if (text.length < 3) return 0;
      return b.cr!.reduce(
        (n, c) =>
          n + (c.all.every((g) => g.some((p) => text.includes(nz(p)))) ? 1 : 0),
        0,
      );
    }
  }
}

export function gradeAll(answers: string[][]): number[][] {
  return bank.map((q, i) => q.br.map((b, j) => gradeBranch(b, answers[i][j])));
}
