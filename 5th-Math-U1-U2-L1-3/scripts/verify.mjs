import { QUESTIONS, EXAM_TOTAL, ALL_BRANCHES } from "/tmp/exam.mjs";

let pass = 0;
let fail = 0;
const ok = (cond, msg) => {
  if (cond) {
    pass++;
  } else {
    fail++;
    console.error("FAIL:", msg);
  }
};
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const lcm = (a, b) => (a * b) / gcd(a, b);
const lcm3 = (a, b, c) => lcm(lcm(a, b), c);
const roundTo = (n, p) => Math.round(n / p) * p;
const rad = (d) => (d * Math.PI) / 180;

/* --- البنية --- */
ok(QUESTIONS.length === 10, "عدد الأسئلة الرئيسية = 10");
const total = QUESTIONS.reduce((s, q) => s + q.branches.reduce((x, b) => x + b.marks, 0), 0);
ok(total === EXAM_TOTAL && total === 50, `مجموع العلامات = 50 (found ${total})`);
ok(ALL_BRANCHES.length === 43, `عدد الفروع = 43 (found ${ALL_BRANCHES.length})`);

/* --- التغطية --- */
const tags = new Set(QUESTIONS.flatMap((q) => q.tags));
for (const k of ["u1l1", "u1l2", "u1l3", "u1l4", "u1l5", "u1l6", "u1l7", "u1l8", "u2l1", "u2l2", "u2l3"]) {
  ok(tags.has(k), `تغطية الدرس ${k}`);
}
ok(!tags.has("u2l4") && !tags.has("u2l9"), "لا مواضيع خارج النطاق");

/* --- التدرج --- */
const rank = { سهل: 0, متوسط: 1, متقدم: 2 };
let mono = true;
for (let i = 1; i < QUESTIONS.length; i++) if (rank[QUESTIONS[i].difficulty] < rank[QUESTIONS[i - 1].difficulty]) mono = false;
ok(mono, "تدرج الصعوبة من السهل إلى المتقدم");

/* --- تنوع الأنماط --- */
const kinds = new Set(ALL_BRANCHES.map((b) => b.kind));
ok(kinds.has("mcq") && kinds.has("tf") && kinds.has("fill") && kinds.has("order"), "تنوع أنماط الأسئلة");

/* --- صحة بنية كل فرع --- */
for (const q of QUESTIONS) {
  for (const b of q.branches) {
    if (b.kind === "mcq") ok(b.correct >= 0 && b.correct < b.options.length, `${b.id} فهرس صحيح`);
    if (b.kind === "order") {
      const sorted = [...b.correct].sort((a, x) => a - x).join(",");
      ok(sorted === b.items.map((_, i) => i).join(","), `${b.id} ترتيب صالح`);
    }
    if (b.kind === "fill") ok(b.blanks.every((bl) => Number.isFinite(bl.answer)), `${b.id} فراغات رقمية`);
  }
}

/* --- تحقق حسابي من الإجابات --- */
const B = Object.fromEntries(ALL_BRANCHES.map((b) => [b.id, b]));
const fillAns = (id) => B[id].blanks.map((x) => x.answer);
const mcqTex = (id) => B[id].options[B[id].correct].tex;

ok(6 * 100000 === 600000 && mcqTex("q1a") === "600{,}000", "س1أ القيمة المنزلية");
ok(fillAns("q1b").join() === "600000,5000", "س1ب التحليل");
ok(3000000 + 25000 + 406 === 3025406 && mcqTex("q1c") === "3{,}025{,}406", "س1ج الصيغة القياسية");
ok(4508213 < 4508231 && mcqTex("q3a") === "<", "س3أ المقارنة");
ok(B.q3b.correct.join() === "0,1,2,3", "س3ب الترتيب التصاعدي الصحيح");
ok(47632 === roundTo(47632, 1000) - 368 || roundTo(47632, 1000) === 48000, "س4أ التقريب");
ok(roundTo(47632, 1000) === 48000 && mcqTex("q4a") === "48{,}000", "س4أ = 48000");
ok(roundTo(3450, 1000) === 3000 && mcqTex("q4b") === "3{,}000", "س4ب خط الأعداد");
ok(String(568921)[0] === "5" && mcqTex("q4c") === "5", "س4ج منزلة التقريب");
ok(B.q4d.correct === true && 48000 > 47632, "س4د المقرب > الأصلي");
const visits = [25, 40, 30, 55, 45];
ok(Math.max(...visits) === 55 && Math.min(...visits) === 25 && 55 - 25 === 30, "س5 القيم العظمى/الصغرى/الفرق");
ok(fillAns("q5a")[0] === 30 && fillAns("q5c")[0] === 30, "س5 أ/ج");
ok(B.q5b.correct === 2 && B.q5d.correct === true, "س5 ب/د");
ok(28475 + 19638 === 48113 && fillAns("q6a")[0] === 48113, "س6أ الجمع");
ok(28475 - 19638 === 8837 && fillAns("q6b")[0] === 8837, "س6ب الطرح");
ok(8837 + 19638 === 28475 && B.q6c.correct === 0, "س6ج التحقق");
ok(60000 - 48113 === 11887 && fillAns("q6d")[0] === 11887, "س6د المتبقي");
ok(60000 - 28475 === 31525 && 60000 - 19638 === 40362, "س6د القيم الجزئية");
ok((7 * 4) * 25 === 700 && 7 * (4 * 25) === 700 && B.q7a.correct === 1, "س7أ التجميعية");
ok(102 * 35 === 3570 && 100 * 35 === 3500 && 2 * 35 === 70 && fillAns("q7b").join() === "70,3570", "س7ب التوزيعية");
ok(400 * 60 === 24000 && B.q7c.correct === 1, "س7ج الأصفار");
ok(326 * 24 === 7824 && 326 * 4 === 1304 && 326 * 20 === 6520 && mcqTex("q7d") === "7{,}824", "س7د العمودي");
ok(B.q7e.correct === true && 36 * 15 === 15 * 36, "س7هـ التبديلية");
ok(25 * 12 + 30 * 10 === 600 && fillAns("q7f")[0] === 600, "س7و متعددة الخطوات");
ok(B.q8a.correct === 0 && mcqTex("q8a") === "60^\\circ", "س8أ المنقلة 60");
ok(B.q8b.correct === 0 && B.q8c.correct === 2 && B.q8d.correct === false && 91 > 89, "س8 ب/ج/د");
ok(fillAns("q9a")[0] === 65, "س9أ الزاوية المتقابلة");
ok((360 - 65 - 65) / 2 === 115 && fillAns("q9b")[0] === 115, "س9ب مجموع 360");
ok(fillAns("q9c").join() === "9,5", "س9ج الأضلاع المتقابلة");
ok(B.q9d.correct === 1 && B.q9e.correct === true, "س9د/هـ");
ok(4 * 6 === 24 && fillAns("q9f")[0] === 24, "س9و المحيط");
ok(fillAns("q10a").join() === "18,24" && 6 * 3 === 18 && 6 * 4 === 24, "س10أ المضاعفات");
ok(lcm(6, 9) === 18 && fillAns("q10b")[0] === 18, "س10ب م.م.أ عددين");
ok(lcm3(2, 3, 4) === 12 && fillAns("q10c")[0] === 12, "س10ج م.م.أ ثلاثة");
ok(lcm(4, 6) === 12 && 4 * 6 === 24 && B.q10d.correct === 1, "س10د اكتشاف الخطأ");
ok(lcm(4, 10) === 20 && fillAns("q10e")[0] === 20, "س10هـ التزامن");

/* --- تدقيق هندسي للرسوم --- */
const c65 = Math.cos(rad(65)), s65 = Math.sin(rad(65));
const A = [40, 190], Bp = [40 + 9 * 26, 190], D = [40 + 5 * 26 * c65, 190 - 5 * 26 * s65];
const angA = (Math.atan2(-(D[1] - A[1]), D[0] - A[0]) * 180) / Math.PI;
ok(Math.abs(angA - 65) < 1e-6, "زاوية متوازي الأضلاع المرسومة = 65");
const lenAD = Math.hypot(D[0] - A[0], D[1] - A[1]) / 26;
ok(Math.abs(lenAD - 5) < 1e-6, "الضلع AD المرسوم = 5cm");
const a = 6 * Math.cos(rad(35)), b = 6 * Math.sin(rad(35));
ok(Math.abs(Math.hypot(a, b) - 6) < 1e-6, "ضلع المعيّن = 6cm");
const angP = (2 * Math.atan2(b, a) * 180) / Math.PI;
ok(Math.abs(angP - 70) < 1e-6, "زاوية المعيّن P = 70");

/* --- الأرقام الإنجليزية وعدم وجود الشعبة --- */
const collect = (o) => {
  if (typeof o === "string") return o + "\n";
  if (Array.isArray(o)) return o.map(collect).join("");
  if (o && typeof o === "object") return Object.values(o).map(collect).join("");
  return "";
};
const allText = collect(QUESTIONS);
ok(!/[٠-٩۰-۹]/.test(allText), "لا أرقام عربية هندية في البيانات");
ok(!allText.includes("شعبة"), "لا حقل الشعبة في البيانات");

/* --- توازن علامات $ --- */
let balanced = true;
for (const m of allText.matchAll(/[^\n]*/g)) {
  const cnt = (m[0].match(/\$/g) || []).length;
  if (cnt % 2 !== 0) balanced = false;
}
ok(balanced, "توازن علامات الرياضيات $");

/* --- الوحدات الإنجليزية --- */
const units = ALL_BRANCHES.filter((b) => b.kind === "fill").flatMap((b) => b.blanks.map((x) => x.unitTex).filter(Boolean));
ok(units.every((u) => ["^\\circ", "\\text{cm}", "\\text{s}"].includes(u)), "وحدات إنجليزية فقط (cm, s, °)");

console.log(`\n=== نتيجة الفحص: ${pass} ناجح، ${fail} فاشل ===`);
process.exit(fail ? 1 : 0);
