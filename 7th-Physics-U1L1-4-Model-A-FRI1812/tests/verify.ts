// فحوص آلية: البنية، مجموع العلامات، صحة التصحيح (إجابات كاملة / ناقصة / فارغة)
import { QUESTIONS } from "../src/data/exam";
import { gradeExam, gradePart } from "../src/lib/grade";
import type { Answers, CalcAnswer } from "../src/lib/types";

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log("✘ " + m); } else console.log("✔ " + m); };

// بنية
ok(QUESTIONS.length === 10, "10 أسئلة");
ok(QUESTIONS.every((q) => q.parts.length === 3), "3 فروع لكل سؤال");
ok(QUESTIONS.flatMap((q) => q.parts).length === 30, "30 فرعاً");
const dist = [1, 2, 3, 4].map((n) => QUESTIONS.filter((q) => q.source.lessonNo === n).length);
ok(dist.join() === "3,3,2,2", "التوزيع " + dist.join("+"));
ok(QUESTIONS.map((q) => q.source.lessonNo).join() === "2,1,4,3,1,2,4,1,3,2", "ترتيب غير متسلسل: " + QUESTIONS.map((q) => q.source.lessonNo).join(""));
const total = QUESTIONS.flatMap((q) => q.parts).reduce((s, p) => s + p.marks, 0);
ok(Math.abs(total - 100) < 1e-9, "مجموع العلامات = " + total);
const ids = QUESTIONS.flatMap((q) => q.parts.map((p) => p.id));
ok(new Set(ids).size === 30, "معرّفات فريدة");

// إجابات كاملة
const c = (lines: string[], finals: string[], dir: number | null = null): CalcAnswer => ({ lines, finals, dir });
const perfect: Answers = {};
for (const q of QUESTIONS) for (const p of q.parts) {
  if (p.kind === "mcq") perfect[p.id] = p.correct;
  if (p.kind === "cloze") perfect[p.id] = p.parts.filter((x) => typeof x !== "string").map((x) => (x as { correct: number }).correct);
  if (p.kind === "match") perfect[p.id] = p.rows.map((r) => r.correct);
  if (p.kind === "tf") perfect[p.id] = p.items.map((it) => ({ v: it.truth, fix: it.fix ? it.fix.correct : null }));
  if (p.kind === "arrow") perfect[p.id] = { dir: p.correct.dir, len: p.correct.len };
}
Object.assign(perfect, {
  q1a: c(["m = w/g", "m = 60/10"], ["6 kg"]),
  q1b: c(["w = m×g", "w = 6 × 1.6"], ["9.6 N"]),
  q2b: c(["v = d/t", "v = 360/40", "9 × 3.6"], ["9 m/s", "32.4 km/h"]),
  q2c: c([], ["100 m"]),
  q3b: c(["W = F×d", "W = 80×1.5", "P = W/t", "P = 120/3"], ["120 J", "40 W"]),
  q4a: c(["F = F_B − F_A", "F_A = 260+240+300 = 800", "F_B = 210+220+230+250 = 910", "F = 910 − 800"], ["110 N"], 1),
  q4c: c(["F_B = F_A + F", "F_x = 840 − 660"], ["180 N"]),
  q5a: c([], ["80 m"]),
  q5c: c(["v = d/t", "v_A = 100/20", "v_B = 80/20"], ["5 m/s", "4 m/s"]),
  q6a: c(["3.5 × 20"], ["70 N"]),
  q7b: c(["W = F × d", "W₁ = 30 × 8", "W₂ = −12 × 8"], ["240 J", "−96 J"]),
  q8b: c(["d = 450 + 450", "v = d/t", "v = 900/600"], ["900 m", "1.5 m/s"]),
  q9a: c(["F = F₁ − F₂", "F₂ = 35 − 15"], ["20 N"]),
});
const rp = gradeExam(QUESTIONS, perfect);
ok(rp.total === 100, "الإجابة الكاملة = " + rp.total);
ok(rp.correct === 30, "30 فرعاً صحيحاً كلياً: " + rp.correct);
for (const q of QUESTIONS) for (const p of q.parts) {
  const r = gradePart(p, perfect[p.id]);
  const sum = r.detail.reduce((s, d) => s + d.max, 0);
  if (Math.abs(sum - p.marks) > 1e-9 || r.earned !== p.marks) ok(false, `${p.id}: مجموع التفاصيل ${sum} مقابل ${p.marks} (نال ${r.earned})`);
}

// فارغ
const re = gradeExam(QUESTIONS, {});
ok(re.total === 0 && re.none === 30, "الفارغ = 0 و30 غير مجابة");

// أخطاء ومكافئات
const g = (id: string, a: unknown) => gradePart(QUESTIONS.flatMap((q) => q.parts).find((p) => p.id === id)!, a).earned;
ok(g("q1a", c(["m = 60 × 10", "= 600"], ["600 kg"])) === 0 || g("q1a", c(["m = 60 × 10"], ["600 kg"])) < 4, "q1a: الضرب بدل القسمة لا ينال كامل العلامة");
ok(g("q1a", c(["w = m g", "60 = m × 10", "m = 60/10 = 6"], ["6 kg"])) === 4, "q1a: صيغة مكافئة (w=mg) تُقبل");
ok(g("q1a", c(["w = m×g", "m = 60 ÷ 10"], ["6"])) === 3.5, "q1a: بلا وحدة ← 3.5: " + g("q1a", c(["w = m×g", "m = 60 ÷ 10"], ["6"])));
ok(g("q1a", c(["m = w/g", "m = 60/10"], ["6 N"])) === 3.5, "q1a: وحدة خاطئة ← 3.5");
ok(g("q1b", c(["W = m g", "W = 6 × 1.6"], ["9.6 N"])) === 2.5, "q1b: W كبيرة بدل w ← لا تنال علامة القانون (2.5)");
ok(g("q3b", c(["W = F d", "W = 80 × 1.5", "P = W/t", "P = 100/3"], ["100 J", "33.3 W"])) >= 3.5, "q3b: نقل الخطأ: " + g("q3b", c(["W = F d", "W = 80 × 1.5", "P = W/t", "P = 100/3"], ["100 J", "33.3 W"])));
ok(g("q7b", c(["W = F×d", "W₂ = 12×8"], ["240 J", "96 J"])) < 4, "q7b: إهمال الإشارة السالبة يخسر علامة القيمة");
ok(g("q4a", c(["F = 800 + 910"], ["1710 N"], 1)) <= 2, "q4a: جمع قوتين متعاكستين لا يُقبل: " + g("q4a", c(["F = 800 + 910"], ["1710 N"], 1)));
ok(g("q8b", c(["d = 450 m", "v = d/t = 450/600"], ["450 m", "0.75 m/s"])) < 4, "q8b: مسافة واحدة تخسر");
ok(g("q8b", c(["d = 2 × 450 = 900", "v = d/t = 900/600"], ["900 m", "5.4 km/h"])) === 4, "q8b: 5.4 km/h مقبولة");
ok(g("q6b", { dir: "D", len: 3.5 }) === 1.5 && g("q6b", { dir: "U", len: 3 }) === 1.5, "q6b: جهة وحدها / طول وحده");
ok(g("q2b", c(["v = d/t", "v = 360/40"], ["9 m/s", "2.5 km/h"])) === 3, "q2b: خطوة التحويل خاطئة (3): " + g("q2b", c(["v = d/t", "v = 360/40"], ["9 m/s", "2.5 km/h"])));

console.log(fails ? `\nفشل ${fails} فحصاً` : "\nنجحت جميع الفحوص");
process.exit(fails ? 1 : 0);
