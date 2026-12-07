import { QUESTIONS } from "../src/data/quiz";
import { gradeAttempt, type AnswerValue } from "../src/lib/grading";
import { buildReportText } from "../src/lib/report";

const answers: Record<string, AnswerValue> = {};
const touched: Record<string, boolean> = {};
for (const q of QUESTIONS) for (const s of q.subParts) {
  touched[s.id] = true;
  if (s.type === "mcq") answers[s.id] = s.correctIndex!;
  else if (s.type === "match") answers[s.id] = [...s.pairs!];
  else if (s.type === "order") answers[s.id] = [...s.correctOrder!];
  else if (s.type === "classify") answers[s.id] = [...s.correctCategory!];
  else answers[s.id] = s.modelAnswer!;
}
answers["q8a"] = "عاد الصيادون بصيد كثير"; // خاطئة عمداً لاختبار عرض التصحيح
const r = gradeAttempt(answers, touched);
const txt = buildReportText("أحمد محمد العلي", r, answers);
console.log(txt.slice(0, 1800));
console.log("\n...[مقتطع]...\n");
const q8aPart = txt.split("الفرع (أ)").pop()!.slice(0, 500);
console.log(q8aPart);
if (!txt.includes("أحمد محمد العلي")) throw new Error("اسم الطالب مفقود");
if (!txt.includes("96 من 100")) throw new Error("العلامة غير صحيحة: " + r.total);
if (!txt.includes("سomer173") && !txt.includes("سومر شاهين")) throw new Error("بيانات المهندس مفقودة");
console.log("\nREPORT OK ✅ total=" + r.total);
