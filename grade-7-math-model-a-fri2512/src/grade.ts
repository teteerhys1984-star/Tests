import { items, units, stages } from "./exam";
export type Work = { fields: string[]; choice?: number };
/** بيانات زمنية ومُعرّف المحاولة لإرسال النتيجة إلى Google Sheets (تُملأ عند التسليم). */
export type AttemptMeta = {
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
  elapsedMs?: number;
};
export type Attempt = {
  name: string;
  work: Work[];
  points: Record<string, number[]>;
  adjust?: Record<number, number>;
  meta?: AttemptMeta;
};
export const blank = (): Attempt => ({
  name: "",
  work: items.map(() => ({ fields: [] })),
  points: {},
});
export const norm = (s = "") =>
  s
    .replace(/(\d+)\s+\(?(\d+)\)?\/\(?(\d+)\)?/g, "($1+$2/$3)")
    .replace(/(\d+)\s+\((\d+)\)\/\((\d+)\)/g, "($1+$2/$3)")
    .replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c)))
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/[أإآ]/g, "ا")
    .replace(/[ً-ْ]/g, "")
    .replace(/،/g, ",")
    .toLowerCase();
function calc(t: string, x = 0) {
  let s = norm(t)
      .replace(/(\d|\)|x)(?=x|\()/g, "$1*")
      .replace(/([)x])(?=\d)/g, "$1*"),
    p = 0;
  function atom(): number {
    let c = s[p];
    if (c === "-" || c === "+") {
      p++;
      return (c === "-" ? -1 : 1) * atom();
    }
    let v: number;
    if (c === "(" || c === "√" || c === "∛") {
      p++;
      if (c !== "(" && s[p++] !== "(") return NaN;
      v = expr();
      if (s[p++] !== ")") return NaN;
      if (c === "√") v = Math.sqrt(v);
      if (c === "∛") v = Math.cbrt(v);
    } else if (c === "x") {
      p++;
      v = x;
    } else {
      let m = s.slice(p).match(/^(?:\d+\.?\d*|\.\d+)/);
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
      let op = s[p++];
      n += (op === "+" ? 1 : -1) * prod();
    }
    return n;
  }
  if (s.length > 300) return NaN;
  const v = expr();
  return p === s.length ? v : NaN;
}
const close = (a: number, b: number) => Math.abs(a - b) < 1e-8;
const evidence: Record<number, RegExp> = {
  10: /-3|\+7/,
  11: /-9|36\/4/,
  12: /8\/18|8\+7|4\*2|18\*9|72/,
  13: /10\/10|5\*\(?-2|2\*5|-?1\*\(?-?1/,
  14: /3x-x|5\+2|2x|3-1/,
  15: /-4\+7|[23]\*?\(?-2/,
  16: /2x=14|9\+5|14\/2/,
  17: /2x=-10|2x\+4=-6|-6-4|-10\/2|3x-x/,
  18: /2000\*\(?(15%?|0?\.15)|(?:15%|0?\.15|15\/100)\)?\*2000|2000\/100\*15/,
  19: /2000-300|2000\*0?\.85|2000\*85/,
  21: /1\+7|7\+1|1\+5|5\+1|منتصف/,
  22: /منتصف|ينصف|تقاطعقطر|مركزالتناظر|ai=ic|ai=ci/,
  23: /5\*4|4\*5|القاعد.*الارتفاع/,
  24: /بالراس|متقابل/,
  25: /تناظر|متناظر|تبادل|متبادل/,
  26: /تكامل|متكامل|180-110|تحالف|مستقيم|متحالفت/,
  28: /90\*2|2\*90/,
  29: /315\/90|315=90/,
  30: /240\/4|240=4/,
};
export const credit = (i: number) =>
  i === 20
    ? 4
    : i === 21
      ? 2
      : [12, 13, 14, 15, 16, 18, 19, 22, 24, 25, 26, 28, 29, 30].includes(i)
        ? 2
        : i === 17
          ? 3
          : evidence[i]
            ? 1
            : 0;
export function rule(i: number) {
  const n = credit(i);
  const alternatives: Record<number, string> = {
    8: "يُقبل تبديل ترتيب الحدين بعد النشر.",
    9: "يُقبل متطابقتان أو متساويتان في القياس.",
    14: "يُقبل تبديل ترتيب الحدين بعد الاختصار.",
    16: "يُقبل العدد وحده أو مع اسم المجهول.",
    17: "يُقبل العدد وحده أو مع اسم المجهول.",
    20: "يُقبل الزوج المرتب مع اسم النقطة أو بدونه.",
    21: "يُقبل الزوج المرتب مع اسم النقطة أو بدونه.",
    25: "يُقبل التبادل الداخلي أو التناظر.",
    26: "يُقبل التحالف الداخلي أو التكامل.",
    27: "يُقبل تبديل ترتيب الزاويتين.",
    29: "تُقبل الساعات العشرية أو الكسرية.",
  };
  return (
    (i === 20
      ? "نقطة لكل موضع صحيح من النقاط الأربع. "
      : i === 21
        ? "نقطتان لتعيين المركز على الشبكة. "
        : n
          ? `${n} ${[22, 24, 25, 26].includes(i) ? "للتعليل الهندسي الصحيح" : "للخطوات الصحيحة الموضحة في الحل"}${n > 1 && ![22, 24, 25, 26].includes(i) ? " (درجة للعملية ودرجة لتقييمها" + (n === 3 ? " ودرجة لعزل المجهول" : "") + ")" : ""}. `
          : "") +
    `${items[i].m - n} للإجابة الصحيحة أو ما يكافئها. ${alternatives[i] || ""}`
  );
}
export function answered(a: Attempt, i: number) {
  const w = a.work[i];
  return i < 6
    ? w.choice != null
    : !!w.fields.at(-1)?.trim() && w.fields.length === stages(i).length;
}
export function mark(a: Attempt, i: number) {
  const { m, answer, options } = items[i],
    w = a.work[i],
    n = credit(i),
    raw = answered(a, i) ? norm(w.fields.at(-1)) : "",
    work = norm(w.fields.slice(0, -1).join(";").replace(/\n/g, ";"));
  let correct = false,
    steps = 0;
  const expectedUnit = norm(units[i] || (i >= 24 && i <= 26 ? "°" : ""));
  let val = raw;
  if (expectedUnit && val.endsWith(expectedUnit))
    val = val.slice(0, -expectedUnit.length);
  if (i === 16 || i === 17) val = val.replace(/^x=/, "").replace(/=x$/, "");
  if (i === 14 || i === 15) val = val.replace(/^a=/, "");
  if (i === 20 || i === 21) val = val.replace(i === 20 ? /^d=?/ : /^i=?/, "");
  if (i >= 24 && i <= 26)
    val = val.replace(new RegExp("^∠?" + (i - 23) + "="), "");
  if (i >= 28 && i <= 30)
    val = val.replace(
      ["^d=", "^t=", "^v="].map((x) => new RegExp(x))[i - 28],
      "",
    );
  if (i === 23) val = val.replace(/^s=/, "");
  if (i < 6) correct = options[w.choice ?? -1] === answer;
  else if (i === 9)
    correct =
      /^(هما)?(متساوي|متطابق|متساويتي|متساويت|متساويتين|متساويتان|متطابقتان|لهماالقياسنفسه|متساويان|متساويين|=)(فيالقياس|قياسا|بالقياس)?$/.test(
        raw,
      );
  else if (i === 20 || i === 21) {
    correct = val.replace(/[()]/g, "") === (i === 20 ? "2,5" : "4,3");
    for (const [k, p] of Object.entries(
      i === 20 ? { A: "1,1", B: "6,1", C: "7,5", D: "2,5" } : { I: "4,3" },
    ))
      if (a.points[k]?.join() === p) steps += i === 20 ? 1 : 2;
  } else if (i === 22) correct = /^(النقطة)?c(\(7,5\))?$/.test(val);
  else if (i === 27)
    correct =
      /^(110[,;و]2|2[,;و]110)$/.test(
        raw.replace(/°|∠|الزاوي[ةتين]+|المعطاة/g, ""),
      ) ||
      (/يمين|يسار/.test(raw) &&
        /اعلى|اسفل|فوق|تحت/.test(raw) &&
        raw.includes("e") &&
        raw.includes("f") &&
        !(/يمين/.test(raw) && /يسار/.test(raw)) &&
        !(/اعلى|فوق/.test(raw) && /تحت|اسفل/.test(raw)));
  else if (i === 31) correct = /^(ال)?قطار(هو)?(ال)?(اسرع)?$/.test(raw);
  else if (
    i === 29 &&
    /^(3ساعاتونصف|ثلاثساعاتونصف|3:30|3h30min|3ساعاتو30دقيقة)$/.test(raw)
  )
    correct = true;
  else if (i === 8 || i === 14)
    correct =
      [-4, -1, 0, 1, 2, 3, 7, 11].every((x) =>
        close(calc(val, x), calc(answer, x)),
      ) &&
      !/^3\(x\+2\)$/.test(val) &&
      val !== "3x+5-x+2";
  else
    correct =
      !val.includes("x") &&
      !!val &&
      close(calc(val), calc(answer.replace("x=", "").replace("°", "")));
  if (
    [10, 11, 12, 13].includes(i) &&
    val.replace(/[()]/g, "") === norm(items[i].text).replace(/[|()]/g, "")
  )
    correct = false;
  if (evidence[i]?.test(work) && !/(ليست|ليس|غيرمت|لاتت)/.test(work)) {
    steps = n;
    if (![22, 24, 25, 26].includes(i) && n > 1 && !correct) {
      steps = 1;
      if (i === 17 && work.includes("2x=-10")) steps = 2;
      if (
        work
          .split(/[;=]/)
          .some(
            (t) =>
              !t.includes("x") &&
              close(calc(t), calc(answer.replace("x=", ""))),
          )
      )
        steps = n;
    }
  }
  if (
    [12, 13, 14, 15, 16, 17, 18, 19, 23, 28, 29, 30].includes(i) &&
    work
      .split(/[;=]/)
      .some(
        (t) =>
          t.length > 2 &&
          /[+*/-]/.test(t) &&
          !t.includes("x") &&
          close(calc(t), calc(answer.replace("x=", ""))),
      )
  )
    steps = n;
  if (
    [10, 11, 12, 13, 14, 15, 16, 17].includes(i) &&
    work.replace(/[();]/g, "") === norm(items[i].text).replace(/[|()]/g, "")
  )
    steps = 0;
  if (
    [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 23, 28, 29, 30].includes(i) &&
    steps
  ) {
    for (const line of work.split(";")) {
      const sides = line
        .split("=")
        .map((t) =>
          calc(
            t.replaceAll(
              "x",
              i === 15 ? "(-2)" : i === 16 ? "(7)" : i === 17 ? "(-5)" : "?",
            ),
          ),
        )
        .filter(Number.isFinite);
      if (sides.length > 1 && sides.some((v) => !close(v, sides[0])))
        steps = Math.max(0, steps - 1);
    }
  }
  if (i === 17 && steps === 3 && !/2x=-10|-10\/2|x=-5/.test(work)) steps = 2;
  const final = correct ? m - n : 0;
  return {
    steps,
    final,
    score: a.adjust?.[i] ?? steps + final,
    used: !!(
      w.choice != null ||
      w.fields.some((f) => f?.trim()) ||
      (i === 20 && ["A", "B", "C", "D"].some((k) => a.points[k])) ||
      (i === 21 && a.points.I)
    ),
  };
}
