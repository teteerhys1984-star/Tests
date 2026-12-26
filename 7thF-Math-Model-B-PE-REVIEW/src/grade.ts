import { items, units } from "./exam";
export type Work = { fields: string[]; choice?: number };
export type Attempt = {
  name: string;
  work: Work[];
  adjust?: Record<number, number>;
};
export const blank = (): Attempt => ({
  name: "",
  work: items.map(() => ({ fields: [] })),
});
export const norm = (s = "") =>
  s
    .replace(/(\d+)\s+\(?(\d+)\)?\/\(?(\d+)\)?/g, "($1+$2/$3)")
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ـ/g, "")
    .replace(/[ً-ْ]/g, "")
    .replace(/،/g, ",")
    .toLowerCase();
function calc(t: string, x = 0) {
  const s = norm(t)
    .replace(/(\d|\)|x)(?=x|\()/g, "$1*")
    .replace(/([)x])(?=\d)/g, "$1*");
  let p = 0;
  function atom(): number {
    const c = s[p];
    if (c === "-" || c === "+") {
      p++;
      return (c === "-" ? -1 : 1) * atom();
    }
    let v: number;
    if (c === "(" || c === "√") {
      p++;
      if (c !== "(" && s[p++] !== "(") return NaN;
      v = expr();
      if (s[p++] !== ")") return NaN;
      if (c === "√") v = Math.sqrt(v);
    } else if (c === "x") {
      p++;
      v = x;
    } else {
      const m = s.slice(p).match(/^(?:\d+\.?\d*|\.\d+)/);
      if (!m) return NaN;
      p += m[0].length;
      v = Number(m[0]);
    }
    if (s[p] === "^") {
      p++;
      v = v ** atom();
    }
    if (s[p] === "%") {
      p++;
      v /= 100;
    }
    return v;
  }
  function prod() {
    let n = atom();
    while (s[p] === "*" || s[p] === "/") {
      const op = s[p++],
        v = atom();
      n = op === "*" ? n * v : n / v;
    }
    return n;
  }
  function expr() {
    let n = prod();
    while (s[p] === "+" || s[p] === "-") {
      const op = s[p++];
      n += (op === "+" ? 1 : -1) * prod();
    }
    return n;
  }
  if (s.length > 300 || !s) return NaN;
  const v = expr();
  return p === s.length ? v : NaN;
}
const close = (a: number, b: number) => Math.abs(a - b) < 1e-8;
const equiv = (a: string, b: string) =>
  [-4, -1, 0, 1, 2, 3, 7, 11].every((x) => close(calc(a, x), calc(b, x)));
const segments = (s = "") =>
  norm(s)
    .split(/[;=\n]/)
    .filter(Boolean);
/** a segment with an arithmetic operation (no unknown) that evaluates to one of the targets */
const shows = (s: string | undefined, targets: number[]) =>
  segments(s).some(
    (t) =>
      !t.includes("x") &&
      /[\d)][+*/-][\d(+-]/.test(t) &&
      targets.some((v) => close(calc(t), v)),
  );
const clean = (raw: string, i: number) => {
  let v = norm(raw);
  const u = norm(units[i] || "");
  if (u && v.endsWith(u)) v = v.slice(0, -u.length);
  return v
    .replace(/^(x|p|s|c|a|المساحه|المحيط|الطول|l)=/, "")
    .replace(/=x$/, "")
    .replace(/(وحده|وحدات|وحدهطول|cm|سم)(\^?2)?$/, "");
};
const base =
  "(?:طولالقاعده|القاعده|ق|ab|ba|dc|cd|b)",
  height = "(?:الارتفاع|ارتفاع|ع|h|am|ma)";
const formulaRe = new RegExp(
  `^(?:${base}\\*${height}|${height}\\*${base})(?:المناظرلها|المتعلقبها)?$`,
);
function formula(raw = "") {
  const v = norm(raw)
    .replace(/^(المساحه|مساحهالشكل|مساحهمتوازيالاضلاع|s|a)=/, "")
    .replace(/[¯↔()]/g, "")
    .replace(/×/g, "*");
  return formulaRe.test(v);
}
const keywords = (
  sets: RegExp[][],
  m: number,
  text: string,
): number => {
  if (/ليست|ليس|غيرمتوازي|غيرمتساوي|غيرمتقابل/.test(text)) return 0;
  let best = 0;
  for (const set of sets) {
    const g = set.filter((r) => r.test(text)).length;
    const sc = g === set.length ? m : g === 0 ? 0 : set.length === 3 && g === 2 ? 3 : 2;
    best = Math.max(best, sc);
  }
  return best;
};
const textSets: Record<string, RegExp[][]> = {
  "3.0": [[/رباعي/, /متقابل/, /توازي/]],
  "3.1": [[/توازي/, /تساوي|متطابق/]],
  "3.2": [
    [/متقابل/, /تساوي/],
    [/متتالي|متجاور|متحالف/, /تكامل|180/],
  ],
  "3.3": [[/تقاطع|منتصف/, /قطر/]],
};
export function rule(i: number) {
  return items[i].rule;
}
export function answered(a: Attempt, i: number) {
  const w = a.work[i];
  return items[i].kind === "choice"
    ? w.choice != null
    : !!w.fields.at(-1)?.trim() && w.fields.length === items[i].stages.length;
}
export function mark(a: Attempt, i: number) {
  const it = items[i],
    w = a.work[i],
    f = w.fields,
    last = answered(a, i) ? f.at(-1)! : "";
  let steps = 0,
    final = 0;
  if (it.kind === "choice") {
    final = it.options[w.choice ?? -1] === it.answer ? it.m : 0;
  } else if (it.kind === "text") {
    final = keywords(textSets[`${it.q}.${it.j}`], it.m, norm(f[0]));
    if (it.q === 3 && it.j === 2 && !/متقابل|متتالي|متجاور|متحالف/.test(norm(f[0])))
      final = 0;
  } else if (it.kind === "formula") {
    final = formula(last)
      ? it.m
      : /القاعده|الارتفاع/.test(norm(last)) ||
          /^5\*3$|^3\*5$/.test(norm(last))
        ? it.m / 2
        : 0;
  } else if (it.kind === "expr") {
    const v = clean(last, i);
    final = equiv(v, it.value!) ? it.m - it.steps : 0;
    if (it.steps) {
      const work = norm(f[0]).replace(/^(p|المحيط)=/, "");
      if (equiv(work, "2x+3") || equiv(work, it.value!)) steps = it.steps;
    }
  } else {
    // numeric calculation
    const target = calc(it.value!);
    const v = clean(last, i);
    final =
      v && !v.includes("x") && close(calc(v), target) ? it.m - it.steps : 0;
    if (it.q === 1 && it.j === 2) {
      // x = 4 substitution in the perimeter
      if (shows(f[0], [22, 11])) steps = it.steps;
    } else if (it.q === 4) {
      if (formula(f[0])) steps += 3;
      if (shows(f[1], [15])) steps += 3;
    } else if (shows(f[0], [target])) steps = it.steps;
  }
  const used = !!(w.choice != null || f.some((t) => t?.trim()));
  return {
    steps,
    final,
    score: a.adjust?.[i] ?? steps + final,
    used,
  };
}
