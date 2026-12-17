import { questionsA } from "./questions-a";
import { questionsB } from "./questions-b";
import type { Branch, ExamQuestion } from "./types";

export const QUESTIONS: ExamQuestion[] = [...questionsA, ...questionsB];
export const ALL_BRANCHES: Branch[] = QUESTIONS.flatMap((question) => question.branches);
export const EXAM_TITLE = "اختبار الفيزياء – الصف السابع – الوحدة الأولى – الدروس 1 إلى 4";
export const TEACHER_PASSWORD = "somer173";

export const REPOSITORY_REFERENCES = [
  {
    title: "الدرس الأول: الحركة والسكون",
    file: "src/content/lessons/unit1/motion-and-rest.ts",
    pages: "3–16",
    url: "https://github.com/calesteer-create/Physics_Chemistry_7th/blob/main/src/content/lessons/unit1/motion-and-rest.ts",
    use: "الجسم المرجعي، المسار والمسافة، انتظام الحركة، الخط البياني، السرعة الوسطية واللحظية والتحويل بين الوحدات.",
  },
  {
    title: "الدرس الثاني: القوة والحركة",
    file: "src/content/lessons/unit1/force-and-motion.ts",
    pages: "17–28",
    url: "https://github.com/calesteer-create/Physics_Chemistry_7th/blob/main/src/content/lessons/unit1/force-and-motion.ts",
    use: "أثرا القوة وعناصرها وتمثيلها، النيوتن، الثقل والكتلة والجاذبية، ومفهوم العطالة ضمن الدرس.",
  },
  {
    title: "الدرس الثالث: القوى على حامل واحد",
    file: "src/content/lessons/unit1/force-on-one-support.ts",
    pages: "29–38",
    url: "https://github.com/calesteer-create/Physics_Chemistry_7th/blob/main/src/content/lessons/unit1/force-on-one-support.ts",
    use: "المحصلة بالجهة نفسها وبجهتين متعاكستين، القوتان المتعاكستان مباشرة، والفعل ورد الفعل على جسمين مختلفين.",
  },
  {
    title: "الدرس الرابع: العمل والاستطاعة",
    file: "src/content/lessons/unit1/work-and-power.ts",
    pages: "41–52",
    url: "https://github.com/calesteer-create/Physics_Chemistry_7th/blob/main/src/content/lessons/unit1/work-and-power.ts",
    use: "شروط العمل وإشارته، الجول، علاقة الاستطاعة بالعمل والزمن، والواط؛ دون إدخال الآلات البسيطة.",
  },
  {
    title: "بنك اختبارات وتمارين المستودع",
    file: "src/content/quiz-bank.ts",
    pages: "ملف مرجعي للتمارين",
    url: "https://github.com/calesteer-create/Physics_Chemistry_7th/blob/main/src/content/quiz-bank.ts",
    use: "مراجعة صيغ القوانين والتحويلات والتمارين المنشورة؛ أسئلة هذا الاختبار الثلاثون جديدة ولم تُنسخ من البنك.",
  },
];

export interface AuditResult {
  ok: boolean;
  checks: { label: string; ok: boolean; detail: string }[];
}

export function runContentAudit(): AuditResult {
  const checks: AuditResult["checks"] = [];
  const add = (label: string, ok: boolean, detail: string) => checks.push({ label, ok, detail });
  const lessonCounts = [1, 2, 3, 4].map((lesson) => QUESTIONS.filter((q) => q.lesson === lesson).length);
  const totalMarks = ALL_BRANCHES.reduce((sum, branch) => sum + branch.marks, 0);
  const ids = ALL_BRANCHES.map((branch) => branch.id);
  const rubricsValid = ALL_BRANCHES.every(
    (branch) => Math.abs(branch.key.rubric.reduce((sum, line) => sum + line.marks, 0) - branch.marks) < 0.0001,
  );

  add("عدد الأسئلة الرئيسية", QUESTIONS.length === 10, `الموجود: ${QUESTIONS.length} من 10`);
  add("ثلاثة فروع لكل سؤال", QUESTIONS.every((q) => q.branches.length === 3), "جميع الأسئلة مكوّنة من ثلاثة فروع مستقلة");
  add("مجموع الفروع", ALL_BRANCHES.length === 30, `الموجود: ${ALL_BRANCHES.length} فرعاً`);
  add("توزيع الدروس", lessonCounts.join("+") === "3+3+2+2", `التوزيع: ${lessonCounts.join(" + ")}`);
  add("العلامة النهائية", totalMarks === 100, `المجموع: ${totalMarks} من 100`);
  add("تفرد معرّفات الفروع", new Set(ids).size === ids.length, "لا توجد معرّفات مكررة");
  add("معايير العلامات الجزئية", rubricsValid, "مجموع بنود كل معيار يساوي علامة فرعه");
  add("النطاق المنهجي", QUESTIONS.every((q) => [1, 2, 3, 4].includes(q.lesson)), "لا يوجد درس خارج الدروس الأربعة");

  const numericChecks: Record<string, { actual: number; expected: number }> = {
    q1a: { actual: 40 * 1.5, expected: 60 },
    q1c: { actual: 60 / 5, expected: 12 },
    q2a: { actual: 120 - 0, expected: 120 },
    q2c: { actual: 200 / 40, expected: 5 },
    q3a: { actual: 340 - 300, expected: 40 },
    q3b: { actual: 360 - 340, expected: 20 },
    q4a: { actual: 6 * 10, expected: 60 },
    q4c: { actual: 6 * 1.6, expected: 9.6 },
    q5b: { actual: 600 / 60, expected: 10 },
    q5c: { actual: 12 * 3.6, expected: 43.2 },
    q6a: { actual: 25 * 4, expected: 100 },
    q6b: { actual: -10 * 4, expected: -40 },
    q7a: { actual: 6 * 5, expected: 30 },
    q7c: { actual: 20 / 5, expected: 4 },
    q8a: { actual: 75 - 45, expected: 30 },
    q9a: { actual: 49 / 9.8, expected: 5 },
    q10c: { actual: 20 / 4, expected: 5 },
  };
  const arithmeticOk = Object.entries(numericChecks).every(([id, check]) => {
    const branch = ALL_BRANCHES.find((item) => item.id === id);
    const expected = branch?.calc?.expectedValue ?? (id === "q7c" ? branch?.vector?.expectedLength : undefined);
    return Math.abs(check.actual - check.expected) < 1e-9 && (expected === undefined || Math.abs(check.actual - expected) < 1e-9);
  });
  add("العمليات الحسابية والتحويلات", arithmeticOk, "تمت إعادة حساب النتائج والتحويل وطول الشعاع والقيم المستنتجة رقمياً");

  return { ok: checks.every((check) => check.ok), checks };
}

export const CONTENT_AUDIT = runContentAudit();
if (!CONTENT_AUDIT.ok) {
  throw new Error(`فشل فحص بنك الاختبار: ${CONTENT_AUDIT.checks.filter((check) => !check.ok).map((check) => check.label).join("، ")}`);
}
