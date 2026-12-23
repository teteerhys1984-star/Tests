/** اختبار تقرير TXT: لا ي leaks LaTeX ولا بيانات وقت. */
import { allBranches } from "../src/data/questions";
import { answerKey } from "../src/data/answers";
import { buildReport } from "../src/lib/results";

const answers: Record<string, unknown> = {};
allBranches.forEach((b, i) => {
  const k = answerKey[b.id].answer;
  if (i % 3 === 2) return; // نترك ثلث الفروع دون إجابة
  switch (k.kind) {
    case "index":
      answers[b.id] = String(k.value);
      break;
    case "bool":
      answers[b.id] = k.value ? "true" : "false";
      break;
    case "text":
      answers[b.id] = k.value;
      break;
    case "list": {
      const rec: Record<string, string> = {};
      if (b.kind === "classify") k.values.forEach((v, j) => (rec[String(j)] = v));
      else if (b.kind === "match") {
        const cols = (b.colHeaders ?? []).length;
        k.values.forEach((v, j) => (rec[`${Math.floor(j / cols)}:${j % cols}`] = v));
      } else (b.fields ?? []).forEach((f, j) => (rec[f.id] = k.values[j]));
      answers[b.id] = rec;
      break;
    }
    case "indices": {
      const rec: Record<string, string> = {};
      k.values.forEach((v, j) => (rec[String(j)] = String(v)));
      answers[b.id] = rec;
      break;
    }
    case "symbol":
      answers[b.id] = { A: k.A, Z: k.Z, X: k.X };
      break;
    case "order":
      answers[b.id] = k.values;
      break;
  }
});

const txt = buildReport("طالب تجريبي", answers);
const problems: string[] = [];
if (txt.includes("$")) problems.push("علامة $ متبقية");
if (txt.includes("\\mathrm") || txt.includes("\\dfrac")) problems.push("LaTeX متبقٍ");
if (txt.includes("^{")) problems.push("صيغة رمز ذري خام");
if (/(وقت|دقيقة|تاريخ|20\d\d-)/.test(txt)) problems.push("بيانات وقت");
if (!txt.includes("اسم الطالب: طالب تجريبي")) problems.push("اسم الطالب مفقود");

console.log(txt.split("\n").slice(0, 26).join("\n"));
console.log("\n… أطوال السطور:", txt.split("\n").length, "سطر");
if (problems.length) {
  console.log("\n❌", problems.join(" | "));
  process.exit(1);
}
console.log("\n✅ التقرير سليم");
