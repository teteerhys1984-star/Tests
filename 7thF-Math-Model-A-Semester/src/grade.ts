import { items, units, stages, TOTAL } from "./exam";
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
    .replace(/[−–—]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/[′’‘`´ʹ]/g, "'")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[ً-ْ]/g, "")
    .replace(/،/g, ",")
    .toLowerCase();
// نص عادي للتقرير النصي
export const plain = (s = "") =>
  s
    .replace(/\|/g, "")
    .replace(/^TEX:/, "")
    .replace(/\\dfrac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
    .replace(/\\underline\{[^}]*\}/g, "____")
    .replace(/\\[ ,]/g, " ")
    .replace(/\\/g, "");
function calc(t: string, x = 0) {
  let s = norm(t)
      .replace(/[yz]/g, "x")
      .replace(/(\d|\)|x)(?=x|\()/g, "$1*")
      .replace(/([)x])(?=\d)/g, "$1*")
      .replace(/\[/g, "(")
      .replace(/\]/g, ")"),
    p = 0;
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
  if (s.length > 300) return NaN;
  const v = expr();
  return p === s.length ? v : NaN;
}
const close = (a: number, b: number, e = 1e-8) => Math.abs(a - b) < e;
// درجة الخطوات (من أصل درجة الفرع) للفروع الكتابية
const stepMarks: Record<number, number> = {
  10: 20,
  11: 20,
  12: 20,
  13: 20,
  15: 20,
  16: 40,
  17: 40,
  21: 10,
  22: 10,
};
export const credit = (i: number) => stepMarks[i] || 0;
// الدليل على صحة الخطوات (يُطبّق على نص خطوات الحل بعد التطبيع)
const evidence: Record<number, RegExp> = {
  10: /-?4\*5|5\*\(?-?4|-?20\/10|10x=|-?4\/10\*5|-?4\/2|-2\/5/,
  11: /-z=-17|-2-15|z=17|-17/,
  12: /-4\+5|-4-\(?-5|1\/\(?-2|\(-4\)|-4\+\(?\+?5/,
  13: /1\/6|2\/12|8\*|8\/6/,
  15: /45-30/,
  16: /بالراس|متقابل|راس|تقابل/,
  17: /12|-1\.8|-0\.6|-0\.5|0\.25|0\.8/,
  21: /يحافظ|تحافظ|محافظ|متساوي|تساوي|متطابق|تناظر|نظير|مركزي/,
  22: /يحافظ|تحافظ|محافظ|يوازي|موازي|مركزي|نظير|تناظر/,
};
export function rule(i: number) {
  const { m, kind } = items[i];
  const n = credit(i);
  const alt: Record<number, string> = {
    14: "تُقبل الصيغة المكافئة للعبارة |y−30|.",
    16: "تُقبل القيمة مع الرمز ° أو بدونه.",
    17: "للنتيجة الجزئية: 10 درجات لكل زوج متجاور مرتب صحيحاً من الأزواج الأربعة.",
    20: "تُقبل الكتابة A′ أو A'.",
    22: "يُشترط ذكر التناظر المركزي وخاصية حفظ التوازي ثم الاستنتاج.",
  };
  if (kind !== "work") return `${m} درجات للاختيار الصحيح، ولا درجة جزئية.`;
  return (
    (n
      ? `${n} للخطوات والتعليل الصحيح الموضح في الحل (نصف الدرجة تُمنح إذا كانت الخطوات جزئية أو الناتج خاطئاً). `
      : "") +
    `${m - n} للنتيجة النهائية الصحيحة أو ما يكافئها. ` +
    (alt[i] || "")
  ).replace(/\|/g, "");
}
export function answered(a: Attempt, i: number) {
  const w = a.work[i];
  return items[i].kind !== "work"
    ? w.choice != null
    : !!w.fields[stages(i).length - 1]?.trim();
}
const ORDER = [-11 / 6, -2 / 3, -7 / 12, 1 / 4, 5 / 6];
export function mark(a: Attempt, i: number) {
  const { m, answer, options, kind } = items[i],
    w = a.work[i],
    n = credit(i),
    fin = w.fields[stages(i).length - 1] || "",
    raw = answered(a, i) ? norm(fin) : "",
    work = norm(
      w.fields
        .slice(0, -1)
        .join(";")
        .replace(/\n/g, ";"),
    );
  let correct = false,
    steps = 0,
    partial = -1;
  let val = raw
    .replace(/(°|درجه|درجة|سنه|سنة|سنوات)$/, "")
    .replace(/^∠?[xyz]?=/, "")
    .replace(/=[xyz]$/, "");
  const ans = answer.replace(/^[xz]=/, "").replace("°", "");
  if (kind !== "work") correct = options[w.choice ?? -1] === answer;
  else if (i === 14) {
    const v = raw.replace(/^y=/, "");
    correct =
      !!v &&
      !/x/.test(v) &&
      /y/.test(v) &&
      [-3, 0, 1, 2, 5, 40].every((t) =>
        close(calc(v.replace(/y/g, "x"), t), t - 30),
      );
  } else if (i === 17) {
    const vs = raw
      .split(/[,;<]/)
      .filter(Boolean)
      .map((t) => calc(t));
    if (vs.length === 5 && vs.every(Number.isFinite)) {
      const pool = [...ORDER];
      const okSet = vs.every((v) => {
        const k = pool.findIndex((e) => close(e, v, 0.01));
        if (k < 0) return false;
        pool.splice(k, 1);
        return true;
      });
      if (okSet) {
        const good = vs.filter((v, k) => k < 4 && v < vs[k + 1]).length;
        partial = Math.round(((m - n) * good) / 4);
        correct = good === 4;
      } else partial = 0;
    } else partial = 0;
  } else if (i === 18) correct = /مركزي/.test(raw);
  else if (i === 19) correct = /محوري/.test(raw);
  else if (i === 20) correct = /a'$/.test(raw) && !/[b-z]'?$/.test(raw);
  else if (i === 22) correct = /∥|متواز|يواز|موازي|\/\//.test(raw);
  else
    correct =
      !!val &&
      !/[a-z]/.test(val) &&
      close(calc(val), calc(ans));
  // الخطوات
  if (n) {
    const lines = work.split(/[;=]/);
    const computed =
      ![16, 21, 22, 17].includes(i) &&
      lines.some(
        (t) =>
          t.length > 2 &&
          /[+*/-]/.test(t) &&
          !/[a-z]/.test(t) &&
          close(calc(t), calc(ans)),
      );
    const copied =
      work.replace(/[();]/g, "") ===
      norm(items[i].text).replace(/[|()]/g, "").replace(/^tex:/, "");
    const hit = !!evidence[i]?.test(work) && !/(ليست|ليس|غيرمت|لاتت)/.test(work);
    if (!copied && (computed || hit))
      steps = [16, 21, 22].includes(i) || computed || correct ? n : n / 2;
  }
  const final =
    kind !== "work"
      ? correct
        ? m
        : 0
      : partial >= 0
        ? partial
        : correct
          ? m - n
          : 0;
  return {
    steps,
    final,
    score: a.adjust?.[i] ?? steps + final,
    used: !!(w.choice != null || w.fields.some((f) => f?.trim())),
  };
}
export const sum = (a: Attempt) =>
  items.reduce((s, _, j) => s + mark(a, j).score, 0);
export const percent = (a: Attempt) => Math.round((sum(a) / TOTAL) * 100);
export { units };
