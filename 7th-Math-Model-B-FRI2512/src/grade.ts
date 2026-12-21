import { qs, type Work } from "./exam";
import { evaluate } from "mathjs/number";
export const clean = (s = "") =>
  s
    .replace(/(\d+) +\((\d+)\)\/\((\d+)\)/g, "($1+$2/$3)")
    .replace(/(\d+) +(\d+)\/(\d+)/g, "($1+$2/$3)")
    .toLowerCase()
    .replace(/[\u064b-\u065fـ\s]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁴/g, "^4")
    .replace(/،/g, ",")
    .replace(/\[/g, "(")
    .replace(/\]/g, ")");
function value(s: string) {
  s = clean(s)
    .replace(/°/g, "")
    .replace(/√\(/g, "sqrt(")
    .replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, "");
  if (
    !s ||
    s.length > 130 ||
    !/^[0-9+*/^.()\-]+$/.test(s.replace(/sqrt\(/g, "(")) ||
    s.includes("//")
  )
    return NaN;
  try {
    const n = evaluate(s);
    return typeof n === "number" ? n : NaN;
  } catch {
    return NaN;
  }
}
const equal = (s: string, n: number) => Math.abs(value(s) - n) < 1e-8;
function factors(s: string, n: number) {
  if (!equal(s, n)) return false;
  s = s.replace(/[()]/g, "");
  return equal(s, n) && s.split("*").every((x) => /^[2357](\^[1-9])?$/.test(x));
}
export const alts: Record<number, string> = {
  6: "8 مليارات",
  8: "لا يلتقيان، لا يتقاطعان مهما امتدا في المستوى",
  9: "متوازيان فقط",
  10: "503 مليون",
  11: "قائمة مفصولة بفواصل أو بعلامة أكبر من",
  16: "أي ترتيب للعوامل الأولية أو كتابتها بالقوى",
  20: "(3,5)",
  21: "(4,3)",
  22: "النقطة D",
  27: "2 و 1",
  29: "9/2 h أو 270 min",
  31: "الأولى أو 1",
};
export function grade(i: number, w: Work, _all: Work[]) {
  const q = qs[i],
    parts: { rule: string; max: number; got: number }[] = [];
  let left = q.m;
  function add(rule: string, max: number, ok: boolean) {
    parts.push({ rule, max, got: ok ? max : 0 });
    left -= max;
  }
  const raw = clean(w.final),
    r = raw.split("=").pop()!,
    s = clean(
      [
        w.formula,
        w.sub,
        w.steps,
        w.reason,
        w.notes,
        raw.includes("=") ? raw : "",
      ]
        .filter(Boolean)
        .join(";")
        .replace(/[\n؛]/g, ";"),
    ).replace(/°/g, ""),
    u = clean(w.unit),
    f = clean(w.formula),
    proof = clean(w.reason);
  const expr = s
    .split(/[;=,\n]/)
    .map((a) => a.replace(/[\u0600-\u06ff:°]/g, ""));
  const calc = (n: number) =>
    expr.some((x) => /[*/+^-]/.test(x) && equal(x, n));
  const has = (p: RegExp) => p.test(s);
  let ok =
    i < 6 ? w.final === q.key : equal(r, parseFloat(q.key.replace(/ /g, "")));
  if (i === 7 || (i >= 24 && i <= 26))
    ok = equal(r.replace(/درجه$/, ""), i === 7 ? 180 : i === 26 ? 115 : 65);
  if (i === 6) ok ||= /^8مليار(ات)?$/.test(r);
  if (i === 8)
    ok =
      /^(مستقيمان)?(في(نفس)?المستوي(نفسه)?|في(نفس)?المستوى(نفسه)?)?(و)?(لايتقاطعان|لايلتقيان|لايتلاقيان|غيرمتقاطعين|ليسلهمااي?نقطهمشتركه)/.test(
        r,
      ) && !r.includes("الا");
  if (i === 9) ok = /^متوازي(ان|ين)(فقط)?$/.test(r);
  if (i === 10) ok ||= r === "503مليون";
  if (i === 11) {
    let a = r.split(/[>,;؛]/);
    if (r.includes("<")) a = r.split("<").reverse();
    ok = a.join(",") === "5600368,2978561,999999";
  }
  if (i === 12)
    add(
      "حساب الضرب أو إظهار ترتيب مكافئ",
      1,
      calc(24) || has(/24\/4|8\*3\/4|8\/4\*3/),
    );
  if (i === 13) {
    add("حساب القوة", 1, (has(/121/) && !has(/11\^2=(?!121)/)) || calc(121));
    add("حساب الضرب", 1, has(/121\+20|20\+121|4\*5=20|20=4\*5/) || calc(20));
  }
  if (i === 14) {
    add(
      "تفكيك المقسوم أو حساب جزء من خارج القسمة",
      1,
      has(/4500|300\+4|45\/15|15\*300|304\*15/) || calc(300),
    );
    add("إتمام القسمة أو التحقق بالضرب", 1, calc(304) || calc(4560));
  }
  if (i === 15)
    add(
      "تفكيك الضرب أو استعمال ضرب مكافئ",
      1,
      calc(3900) || calc(15600) || has(/156\*100|15600\/4|25\*100/),
    );
  if (i === 16) {
    ok = factors(r, 80);
    add(
      "استخراج عامل أولي مع قسمة صحيحة أو تحليل مكتمل",
      1,
      ok || has(/80\/2=40|80=2\*40|80=5\*16|80\/5=16/),
    );
    add(
      "تحديد قوة العامل 2 أو تكراره أربع مرات",
      1,
      ok || /2\^4|2\*2\*2\*2/.test(s + r),
    );
  }
  if (i === 17 || i === 19) {
    for (const n of i === 17 ? [42, 28] : [14, 20])
      add(
        "التحليل الأولي للعدد " + n,
        1,
        expr.some((x) => factors(x, n)),
      );
    add(
      i === 17
        ? "اختيار جداء العوامل المشتركة"
        : "اختيار جداء العوامل بأكبر أس",
      i === 17 ? 1 : 2,
      [...expr, r].some((x) => factors(x, i === 17 ? 14 : 140)),
    );
  }
  if (i === 18) {
    add("جمع القيم الأربع", 1, calc(320) || has(/320\/4/));
    add(
      "القسمة على عدد القيم",
      1,
      (has(/\/4/) && calc(80)) || /مجموع.*\/.*عدد/.test(f),
    );
  }
  if (i === 20 || i === 21) {
    const plot = JSON.parse(w.plot || "{}");
    for (const [p, v] of Object.entries(
      i === 20 ? { A: "1,1", B: "5,1", C: "7,5", D: "3,5" } : { I: "4,3" },
    ))
      add("تعيين " + p + " على الشبكة", 1, String(plot[p]) === v);
    ok = (i === 20 ? /^d?\(?3,5\)?$/ : /^i?\(?4,3\)?$/).test(r);
  }
  if (i === 22) {
    ok = /^(النقطه)?d$/.test(r);
    add(
      "تحديد المنتصف أو تنصيف القطرين",
      1,
      /منتصف|تنصف|ينصف|يتناصف|bi=id|di=ib/.test(proof),
    );
    add(
      "ربط المركز بالقطعة أو القطرين",
      1,
      /bd|db|قطر/.test(proof) && /منتصف|تنصف|ينصف|يتناصف/.test(proof),
    );
  }
  if (i === 23) {
    add(
      "ضرب القاعدة بالارتفاع",
      1,
      (calc(16) && has(/4\*4|4\^2/)) || /قاعده.*\*.*ارتفاع|b\*h/.test(f),
    );
    ok =
      equal(r.replace(/وحدات?مربعه|وحدهمربعه|وحده\^2/, ""), 16) &&
      (!u || /^(وحدهمربعه|وحداتمربعه|وحده\^2)$/.test(u));
  }
  if (i >= 24 && i <= 26) {
    const test = [
      /متقابل.*راس|تقابل.*راس/,
      /متناظر|تناظر|متبادل.*داخل|تبادل.*داخل/,
      /متكامل|تكامل|مستقيم|مجموع.*180|متحالف/,
    ][i - 24];
    add(
      "ذكر العلاقة الهندسية الصحيحة",
      1,
      test.test(proof) && !proof.includes("ليست"),
    );
    if (i === 26)
      add("طرح الزاوية المعلومة من المستقيمة", 1, calc(115) && has(/180-65/));
  }
  if (i === 27)
    ok = /^(1[,و;]2|2[,و;]1)$/.test(r.replace(/∠|الزاويتان|الزاويه/g, ""));
  if (i >= 28 && i < 31) {
    const j = i - 28,
      n = [240, 4.5, 75][j],
      unit = ["km", "h", "km/h"][j],
      embedded = r.match(/(km\/h|km|h|min)$/)?.[0],
      used = u || embedded;
    const num = r.replace(/(km\/h|km|h|min)$/, "");
    ok =
      equal(num, i === 29 && used === "min" ? 270 : n) ||
      (i === 29 && /^4hو?30min$/.test(r));
    const sub = [/80\*3|3\*80/, /360\/80/, /150\/2/][j].test(s) && calc(n);
    add(
      "كتابة العلاقة أو تطبيقها عددياً",
      1,
      [
        /سرعه\*الزمن|زمن\*السرعه|v\*t|t\*v/,
        /مسافه\/السرعه|[ds]\/v/,
        /مسافه\/الزمن|[ds]\/t/,
      ][j].test(f) || sub,
    );
    if (i !== 30) add("تعويض القيم بالترتيب الصحيح", 1, sub);
    add(
      "تحديد الوحدة المناسبة",
      1,
      used === unit || (i === 29 && used === "min"),
    );
  }
  if (i === 31)
    ok = /^(السياره)?(الاولي|الاولى|اولى|1)(هي)?(الاسرع|اسرع)?$/.test(r);
  add(i < 6 ? "اختيار الإجابة الصحيحة" : "صحة النتيجة النهائية", left, !!ok);
  const answered = !!(raw || s || (w.plot && w.plot !== "{}") || u),
    auto = parts.reduce((v, x) => v + x.got, 0),
    total = w.review === undefined ? auto : Number(w.review);
  return { parts, total, auto, answered };
}
export function report(a: Work[]) {
  const rows = a.map((w, i) => grade(i, w, a)),
    sum = rows.reduce((n, x) => n + x.total, 0),
    right = rows.filter((x, i) => x.total === qs[i].m).length,
    blank = rows.filter((x) => !x.answered).length;
  return { rows, sum, right, blank, wrong: rows.length - blank - right };
}
