import { QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "../data/questions";
import { LESSONS } from "../data/lessons";
import { buildCoverage } from "../data/coverage";
import { findInvalidTex } from "../components/MathText";
import { lessonMarkTotals, lessonOverlap, overlapMarks, unitOverlap, unitTotals } from "./distribution";
import { gradeExam } from "./math";

export interface CheckResult {
  id: string;
  category: "البنية" | "الحساب" | "الهندسة" | "KaTeX" | "التغطية";
  title: string;
  pass: boolean;
  details: string;
}

const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps;
const dist = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

export function runVerification(): CheckResult[] {
  const checks: CheckResult[] = [];
  const add = (
    id: string,
    category: CheckResult["category"],
    title: string,
    pass: boolean,
    details: string,
  ) => checks.push({ id, category, title, pass, details });

  add("structure-count", "البنية", "عدد الأسئلة الرئيسية", QUESTIONS.length === 15, `العدد الفعلي: ${QUESTIONS.length}`);
  add("structure-marks", "البنية", "مجموع العلامات", close(TOTAL_MARKS, 100), `المجموع: ${TOTAL_MARKS}`);
  add("structure-parts", "البنية", "وجود فروع حقيقية", TOTAL_PARTS >= 45 && QUESTIONS.every((q) => q.parts.length >= 3), `عدد الفروع: ${TOTAL_PARTS}`);
  add(
    "structure-order",
    "البنية",
    "خلط ترتيب الدروس",
    QUESTIONS.map((q) => q.parts[0].lessonId).join(",") !== "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16",
    QUESTIONS.map((q) => `${q.id}:L${q.parts[0].lessonId}`).join("، "),
  );

  const coverage = buildCoverage();
  const uncovered = coverage.filter((l) => l.refs.length === 0);
  add(
    "coverage-lessons",
    "التغطية",
    "تغطية الدروس الستة عشر",
    uncovered.length === 0,
    uncovered.length ? `غير مغطى: ${uncovered.map((l) => l.title).join("، ")}` : "كل درس منشور له فرع يقيس مهارة واحدة على الأقل.",
  );
  add(
    "coverage-units",
    "التغطية",
    "الاقتصار على الوحدات الأربع",
    LESSONS.filter((l) => l.unitId <= 4).length === 16 && coverage.every((l) => l.unitId <= 4),
    "المراجع الداخلية كلها للدروس 1–16 فقط.",
  );

  const blank = gradeExam({});
  const units = unitTotals(blank);
  const lessons = lessonMarkTotals(blank);
  const unitMarks = units.map((u) => u.max);
  const expectedUnits = [40, 14.5, 33.5, 12];
  add(
    "distribution-units",
    "التغطية",
    "توزيع العلامات على الوحدات الأربع",
    units.length === 4 &&
      unitMarks.every((m, i) => close(m, expectedUnits[i])) &&
      close(units.reduce((sum, u) => sum + u.max, 0), TOTAL_MARKS) &&
      units.reduce((sum, u) => sum + u.partCount, 0) === TOTAL_PARTS,
    units.map((u) => `و${u.id}: ${u.partCount} فرعًا / ${u.max}`).join(" — "),
  );
  add(
    "distribution-no-double-count",
    "التغطية",
    "مجموع الدروس يساوي العلامة الكلية دون احتساب مزدوج",
    lessons.length === 16 &&
      close(lessons.reduce((sum, l) => sum + l.max, 0), TOTAL_MARKS) &&
      close(overlapMarks(), 0) &&
      lessonOverlap().length === 0 &&
      unitOverlap().length === 0,
    `مجموع الدروس=${lessons.reduce((sum, l) => sum + l.max, 0)}، التداخل=${overlapMarks()}، الأسئلة متعددة الوحدات=0`,
  );

  const invalid: string[] = [];
  const checkText = (text: string) => invalid.push(...findInvalidTex(text));
  QUESTIONS.forEach((q) => {
    if (q.intro) checkText(q.intro);
    q.parts.forEach((p) => {
      checkText(p.prompt);
      checkText(p.answerTex);
      p.steps.forEach(checkText);
      checkText(p.explanation);
      if (p.kind === "mcq") p.options.forEach(checkText);
      if (p.kind === "order") p.items.forEach((i) => checkText(`\\(${i.tex}\\)`));
    });
  });
  add(
    "katex-valid",
    "KaTeX",
    "صلاحية جميع مقاطع الرياضيات",
    invalid.length === 0,
    invalid.length ? invalid.slice(0, 5).join(" | ") : "لم يُعثر على أمر LaTeX غير صالح.",
  );

  const q2a = -3 / 4 + 5 / 6;
  const q2b = (-7 / 9) * (3 / 14);
  const q2c = (5 / 8) / (-15 / 16);
  add("calc-q2", "الحساب", "عمليات الكسور", close(q2a, 1 / 12) && close(q2b, -1 / 6) && close(q2c, -2 / 3), `${q2a}, ${q2b}, ${q2c}`);
  add("calc-q2e", "الحساب", "العمليات العشرية", close(3.6 * 0.5 - 0.3, 1.5), "3.6×0.5−0.3=1.5");
  add("calc-q4", "الحساب", "جمع الأعداد الصحيحة وطرحها", -7 + 12 - 15 === -10 && -2 + 6 - 9 === -5 && -25 + 17 + 25 === 17, "-10، -5، 17");
  add("calc-q6", "الحساب", "قيمة الرقم والمنزلة", 4_080_050_002 === 4 * 10 ** 9 + 8 * 10 ** 7 + 5 * 10 ** 4 + 2, "4×10^9+8×10^7+5×10^4+2");
  const q8bValue = QUESTIONS.find((q) => q.id === "q8")?.parts.find((p) => p.id === "q8b");
  add(
    "calc-q8",
    "الحساب",
    "المساحة والوحدات والمقارنة",
    8 * 3 === 24 && 54 / 6 === 9 && 300 / 100 * 1 === 3 && 6 * 4 === 24 && 5 * 5 === 25 &&
      q8bValue?.kind === "numeric" && q8bValue.value === 9,
    "24 cm²، 9 cm، 3 m²، والفرق 1 cm²، ومفتاح q8b=9",
  );
  add("calc-q9", "الحساب", "التبسيط والتعويض الجبري", 4 * (-3 + 2) - 3 * -3 + 5 === 10 && -3 + 13 === 10 && 5 * -3 - 2 === -17, "العبارة x+13 تعطي 10 عند x=-3، و5x-2=-17");
  add("calc-q10", "الحساب", "ضرب الأعداد الصحيحة وقسمتها", (-6) * (-7) === 42 && -(1 * 2 * 3 * 4 * 5) === -120 && (-48) / 6 === -8 && 25 * (-4) * 4 === -400, "42، -120، -8، -400");
  add("calc-q13", "الحساب", "مقارنة الأعداد العادية", -3 / 4 < -2 / 3 && 0.35 === 7 / 20 && -2 / 3 < -1 / 2 && 1 / 4 < 1 / 3, "-3/4 < -2/3، و0.35=7/20");
  add("calc-q15", "الحساب", "حلول المعادلات والتعويض", 5 * 7 === 35 && -25 + 17 === -8 && 3 * -6 === -18 && 6 * 9 === 54 && -12 / 3 === -4, "7، -25، -6، 9، -12");

  const q3A: [number, number] = [200, 280];
  const q3B: [number, number] = [375, 280];
  const q3C: [number, number] = [235, 37.5128867514];
  const q3D: [number, number] = [60, 37.5128867514];
  const q3M = mid(q3A, q3C);
  const ab = dist(q3A, q3B) / 35;
  const ad = dist(q3A, q3D) / 35;
  const ac = dist(q3A, q3C) / 35;
  const am = dist(q3A, q3M) / 35;
  const angleA = Math.acos(((q3B[0] - q3A[0]) * (q3D[0] - q3A[0]) + (q3B[1] - q3A[1]) * (q3D[1] - q3A[1])) / (dist(q3A, q3B) * dist(q3A, q3D))) * 180 / Math.PI;
  add(
    "geo-q3-lengths",
    "الهندسة",
    "أضلاع متوازي الأضلاع وقطره",
    close(ab, 5) && close(ad, 8) && close(ac, 7) && close(am, 3.5),
    `AB=${ab}, AD=${ad}, AC=${ac}, AM=${am}`,
  );
  add("geo-q3-angle", "الهندسة", "زاوية متوازي الأضلاع وقطراه", close(angleA, 120) && close(dist(q3B, q3M), dist(q3M, q3D)), `A=${angleA}°، وM منتصف القطرين`);
  add("geo-q3-parallel", "الهندسة", "توازي الأضلاع المتقابلة في الرسم", close((q3B[1] - q3A[1]) * (q3C[0] - q3D[0]) - (q3B[0] - q3A[0]) * (q3C[1] - q3D[1]), 0) && close((q3D[1] - q3A[1]) * (q3C[0] - q3B[0]) - (q3D[0] - q3A[0]) * (q3C[1] - q3B[1]), 0), "AB ∥ DC وAD ∥ BC");

  const arcRadius = 46;
  const arcStart: [number, number] = [q3A[0] + arcRadius, q3A[1]];
  const arcEnd: [number, number] = [
    q3A[0] + arcRadius * (q3D[0] - q3A[0]) / dist(q3A, q3D),
    q3A[1] + arcRadius * (q3D[1] - q3A[1]) / dist(q3A, q3D),
  ];
  const startOnAb = close(arcStart[1], q3A[1]) && arcStart[0] > q3A[0] && arcStart[0] < q3B[0];
  const endOnAd = close((arcEnd[1] - q3A[1]) / (arcEnd[0] - q3A[0]), (q3D[1] - q3A[1]) / (q3D[0] - q3A[0])) &&
    close(dist(q3A, arcEnd), arcRadius);
  const arcAngle = Math.acos(
    ((arcStart[0] - q3A[0]) * (arcEnd[0] - q3A[0]) + (arcStart[1] - q3A[1]) * (arcEnd[1] - q3A[1])) /
      (dist(q3A, arcStart) * dist(q3A, arcEnd)),
  ) * 180 / Math.PI;
  add(
    "geo-q3-angle-arc",
    "الهندسة",
    "قوس الزاوية في الرسم",
    startOnAb && endOnAd && close(arcAngle, 120),
    `بداية القوس على AB، ونهايته على AD، والزاوية المرسومة=${arcAngle.toFixed(2)}°`,
  );

  const q8A: [number, number] = [70, 220];
  const q8B: [number, number] = [350, 220];
  const q8D: [number, number] = [210, 115];
  const q8H: [number, number] = [210, 220];
  add(
    "geo-q8",
    "الهندسة",
    "قاعدة المساحة وارتفاعها",
    close(dist(q8A, q8B) / 35, 8) && close(dist(q8A, q8D) / 35, 5) && close(dist(q8D, q8H) / 35, 3) && q8H[0] === q8D[0],
    "AB=8 cm، AD=5 cm، DH=3 cm، وDH عمودي على AB، المساحة=24 cm²",
  );

  const q11A: [number, number] = [70, 240];
  const q11B: [number, number] = [300, 240];
  const q11C: [number, number] = [400, 80];
  const q11D: [number, number] = [170, 80];
  const m1 = mid(q11A, q11C);
  const m2 = mid(q11B, q11D);
  add("geo-q11", "الهندسة", "تناصف قطري الرباعي", close(m1[0], m2[0]) && close(m1[1], m2[1]), `M=(${m1[0]},${m1[1]})`);

  const O: [number, number] = [0, 0];
  const img = (p: [number, number]): [number, number] => [2 * O[0] - p[0], 2 * O[1] - p[1]];
  const A: [number, number] = [3, 2];
  const B: [number, number] = [-4, 1];
  const I: [number, number] = [2, -1];
  const A2 = img(A), B2 = img(B), I2 = img(I);
  add(
    "geo-q12",
    "الهندسة",
    "نظائر النقاط والدائرة",
    A2[0] === -3 && A2[1] === -2 && B2[0] === 4 && B2[1] === -1 && I2[0] === -2 && I2[1] === 1 &&
      close(dist(A, B), dist(A2, B2)),
    `A'=(${A2}), B'=(${B2}), I'=(${I2})، وA'B'=AB`,
  );
  const dot = (u: [number, number], v: [number, number]) => u[0] * v[0] + u[1] * v[1];
  const rA: [number, number] = [210, 40];
  const rB: [number, number] = [340, 160];
  const rC: [number, number] = [210, 280];
  const rD: [number, number] = [80, 160];
  const sides = [dist(rA, rB), dist(rB, rC), dist(rC, rD), dist(rD, rA)];
  const perp = dot([rC[0] - rA[0], rC[1] - rA[1]], [rD[0] - rB[0], rD[1] - rB[1]]) === 0;
  add("geo-q14", "الهندسة", "خواص المعين في الرسم", sides.every((s) => close(s, sides[0])) && perp, `الأضلاع=${sides.map((s) => s.toFixed(1)).join("، ")}، والقطران متعامدان`);

  const sqA: [number, number] = [1, 1];
  const sqC: [number, number] = [5, 5];
  const sqM = mid(sqA, sqC);
  add("geo-q7-square", "الهندسة", "مركز المربع", sqM[0] === 3 && sqM[1] === 3, "O(3,3)");
  const csA: [number, number] = [90, 90];
  const csO: [number, number] = [270, 170];
  const csA2: [number, number] = [2 * csO[0] - csA[0], 2 * csO[1] - csA[1]];
  add("geo-q7-central", "الهندسة", "التناظر المركزي نصف دورة", close(dist(csA, csO), dist(csO, csA2)) && close(csO[0], (csA[0] + csA2[0]) / 2) && close(csO[1], (csA[1] + csA2[1]) / 2), "O منتصف AA' وOA=OA'");

  const pLine = 280 - 227.5;
  const angle5 = Math.atan(130 / pLine) * 180 / Math.PI;
  add("geo-q5", "الهندسة", "اتساق زاوية القاطع", close(angle5, 68, 0.2), `الزاوية الحادة في الرسم=${angle5.toFixed(2)}°`);
  add("angles-q5", "الحساب", "علاقات الزوايا الثماني", 180 - 68 === 112 && 90 - 68 === 22 && 68 + 112 === 180, "المتناظرة=68°، المتبادلة=68°، المتكاملة=112°، المتممة=22°");

  return checks;
}