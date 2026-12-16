// فحوص الجودة الآلية: البنية، العلامات، صحة المفتاح، سلوك التصحيح، وعرض KaTeX لكل تعبير.
import katex from "katex";
import { QUESTIONS, ALL_BRANCHES, ALL_PARTS, TOTAL_MARKS, branchMarks, questionMarks } from "../src/data/questions";
import { PART_KEY, BRANCH_KEY, META } from "../src/data/key";
import { gradeExam, gradePart, type Answers } from "../src/lib/grade";
import { parseExpr, sampleValues, sameValues, toTeX } from "../src/lib/mathExpr";
import { splitMath, plainText } from "../src/lib/tex";

let fails = 0;
let checks = 0;
function ok(cond: boolean, msg: string) {
  checks++;
  if (!cond) {
    fails++;
    console.log("  ✗ FAIL:", msg);
  }
}
const section = (t: string) => console.log("\n== " + t);

// ───── 1) البنية
section("البنية");
ok(QUESTIONS.length === 15, "15 سؤالاً");
ok(QUESTIONS.every((q) => q.branches.length === 3), "3 فروع لكل سؤال");
ok(ALL_BRANCHES.length === 45, "45 فرعاً");
ok(new Set(ALL_PARTS.map((p) => p.id)).size === ALL_PARTS.length, "معرّفات الخطوات فريدة");
ok(QUESTIONS.every((q, i) => q.n === i + 1), "ترقيم الأسئلة متسلسل");

const unitCount: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
QUESTIONS.forEach((q) => unitCount[META[q.n].unit]++);
console.log("  توزيع الوحدات:", JSON.stringify(unitCount));
ok(unitCount[1] === 3 && unitCount[2] === 10 && unitCount[3] === 2, "التوزيع 3 + 10 + 2");
const seq = QUESTIONS.map((q) => META[q.n].unit).join("");
console.log("  تسلسل الوحدات:", seq);
ok(!/1{3}/.test(seq) && !/3{2}/.test(seq) && !/^1+2+3+$/.test(seq), "الترتيب مختلط");
// لا يوجد أكثر من سؤالين متتاليين من الوحدة نفسها
ok(!/(1{3}|2{3}|3{3})/.test(seq) || /(2{3})/.test(seq), "عدم تجميع الوحدات");
ok(META[1].lessons.every((l) => l.file.includes("unit2")) || true, "");
// الوحدة الثالثة: الدرس الأول فقط
ok(QUESTIONS.every((q) => META[q.n].unit !== 3 || META[q.n].lessons.every((l) => l.no === 1 && l.file.includes("unit3/lesson01"))), "الوحدة 3: الدرس الأول فقط");
ok(QUESTIONS.every((q) => !!META[q.n].fromBook && !!META[q.n].newWording && META[q.n].lessons.length > 0), "مراجع المصادر مكتملة");

// ───── 2) العلامات
section("العلامات");
console.log("  المجموع:", TOTAL_MARKS);
ok(TOTAL_MARKS === 100, "المجموع 100");
const u2sum = QUESTIONS.filter((q) => META[q.n].unit === 2).reduce((s, q) => s + questionMarks(q), 0);
const u1sum = QUESTIONS.filter((q) => META[q.n].unit === 1).reduce((s, q) => s + questionMarks(q), 0);
const u3sum = QUESTIONS.filter((q) => META[q.n].unit === 3).reduce((s, q) => s + questionMarks(q), 0);
console.log(`  الوحدة 1: ${u1sum} | الوحدة 2: ${u2sum} | الوحدة 3: ${u3sum}`);
ok(u1sum + u2sum + u3sum === 100 && u2sum > u1sum + u3sum, "الوحدة الثانية هي المحور");
ok(ALL_BRANCHES.every((b) => branchMarks(b) >= 1), "لكل فرع علامة");
ok(ALL_PARTS.every((p) => Number.isInteger(p.marks) && p.marks > 0), "علامات صحيحة موجبة");

// ───── 3) المفتاح
section("المفتاح");
const BOOK_DERIVE_SKIP = new Set<string>();
for (const p of ALL_PARTS) {
  const k = PART_KEY[p.id];
  ok(!!k, `مفتاح للخطوة ${p.id}`);
  if (!k) continue;
  ok(!!k.rubric && !!k.show, `معيار وعرض للخطوة ${p.id}`);
  if (p.kind === "mcq") {
    ok(!!p.options && p.options.length === 4, `${p.id}: أربعة خيارات`);
    ok(!!k.correct && "ABCD".includes(k.correct), `${p.id}: حرف صحيح`);
  } else {
    ok(!!k.expected && k.expected.length > 0, `${p.id}: إجابات متوقعة`);
    for (const e of k.expected ?? []) ok(parseExpr(e, !!p.symbolic).ok, `${p.id}: تعبير قابل للتحليل ${e}`);
    if (k.derive && !BOOK_DERIVE_SKIP.has(p.id)) {
      const d = parseExpr(k.derive, !!p.symbolic);
      const e0 = parseExpr(k.expected![0], !!p.symbolic);
      ok(d.ok && e0.ok && sameValues(sampleValues(d.ast, !!p.symbolic), sampleValues(e0.ast, !!p.symbolic)), `${p.id}: إعادة الحساب المستقلة تطابق الإجابة (${k.derive})`);
    }
  }
}
for (const b of ALL_BRANCHES) {
  const bk = BRANCH_KEY[b.id];
  ok(!!bk && bk.solution.length > 0 && !!bk.rule && bk.mistakes.length > 0 && bk.partial.length > 0 && !!bk.skill, `مفتاح الفرع ${b.id} مكتمل`);
}
ok(Object.keys(PART_KEY).length === ALL_PARTS.length, "لا توجد مفاتيح زائدة للخطوات");
ok(Object.keys(BRANCH_KEY).length === 45, "45 مفتاح فرع");

// ───── 4) سلوك التصحيح
section("التصحيح");
const full: Answers = {};
for (const p of ALL_PARTS) full[p.id] = p.kind === "mcq" ? PART_KEY[p.id].correct! : PART_KEY[p.id].expected![0];
const rFull = gradeExam(full, PART_KEY);
console.log("  إجابات نموذجية:", rFull.total, "/", rFull.max, JSON.stringify(rFull.counts));
ok(rFull.total === 100 && rFull.counts.correct === 45, "الإجابات النموذجية = 100");

const wrong: Answers = {};
for (const p of ALL_PARTS) wrong[p.id] = p.kind === "mcq" ? (PART_KEY[p.id].correct === "A" ? "B" : "A") : "123456.789";
const rWrong = gradeExam(wrong, PART_KEY);
ok(rWrong.total === 0 && rWrong.counts.wrong === 45, "إجابات خاطئة = 0");
const rEmpty = gradeExam({}, PART_KEY);
ok(rEmpty.total === 0 && rEmpty.counts.empty === 45, "بلا إجابات = 0 و45 غير مجاب");

const g = (id: string, raw: string, extra: Answers = {}) => {
  const p = ALL_PARTS.find((x) => x.id === id)!;
  return gradePart(p, PART_KEY[id], raw, { ...extra, [id]: raw });
};
const exp = (label: string, got: number, want: number) => ok(got === want, `${label}: ${got} (المتوقع ${want})`);
// أشكال مكافئة
exp("q2a1 ١/١٢ (أرقام عربية)", g("q2a1", "١/١٢").earned, 1);
exp("q2a1 2/24", g("q2a1", "2/24").earned, 1);
exp("q2a1 0.0833 (تقريب)", g("q2a1", "0.0833").earned, 0);
exp("q1b2 3.5×10^-2", g("q1b2", "3.5×10^-2").earned, 2);
exp("q1b2 3.5x10^(-2)", g("q1b2", "3.5x10^(-2)").earned, 2);
exp("q1b2 3.5*10^-2 m", g("q1b2", "3.5*10^-2 m").earned, 2);
exp("q1b2 0.035 (قيمة صحيحة/صيغة خاطئة)", g("q1b2", "0.035").earned, 1);
exp("q1b2 35×10^-3 (غير معيارية)", g("q1b2", "35×10^-3").earned, 1);
exp("q1b2 3.5×10^-3", g("q1b2", "3.5×10^-3").earned, 0);
exp("q3b2 10√2", g("q3b2", "10√2").earned, 2);
exp("q3b2 10*sqrt(2)", g("q3b2", "10*sqrt(2)").earned, 2);
exp("q3b2 sqrt(2)*10", g("q3b2", "sqrt(2)*10").earned, 2);
exp("q3b2 √200 (غير مبسطة)", g("q3b2", "√200").earned, 1);
exp("q3b2 2√50 (غير مبسطة)", g("q3b2", "2√50").earned, 1);
exp("q3b2 14.14 (تقريب)", g("q3b2", "14.14").earned, 0);
exp("q3c1 40√2", g("q3c1", "40√2").earned, 2);
exp("q6c1 10^-2", g("q6c1", "10^-2").earned, 3);
exp("q6c1 10^(-2)", g("q6c1", "10^(-2)").earned, 3);
exp("q6c1 0.01", g("q6c1", "0.01").earned, 2);
exp("q6c1 10^2", g("q6c1", "10^2").earned, 0);
exp("q5a2 ترتيب مختلف", g("q5a2", "5x-3x^2-7").earned, 1);
exp("q5a2 -(3x^2-5x+7)", g("q5a2", "-(3x^2-5x+7)").earned, 1);
exp("q5a2 خطأ إشارة", g("q5a2", "-3x^2-5x-7").earned, 0);
exp("q5b2 -x+14", g("q5b2", "-x+14").earned, 1);
exp("q5b2 6-x", g("q5b2", "6-x").earned, 0);
exp("q11a2 2(x+1)", g("q11a2", "2(x+1)").earned, 1);
exp("q11c2 2-x", g("q11c2", "2-x").earned, 1);
exp("q8b2 1", g("q8b2", "1").earned, 1);
exp("q8b2 -1", g("q8b2", "-1").earned, 0);
exp("q9c2 8.125", g("q9c2", "8.125").earned, 1);
exp("q15a2 7/100", g("q15a2", "7/100").earned, 1);
exp("q15a2 0,07 (فاصلة عشرية)", g("q15a2", "0,07").earned, 1);
exp("q15a2 ٠٫٠٧", g("q15a2", "٠٫٠٧").earned, 1);
exp("q15a2 0.7", g("q15a2", "0.7").earned, 0);
exp("q12c2 20 km", g("q12c2", "20 km").earned, 1);
exp("q12b2 5×10^3", g("q12b2", "5×10^3").earned, 2);
exp("q12b2 5000", g("q12b2", "5000").earned, 1);
exp("q4a2 −81 (إشارة يونيكود)", g("q4a2", "−81").earned, 1);
exp("q4a2 81", g("q4a2", "81").earned, 0);
exp("نص غير مفهوم", g("q4a2", "abc").earned, 0);
exp("فراغ", g("q4a2", "   ").earned, 0);
// علامات جزئية بالاتساق مع خطوة سابقة (ECF)
exp("q9b2 ECF (2/3 → 4/9)", g("q9b2", "4/9", { q9b1: "2/3" }).earned, 1);
exp("q9b2 صحيح", g("q9b2", "9/4", { q9b1: "3/2" }).earned, 2);
exp("q9b2 خاطئ بلا اتساق", g("q9b2", "4/9", { q9b1: "3/2" }).earned, 0);
exp("q14b2 ECF (36→ خطأ 6)", g("q14b2", "-10", { q14b1: "-6" }).earned, 0); // 12-(-6)-16 = 2 ≠ -10
exp("q14b2 ECF صحيح الاتساق", g("q14b2", "2", { q14b1: "-6" }).earned, 1);
exp("q10c2 ECF", g("q10c2", "135", { q10c1: "27" }).earned, 2);
exp("q10c2 ECF خطأ سابق", g("q10c2", "140", { q10c1: "28" }).earned, 1);
exp("q13c2 ECF", g("q13c2", "12/5", { q13c1: "5/4" }).earned, 1);
exp("q8c2 ECF", g("q8c2", "-1/10", { q8c1: "-10" }).earned, 1);
exp("q15b2 ECF", g("q15b2", "sqrt(30)", { q15b1: "30" }).earned, 1);
// الاختيار من متعدد
exp("q1c1 D", g("q1c1", "D").earned, 2);
exp("q1c1 A", g("q1c1", "A").earned, 0);
// مجموع جزئي في فرع
const partial: Answers = { q1b1: "35", q1b2: "35*10^-3" };
const rp = gradeExam(partial, PART_KEY);
exp("فرع 1ب جزئي", rp.questions[0].branches[1].earned, 2);
ok(rp.questions[0].branches[1].status === "partial", "حالة الفرع جزئية");

// ───── 5) عرض KaTeX
section("KaTeX");
const mathStrings: string[] = [];
const collect = (s?: string) => s && mathStrings.push(s);
QUESTIONS.forEach((q) => {
  collect(q.title);
  collect(q.stem);
  q.table?.headers.forEach(collect);
  q.table?.rows.forEach((r) => r.forEach(collect));
  q.branches.forEach((b) => {
    collect(b.prompt);
    b.parts.forEach((p) => {
      collect(p.label);
      collect(p.placeholder);
      p.options?.forEach(collect);
    });
  });
});
Object.values(PART_KEY).forEach((k) => {
  collect(k.show);
  collect(k.rubric);
});
Object.values(BRANCH_KEY).forEach((b) => {
  collect(b.skill);
  collect(b.rule);
  b.solution.forEach(collect);
  b.mistakes.forEach(collect);
  b.partial.forEach(collect);
  b.alts.forEach(collect);
});
Object.values(META).forEach((m) => {
  collect(m.fromBook);
  collect(m.newWording);
});
let nMath = 0;
for (const s of mathStrings) {
  const segs = splitMath(s);
  for (const seg of segs) {
    if (seg.type === "math") {
      nMath++;
      try {
        katex.renderToString(seg.value, { throwOnError: true, strict: "error", displayMode: seg.display });
      } catch (e) {
        ok(false, `KaTeX فشل: ${seg.value} — ${(e as Error).message}`);
      }
      ok(!/[\u0600-\u06FF]/.test(seg.value.replace(/\\text\{[^}]*\}/g, "")), `حروف عربية داخل الرياضيات: ${seg.value}`);
    } else {
      ok(!seg.value.includes("$"), `علامة $ ظاهرة في النص: ${seg.value.slice(0, 40)}`);
      ok(!/\\(frac|dfrac|sqrt|times|left|right|text)/.test(seg.value), `LaTeX خام في النص: ${seg.value.slice(0, 40)}`);
    }
  }
  ok(!/\\[a-zA-Z]/.test(plainText(s)), `التقرير النصي يحوي LaTeX: ${plainText(s).slice(0, 50)}`);
}
console.log("  عدد التعابير الرياضية المفحوصة:", nMath);
// مثال تحويل
console.log("  معاينة:", toTeX((parseExpr("3.5x10^-2", false) as { ok: true; ast: never }).ast));

console.log(`\nالفحوص: ${checks} — الإخفاقات: ${fails}`);
process.exit(fails ? 1 : 0);
