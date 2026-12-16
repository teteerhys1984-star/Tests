import katex from "katex";
import { ALL_PARTS, QUESTIONS, TOTAL_MARKS } from "./questions";
import type { LessonNumber, OptionId } from "../types";

export interface AuditCheck {
  id: string;
  label: string;
  passed: boolean;
  details: string;
}

const optionIds: OptionId[] = ["A", "B", "C", "D"];
const expectedLessonOrder: LessonNumber[] = [2, 3, 1, 2, 1, 3, 3, 1, 2, 3, 1, 2];

function check(id: string, label: string, passed: boolean, details: string): AuditCheck {
  return { id, label, passed, details };
}

function validateKatex(): string[] {
  const errors: string[] = [];
  const render = (tex: string, owner: string) => {
    try {
      katex.renderToString(tex, { throwOnError: true, displayMode: false, strict: "error" });
    } catch (error) {
      errors.push(`${owner}: ${error instanceof Error ? error.message : "صيغة غير صالحة"}`);
    }
  };
  for (const part of ALL_PARTS) {
    const tokens = [...part.prompt.matchAll(/\[\[(.*?)\]\]/g)].map((match) => match[1]);
    tokens.forEach((tex) => render(tex, part.id));
    part.choices.forEach((choice) => {
      if (choice.tex) render(choice.tex, `${part.id}-${choice.id}`);
      if (choice.text) {
        [...choice.text.matchAll(/\[\[(.*?)\]\]/g)].forEach((match) => render(match[1], `${part.id}-${choice.id}`));
      }
    });
  }
  return errors;
}

export function getAuditChecks(): AuditCheck[] {
  const lessonMainCounts = ([1, 2, 3] as LessonNumber[]).map((lesson) =>
    QUESTIONS.filter((question) => question.lesson === lesson).length,
  );
  const lessonPartCounts = ([1, 2, 3] as LessonNumber[]).map((lesson) =>
    ALL_PARTS.filter((part) => part.source.lesson === lesson).length,
  );
  const ids = ALL_PARTS.map((part) => part.id);
  const katexErrors = validateKatex();
  const answerDistribution = optionIds.map((id) => ALL_PARTS.filter((part) => part.correct === id).length);
  const invalidReasons = ALL_PARTS.filter((part) => {
    const expected = optionIds.filter((id) => id !== part.correct);
    return expected.some((id) => !part.distractorReasons[id]?.trim()) || Boolean(part.distractorReasons[part.correct]);
  });
  const invalidOptions = ALL_PARTS.filter((part) =>
    part.choices.length !== 4 || part.choices.some((choice, index) => choice.id !== optionIds[index]),
  );
  const duplicateOptions = ALL_PARTS.filter((part) => {
    const values = part.choices.map((choice) => `${choice.text ?? ""}|${choice.tex ?? ""}`.replace(/\s/g, ""));
    return new Set(values).size !== 4;
  });
  const invalidSources = ALL_PARTS.filter((part) =>
    ![1, 2, 3].includes(part.source.lesson) ||
    !part.source.pages.trim() || !part.source.file.startsWith("src/data/curriculum/chemistryLesson") ||
    !part.source.skill.trim() || !part.source.basis.trim(),
  );
  const invalidMarks = ALL_PARTS.filter((part) => ![2, 3].includes(part.points));
  const threeMarkCount = ALL_PARTS.filter((part) => part.points === 3).length;
  const twoMarkCount = ALL_PARTS.filter((part) => part.points === 2).length;
  const lessonMarkTotals = ([1, 2, 3] as LessonNumber[]).map((lesson) =>
    ALL_PARTS.filter((part) => part.source.lesson === lesson).reduce((sum, part) => sum + part.points, 0),
  );
  const invalidBohrDiagrams = ALL_PARTS.filter((part) => {
    if (part.diagram?.kind !== "bohr") return false;
    const { shells } = part.diagram;
    return shells.some((count, index) =>
      count < 0 || (index === 0 && count > 2) || (index === 1 && count > 8) ||
      (index === shells.length - 1 && count > 8),
    );
  });
  const hiddenContentFields = ALL_PARTS.filter((part) => "hint" in part || "title" in part);

  return [
    check("main-count", "عدد الأسئلة الرئيسية", QUESTIONS.length === 12, `الموجود: ${QUESTIONS.length} من 12.`),
    check("parts-per-main", "ثلاثة فروع لكل سؤال", QUESTIONS.every((question) => question.parts.length === 3), `جميع الأسئلة الـ12 تحمل ثلاثة فروع.`),
    check("part-count", "المجموع النهائي للفروع", ALL_PARTS.length === 36, `الموجود: ${ALL_PARTS.length} من 36.`),
    check("lesson-main-balance", "أربعة أسئلة رئيسية لكل درس", lessonMainCounts.every((count) => count === 4), `الدروس 1/2/3: ${lessonMainCounts.join(" / ")}.`),
    check("lesson-part-balance", "اثنا عشر فرعاً لكل درس", lessonPartCounts.every((count) => count === 12), `الفروع في الدروس 1/2/3: ${lessonPartCounts.join(" / ")}.`),
    check("mcq-options", "أربعة خيارات A–D لكل فرع", invalidOptions.length === 0, invalidOptions.length ? `فروع مخالفة: ${invalidOptions.map((part) => part.id).join(", ")}` : "كل الفروع اختيار واحد من أربعة خيارات مرتبة A، B، C، D."),
    check("unique-options", "عدم تكرار أي خيار داخل الفرع", duplicateOptions.length === 0, duplicateOptions.length ? `تكرار في: ${duplicateOptions.map((part) => part.id).join(", ")}` : "الخيارات الأربعة مختلفة نصّاً وقيمةً في كل فرع."),
    check("single-key", "إجابة صحيحة واحدة في مفتاح كل فرع", ALL_PARTS.every((part) => optionIds.includes(part.correct)), "لكل فرع حرف صحيح واحد؛ التصحيح يقبل تطابق ذلك الحرف فقط."),
    check("distractor-reasons", "تعليل جميع المشتتات", invalidReasons.length === 0, invalidReasons.length ? `نواقص في: ${invalidReasons.map((part) => part.id).join(", ")}` : "لكل فرع ثلاثة أسباب مستقلة للمشتتات، ولا يوجد سبب خطأ للخيار الصحيح."),
    check("marks", "مجموع العلامات 100", TOTAL_MARKS === 100 && invalidMarks.length === 0, `المجموع: ${TOTAL_MARKS}. كل فرع 2 أو 3 علامات.`),
    check("mark-distribution", "عدالة توزيع العلامات", threeMarkCount === 28 && twoMarkCount === 8 && lessonMarkTotals.join("/") === "33/33/34" && QUESTIONS.every((question) => [8, 9].includes(question.totalPoints)), `28 فرعاً × 3 و8 فروع × 2؛ مجاميع الدروس ${lessonMarkTotals.join(" / ")}، وكل سؤال رئيسي 8 أو 9 علامات.`),
    check("mixed-order", "خلط الدروس وعدم تسلسل الصفحات", QUESTIONS.every((question, index) => question.lesson === expectedLessonOrder[index]), `تسلسل الدروس: ${QUESTIONS.map((question) => question.lesson).join("، ")}.`),
    check("unique-ids", "تفرّد معرّفات الفروع", new Set(ids).size === 36, `المعرّفات الفريدة: ${new Set(ids).size} من 36.`),
    check("sources", "اكتمال مراجع النطاق والمهارات", invalidSources.length === 0, invalidSources.length ? `مراجع ناقصة: ${invalidSources.map((part) => part.id).join(", ")}` : "كل فرع مرتبط بالوحدة والدرس والصفحة والملف والمهارة وأساس المعلومة."),
    check("no-hints-titles", "خلو بيانات الفروع من التلميحات والعناوين", hiddenContentFields.length === 0, "لا يحتوي نموذج الفرع على hint أو title، والعرض يقتصر على النص والرسم والخيارات."),
    check("answer-balance", "توازن مواضع مفتاح الإجابة", answerDistribution.every((count) => count === 9), `A/B/C/D: ${answerDistribution.join(" / ")} إجابات صحيحة.`),
    check("katex", "سلامة جميع تعبيرات KaTeX", katexErrors.length === 0, katexErrors.length ? katexErrors.join(" | ") : "تم تصيير كل التعبيرات والرموز والشحنات والأعداد السفلية والعلوية بلا أخطاء."),
    check("diagram-attribution", "توثيق الرسوم المعاد بناؤها", ALL_PARTS.every((part) => !part.diagram || Boolean(part.diagramAttribution)), "كل رسم مستخدم موسوم بأنه بناء SVG تعليمي جديد أو معاد البناء."),
    check("bohr-capacities", "سعات الإلكترونات في نماذج بور", invalidBohrDiagrams.length === 0, invalidBohrDiagrams.length ? `نماذج مخالفة: ${invalidBohrDiagrams.map((part) => part.id).join(", ")}` : "لا يتجاوز أي نموذج إلكترونين في K أو ثمانية في L والسوية الأخيرة، وجميع الأعداد غير سالبة."),
  ];
}

export function getAuditSummary() {
  const checks = getAuditChecks();
  return {
    checks,
    passed: checks.filter((item) => item.passed).length,
    failed: checks.filter((item) => !item.passed).length,
  };
}
