import { EXAM, FLAT, TOTAL_MARKS, rubricSum } from "../src/data/exam";
import { gradeRubric } from "../src/lib/grade";

let fail = 0;
const ok = (c: boolean, m: string) => { if (!c) { fail++; console.log("FAIL:", m); } };

ok(EXAM.length === 12, "12 questions");
ok(EXAM.every((q) => q.branches.length === 4), "4 branches each");
ok(FLAT.length === 48, "48 branches");
ok(EXAM.filter((q) => q.section === "problem").length === 8, "8 problems");
ok(EXAM.filter((q) => q.section === "theory").length === 4, "4 theory");
ok(Math.abs(TOTAL_MARKS - 100) < 1e-9, "total 100 got " + TOTAL_MARKS);
for (const q of EXAM) {
  if (q.section === "theory") ok(q.branches.every((b) => b.kind === "mcq" && b.options?.length === 4 && typeof b.correct === "number"), "mcq only " + q.id);
  else ok(q.branches.every((b) => b.kind === "calc" && !!b.rubric), "calc " + q.id);
}
for (const f of FLAT) {
  if (f.b.rubric) ok(Math.abs(rubricSum(f.b) - f.b.marks) < 1e-9, `rubric sum ${f.b.id}: ${rubricSum(f.b)} vs ${f.b.marks}`);
}
const letters = { A: 0, B: 0, C: 0, D: 0 } as Record<string, number>;
FLAT.forEach((f) => { if (f.b.kind === "mcq") letters["ABCD"[f.b.correct!]]++; });
console.log("MCQ correct letters:", letters);
console.log("question order:", EXAM.map((q) => q.id).join(" "));
const ids = new Set(FLAT.map((f) => f.b.id)); ok(ids.size === 48, "unique ids");
const lessons = new Set(FLAT.map((f) => f.b.src.lesson)); console.log("lessons covered:", [...lessons]);
const perLesson: Record<number, number> = {}; FLAT.forEach((f) => (perLesson[f.b.src.lesson] = (perLesson[f.b.src.lesson] || 0) + 1)); console.log("branches by lesson", perLesson);
const pages = FLAT.flatMap((f) => f.b.src.pages.map((p) => [f.b.src.lesson, p] as const));
const range: Record<number, [number, number]> = { 1: [55, 62], 2: [63, 70], 3: [73, 86] };
pages.forEach(([l, p]) => ok(p >= range[l][0] && p <= range[l][1], `page out of range ${l}:${p}`));
console.log("TOTAL", TOTAL_MARKS, "fail", fail);

// ---- grading simulations: model answers should score full marks
const ans: Record<string, string> = {
  "P1-1": "الطول = √(4²+3²) = √25 = 5 cm\nF1 = 5×10 = 50 N\nF2 = 50 N",
  "P1-2": "M: أفقياً 4−4=0 ورأسياً 3+3=6 → OM = 6 cm",
  "P1-3": "F = 6×10 = 60 N. لا تساوي F1+F2=100 N لأن القوتين ليستا في جهة واحدة",
  "P1-4": "نقطة التأثير: O\nالحامل: القطر OM\nالجهة: من O إلى M\nالشدة: F = 60 N",
  "P2-1": "F² = F₁² + F₂²\nF₂ = √(65² − 25²) = √(4225 − 625) = √3600 = 60 N",
  "P2-2": "OM = 65/5 = 13 cm\nOA = 25/5 = 5 cm\nOB = 60/5 = 12 cm",
  "P2-3": "نقطة التأثير O، الحامل القطر OM، الجهة من O إلى M، الشدة 65 N، تسمى مركبتين",
  "P2-4": "F = √(F1²+F2²) = √(40²+50²) = √(1600+2500) = √4100 ≈ 64.03 N لا يساوي 65 N. لا يمكن",
  "P3-1": "متساويتان في الشدة ومتعاكستان في الجهة ولهما نفس الحامل. F = 34 N",
  "P3-2": "F² = F1² + F2²\nF1 = √(34²−16²) = √(1156−256) = √900 = 30 N",
  "P3-3": "30/4 = 7.5 cm\n16/4 = 4 cm\n34/4 = 8.5 cm",
  "P3-4": "نقطة التأثير O، حاملها حامل المحصلة، جهتها عكس جهة المحصلة، شدتها 34 N",
  "P4-1": "F = F1 + F2 = 40 + 80 = 120 N نحو الأسفل",
  "P4-2": "F1×d1 = F2×d2\n40×d1 = 80×d2 → d1 = 2 d2\nd1 + d2 = 1.2\nd2 = 0.4 m\nd1 = 0.8 m",
  "P4-3": "F3 = 120 N نحو الأعلى، النقطة C على AB أقرب إلى B",
  "P4-4": "F = 40 + 120 = 160 N\nF/d = F1/d2 → 160/1.2 = 40/d2\nd2 = 0.3 m",
  "P5-1": "F = F2 − F1 → F2 = 50 + 30 = 80 N، جهة المحصلة نحو الأسفل",
  "P5-2": "F1/d2 = F/d → 30/d2 = 50/50 → d2 = 30 cm",
  "P5-3": "F1×d1 = F2×d2\n30×d1 = 80×30 → d1 = 80 cm\nd1 = 50 + 30 = 80 cm",
  "P5-4": "تقع C على امتداد AB من جهة B على بعد 30 cm من B و80 cm من A. الحامل يوازي القوتين. الجهة جهة F2 نحو الأسفل. الشدة 50 N",
  "P6-1": "الجسم A فقد إلكترونات وانتقلت من A إلى B. شحنة B سالبة ومقدارها 3.2×10⁻⁸ C",
  "P6-2": "q = n e → n = q/e = (3.2×10⁻⁸)/(1.6×10⁻¹⁹) = 2×10¹¹",
  "P6-3": "q = −n e = −(5×10¹¹)(1.6×10⁻¹⁹) = −8×10⁻⁸ C سالبة",
  "P6-4": "يتجاذبان لأن شحنتيهما مختلفتان. n = q/e = 8×10⁻⁸ / 1.6×10⁻¹⁹ = 5×10¹¹",
  "P7-1": "تجاذب لأن الشحنتين مختلفتان بالنوع. كل شحنة تتأثر بقوة نحو الأخرى",
  "P7-2": "F = k q1 q2 / d²\nq1 = 4×10⁻⁶ C, q2 = 5×10⁻⁶ C, d = 0.3 m\nF = 9×10⁹ × (4×10⁻⁶)(5×10⁻⁶) / (0.3)² = 0.18/0.09 = 2 N",
  "P7-3": "المسافة نصف ما كانت فالقوة 4 أضعاف: F = 4×2 = 8 N",
  "P7-4": "q1 ×3 فالقوة ×3، والمسافة ×2 فالقوة ÷4: F = 2×3/4 = 1.5 N تتناقص",
  "P8-1": "F = k qA qB / d² = 9×10⁹ × (4×10⁻⁶)(1×10⁻⁶)/(0.2)² = 0.036/0.04 = 0.9 N تنافر بعيدا عن A نحو C",
  "P8-2": "F = k qC qB / d² = 9×10⁹ × (2×10⁻⁶)(1×10⁻⁶)/(0.1)² = 0.018/0.01 = 1.8 N تنافر نحو A",
  "P8-3": "القوتان متعاكستان فنطرح: F = 1.8 − 0.9 = 0.9 N نحو A. سهم 1.8 N نحو A وسهم 0.9 N نحو C",
  "P8-4": "تصبح تجاذب نحو C، القوتان بنفس الجهة فنجمع: F = 0.9 + 1.8 = 2.7 N نحو C",
};
for (const f of FLAT) {
  if (f.b.kind !== "calc") continue;
  const g = gradeRubric(ans[f.b.id] || "", f.b.rubric!, f.b.marks);
  const missed = g.items.filter((i) => i.earned < i.marks - 1e-9).map((i) => `${i.label} (${i.earned}/${i.marks})`);
  if (g.earned < f.b.marks - 1e-9) { fail++; console.log(`MODEL ${f.b.id}: ${g.earned}/${f.b.marks}`, missed); }
}
// answer-only (no steps) should be capped
const a1 = gradeRubric("60 N", EXAM[2].branches[0].rubric!, 2);
console.log("answer-only P2-1:", a1.earned, "/ 2");
const a2 = gradeRubric("5", EXAM[2].branches[0].rubric!, 2);
console.log("wrong answer P2-1:", a2.earned);
const a3 = gradeRubric("F² = F₁² + F₂²\nF₂ = √(65² − 25²) = 50 N", EXAM[2].branches[0].rubric!, 2);
console.log("right law+sub wrong result:", a3.earned);
console.log(fail ? "FAILED " + fail : "ALL OK");
import * as fs from "node:fs";
const mcq: Record<string, number> = {};
FLAT.forEach((f) => { if (f.b.kind === "mcq") mcq[f.b.id] = f.b.correct!; });
fs.writeFileSync("/tmp/qa/ans.json", JSON.stringify({ ans, mcq, order: EXAM.map((q) => q.branches.map((b) => b.id)) }));
