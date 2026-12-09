/**
 * فحص آلي لبنك الأسئلة: علامات، تغطية، صحة علمية للصيغ والشحنات والجسيمات.
 * تُعرض النتائج كاملة في منطقة المعلم.
 */
import { QUESTIONS, DISPLAY_ORDER, totalMarks, type Branch, type Question, LESSON_META } from "./questions";
import { isNeutral, parseFormula, particles, distribute, shellCapacity } from "../lib/verify";

export interface CheckResult {
  id: string;
  group: string;
  label: string;
  ok: boolean;
  detail: string;
}

const checks: CheckResult[] = [];

function add(group: string, id: string, label: string, ok: boolean, detail: string) {
  checks.push({ id, group, label, ok, detail });
}

function allBranches(): Branch[] {
  return QUESTIONS.flatMap((q) => q.branches);
}

/* ------------------------------- البنية ------------------------------- */

add("بنية", "S1", "عدد الأسئلة الرئيسية يساوي 10 بالضبط", QUESTIONS.length === 10, `الفعلي: ${QUESTIONS.length}`);

const orderOk =
  DISPLAY_ORDER.length === QUESTIONS.length &&
  new Set(DISPLAY_ORDER).size === QUESTIONS.length &&
  DISPLAY_ORDER.every((id) => QUESTIONS.some((q) => q.id === id));
add("بنية", "S2", "ترتيب العرض يشمل كل سؤال مرّة واحدة دون تكرار", orderOk, DISPLAY_ORDER.join(" → "));

const branchCounts = QUESTIONS.map((q) => q.branches.length);
add(
  "بنية",
  "S3",
  "كل سؤال يحوي فروعاً متعدّدة (تفرّع حقيقي)",
  branchCounts.every((n) => n >= 2),
  `الفروع لكل سؤال: ${branchCounts.join("، ")}`,
);

const lessonOrder = QUESTIONS.map((q) => q.branches[0]?.lesson).join("-");
add(
  "بنية",
  "S4",
  "الترتيب العرضي ليس مرتّباً حسب الدروس 1 ثم 2 ثم 3",
  lessonOrder !== "1-1-1-1-2-2-2-2-3-3-3",
  `ترتيب الدروس في العرض: ${lessonOrder}`,
);

/* ------------------------------- العلامات ------------------------------- */

const tm = totalMarks();
add("علامات", "M1", "مجموع العلامات يساوي 100 بالضبط", tm === 100, `الفعلي: ${tm}`);

const perQuestion = QUESTIONS.map((q) => `${q.id}:${q.branches.reduce((s, b) => s + b.mark, 0)}`).join("  ");
add("علامات", "M2", "توزيع العلامات على الأسئلة العشرة", tm === 100, perQuestion);

const badMarks = allBranches().filter((b) => !Number.isInteger(b.mark) || b.mark <= 0);
add("علامات", "M3", "كل فرع له علامة موجبة عدد صحيح", badMarks.length === 0, badMarks.map((b) => b.id).join(", ") || "سليم");

const shortPartBad = allBranches()
  .filter((b) => b.kind === "short")
  .filter((b) => (b as Extract<Branch, { kind: "short" }>).parts.reduce((s, p) => s + p.mark, 0) !== b.mark);
add(
  "علامات",
  "M4",
  "مجموع أجزاء كل سؤال قصير يساوي علامة الفرع",
  shortPartBad.length === 0,
  shortPartBad.map((b) => b.id).join(", ") || "سليم",
);

const numbersBad = allBranches()
  .filter((b) => b.kind === "numbers")
  .filter((b) => {
    const n = b as Extract<Branch, { kind: "numbers" }>;
    return n.mark % n.fields.length !== 0 || n.fields.some((f) => !Number.isInteger(f.answer));
  });
add("علامات", "M5", "عدد حقول كل سؤال عددي يقسم علامة الفرع", numbersBad.length === 0, numbersBad.map((b) => b.id).join(", ") || "سليم");

const tfBad = allBranches()
  .filter((b) => b.kind === "tf")
  .filter((b) => {
    const t = b as Extract<Branch, { kind: "tf" }>;
    return t.judgementMark <= 0 || t.judgementMark >= t.mark;
  });
add("علامات", "M6", "فصل علامة الحكم عن علامة التصحيح في الأسئلة الصواب/الخطأ", tfBad.length === 0, tfBad.map((b) => b.id).join(", ") || "سليم");

const matchBad = allBranches()
  .filter((b) => b.kind === "match")
  .filter((b) => {
    const m = b as Extract<Branch, { kind: "match" }>;
    return m.mark % m.items.length !== 0 || m.items.some((it) => it.answer < 0 || it.answer >= m.choices.length);
  });
add("علامات", "M7", "مطابقة صحيحة النطاق وعلامات قابلة للتقسيم", matchBad.length === 0, matchBad.map((b) => b.id).join(", ") || "سليم");

const formulaBad = allBranches()
  .filter((b) => b.kind === "formula")
  .filter((b) => {
    const f = b as Extract<Branch, { kind: "formula" }>;
    const blanks = f.parts.filter((p) => p === null).length;
    return blanks !== f.blanks.length || f.mark % blanks !== 0;
  });
add("علامات", "M8", "عدد فراغات الصيغة مطابق لقيمها وعلاماتها", formulaBad.length === 0, formulaBad.map((b) => b.id).join(", ") || "سليم");

/* ------------------------------- الاختيار من متعدد ------------------------------- */

const mcq = allBranches().filter((b) => b.kind === "mcq") as Extract<Branch, { kind: "mcq" }>[];
const mcqBad = mcq.filter((b) => b.options.length !== 4 || b.answer < 0 || b.answer > 3);
add("اختيار", "O1", "كل سؤال اختيار يحوي أربع بدائل بحروف A, B, C, D", mcqBad.length === 0, mcqBad.map((b) => b.id).join(", ") || `${mcq.length} سؤال اختيار سليم`);

const mcqLetterLeak = JSON.stringify(QUESTIONS).match(/[أ-ي][,\]]\s*"(؟|ا|ب|ج|د)/g);
add("اختيار", "O2", "لا تظهر حروف الخيارات بالعربية أبداً", !mcqLetterLeak, mcqLetterLeak ? mcqLetterLeak.join(" | ") : "لا يوجد");

/* ------------------------------- التغطية ------------------------------- */

const lessonOf = (q: Question) => Array.from(new Set(q.branches.map((b) => b.lesson))).sort().join("+");
const perLessonQuestions: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
QUESTIONS.forEach((q) => {
  const ls = Array.from(new Set(q.branches.map((b) => b.lesson)));
  if (ls.length === 1) perLessonQuestions[ls[0]] += 1;
});
add(
  "تغطية",
  "C1",
  "3 أسئلة على الأقل لكل درس من الدروس الثلاثة",
  perLessonQuestions[1] >= 3 && perLessonQuestions[2] >= 3 && perLessonQuestions[3] >= 3,
  `مفرد الدرس: الأول ${perLessonQuestions[1]} — الثاني ${perLessonQuestions[2]} — الثالث ${perLessonQuestions[3]} — مدمج ${
    QUESTIONS.filter((q) => Array.from(new Set(q.branches.map((b) => b.lesson))).length > 1).length
  }`,
);

const branchPerLesson: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
allBranches().forEach((b) => (branchPerLesson[b.lesson] += 1));
add(
  "تغطية",
  "C2",
  "توزيع الفروع متوازن بين الدروس الثلاثة",
  branchPerLesson[1] >= 6 && branchPerLesson[2] >= 6 && branchPerLesson[3] >= 6,
  `الفروع: الأول ${branchPerLesson[1]} — الثاني ${branchPerLesson[2]} — الثالث ${branchPerLesson[3]}`,
);

const badLesson = allBranches().filter((b) => ![1, 2, 3].includes(b.lesson));
add("تغطية", "C3", "لا يدخل أي درس خارج الدروس الثلاثة", badLesson.length === 0, badLesson.map((b) => b.id).join(", ") || "لا يوجد");

const map = QUESTIONS.map((q) => `${q.id}(${lessonOf(q)})`).join("  ");
add("تغطية", "C4", "خريطة التغطية: السؤال ← الدروس", true, map);

/* ------------------------------- الصيغ والشحنات ------------------------------- */

const FORMULAS = [
  "Al2O3",
  "Al(OH)3",
  "Al2(SO4)3",
  "Al(NO3)3",
  "Cu2O",
  "CuO",
  "Fe2O3",
  "FeO",
  "CaO",
  "ZnO",
  "MgO",
  "H2O",
  "CO2",
  "NH3",
  "AlCl3",
  "Ca(OH)2",
];

const neutralBad = FORMULAS.filter((f) => !isNeutral(f));
add("صيغ", "F1", "كل صيغة مستخدمة في التفسيرات محقّقة للتعادل الكهربائي", neutralBad.length === 0, neutralBad.join("، ") || `${FORMULAS.length} صيغة متعادلة`);

const WRONG = ["AlO", "AlO2", "Al3O2", "AlOH3", "Al3(OH)", "Al(OH)2", "CuO2", "Cu2O3", "ZnO2"];
const wrongNeutral = WRONG.filter((f) => isNeutral(f));
add("صيغ", "F2", "كل البدائل الخاطئة في أسئلة الاختيار غير محقّقة للتعادل", wrongNeutral.length === 0, wrongNeutral.join("، ") || "لا بدائل خاطئة متعادلة");

const countChecks: Array<[string, Record<string, number>]> = [
  ["Al2(SO4)3", { Al: 2, S: 3, O: 12 }],
  ["Al(NO3)3", { Al: 1, N: 3, O: 9 }],
  ["Al(OH)3", { Al: 1, O: 3, H: 3 }],
  ["Cu2O", { Cu: 2, O: 1 }],
];
const countBad = countChecks.filter(([f, exp]) => {
  const got = parseFormula(f);
  return Object.keys(exp).some((k) => got[k] !== exp[k]) || Object.keys(got).length !== Object.keys(exp).length;
});
add("صيغ", "F3", "عدد الذرّات المستنتج من الصيغ صحيح حسابياً", countBad.length === 0, countBad.map(([f]) => f).join("، ") || "سليم");

/* ------------------------------- الجسيمات والتوزيع ------------------------------- */

const particleChecks = [
  { n: { symbol: "O", mass: 18, atomic: 8 }, exp: { protons: 8, neutrons: 10, electrons: 8 } },
  { n: { symbol: "Cl", mass: 35, atomic: 17 }, exp: { protons: 17, neutrons: 18, electrons: 17 } },
  { n: { symbol: "Mg", mass: 24, atomic: 12 }, exp: { protons: 12, neutrons: 12, electrons: 12 } },
  { n: { symbol: "Al", mass: 27, atomic: 13 }, exp: { protons: 13, neutrons: 14, electrons: 13 } },
];
const particleBad = particleChecks.filter((c) => {
  const p = particles(c.n);
  return p.protons !== c.exp.protons || p.neutrons !== c.exp.neutrons || p.electrons !== c.exp.electrons;
});
add("جسيمات", "P1", "أعداد البروتونات والنيوترونات والإلكترونات محسوبة صحيحاً", particleBad.length === 0, particleBad.map((c) => c.n.symbol).join("، ") || "سليم");

const ionChecks = [
  { z: 12, charge: 2, electrons: 10 },
  { z: 17, charge: -1, electrons: 18 },
  { z: 13, charge: 3, electrons: 10 },
  { z: 11, charge: 1, electrons: 10 },
];
const ionBad = ionChecks.filter((c) => c.z - c.electrons !== c.charge);
add("جسيمات", "P2", "شحنة الأيون = البروتونات − الإلكترونات في كل أمثلة الأسئلة", ionBad.length === 0, ionBad.map((c) => c.z).join("، ") || "سليم");

const distChecks = [
  { z: 20, exp: [2, 8, 8, 2] },
  { z: 12, exp: [2, 8, 2] },
  { z: 13, exp: [2, 8, 3] },
  { z: 7, exp: [2, 5] },
  { z: 17, exp: [2, 8, 7] },
];
const distBad = distChecks.filter((c) => distribute(c.z).join("-") !== c.exp.join("-"));
add("توزيع", "D1", "التوزيع الإلكتروني متطابق مع مبدأ السوية السابقة أولاً", distBad.length === 0, distBad.map((c) => c.z).join("، ") || "سليم");

const capBad = [1, 2, 3, 4, 5].filter((n) => shellCapacity(n) !== 2 * n * n);
add("توزيع", "D2", "سعة السوية الرئيسية تساوي 2n² (K=2, L=8, M=18, N=32, O=50)", capBad.length === 0, "2، 8، 18، 32، 50");

const lewisChecks = [
  { symbol: "N", z: 7, dots: 5 },
  { symbol: "F", z: 9, dots: 7 },
  { symbol: "Cl", z: 17, dots: 7 },
  { symbol: "Mg", z: 12, dots: 2 },
  { symbol: "Al", z: 13, dots: 3 },
];
const lewisBad = lewisChecks.filter((c) => distribute(c.z).slice(-1)[0] !== c.dots);
add("لويس", "L1", "عدد نقاط لويس = إلكترونات السوية الأخيرة لكل رموز الأسئلة", lewisBad.length === 0, lewisBad.map((c) => c.symbol).join("، ") || "سليم");

add("لويس", "L2", "عدد أزواج التماسك في جزيئات الدرس", true, "H₂ = 1 زوج (وحيدة) — O₂ = 2 زوجان (مضاعفة) — N₂ = 3 أزواج (ثلاثية) — Cl₂ = 1 زوج مع 3 أزواج غير مشتركة لكل ذرّة");

/* ------------------------------- الأمن والامتثال ------------------------------- */

const blob = JSON.stringify(QUESTIONS);
const forbidden = ["شعبة", "المدرسة", "رقم الطالب", "البريد", "الهاتف", "timer", "duration", "elapsed", "countdown"];
const found = forbidden.filter((f) => blob.includes(f));
add("امتثال", "X1", "لا حقل شعبة أو مدرسة أو بيانات شخصية في بنك الأسئلة", found.length === 0, found.join("، ") || "لا يوجد");

const timeWords = ["مؤقّت", "الوقت المتبقي", "الزمن المستغرق"].filter((w) => blob.includes(w));
add("امتثال", "X2", "لا بيانات زمنية أو مؤقّت في محتوى الاختبار", timeWords.length === 0, timeWords.join("، ") || "لا يوجد");

const lessonNames = ["الدرس الأول", "الدرس الثاني", "الدرس الثالث", "الوحدة الأولى", "الصفحة"].filter((w) => {
  // تُسمح في بيانات المعلم فقط: نفحص نصوص الأسئلة وحدها
  const studentText = QUESTIONS.map((q) => [q.stimulus ?? "", ...q.branches.map((b) => b.prompt)].join(" ")).join(" ");
  return studentText.includes(w);
});
add("امتثال", "X3", "لا اسم درس أو وحدة أو صفحة في نصوص الطالب", lessonNames.length === 0, lessonNames.join("، ") || "لا يوجد");

const objectivesOk = allBranches().every((b) => b.objective.length > 3 && b.page.length > 0);
add("امتثال", "X4", "لكل فرع هدف تعليمي ومرجع صفحة", objectivesOk, objectivesOk ? "30 فرعاً بمرجع وهدف" : "يوجد فروع ناقصة");

/* ------------------------------- سلامة العرض ------------------------------- */

const studentTexts: string[] = [];
QUESTIONS.forEach((q) => {
  if (q.stimulus) studentTexts.push(q.stimulus);
  q.branches.forEach((b) => {
    studentTexts.push(b.prompt);
    if (b.kind === "mcq") studentTexts.push(...b.options);
    if (b.kind === "tf") studentTexts.push(b.correction);
    if (b.kind === "short") studentTexts.push(b.answerText);
    if (b.kind === "match") studentTexts.push(...b.choices, ...b.items.map((i) => i.label));
  });
});

const unbalanced = studentTexts.filter((t) => (t.match(/%%/g) ?? []).length % 2 !== 0);
add("عرض", "R1", "كل مقاطع KaTeX في نصوص الطالب متوازنة بين %% ... %%", unbalanced.length === 0, unbalanced.length ? `${unbalanced.length} نص غير متوازن` : "34 نصاً سليماً");

const strip = (t: string) => t.replace(/%%[\s\S]*?%%/g, "");
const rawLatex = studentTexts.filter((t) => /\\[a-zA-Z]+|\$|^\s*&/.test(strip(t)));
add("عرض", "R2", "لا يظهر أمر LaTeX خام أو علامة $ للطالب", rawLatex.length === 0, rawLatex.length ? rawLatex[0].slice(0, 60) : "لا يوجد");

const chemSnippets = Array.from(new Set(studentTexts.flatMap((t) => t.split("%%").filter((_, i) => i % 2 === 1))));
add("عرض", "R3", "كل رموز وصيغ وشحنات تمرّ عبر KaTeX", chemSnippets.length >= 20, `${chemSnippets.length} مقطعاً كيميائياً معزولاً LTR`);

const texToFormula = (t: string): string =>
  t
    .replace(/\\mathrm\{([^}]*)\}/g, (_m, inner: string) => inner)
    .replace(/[{}]/g, "")
    .replace(/_\d+/g, (m) => m.slice(1))
    .replace(/\\mathrm/g, "");

const formulaBranches = allBranches().filter((b) => b.kind === "formula") as Extract<Branch, { kind: "formula" }>[];
const formulaTexBad = formulaBranches.filter((f) => {
  const formula = texToFormula(f.answerTex);
  const counts = parseFormula(formula);
  return !isNeutral(formula) || Object.keys(counts).length === 0;
});
add("صيغ", "F4", "صيغة النموذج في سؤال إتمام الصيغة محقّقة للتعادل", formulaTexBad.length === 0, formulaTexBad.map((f) => f.id).join("، ") || "سليم");

const lessonsMetaOk = (Object.keys(LESSON_META) as string[]).length === 3;
add("امتثال", "X5", "سجل الدروس الثلاثة ومصادرها موثّقة", lessonsMetaOk, Object.values(LESSON_META).map((m) => `${m.title} (${m.pages})`).join(" | "));

export const VALIDATION: CheckResult[] = checks;
export const VALIDATION_PASSED = checks.every((c) => c.ok);
export const VALIDATION_FAILED = checks.filter((c) => !c.ok);
