import type { Model, Part, Task } from "../data/types";

export type Answers = Record<string, string>;

const AR = "٠١٢٣٤٥٦٧٨٩";
const SUP: Record<string, string> = { "⁻": "-", "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };

export function clean(s: string): string {
  let t = s
    .trim()
    .replace(/[٠-٩]/g, (c) => String(AR.indexOf(c)))
    .replace(/[−–—]/g, "-")
    .replace(/[×·⋅∙]/g, "*")
    .replace(/÷/g, "/")
    .replace(/٫/g, ".")
    .replace(/√/g, "sqrt")
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => SUP[c]).join(""))
    .replace(/\\cdot|\\times/g, "*")
    .replace(/\s+/g, "")
    .replace(/[{}]/g, "")
    .toLowerCase();
  t = t.replace(/\^\((-?\d+)\)/g, "^$1").replace(/(\d)x(?=\d)/g, "$1*");
  t = t.replace(/(cm|سم|متر|درجة|°)$/, "");
  t = t.replace(/sqrt\((\w+)\)/g, "sqrt$1");
  return t;
}

function rational(t: string): { v: number; n?: number; d?: number } | null {
  const u = t.replace(/[()]/g, "").replace(/^\+/, "");
  const m = u.match(/^(-?\d+(?:\.\d+)?)(?:\/(-?\d+(?:\.\d+)?))?$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (m[2] === undefined) return { v: n };
  const d = parseFloat(m[2]);
  if (d === 0) return null;
  return { v: n / d, n: Number.isInteger(n) && Number.isInteger(d) ? n : undefined, d: Number.isInteger(n) && Number.isInteger(d) ? d : undefined };
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export function checkValue(input: string, answers: string[]): boolean {
  const x = clean(input);
  if (!x) return false;
  const rx = rational(x);
  for (const a of answers) {
    const ca = clean(a);
    const ra = rational(ca);
    if (ra && rx) {
      if (Math.abs(ra.v - rx.v) < 1e-9) {
        // عند طلب كسر مختزل يجب أن يكون الكسر المكتوب مختزلاً
        if (ra.d !== undefined && Math.abs(ra.d) > 1 && rx.n !== undefined && rx.d !== undefined) {
          if (gcd(rx.n, rx.d) !== 1 || rx.d < 0) continue;
        }
        return true;
      }
    } else if (!ra && !rx) {
      if (x === ca || x.replace(/\*/g, "") === ca.replace(/\*/g, "")) return true;
    }
  }
  return false;
}

export const nonEmpty = (v: string | undefined) => !!v && v.trim() !== "";

export interface ItemEval {
  label: string;
  max: number;
  earned: number;
  pending: number;
  attempted: boolean;
  status: "ok" | "no" | "part" | "pend" | "skip";
  checks: boolean[];
}
export interface SecEval {
  name: string;
  take: number;
  perItem: number;
  items: ItemEval[];
  chosen: number[];
  max: number;
  earned: number;
  pending: number;
  attempted: number;
}
export interface Evaluation {
  secs: SecEval[];
  earned: number;
  pending: number;
  max: number;
  attemptedAll: number;
}

const weights = (parts: Part[]) => {
  const tot = parts.reduce((s, p) => s + (p.w ?? 1), 0);
  return parts.map((p) => ((p.w ?? 1) / tot));
};
export const partMarks = (task: Task, perItem: number) => weights(task.parts).map((w) => +(w * perItem).toFixed(2));

function evalTask(task: Task, prefix: string, ans: Answers, perItem: number, label: string): ItemEval {
  const ms = partMarks(task, perItem);
  let earned = 0, pending = 0, attempted = false;
  const checks: boolean[] = [];
  task.parts.forEach((p, j) => {
    const v = ans[`${prefix}_${j}`];
    if (nonEmpty(v)) attempted = true;
    if (p.t === "p") {
      if (nonEmpty(v)) pending += ms[j];
      checks.push(false);
      return;
    }
    let ok = false;
    if (nonEmpty(v)) ok = p.t === "v" ? checkValue(v, p.ans ?? []) : Number(v) === p.a;
    if (ok) earned += ms[j];
    checks.push(ok);
  });
  const hasAuto = task.parts.some((p) => p.t !== "p");
  let status: ItemEval["status"] = "skip";
  if (attempted) {
    if (pending > 0 && earned === 0) status = "pend";
    else if (earned === 0) status = hasAuto ? "no" : "pend";
    else if (earned + pending >= perItem - 0.01 && pending === 0) status = "ok";
    else status = "part";
  }
  return { label, max: perItem, earned, pending, attempted, status, checks };
}

export function evaluate(model: Model, ans: Answers): Evaluation {
  const secs: SecEval[] = [];
  // السؤال الأول
  const q1: ItemEval[] = model.mcq.map((m, i) => {
    const v = ans[`m${i}`];
    const attempted = nonEmpty(v);
    const ok = attempted && Number(v) === m.a;
    return { label: `الأول · ${i + 1}`, max: 14, earned: ok ? 14 : 0, pending: 0, attempted, status: !attempted ? "skip" : ok ? "ok" : "no", checks: [ok] };
  });
  // السؤال الثاني
  const q2: ItemEval[] = model.blanks.map((b, i) => {
    let attempted = false, good = 0, total = 0;
    const checks: boolean[] = [];
    if (b.kind === "v") {
      total = 1;
      const v = ans[`b${i}`];
      if (nonEmpty(v)) attempted = true;
      const ok = nonEmpty(v) && checkValue(v, b.ans ?? []);
      if (ok) good++;
      checks.push(ok);
    } else {
      total = b.gaps!.length;
      b.gaps!.forEach((g, k) => {
        const v = ans[`b${i}_${k}`];
        if (nonEmpty(v)) attempted = true;
        const ok = nonEmpty(v) && Number(v) === g.a;
        if (ok) good++;
        checks.push(ok);
      });
    }
    const earned = +(10 * (good / total)).toFixed(2);
    return { label: `الثاني · ${i + 1}`, max: 10, earned, pending: 0, attempted, status: !attempted ? "skip" : good === total ? "ok" : good === 0 ? "no" : "part", checks };
  });
  const ex = model.ex.map((t, i) => evalTask(t, `e${i}`, ans, 75, `التمرين ${i + 1}`));
  const pb = model.pb.map((t, i) => evalTask(t, `p${i}`, ans, 100, `المسألة ${i + 1}`));
  const defs: [string, number, number, ItemEval[]][] = [
    ["السؤال الأول — اختيار من متعدد", 5, 14, q1],
    ["السؤال الثاني — أكمل", 3, 10, q2],
    ["التمارين", 4, 75, ex],
    ["المسائل", 2, 100, pb],
  ];
  let earned = 0, pending = 0, max = 0, attemptedAll = 0;
  for (const [name, take, perItem, items] of defs) {
    const order = items
      .map((it, i) => ({ it, i }))
      .filter((x) => x.it.attempted)
      .sort((a, b) => b.it.earned + b.it.pending * 0.01 - (a.it.earned + a.it.pending * 0.01))
      .slice(0, take);
    const chosen = order.map((x) => x.i);
    const e = order.reduce((s, x) => s + x.it.earned, 0);
    const p = order.reduce((s, x) => s + x.it.pending, 0);
    secs.push({ name, take, perItem, items, chosen, max: take * perItem, earned: e, pending: p, attempted: items.filter((x) => x.attempted).length });
    earned += e; pending += p; max += take * perItem; attemptedAll += items.filter((x) => x.attempted).length;
  }
  return { secs, earned, pending, max, attemptedAll };
}

export const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ""));
