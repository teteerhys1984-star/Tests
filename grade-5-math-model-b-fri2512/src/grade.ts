import { qs } from "./exam";
export type Work = Record<string, string>;
export type AttemptMeta = {
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
  elapsedMs?: number;
};
export type Attempt = {
  name: string;
  answers: Work[];
  review?: Record<number, number[]>;
  meta?: AttemptMeta;
};
export function fields(i: number) {
  if (i === 10) return ["A", "B", "C"];
  if (i === 11) return ["D", "الإحداثيات"];
  if (i === 18) return ["2020", "2022", "2023"];
  if (i === 21) return ["DC", "AD"];
  return ["النتيجة النهائية"];
}
export const complete = (w: Work, i: number) =>
  fields(i).every((f) => w[f]?.trim());
export function digits(s: string) {
  return s
    .replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) % 16))
    .replace(/٫/g, ".");
}
const norm = (s = "") =>
  digits(s)
    .replace(/[\sـً-ْ]/g, "")
    .replace(/[،؛;]/g, ",")
    .replace(/−/g, "-")
    .replace(/[×*]/g, "*")
    .replace(/÷/g, "/")
    .toUpperCase();
function calc(s: string) {
  let p = 0;
  function atom(): number {
    if (s[p] === "-") {
      p++;
      return -atom();
    }
    if (s[p] === "(") {
      p++;
      const n = sum();
      return s[p++] === ")" ? n : NaN;
    }
    const m = s.slice(p).match(/^(?:\d+\.?\d*|\.\d+)/);
    if (!m) return NaN;
    p += m[0].length;
    return Number(m[0]);
  }
  function product() {
    let n = atom();
    while (s[p] === "*" || s[p] === "/") {
      const op = s[p++],
        b = atom();
      n = op === "*" ? n * b : n / b;
    }
    return n;
  }
  function sum() {
    let n = product();
    while (s[p] === "+" || s[p] === "-") {
      const op = s[p++],
        b = product();
      n = op === "+" ? n + b : n - b;
    }
    return n;
  }
  const n = sum();
  return p === s.length ? n : NaN;
}
function equal(a: string, b: string) {
  if (
    (/CM|سم/i.test(a) && !/cm/i.test(b)) ||
    (/°|درجة/.test(a) && !b.includes("°"))
  )
    return false;
  let s = norm(a)
    .replace(/^(?:[A-G]{1,2}|∠B)=/, "")
    .replace(/(?:CM|سم|°|درجة)$/, "");
  const n = calc(norm(b).replace(/CM|°/g, ""));
  return s.split("=").every((x) => Math.abs(calc(x) - n) < 1e-9);
}
const xy = (s = "") =>
  norm(s)
    .replace(/^[ABCD]=?/, "")
    .replace(/^\((.*)\)$/, "$1");
export function rubric(i: number, w: Work = {}, manual?: number[]) {
  const q = qs[i],
    v = fields(i).map((f) => w[f] || ""),
    a = v[0],
    s = norm(a),
    r = norm([w.rule, w.steps, w.sub].join(" ")),
    parts: { label: string; m: number; score: number }[] = [];
  const add = (label: string, m: number, yes: boolean) =>
    parts.push({ label, m, score: manual?.[parts.length] ?? (yes ? m : 0) });
  const final = (ok: boolean, m = q.m) => add("الإجابة الصحيحة", m, ok);
  if (i === 10 || i === 18) {
    v.forEach((x, k) =>
      add(
        fields(i)[k],
        2,
        i === 10
          ? xy(x) === ["1,1", "4,1", "4,3"][k]
          : equal(x, ["10", "15", "20"][k]),
      ),
    );
  } else if (i === 11) {
    add("تحديد النقطة", 2, xy(a) === "1,3");
    add("الإحداثيات", 2, xy(v[1]) === "1,3");
  } else if (i === 6) {
    const pair = xy(a).split(",");
    add("الإحداثي الأفقي", 2, /^-?5$/.test(pair[0]));
    add("الإحداثي الرأسي", 1, pair.length === 2 && equal(pair[1], "0"));
  } else if (i === 8)
    final(
      /^(?:متساويان|متساويين|متطابقان|متطابقين|لهماالطولنفسه)(?:فيالطول|بالطول|طولا)?$/.test(
        s,
      ),
    );
  else if (i === 17) {
    let arr = s.split(/[,<]/);
    if (arr.length !== 4) arr = a.trim().split(/\s+/);
    q.key
      .split(",")
      .forEach((x, j) => add("الموضع " + (j + 1), 1, equal(arr[j] || "", x)));
    add("ترتيب كامل", 1, arr.length === 4 && parts.every((p) => p.score > 0));
  } else if (i === 21) {
    add("DC", 2, equal(a, "6 cm"));
    add("AD", 2, equal(v[1], "4 cm"));
    add(
      "تعليل تساوي المتقابلين",
      1,
      /متقابل.*(?:تساو|تطابق)|(?:DC=AB|AB=DC).*(?:AD=BC|BC=AD)|(?:تساو|تطابق).*متقابل/.test(
        r,
      ) && !r.includes("غير"),
    );
  } else if (i === 22) {
    final(equal(a, "60°"), 2);
    add(
      "تعليل تساوي الزاويتين المتقابلتين",
      2,
      /متقابل.*(?:تساو|تطابق)|B=∠?D|D=∠?B|تساو.*متقابل/.test(r) &&
        !r.includes("غير"),
    );
  } else if (i === 24) {
    final(a === q.key, 1);
    add(
      "بيان اختلاف طولي الضلعين",
      2,
      /6≠4|4≠6|AB≠BC|BC≠AB|مختلف|غيرمتساوي|ليست?متساوي|لاتتساوى|لايتساوى|غيرمتطابق/.test(
        r,
      ),
    );
  } else if (i === 23 || i === 28) {
    const b = i === 23 ? "6" : "8",
      c = i === 23 ? "4" : "5";
    const work = r.replace(/3\+2|2\+3/g, "5");
    const valid =
      [b + "+" + c, c + "+" + b].some(
        (x) =>
          work.includes("2*(" + x + ")") ||
          work.includes("(" + x + ")*2") ||
          work.includes(x + "+" + x),
      ) ||
      work.includes(b + "+" + b + "+" + c + "+" + c) ||
      work.includes("2*" + b + "+2*" + c);
    add(
      "علاقة المحيط",
      1,
      valid || /الطول.*العرض|AB\+BC|مجموع.*أضلاع|مجموع.*اضلاع/.test(r),
    );
    add("التعويض بالأطوال", 1, valid || work.includes("2*" + (+b + +c)));
    final(equal(a, q.key) && !/[+*]/.test(s.split("=").pop()!), 3);
  } else if (i === 15) {
    add(
      "مضاعفات أو تحليل صحيح",
      1,
      /8,16,24|12,24|8\*3|12\*2|2\*2\*2\*3/.test(r),
    );
    final(equal(a, q.key), 4);
  } else if ([12, 13, 14, 26, 27].includes(i)) {
    const tests: Record<number, RegExp> = {
      12: /1245000\+259631|259631\+1245000|1245\+259|1504000\+631/,
      13: /5825100-128(872|000)|5697100-872/,
      14: /425\*(10|2)|4250\+850|850\+4250|12\*425|425\*12/,
      26: /3\+2|2\+3|BE\+EC|EC\+BE/,
      27: /8\+2|2\+8|DC\+CG|CG\+DC/,
    };
    add("كتابة العملية أو تفكيكها", 1, tests[i].test(r));
    final(equal(a, q.key) && !/[+*-]/.test(s.split("=").pop()!), q.m - 1);
  } else if (i === 9)
    final(equal(a, q.key) || /^0?\.5=5\/10$/.test(s) || s === "5/10");
  else final(q.options ? a === q.key : equal(a, q.key));
  return parts;
}
export const score = (i: number, w: Work, manual?: number[]) =>
  rubric(i, w, manual).reduce((s, x) => s + x.score, 0);
