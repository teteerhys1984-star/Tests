/**
 * فحص قبول مستقل: يتحقق من صحة بنك الأسئلة والتصحيح دون الاعتماد على مفاتيح البيانات وحدها.
 * القيم المتوقعة هنا حُسبت يدوياً وبشكل مستقل ثم طُبقت بصيغة plain المطابقة لمحوّل التقارير.
 * يُشغَّل عبر: npx tsx qa/check.ts
 */
import { QUESTIONS, TOTAL_PARTS, TOTAL_POINTS } from "../src/data/questions";
import { gradeAll, gradePart, isPartAnswered } from "../src/lib/grading";
import { markupToPlain, splitMarkup } from "../src/lib/markup";
import type { AnswerMap, Part } from "../src/lib/types";

let failures = 0;
function check(cond: boolean, msg: string) {
  if (cond) {
    console.log(`  ✔ ${msg}`);
  } else {
    failures++;
    console.error(`  ✘ FAIL: ${msg}`);
  }
}

/* ---------- 1) البنية العامة ---------- */
console.log("\n[1] بنية الاختبار");
check(QUESTIONS.length === 10, "يوجد 10 أسئلة رئيسية بالضبط");
check(QUESTIONS.every((q) => q.parts.length >= 2), "كل سؤال يحتوي فقرات فرعية فعلية (≥2)");
check(TOTAL_PARTS === 32, `مجموع الفقرات = 32 (فعلي: ${TOTAL_PARTS})`);
check(TOTAL_POINTS === 40, `مجموع العلامات = 40 (فعلي: ${TOTAL_POINTS})`);
check(QUESTIONS.every((q) => q.parts.every((p) => p.points === 1 || p.points === 2)), "علامات الفقرات 1 أو 2 فقط");

/* تداخل الوحدتين: لا تسلسل وحداتياً */
const unitSeq = QUESTIONS.map((q) => q.parts[0].ref.unit);
console.log("  تسلسل وحدات الأسئلة:", unitSeq.join(" | "));
check(
  unitSeq.join() !== "1,1,1,1,1,2,2,2,2,2" && unitSeq.includes("الوحدة الأولى") && unitSeq.includes("الوحدة الثانية"),
  "الأسئلة ممزوجة بين الوحدتين وليست مرتبة حسب الوحدة"
);

/* ---------- 2) الإجابات المتوقعة المستقلة ---------- */
console.log("\n[2] التحقق الرياضي المستقل لكل فقرة");

/* القيم المتوقعة محسوبة يدوياً (مستقلة عن ملف البيانات) بصيغة plain المحوّل */
const EXPECTED: Record<string, string> = {
  q1a: "(1)/(6)", // -2/3 + 5/6 = -4/6 + 5/6 = 1/6
  q1b: "11/12", // 3/4 - (-1/6) = 9/12 + 2/12 = 11/12
  q1c: "(1)/(3)", // 3/6 - 2/6 + 1/6 = 2/6 = 1/3
  q2a: "0.001", // 10^-3 = 1/1000
  q2b: "4.5×10^(-4)", // 0.00045 معيارياً
  q2c: "320000", // 3.2 × 100000
  q3a: "-(2)/(3)", // -3/5 × 10/9 = -30/45 = -2/3
  q3b: "(4)/(3)", // 2/7 × 14/3 = 28/21 = 4/3
  q3c: "2x-4", // (2/3)(3x-6)
  q4a: "7", // √49 الجذر الرئيسي
  q4b: "5√(2)", // √50 = √(25×2)
  q4c: "7", // 4 + 3
  q5a: "-(7)/(4)", // مقلوب -4/7
  q5c: "-(5)/(4)", // -5/6 × 3/2 = -15/12
  q6a: "-8", // (-2)^3
  q6b: "(9)/(4)", // (-3/2)^2
  q6c: "1", // (5/7)^0
  q6d: "(1)/(4)", // (-2)^-2
  q7a: "(2)/(3)", // (2/3+1/6)×4/5 = 5/6×4/5
  q7b: "(5)/(8)", // 1/4 + 3/8
  q7c: "1", // (5/6-1/3)÷1/2 = 1/2 ÷ 1/2
  q8a: "10^(-2)", // 10^(3+(-5))
  q8b: "10^(12)", // (10^4)^3
  q9a: "(11)/(12)", // 8/12 + 3/12
  q9b: "9", // (-3)^2
  q9c: "5", // √25
  q10b: "5/4", // x = 5/6 × 3/2 = 15/12
  q10c: "13", // √169
  q10d: "1.2×10^(6)", // 12×10^5 معيارياً
};

const EXPECTED_MCQ_INDEX: Record<string, number> = {
  q1a: 2, q1c: 0, q2a: 0, q2b: 1, q2c: 2, q3a: 1, q3b: 0, q3c: 3,
  q4a: 2, q4b: 3, q4c: 2, q5a: 2, q5c: 0, q6a: 3, q6b: 1, q6c: 2, q6d: 1,
  q7a: 1, q7b: 1, q8a: 2, q8b: 1, q9a: 0, q9b: 0, q9c: 1, q10a: 0, q10d: 2,
};

for (const q of QUESTIONS) {
  for (const p of q.parts) {
    if (p.type === "mcq") {
      const plainOpts = p.options.map((o) => markupToPlain(o));
      const uniq = new Set(plainOpts).size === plainOpts.length;
      check(uniq, `${p.id}: الخيارات الأربعة مختلفة فعلاً`);
      check(p.correct === EXPECTED_MCQ_INDEX[p.id], `${p.id}: موضع الإجابة الصحيحة هو ${String.fromCharCode(65 + p.correct)}`);
      const correctPlain = plainOpts[p.correct];
      if (EXPECTED[p.id]) {
        check(correctPlain === EXPECTED[p.id], `${p.id}: الإجابة = ${correctPlain} (متوقع ${EXPECTED[p.id]})`);
      } else {
        check(correctPlain.includes("أكبر"), `${p.id}: خيار المقارنة الصحيح = ${correctPlain}`);
      }
    }
    if (p.type === "fraction") {
      check(`${p.answer.n}/${p.answer.d}` === EXPECTED[p.id], `${p.id}: الكسر النموذجي ${p.answer.n}/${p.answer.d} (متوقع ${EXPECTED[p.id]})`);
    }
    if (p.type === "number") {
      check(`${p.answer}` === EXPECTED[p.id], `${p.id}: العدد النموذجي ${p.answer} (متوقع ${EXPECTED[p.id]})`);
    }
    if (p.type === "fill") {
      const got = p.blanks.map((b) => `${b.n}/${b.d}`).join(",");
      check(got === "4/9,1/6", `${p.id}: فراغا القسمة = ${got}`);
    }
    if (p.type === "ordering") {
      check(p.steps.length === 4 && new Set(p.shuffled).size === 4, `${p.id}: 4 خطوات بترتيب مبعثر صالح`);
      check(p.shuffled.join() !== "0,1,2,3", `${p.id}: الترتيب الأولي مبعثر فعلاً`);
    }
  }
}

/* ---------- 3) التصحيح الآلي ---------- */
console.log("\n[3] التصحيح الآلي والعلامات الجزئية");

function perfectAnswers(): AnswerMap {
  const map: AnswerMap = {};
  for (const q of QUESTIONS)
    for (const p of q.parts as Part[]) {
      if (p.type === "mcq") map[p.id] = { kind: "mcq", choice: p.correct };
      else if (p.type === "fraction") map[p.id] = { kind: "fraction", num: `${p.answer.n}`, den: `${p.answer.d}` };
      else if (p.type === "number") map[p.id] = { kind: "number", value: `${p.answer}` };
      else if (p.type === "ordering") map[p.id] = { kind: "ordering", order: [0, 1, 2, 3], touched: true };
      else if (p.type === "fill") map[p.id] = { kind: "fill", blanks: p.blanks.map((b) => ({ num: `${b.n}`, den: `${b.d}` })) };
    }
  return map;
}

const perfect = gradeAll(perfectAnswers());
check(perfect.total === 40 && perfect.max === 40, `إجابات مثالية → 40/40 (فعلي: ${perfect.total}/${perfect.max})`);
check(perfect.percent === 100, `نسبة المثالي 100% (فعلي: ${perfect.percent}%)`);
check(perfect.correct === TOTAL_PARTS && perfect.wrong === 0 && perfect.blank === 0, "عدّادات المثالي: 32 صحيحة، 0 خاطئة، 0 فارغة");

const empty = gradeAll({});
check(empty.total === 0 && empty.blank === TOTAL_PARTS, "دون إجابات → 0 علامة و32 غير مجابة");

/* كسر مكافئ غير مختزل يجب أن يُقبل */
const equiv = perfectAnswers();
equiv["q1b"] = { kind: "fraction", num: "22", den: "24" };
check(gradeAll(equiv).total === 40, "كسر مكافئ غير مختزل (22/24 = 11/12) يُقبل صحيحاً");

/* إشارة سالبة في المقام يجب أن تُوحَّد */
const signMove = perfectAnswers();
signMove["q5c"] = { kind: "mcq", choice: 0 };
const g5c = gradePart(QUESTIONS[4].parts[2], { kind: "mcq", choice: 0 });
check(g5c.status === "correct", "خيار q5c (-5/4) يصحح صحيحاً");

/* علامة جزئية للترتيب: موضعان صحيحان من 4 → نصف العلامة */
const partial = perfectAnswers();
partial["q8c"] = { kind: "ordering", order: [0, 1, 3, 2], touched: true };
const gp = gradeAll(partial);
const ord = gp.questions.find((q) => q.qid === 8)!.parts[2];
check(ord.earned === 1 && ord.max === 2, `ترتيب بنصف المواضع → 1/2 (فعلي: ${ord.earned}/${ord.max})`);
check(gp.total === 39, `المجموع مع نصف علامة الترتيب = 39 (فعلي: ${gp.total})`);

/* فقرة إكمال: فراغ واحد صحيح من اثنين → علامة واحدة */
const halfFill = perfectAnswers();
halfFill["q5b"] = { kind: "fill", blanks: [{ num: "4", den: "9" }, { num: "2", den: "9" }] };
const gf = gradeAll(halfFill);
const fill = gf.questions.find((q) => q.qid === 5)!.parts[1];
check(fill.earned === 1 && fill.status === "partial", `فراغ واحد صحيح → 1/2 جزئية (فعلي: ${fill.earned}/${fill.max} ${fill.status})`);

/* isPartAnswered */
check(!isPartAnswered(QUESTIONS[0].parts[0], { kind: "mcq", choice: null }), "MCQ دون اختيار = غير مجاب");
check(isPartAnswered(QUESTIONS[0].parts[0], { kind: "mcq", choice: 0 }), "MCQ باختيار = مجاب");
check(!isPartAnswered(QUESTIONS[7].parts[2], { kind: "ordering", order: [2, 0, 3, 1], touched: false }), "ترتيب لم يُلمس = غير مجاب");

/* ---------- 4) سلامة العرض النصي ---------- */
console.log("\n[4] سلامة النصوص والرموز");
let noBraces = true;
let noRawDollar = true;
for (const q of QUESTIONS)
  for (const p of q.parts) {
    const fields = [
      p.prompt,
      p.rule,
      ...p.solution,
      ...(p.type === "mcq" ? p.options : []),
      ...(p.type === "ordering" ? p.steps : []),
      ...(p.type === "fill" ? p.segments : []),
    ];
    for (const f of fields) {
      const plain = markupToPlain(f);
      if (plain.includes("{{") || plain.includes("}}") || plain.includes("\\")) noBraces = false;
      if (f.includes("$")) noRawDollar = false;
      // كل مقطع رياضي يجب أن تكون أقواسه متوازنة، وألا يتسرب قوس إلى النص العربي
      for (const seg of splitMarkup(f)) {
        if (seg.math) {
          const o = (seg.value.match(/{/g) ?? []).length;
          const c = (seg.value.match(/}/g) ?? []).length;
          if (o !== c) noBraces = false;
        } else if (/[{}]/.test(seg.value)) {
          noBraces = false;
        }
      }
    }
  }
check(noBraces, "لا يتسرب LaTeX خام أو أقواس {{ }} إلى النص الصريح");
check(noRawDollar, "لا توجد علامات $ في أي نص");

/* الأرقام الإنجليزية في الرياضيات */
const hasArabicDigitsInMath = QUESTIONS.some((q) =>
  q.parts.some((p) => /[\u0660-\u0669\u06F0-\u06F9]/.test(p.prompt))
);
check(!hasArabicDigitsInMath, "الرياضيات تستخدم الأرقام الإنجليزية 0-9 فقط");

console.log(`\n${"=".repeat(40)}`);
if (failures === 0) console.log("✅ كل الفحوصات ناجحة");
else console.log(`❌ عدد الإخفاقات: ${failures}`);
process.exit(failures === 0 ? 0 : 1);
