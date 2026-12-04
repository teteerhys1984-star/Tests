/**
 * اختبارات المنطق والتصحيح وتوزيع الدروس لهذا الاختبار.
 * التشغيل (من مجلد grade-5-math-u1-u2-l1-to-3):
 *   npx esbuild tests/logic.test.ts --bundle --platform=node --format=esm --loader:.css=empty \
 *     --outfile=.tmp-test/logic.test.mjs --log-level=warning && node .tmp-test/logic.test.mjs
 */
import { ALL_BRANCHES, EXAM_TOTAL, QUESTIONS } from "../src/data/exam";
import type { AnswerValue, Branch } from "../src/data/types";
import { buildReport, gradeBranch, gradeExam } from "../src/lib/grade";
import { LESSONS, lessonOverlap, lessonTotals, lessonsOfQuestion } from "../src/exam/lessons";

let failures = 0;
function check(name: string, cond: boolean, extra = "") {
  if (!cond) {
    failures++;
    console.log("  ✗ " + name + (extra ? " → " + extra : ""));
  } else console.log("  ✓ " + name + (extra ? " → " + extra : ""));
}

console.log("\n== 1) بنية الاختبار ==");
check("عدد الأسئلة الرئيسية = 10", QUESTIONS.length === 10, String(QUESTIONS.length));
check("عدد الفروع = 43", ALL_BRANCHES.length === 43, String(ALL_BRANCHES.length));
const total = QUESTIONS.reduce((s, q) => s + q.branches.reduce((x, b) => x + b.marks, 0), 0);
check("مجموع العلامات = 50 (EXAM_TOTAL)", total === 50 && EXAM_TOTAL === 50, `${total}/${EXAM_TOTAL}`);
const perQ: Record<string, number> = {};
for (const q of QUESTIONS) perQ[q.id] = q.branches.reduce((s, b) => s + b.marks, 0);
check("علامات الأسئلة: 4,4,4,4,4,5,8,4,7,6", JSON.stringify(Object.values(perQ)) === JSON.stringify([4, 4, 4, 4, 4, 5, 8, 4, 7, 6]), JSON.stringify(perQ));
for (const q of QUESTIONS) {
  for (const b of q.branches) {
    if (b.kind === "mcq" && !(b.correct >= 0 && b.correct < b.options.length)) check(`${b.id} فهرس صحيح`, false);
    if (b.kind === "order") {
      const sorted = [...b.correct].sort((a, x) => a - x).join(",");
      check(`${b.id} ترتيب صالح`, sorted === b.items.map((_, i) => i).join(","), b.id);
    }
    if (b.kind === "fill" && !b.blanks.every((bl) => Number.isFinite(bl.answer))) check(`${b.id} فراغات رقمية`, false);
  }
}
check("كل الفروع بنيتها سليمة", failures === 0);

/* ---- لا حقول تلميح ---- */
console.log("\n== 2) إزالة التلميحات ==");
const raw = JSON.stringify(QUESTIONS);
check("لا يوجد حقل hint/hints في البيانات", !/"hint/i.test(raw));
check("الحلول والقواعد محفوظة لكل فرع", ALL_BRANCHES.every((b) => b.solution.length > 0 && !!b.rule));

/* ---- الإجابات الصحيحة الكاملة ---- */
console.log("\n== 3) التصحيح الآلي: كل الإجابات الصحيحة ==");
function correctAnswer(b: Branch): AnswerValue {
  switch (b.kind) {
    case "mcq":
      return b.correct;
    case "tf":
      return b.correct;
    case "fill":
      return b.blanks.map((bl) => String(bl.answer));
    case "order":
      return b.correct.slice();
  }
}
const perfect: Record<string, AnswerValue> = {};
for (const b of ALL_BRANCHES) perfect[b.id] = correctAnswer(b);
const rPerfect = gradeExam(perfect, 60);
check("علامة كاملة 50/50", rPerfect.score === 50 && rPerfect.total === 50, `${rPerfect.score}/${rPerfect.total}`);
check("نسبة 100%", rPerfect.percent === 100, String(rPerfect.percent));
check("43 صحيحة، 0 جزئية/خاطئة/فارغة", rPerfect.correctCount === 43 && rPerfect.partialCount === 0 && rPerfect.wrongCount === 0 && rPerfect.blankCount === 0, `${rPerfect.correctCount}/${rPerfect.partialCount}/${rPerfect.wrongCount}/${rPerfect.blankCount}`);

const rBlank = gradeExam({}, 0);
check("بلا إجابات: 0/50 و43 فارغة", rBlank.score === 0 && rBlank.blankCount === 43, `${rBlank.score} / ${rBlank.blankCount}`);

/* ---- علامات جزئية ---- */
console.log("\n== 4) العلامات الجزئية ==");
const B = Object.fromEntries(ALL_BRANCHES.map((b) => [b.id, b])) as Record<string, Branch>;
check("س1ب فراغ واحد صحيح = 1", gradeBranch(B.q1b, ["600000", ""]).earned === 1);
check("س1ب فراغان صحيحان = 2", gradeBranch(B.q1b, ["600000", "5000"]).earned === 2);
check("س3ب ترتيب كامل = 2", gradeBranch(B.q3b, [0, 1, 2, 3]).earned === 2);
check("س3ب موضعان صحيحان = 1", gradeBranch(B.q3b, [0, 1, 3, 2]).earned === 1, String(gradeBranch(B.q3b, [0, 1, 3, 2]).earned));
check("س6د قيمة جزئية 31525 = 1", gradeBranch(B.q6d, ["31525"]).earned === 1);
check("س6د قيمة جزئية 40362 = 1", gradeBranch(B.q6d, ["40362"]).earned === 1);
check("س7و قيمة جزئية 300 = 1", gradeBranch(B.q7f, ["300"]).earned === 1);
check("س10ج قيمة جزئية 24 = 1", gradeBranch(B.q10c, ["24"]).earned === 1);
check("س10ج إجابة صحيحة 12 = 2", gradeBranch(B.q10c, ["12"]).earned === 2);
check("س10أ فراغ واحد = 0.5", gradeBranch(B.q10a, ["18", ""]).earned === 0.5);

/* ---- تحقق حسابي ---- */
console.log("\n== 5) تحقق حسابي مستقل ==");
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
check("م.م.أ(6,9)=18", lcm(6, 9) === 18);
check("م.م.أ(2,3,4)=12", lcm(lcm(2, 3), 4) === 12);
check("م.م.أ(4,10)=20", lcm(4, 10) === 20);
check("28475+19638=48113", 28475 + 19638 === 48113);
check("326*24=7824", 326 * 24 === 7824);
check("25*12+30*10=600", 25 * 12 + 30 * 10 === 600);
check("4*6=24 محيط المعيّن", 4 * 6 === 24);
check("(360-130)/2=115", (360 - 65 - 65) / 2 === 115);

/* ---- توزيع الدروس والتداخل ---- */
console.log("\n== 6) توزيع الدروس والتداخل ==");
check("11 درساً (U1: 1–8 + U2: 1–3)", LESSONS.length === 11, String(LESSONS.length));
check("Q9 مشترك بين u1l7 و u1l8", JSON.stringify(lessonsOfQuestion("q9")) === JSON.stringify(["u1l7", "u1l8"]), lessonsOfQuestion("q9").join("+"));
check("بقية الأسئلة في درس واحد", QUESTIONS.filter((q) => q.id !== "q9").every((q) => lessonsOfQuestion(q.id).length === 1));
const lt = lessonTotals(rPerfect);
const ltMap = Object.fromEntries(lt.map((l) => [l.id, l.max]));
check("علامات الدروس القصوى", ltMap.u1l1 === 4 && ltMap.u1l2 === 4 && ltMap.u1l3 === 4 && ltMap.u1l4 === 4 && ltMap.u1l5 === 5 && ltMap.u1l6 === 4 && ltMap.u1l7 === 7 && ltMap.u1l8 === 7 && ltMap.u2l1 === 4 && ltMap.u2l2 === 8 && ltMap.u2l3 === 6, JSON.stringify(ltMap));
const ltSum = lt.reduce((s, l) => s + l.max, 0);
check("مجموع علامات الدروس = 57 (50 + تداخل 7)", ltSum === 57, String(ltSum));
const overlaps = lessonOverlap();
check("تداخل واحد موثّق (Q9، 7 علامات)", overlaps.length === 1 && overlaps[0].questionId === "q9" && overlaps[0].marks === 7, JSON.stringify(overlaps.map((o) => o.questionId)));
const rZero = gradeExam({}, 0);
check("درس بلا إجابات: 0 في كل درس", lessonTotals(rZero).every((l) => l.awarded === 0));
const partialAnswers = { ...perfect, q9a: ["0"] };
const rPartial = gradeExam(partialAnswers, 30);
const ltPartial = Object.fromEntries(lessonTotals(rPartial).map((l) => [l.id, l.awarded]));
check("خطأ في Q9 ينقص الدرسين 7 و8 معاً", ltPartial.u1l7 === 6 && ltPartial.u1l8 === 6, `u1l7=${ltPartial.u1l7} u1l8=${ltPartial.u1l8}`);

/* ---- التقرير ---- */
console.log("\n== 7) التقرير النصي ==");
const report = buildReport("طالبة تجريبية", rPerfect);
check("التقرير يذكر العلامة 50 من 50", report.includes("50 من 50"));
check("التقرير يذكر توزيع الدروس", report.includes("توزيع العلامات على الدروس") && report.includes("شبكة الإحداثيات") && report.includes("المضاعف المشترك الأصغر"));
check("التقرير يذكر ملاحظة التداخل", report.includes("ملاحظة التداخل"));
check("التقرير يذكر كل الأسئلة العشرة", QUESTIONS.every((q) => report.includes(`السؤال ${q.n}:`)));
check("التقرير يذكر الحلول والقواعد", report.includes("الحل خطوة بخطوة") && report.includes("القاعدة:"));

console.log(failures === 0 ? "\n✅ كل فحوص المنطق ناجحة" : `\n❌ ${failures} فشل`);
process.exitCode = failures === 0 ? 0 : 1;
