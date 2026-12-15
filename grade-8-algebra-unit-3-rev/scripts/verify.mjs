import {
  gradeAll,
  emptyAnswers,
  acceptsAnswer,
  matchesStep,
  buildReport,
  reportFileName,
  QUESTIONS,
  ALL_QUESTIONS,
  TOTAL_MARKS,
  COUNTS,
  SECTIONS,
  marksOf,
} from "./bundle.mjs";

let fails = 0;
const ok = (cond, msg, extra = "") => {
  if (cond) console.log("  ✓ " + msg);
  else {
    fails++;
    console.log("  ✗ " + msg + (extra ? "  → " + extra : ""));
  }
};

console.log("\n[1] البنية");
ok(TOTAL_MARKS === 100, `مجموع العلامات = ${TOTAL_MARKS} (المطلوب 100)`);
ok(COUNTS.questions === 15, `عدد الأسئلة الرئيسية = ${COUNTS.questions}`);
ok(COUNTS.mcq === 6, `أسئلة الاختيار = ${COUNTS.mcq}`);
ok(COUNTS.fills === 5 && COUNTS.fillBlanks === 8, `ملء الفراغات = ${COUNTS.fills} أسئلة / ${COUNTS.fillBlanks} فراغات`);
ok(COUNTS.problems === 4 && COUNTS.problemParts === 9, `المسائل = ${COUNTS.problems} بـ${COUNTS.problemParts} فروع`);
ok(new Set(QUESTIONS.map((q) => q.no)).size === 15, "لا تكرار ولا نقص في الأسئلة");
ok(QUESTIONS.every((q, i) => q.no === i + 1), `ترتيب العرض: ${QUESTIONS.map((q) => q.no).join(",")}`);

ok(SECTIONS.every((section) => !("hint" in section)), "لا تلميحات قبل الإجابة في بيانات الأقسام");

console.log("\n[2] مفتاح الاختيار من متعدد (بالترتيب الأصلي)");
const mcq = ALL_QUESTIONS.filter((q) => q.kind === "mcq");
ok(mcq.map((q) => q.answer).join("") === "ACBBBB", `المفتاح = ${mcq.map((q) => q.answer).join("")} (المطلوب ACBBBB)`);
ok(mcq.every((q) => q.options.map((o) => o.letter).join("") === "ABCD"), "الخيارات موسومة A,B,C,D");

console.log("\n[3] العلامات لكل سؤال");
const expect = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2, 11: 2, 12: 18, 13: 20, 14: 22, 15: 18 };
ALL_QUESTIONS.forEach((q) => ok(marksOf(q) === expect[q.no], `السؤال ${q.no}: ${marksOf(q)} ع (متوقع ${expect[q.no]})`));

console.log("\n[4] قبول/رفض صيغ إجابات ملء الفراغات");
const cases = [
  ["6^12", ["6^12"], true],
  ["6^{12}", ["6^12"], true],
  ["6^12 cm", ["6^12"], true],
  ["٦^١٢", ["6^12"], true],
  ["6¹²", ["6^12"], true],
  ["11¹⁰", ["11^10"], true],
  ["2⁸", ["2^8"], true],
  ["6^11", ["6^12"], false],
  ["11^5", ["11^5"], true],
  ["11^{10}", ["11^10"], true],
  ["11^10 cm^2", ["11^10"], true],
  ["11^10 cm²", ["11^10"], true],
  ["12", ["12"], true],
  ["= 12", ["12"], true],
  ["3x^2", ["3x^2"], true],
  ["3x² cm²", ["3x^2"], true],
  ["3*x^2", ["3x^2"], true],
  ["3 x^2", ["3x^2"], true],
  ["2x^2", ["3x^2"], false],
  ["x=4", ["4", "x=4"], true],
  ["4", ["4", "x=4"], true],
  ["4 cm", ["4", "x=4"], true],
  ["5", ["4", "x=4"], false],
  ["2^8", ["2^8"], true],
  ["10", ["10"], true],
  ["13^7 cm", ["13^7"], true],
  ["13^14", ["13^7"], false],
  ["384", ["384"], true],
  ["384 cm", ["384"], true],
  ["x = 9", ["9", "x=9"], true],
  ["9", ["9", "x=9"], true],
  ["", ["9", "x=9"], false],
];
cases.forEach(([input, acc, want]) =>
  ok(acceptsAnswer(input, acc) === want, `"${input}" → ${want ? "مقبولة" : "مرفوضة"}`),
);

console.log("\n[5] مطابقة خطوات الحل");
const stepCases = [
  ["الجذر التربيعي للمساحة √(13^14)", "جذر", true],
  ["14 ÷ 2 = 7", "14÷2", true],
  ["12 × 12^9 = 12^10", "12x12^9", true],
  ["12 * 12^9", "12x12^9", true],
  ["12(12^9)", "12(12^9)", true],
  ["", "جذر", false],
  ["المساحة 2x^2", "2x^2=72", false],
  ["2x^2 = 72", "2x^2=72", true],
  ["x(x-9)=0", "x(x-9)", true],
  ["½ × 2x × 9 = 9x", "9x", true],
];
stepCases.forEach(([s, t, want]) =>
  ok(matchesStep(s, t) === want, `"${s}" ⊃ "${t}" → ${want}`),
);

console.log("\n[6] درجة كاملة = 100");
const perfect = emptyAnswers();
perfect.name = "طالب تجريبي";
ALL_QUESTIONS.forEach((q) => {
  if (q.kind === "mcq") perfect.mcq[q.no] = q.answer;
  else if (q.kind === "fill") perfect.fill[q.no] = q.blanks.map((b) => b.accepts[0]);
  else
    perfect.parts[q.no] = q.parts.map((p) => ({
      final: p.final.accepts[0],
      steps: p.steps.map((s) => s.match[0]).join(" ، "),
    }));
});
const rep = gradeAll(perfect);
ok(rep.total === 100, `الدرجة الكاملة = ${rep.total} من ${rep.max}`);
ok(rep.percent === 100, `النسبة = ${rep.percent}%`);
ok(rep.correct === 15 && rep.unanswered === 0 && rep.wrong === 0, `صحيحة ${rep.correct} · خاطئة ${rep.wrong} · غير مُجابة ${rep.unanswered}`);

console.log("\n[7] ورقة فارغة = 0");
const blank = gradeAll({ ...emptyAnswers(), name: "طالب فارغ" });
ok(blank.total === 0, `الدرجة = ${blank.total}`);
ok(blank.unanswered === 15, `غير المُجابة = ${blank.unanswered}`);
ok(blank.percent === 0, `النسبة = ${blank.percent}%`);

console.log("\n[8] العلامات الجزئية");
const partial = emptyAnswers();
partial.name = "جزئي";
partial.parts[12] = ALL_QUESTIONS.find((q) => q.no === 12).parts.map((p) => ({
  final: p.final.accepts[0],
  steps: "",
}));
const r12 = gradeAll(partial).results.find((r) => r.no === 12);
ok(r12.awarded === 6 && r12.max === 18 && r12.status === "partial", `السؤال 12 بلا خطوات = ${r12.awarded}/${r12.max} (${r12.status})`);

const partial2 = emptyAnswers();
partial2.name = "خطوات فقط";
partial2.parts[15] = [{ final: "8", steps: "مساحة المربع x^2 ، مساحة المثلث 9x" }];
const r15 = gradeAll(partial2).results.find((r) => r.no === 15);
ok(r15.awarded === 9 && r15.status === "partial", `السؤال 15: علامتا مساحة المربع والمثلث فقط = ${r15.awarded}/${r15.max}`);
ok(r15.parts[0].finalAwarded === 0, "لا علامة للنتيجة الخاطئة");

const partial3 = emptyAnswers();
partial3.name = "خطأ كامل";
partial3.mcq[1] = "B";
const r1 = gradeAll(partial3).results.find((r) => r.no === 1);
ok(r1.awarded === 0 && r1.status === "wrong", `اختيار خاطئ = ${r1.awarded} (${r1.status})`);
const r8 = gradeAll({ ...emptyAnswers(), fill: { 8: ["11^5", "11^9"] } }).results.find((r) => r.no === 8);
ok(r8.awarded === 1 && r8.status === "partial", `سؤال بفراغ صحيح وفراغ خاطئ = ${r8.awarded}/${r8.max}`);

console.log("\n[9] التقرير TXT");
const txt = buildReport(rep);
ok(txt.includes("Grade 8 Algebra Unit 3-REV") && txt.includes("العلامة النهائية: 100 من 100"), "ترويج التقرير");
ok(txt.split("السؤال ").length === 16, `عدد الأسئلة في التقرير = ${txt.split("السؤال ").length - 1}`);
ok(txt.includes("خطوات الحل النموذجية"), "يتضمن خطوات الحل");
const fn = reportFileName("أحمد علي");
ok(fn.endsWith(".txt") && fn.includes("أحمد"), `اسم الملف = ${fn}`);

console.log("\n[10] خصائص ممنوعة");
const all = JSON.stringify(ALL_QUESTIONS);
ok(!/شعبة|الشعبة/.test(all), "لا يذكر الشعبة");
ok(!/مؤقت|دقائق|ثوان/.test(all), "لا يوجد مؤقت");
ok(/\\text\{cm\}/.test(all) && !/سم\^|\(\s*سم|سم²|سم³|سم\./.test(all), "الوحدات إنجليزية cm/cm²/cm³ دون استخدام سم");

/* ---------- [11] سلامة الرياضيات: أزواج الدولار + KaTeX ---------- */
import katex from "katex";

const strings = [];
const push = (v) => {
  if (typeof v === "string") strings.push(v);
};
ALL_QUESTIONS.forEach((q) => {
  push(q.prompt);
  push(q.block);
  push(q.label);
  push(q.stem);
  if (q.kind === "mcq") q.options.forEach((o) => push(o.tex));
  if (q.kind === "fill") q.blanks.forEach((b) => push(b.answerTex));
  if (q.kind === "problem")
    q.parts.forEach((p) => {
      push(p.prompt);
      push(p.final.answerTex);
      p.steps.forEach((s) => push(s.text));
    });
  (q.solution || []).forEach(push);
});

console.log("\n[11] سلامة عرض الرياضيات");
let dollarBad = 0,
  arabicBad = 0,
  katexBad = 0;
const texList = [];
ALL_QUESTIONS.forEach((q) => {
  const add = (s) => {
    if (!s) return;
    const parts = s.split("$");
    if (parts.length % 2 === 0) {
      dollarBad++;
      console.log("  ✗ عدد علامات $ فردي في: " + s.slice(0, 60));
    }
    parts.forEach((p, i) => {
      if (i % 2 === 1) texList.push(p);
      else if (/[\u0600-\u06FF]/.test(p) && false) arabicBad++;
    });
    // عربي داخل الرياضيات
    for (let i = 1; i < parts.length; i += 2)
      if (/[\u0600-\u06FF]/.test(parts[i])) {
        arabicBad++;
        console.log("  ✗ نص عربي داخل رياضيات: " + parts[i].slice(0, 50));
      }
    if (/\\text\{[^}]*[\u0600-\u06FF]/.test(s)) {
      arabicBad++;
      console.log("  ✗ عربي داخل \\text: " + s.slice(0, 60));
    }
  };
  add(q.prompt);
  add(q.block);
  add(q.stem);
  add(q.label);
  if (q.kind === "mcq") q.options.forEach((o) => add(o.tex));
  if (q.kind === "fill") q.blanks.forEach((b) => add(b.answerTex));
  if (q.kind === "problem")
    q.parts.forEach((p) => {
      add(p.prompt);
      add(p.final.answerTex);
      p.steps.forEach((s) => add(s.text));
    });
  (q.solution || []).forEach(add);
});
texList.push(...ALL_QUESTIONS.flatMap((q) => (q.kind === "mcq" ? q.options.map((o) => o.tex) : [])));
texList.push(...ALL_QUESTIONS.flatMap((q) => (q.kind === "fill" ? [q.block, ...q.blanks.map((b) => b.answerTex)] : [])));

texList.filter(Boolean).forEach((t) => {
  try {
    katex.renderToString(t, { throwOnError: true, strict: false });
  } catch (e) {
    katexBad++;
    console.log("  ✗ KaTeX فشل في: " + t.slice(0, 60) + " → " + e.message.slice(0, 60));
  }
});

ok(dollarBad === 0, `أزواج علامات $ متوازنة في كل النصوص`);
ok(arabicBad === 0, `لا نص عربي داخل الصيغ الرياضية`);
ok(katexBad === 0, `KaTeX يعرض كل الصيغ (${new Set(texList.filter(Boolean)).size} صيغة) بلا خطأ`);
ok(texList.filter(Boolean).every((t) => !/[\u0600-\u06FF]/.test(t)), "كل الصيغ لاتينية/رقمية فقط");

console.log(fails === 0 ? "\n✅ نجحت كل الفحوص (منها فحص KaTeX)" : `\n❌ فشل ${fails} فحصاً`);
process.exit(fails === 0 ? 0 : 1);
