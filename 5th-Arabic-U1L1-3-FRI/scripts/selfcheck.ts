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
  ["q1b1", "نحصل على الشيء", 3],
  ["q1b1", "المعنى الأجمل", 0],
  ["q1c1", "فعل مضارع مرفوع والفاعل ضمير مستتر تقديره نحن", 0.75],
  ["q1c2", "حرف جر", 0.5],
  ["q1c3", "اسم مجرور بالكسرة وهو مضاف", 0.75],
  ["q1c4", "مضاف إليه مجرور", 0.5],
  ["q1c5", "حرف نفي وجزم وقلب", 0.5],
  ["q1c6", "فعل مضارع مجزوم بلم وعلامة جزمه السكون والفاعل البذرة", 1.5],
  ["q1c7", "ضمير متصل في محل نصب مفعول به", 0.5],
  ["q2d1", "الطفل يجلس على المقعد", 2],
  ["q2d1", "يجلس الطفل على المقعد", 1],
  ["q5c1", "شواطئ", 1],
  ["q5c2", "زوارق", 1],
  ["q5c3", "الوقوف والتعاون", 1],
  ["q8c1", "جسم", 0.5],
  ["q8c2", "تقارب", 0.5],
  ["q8c3", "روابط", 1],
  ["q5d2", "اسمية لأن أول كلمة فيها اسم وليست فعلية", 1.5],
  ["q8b2", "ضمير متصل نا", 1],
  ["q8b2", "زرعنا", 0],
  ["q8d1", "لأن الفعل جلس لازم", 1.5],
  ["q7b1", "سماعها يريح النفس ويبعث الطمأنينة", 3],
  ["q9c2", "مصدر رباعي، همزته قطع وتبقى منطوقة عند الوصل", 1.5],
  ["q9c4", "مصدر سداسي وهمزته وصل تسقط عند الوصل", 1.5],
];
for (const [id, text, exp] of cases) {
  const r = t(id, text);
  const ok = Math.abs(r.earned - exp) < 0.01;
  if (!ok) problems++;
  console.log(ok ? "  ✓" : "  ✗", id, JSON.stringify(text), "→", r.earned, "(المتوقع", exp + ")");
}
const ids = ORDERED_QUESTIONS.flatMap((q) => q.parts.map((p) => p.id));
const q1 = QUESTIONS.find((q) => q.id === "q1")!;
const q2 = QUESTIONS.find((q) => q.id === "q2")!;
const q5 = QUESTIONS.find((q) => q.id === "q5")!;
const q8 = QUESTIONS.find((q) => q.id === "q8")!;
const q1cLabels = q1.parts.find((p) => p.id === "q1c")?.fields.map((f) => f.label);
const q5cLabels = q5.parts.find((p) => p.id === "q5c")?.fields.map((f) => f.label);
const q8cLabels = q8.parts.find((p) => p.id === "q8c")?.fields.map((f) => f.label);
const requestedEditsPresent =
  q1.parts.find((p) => p.id === "q1b")?.prompt.includes("نحظى") &&
  JSON.stringify(q1cLabels) === JSON.stringify(["نتشاركُ:", "في:", "رسمِ:", "الفكرةِ:", "لم:", "تولدْ:", "ها:"]) &&
  q2.parts.find((p) => p.id === "q2d")?.prompt.includes("يجلس الطفل على المقعد") &&
  JSON.stringify(q5cLabels) === JSON.stringify(["ما جمع كلمة شاطئ؟", "ما جمع كلمة زورق؟", "استخرج من فقرة السؤال الثاني مصدرين."]) &&
  JSON.stringify(q8cLabels) === JSON.stringify(["ما مفرد كلمة الأجساد؟", "ما ضد كلمة تباعد؟", "ما جمع كلمة رابطة؟"]) &&
  EXAM_ORDER[2] === "q9" &&
  !ids.includes("q9d") &&
  !ids.includes("q10c") &&
  ids.includes("q2d");
if (sc.total !== 100 || sc.qCount !== 10 || sc.sec.comprehension !== 40 || sc.sec.grammar !== 30 || sc.sec.spelling !== 30 || !requestedEditsPresent) { problems++; console.log("✗ توزيع العلامات أو الفروع المعدّلة غير صحيح"); }
console.log(problems === 0 ? "كل الفحوص نجحت" : `مشكلات: ${problems}`);
process.exit(problems ? 1 : 0);
