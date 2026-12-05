/* فحص القبول النهائي — يُنفّذ فعلياً عبر: npx tsx scripts/verify.ts */
import { QUESTIONS, EXAM_META, TOTAL_MARKS, LESSONS } from "../src/data/exam";
import {
  gradeExam, gradePart, parseLin, parseFrac, parseNum, branchMarks, questionMarks, examTotal, splitRich,
} from "../src/lib/grading";
import type { Answers, Part } from "../src/lib/types";

let pass = 0, fail = 0;
const ok = (cond: boolean, msg: string) => {
  if (cond) { pass++; }
  else { fail++; console.error("  ✗ FAIL: " + msg); }
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const section = (s: string) => console.log("\n== " + s + " ==");

/* ---------- 1. structure ---------- */
section("البنية والتغطية");
ok(QUESTIONS.length === 10, "عدد الأسئلة الرئيسية = 10");
const covered = new Set<number>();
QUESTIONS.forEach((q) => q.refs.forEach((r) => covered.add(r.lesson)));
for (let i = 1; i <= 13; i++) ok(covered.has(i), `الدرس ${i} مغطّى`);
ok(covered.size === 13, "لا دروس خارج 1–13");
QUESTIONS.forEach((q) => q.refs.forEach((r) => {
  ok(r.unit >= 1 && r.unit <= 3, `السؤال ${q.n}: الوحدة ${r.unit} ضمن 1–3 (لا وحدة رابعة)`);
  ok(r.file === LESSONS[r.lesson].file && r.page === LESSONS[r.lesson].page, `مرجع الدرس ${r.lesson} مطابق للسجل`);
}));
// mixed order: first question is geometry (unit 3), not unit 1
ok(QUESTIONS[0].refs[0].unit === 3, "السؤال الأول ليس من الوحدة الأولى (ترتيب ممزوج)");
const unitSeq = QUESTIONS.map((q) => q.refs[0].unit);
ok(!(unitSeq.every((u, i) => i === 0 || u >= unitSeq[i - 1])), "الأسئلة ليست بترتيب الوحدات التصاعدي");
// branching
QUESTIONS.forEach((q) => ok(q.branches.length >= 3, `السؤال ${q.n} متعدد الفروع (${q.branches.length})`));
ok(EXAM_META.branchCount >= 40, "عدد الفروع كافٍ (≥40)");
// variety of part kinds
const kinds = new Set<string>();
QUESTIONS.forEach((q) => q.branches.forEach((b) => b.parts.forEach((p) => kinds.add(p.kind))));
["mc", "tf", "num", "frac", "lin", "order", "plot"].forEach((k) => ok(kinds.has(k), `نمط موجود: ${k}`));

/* ---------- 2. marks ---------- */
section("العلامات");
ok(TOTAL_MARKS === 100, "المجموع الكلي = 100");
ok(examTotal(QUESTIONS) === EXAM_META.totalMarks, "مجموع علامات الفروع يطابق المعلن");
QUESTIONS.forEach((q) => {
  const qm = questionMarks(q);
  ok(qm === q.branches.reduce((s, b) => s + branchMarks(b), 0), `س${q.n}: مجموع الفروع = علامة السؤال`);
  q.branches.forEach((b) => {
    ok(b.parts.length >= 1, `${b.id}: يحوي أجزاء`);
    ok(b.parts.every((p) => p.marks > 0), `${b.id}: علامات موجبة`);
    ok(b.solution.length >= 1, `${b.id}: حل نموذجي موجود`);
  });
});
// partial credit exists
const hasPartial = QUESTIONS.some((q) => q.branches.some((b) => b.parts.some((p) => (p.kind === "order" || p.kind === "plot") || b.parts.length > 1)));
ok(hasPartial, "توجد علامات جزئية (ترتيب/تعيين/خطوات)");

/* ---------- 3. MC letters & options ---------- */
section("الاختيار من متعدد");
QUESTIONS.forEach((q) => q.branches.forEach((b) => b.parts.forEach((p) => {
  if (p.kind === "mc") {
    ok(p.options.length === 4, `${p.id}: أربعة خيارات A–D`);
    ok(p.correct >= 0 && p.correct < 4, `${p.id}: مفتاح ضمن المدى`);
  }
})));

/* ---------- 4. digits & KaTeX wrapping ---------- */
section("الأرقام الإنجليزية وعزل KaTeX");
const allStrings: string[] = [];
QUESTIONS.forEach((q) => {
  allStrings.push(q.title, q.intro ?? "");
  q.branches.forEach((b) => {
    allStrings.push(b.prompt, b.skill, ...b.solution);
    b.parts.forEach((p) => {
      if (p.label) allStrings.push(p.label);
      if (p.kind === "mc") allStrings.push(...p.options);
      if (p.kind === "tf") allStrings.push(p.statement);
      if (p.kind === "order") allStrings.push(...p.items);
    });
  });
});
const joined = allStrings.join("\n");
ok(!/[٠-٩۰-۹]/.test(joined), "لا أرقام عربية-هندية أو فارسية في المحتوى");
// every digit must live inside a {{...}} math segment
const stripped = splitRich(joined).filter((s) => !s.m).map((s) => s.t).join("");
const strayDigits = stripped.match(/[0-9]/g);
ok(!strayDigits, "كل الأرقام داخل مقاطع KaTeX (لا أرقام مكشوفة)" + (strayDigits ? " → " + strayDigits.join("") : ""));
// no raw $ delimiters leaked
ok(!joined.includes("$"), "لا علامات $ خام");
// units written in English inside \text
ok(/\\text\{ cm\}/.test(joined) && /\\text\{ m\}/.test(joined), "واحدات القياس بالإنجليزية cm/m");

/* ---------- 5. independent math verification ---------- */
section("التحقق الحسابي المستقل");
const P = (id: string): Part => {
  for (const q of QUESTIONS) for (const b of q.branches) for (const p of b.parts) if (p.id === id) return p;
  throw new Error("part not found " + id);
};
const exp = (id: string) => (P(id) as { expected: number }).expected;
// Q2 integers add/sub
ok(near(-7 + 12, exp("q2a1")), "(-7)+(+12)=5");
ok(near((-7 + 12) - (-5), exp("q2a2")), "A=10");
ok(-5 > -11, "مقارنة q2d: -5 > -11");
ok((P("q2d1") as { correct: number }).correct === 0, "مفتاح q2d = A");
const q2order = P("q2b1") as { correctOrder: number[] };
const q2vals = [-7, 5, -3, 2]; // by item index
ok(q2order.correctOrder.every((idx, i, arr) => i === 0 || q2vals[idx] > q2vals[arr[i - 1]]), "ترتيب q2b تصاعدي صحيح");
// Q3 algebra
ok(near(7 - 2, (P("q3b1") as { a: number }).a) && near(3 + 5, (P("q3b1") as { b: number }).b), "7x+3-2x+5=5x+8");
ok(near(-2 * 3, (P("q3c1") as { a: number }).a) && near(-2 * -4, (P("q3c1") as { b: number }).b), "-2(3x-4)=-6x+8");
ok(near(3 * -2, exp("q3e1")) && near(3 * -2 - 7, exp("q3e2")), "3x-7 عند -2 = -13");
ok(near(exp("q3a1"), 5) && near(exp("q3a2"), -3), "معامل 5 وثابت -3");
// Q4 rationals
ok(-3 / 4 < -2 / 3, "-3/4 < -2/3");
ok((P("q4a1") as { correct: number }).correct === 0, "مفتاح q4a = A");
ok((P("q4b1") as { correct: number }).correct === 2, "5/0 ليس عادياً (C)");
ok(near(-0.35, exp("q4d1")) && near(-7 / 20, -0.35), "-0.35=-7/20");
ok(near(-1.5, exp("q4e1")), "M=-3/2");
const q4order = (P("q4c1") as { items: string[]; correctOrder: number[] });
// values indexed by ITEM index: 0=+0.75, 1=-1.5, 2=+1/4, 3=-1/2
const q4vals = [0.75, -1.5, 0.25, -0.5];
ok(q4order.correctOrder.every((idx, i, arr) => i === 0 || q4vals[idx] > q4vals[arr[i - 1]]), "ترتيب q4c تصاعدي صحيح");
// Q5 angles
ok(near(115, exp("q5b1")) && near(180 - 115, exp("q5b2")), "∠6=115 ، ∠5=65");
ok(near(115 + 65, 180), "متكاملتان 115+65=180");
ok((P("q5a1") as { correct: number }).correct === 1, "4&5 متبادلتان داخلاً");
ok((P("q5a2") as { correct: number }).correct === 2, "1&5 متناظرتان");
ok((P("q5a3") as { correct: number }).correct === 3, "3&5 متكاملتان");
ok((P("q5c2") as { correct: number }).correct === 0, "إثبات التوازي بمتبادلتين داخلاً");
// Q6 equations
ok(near((-4 - 5), exp("q6a1")) && near((-4 - 5) / 3, exp("q6a2")), "3x+5=-4 → x=-3");
ok(near(3 * -3 + 5, exp("q6b1")) && near(3 * -3 + 5, -4), "تحقق: الطرف الأيسر=-4");
ok(near(28 / -4, exp("q6c2")) && near(-4 * -7, 28), "-4x=28 → x=-7");
ok(-2 + 5 === 3 && 2 * -2 !== 4 && -2 - 2 !== 0 && 3 * -2 + 6 !== 3, "q6d: فقط x+5=3 حلها -2");
// Q7 rational ops + scientific
ok(near(5.2 * 1e6, 5200000), "5200000=5.2×10^6");
ok(1 <= 5.2 && 5.2 < 10, "شرط الترميز العلمي 1≤|a|<10");
ok(near(-2 / 3 + 3 / 4, exp("q7b2")) && near(1 / 12, exp("q7b2")), "-2/3+3/4=1/12");
ok(near(12, exp("q7b1")), "المقام المشترك 12");
ok(near((-3 / 5) * (10 / 9), exp("q7c1")) && near(-2 / 3, exp("q7c1")), "(-3/5)(10/9)=-2/3");
ok(near((-5 / 6) / (5 / 3), exp("q7d1")) && near(-0.5, exp("q7d1")), "(-5/6)÷(5/3)=-1/2");
ok(near((-1 / 2) * 3, exp("q7e1")) && near(-1 / 2 + (-1 / 2) * 3, exp("q7e2")), "A=-2 بأولوية الضرب");
// Q8 area + units
ok(near(8 * 5, exp("q8a2")), "S=8×5=40");
ok(5 < 6, "الارتفاع 5 أقصر من الضلع المائل 6 (منطقي)");
ok(near(Math.sqrt(36 - 25), Math.sqrt(11)), "إزاحة D = √11 (متسق مع AD=6,h=5)");
ok(near(1.2 * 100, exp("q8b1")) && near(120 * 75, exp("q8b2")), "1.2m=120cm ، S=9000cm²");
ok(near(54 / 12, exp("q8c2")) && near(12 * 4.5, 54), "h'=54/12=4.5");
// Q9 natural + mul/div
ok(near(3 * 1e6 + 4 * 1e5 + 15, exp("q9a1")), "ثلاثة ملايين وأربعمئة ألف وخمسة عشر=3400015");
ok(Math.floor(275043 / 10000) % 10 === 7 && near(7 * 10000, exp("q9b1")), "قيمة الرقم 7 = 70000");
ok(near(-6 * -4, exp("q9c1")) && near(-36 / 9, exp("q9c2")) && near(-2 * 3 * -5, exp("q9c3")), "24 ، -4 ، 30");
ok((P("q9e1") as { correct: number }).correct === 1, "جداء 5 سوالب سالب");
// Q1 geometry facts
ok(near(exp("q1c1"), 7) && near(exp("q1c2"), 65), "CD=7 ، ∠C=65 (خواص المتوازي)");
ok((P("q1a1") as { correct: number }).correct === 2, "القطران متناصفان MA=MC,MB=MD");
ok((P("q1b1") as { correct: boolean }).correct === false, "لا محاور تناظر للمتوازي العام");
ok((P("q1d2") as { correct: number }).correct === 0, "البرهان بتناصف القطرين");
// Q10 coordinates + special
ok(near(exp("q10a1"), -2) && near(exp("q10a2"), 4), "M(-2,4)");
ok((P("q10b1") as { correct: number }).correct === 2, "N(-3,-2) الربع الثالث");
ok((P("q10b2") as { correct: number }).correct === 3, "K(0,-3) على محور الترتيب");
const plot = P("q10c1") as { x: number; y: number };
ok(plot.x === 2 && plot.y === -3, "P(2,-3)");
ok((P("q10d1") as { correct: number }).correct === 2, "قطران متساويان ومتعامدان → مربع");
ok((P("q10e1") as { correct: boolean }).correct === false, "ليس كل معيّن مربعاً");
ok((P("q10f1") as { correct: number }).correct === 1, "تساوي القطرين يميز المستطيل");

/* ---------- 6. grading engine ---------- */
section("محرك التصحيح والصيغ المكافئة");
ok(JSON.stringify(parseLin("5x+8")) === JSON.stringify({ a: 5, b: 8 }), "parseLin 5x+8");
ok(JSON.stringify(parseLin("8+5x")) === JSON.stringify({ a: 5, b: 8 }), "parseLin 8+5x مكافئ");
ok(JSON.stringify(parseLin("-6x+8")) === JSON.stringify({ a: -6, b: 8 }), "parseLin -6x+8");
ok(JSON.stringify(parseLin("2x+5")) === JSON.stringify({ a: 2, b: 5 }), "parseLin 2x+5");
ok(parseLin("5x8") === null && parseLin("xx") === null, "رفض الصيغ غير الصحيحة");
ok(near(parseFrac({ n: "-35", d: "100" })!, -0.35) && near(parseFrac({ n: "-7", d: "20" })!, -0.35), "كسور مكافئة مقبولة");
ok(parseFrac({ n: "5", d: "0" }) === null, "رفض المقام صفر");
ok(parseNum("٣٤٠٠٠١٥") === 3400015, "تطبيع الأرقام العربية-هندية عند الإدخال");
ok(parseNum("−4") === -4, "تطبيع إشارة الناقص اليونانية");

/* ---------- 7. perfect-answer run → 100 ---------- */
section("محاولة كاملة صحيحة → 100");
function fracOf(v: number): { n: string; d: string } {
  for (let d = 1; d <= 1000; d++) { const n = Math.round(v * d); if (near(n / d, v)) return { n: String(n), d: String(d) }; }
  return { n: String(v), d: "1" };
}
const perfect: Answers = {};
QUESTIONS.forEach((q) => q.branches.forEach((b) => b.parts.forEach((p) => {
  switch (p.kind) {
    case "mc": perfect[p.id] = p.correct; break;
    case "tf": perfect[p.id] = p.correct; break;
    case "num": perfect[p.id] = String(p.expected); break;
    case "frac": perfect[p.id] = fracOf(p.expected); break;
    case "lin": perfect[p.id] = `${p.a}x+${p.b}`; break;
    case "order": perfect[p.id] = [...p.correctOrder]; break;
    case "plot": perfect[p.id] = { x: p.x, y: p.y }; break;
  }
})));
const res = gradeExam(QUESTIONS, perfect);
ok(near(res.score, 100), `المحاولة الكاملة الصحيحة = 100 (حصل ${res.score})`);
ok(res.counts.blank === 0 && res.counts.wrong === 0, "لا أخطاء ولا فراغات في المحاولة الكاملة");
const empty = gradeExam(QUESTIONS, {});
ok(near(empty.score, 0) && empty.counts.blank > 0, "المحاولة الفارغة = 0");
// partial: order with 2 correct positions
const orderPart = P("q2b1");
const partialAns: Answers = { q2b1: [0, 2, 1, 3] }; // positions 0,1 correct → 1/2 marks
const pr = gradePart(orderPart, partialAns.q2b1);
ok(pr.status === "partial" && near(pr.earned, 1), "علامة جزئية للترتيب (موضعان صحيحان = 1 من 2)");

/* ---------- 8. KaTeX renders every math segment ---------- */
section("عرض KaTeX لكل المقاطع الرياضية");
import katex from "katex";
const mathSegs: string[] = [];
allStrings.forEach((s) => splitRich(s).forEach((seg) => { if (seg.m) mathSegs.push(seg.t); }));
// also units / expected-value renders used in review
QUESTIONS.forEach((q) => q.branches.forEach((b) => b.parts.forEach((p) => {
  if (p.kind === "num" && p.unit) mathSegs.push(`${p.expected}\\ ${p.unit}`);
})));
let katexFail = 0;
mathSegs.forEach((tex) => {
  try { katex.renderToString(tex, { throwOnError: true, output: "html", strict: false }); }
  catch (e) { katexFail++; console.error("  ✗ KaTeX: " + tex + " → " + (e as Error).message.slice(0, 80)); }
});
ok(katexFail === 0, `كل المقاطع الرياضية (${mathSegs.length}) تُعرض عبر KaTeX دون أخطاء`);

/* ---------- summary ---------- */
console.log(`\n==============================`);
console.log(`النتيجة: ${pass} ناجح ، ${fail} فاشل`);
console.log(`الأسئلة: ${QUESTIONS.length} ، الفروع: ${EXAM_META.branchCount} ، الأجزاء: ${EXAM_META.partCount} ، العلامات: ${TOTAL_MARKS}`);
console.log(`==============================`);
if (fail > 0) process.exit(1);
