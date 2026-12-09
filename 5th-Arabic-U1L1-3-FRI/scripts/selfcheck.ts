// اختبار ذاتي للاختبار الإلكتروني: العدد، الأقسام، مجموع العلامات، وتصحيح الإجابات النموذجية.
// التشغيل: npx tsx scripts/selfcheck.ts
import { ORDERED_QUESTIONS, QUESTIONS, EXAM_ORDER } from "../src/lib/exam/data";
import { gradeExam, gradeField, selfCheck } from "../src/lib/exam/grade";
import type { Answers } from "../src/lib/exam/types";

const sc = selfCheck();
console.log("عدد الأسئلة:", sc.qCount, "| لكل قسم:", sc.perSection, "| العلامات:", sc.sec, "| المجموع:", sc.total);
console.log("ترتيب العرض (رقم المخطط):", EXAM_ORDER.map((id) => QUESTIONS.find((q) => q.id === id)!.blueprintNo).join(" ، "));
console.log("أقسام بحسب العرض:", ORDERED_QUESTIONS.map((q) => q.section[0]).join(""));

let problems = 0;
const model: Answers = {};
const empty: Answers = {};
for (const q of ORDERED_QUESTIONS) {
  const partMarks = q.parts.map((p) => p.fields.reduce((a, f) => a + f.marks, 0));
  console.log(q.id, "فروع:", q.parts.length, "علامات الفروع:", partMarks.join("+"), "=", partMarks.reduce((a, b) => a + b, 0));
  for (const p of q.parts) {
    for (const f of p.fields) {
      if (f.kind === "text") model[f.id] = f.model ?? "";
      else model[f.id] = f.correct;
    }
  }
}
const full = gradeExam("اختبار", model);
console.log("الإجابات النموذجية:", full.earned, "/", full.max, full.counts);
for (const r of full.fields) if (r.status !== "correct") { problems++; console.log("  ✗ لم تنل العلامة كاملة:", r.id, r.earned, "/", r.marks, "←", r.student); }
const none = gradeExam("اختبار", empty);
console.log("بلا إجابات:", none.earned, none.counts);

// حالات اختبار سلبية وبديلة
const t = (id: string, text: string) => {
  for (const q of ORDERED_QUESTIONS) for (const p of q.parts) for (const f of p.fields) if (f.id === id) return gradeField(f, text);
  throw new Error(id);
};
const cases: [string, string, number][] = [
  ["q1b1", "اجتهادٍ", 1.5],
  ["q1b1", "نالَ الطالبُ الجائزةَ", 0],
  ["q1c3", "الفعل يدل على زمن مضى والمصدر لا يدل على زمن", 3],
  ["q1c3", "المصدر لا يدل على زمن", 1.5],
  ["q5c2", "لأنها بدأت باسم", 1.5],
  ["q5c2", "لأنها بدأت بفعل", 0],
  ["q5d2", "اسمية لأن أول كلمة فيها اسم وليست فعلية", 1.5],
  ["q8b2", "ضمير متصل نا", 1],
  ["q8b2", "زرعنا", 0],
  ["q8d1", "لأن الفعل جلس لازم", 1.5],
  ["q7b1", "سماعها يريح النفس ويبعث الطمأنينة", 3],
  ["q9d3", "أكرم تبقى الهمزة واكتب تسقط الهمزة", 1],
  ["q9d3", "أكرم لا تسقط", 0.5],
];
for (const [id, text, exp] of cases) {
  const r = t(id, text);
  const ok = Math.abs(r.earned - exp) < 0.01;
  if (!ok) problems++;
  console.log(ok ? "  ✓" : "  ✗", id, JSON.stringify(text), "→", r.earned, "(المتوقع", exp + ")");
}
if (sc.total !== 100 || sc.qCount !== 10 || sc.sec.comprehension !== 40 || sc.sec.grammar !== 30 || sc.sec.spelling !== 30) { problems++; console.log("✗ توزيع العلامات غير صحيح"); }
console.log(problems === 0 ? "كل الفحوص نجحت" : `مشكلات: ${problems}`);
process.exit(problems ? 1 : 0);
