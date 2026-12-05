/**
 * اختبارات محرّك التصحيح: يتحقق من صحة كل نوع فرع، ومن مطابقة منطق المصدر
 * (اختيار كامل أو صفر، صح/خطأ نصفين، تصنيف وفراغات بالتساوي، الفرع اليدوي
 * معلّق، والمجموع النهائي 40 لا 100).
 */
import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../exam/questions";
import {
  branchComplete,
  computeResults,
  gradeBranch,
  marksSplit,
  mmss,
  normAr,
  questionState,
  totalMarks,
} from "../exam/grading";
import { BRANCH_LESSON } from "../exam/units";
import { lessonTotals } from "../exam/report";
import type { Answers, ClassifyBranch, McqBranch, SlotsBranch, TfBranch, WordPickBranch, FillBranch } from "../exam/types";




/* إجابات كاملة صحيحة لكل فرع (مع ترك الفرع اليدوي فارغًا) */
function perfectAnswers(): Answers {
  const a: Answers = {};
  for (const q of QUESTIONS) {
    for (const b of q.branches) {
      switch (b.type) {
        case "mcq":
        case "wordpick":
          a[b.id] = b.correct;
          break;
        case "fill":
          a[b.id] = b.accept[0];
          break;
        case "tf":
          a[b.id] = b.isTrue ? { judge: "صح" } : { judge: "خطأ", fix: b.correctFix };
          break;
        case "classify":
          a[b.id] = Object.fromEntries(b.items.map((it, i) => [i, it.correct]));
          break;
        case "slots":
          a[b.id] = Object.fromEntries(b.slots.map((sl, i) => [i, sl.correct]));
          break;
        case "open":
          a[b.id] = "إجابة الطالب النصية";
          break;
      }
    }
  }
  return a;
}

const find = <T,>(id: string): T => {
  for (const q of QUESTIONS) for (const b of q.branches) if (b.id === id) return b as unknown as T;
  throw new Error("branch not found: " + id);
};

describe("تصحيح الفروع", () => {
  it("اختيار من متعدد: العلامة كاملة أو صفر", () => {
    const b = find<McqBranch>("q1a");
    expect(gradeBranch(b, b.correct).earned).toBe(b.marks);
    expect(gradeBranch(b, (b.correct + 1) % b.options.length).earned).toBe(0);
    expect(gradeBranch(b, undefined).status).toBe("blank");
  });

  it("كلمة من النص: العلامة كاملة أو صفر", () => {
    const b = find<WordPickBranch>("q2b");
    expect(gradeBranch(b, b.correct).earned).toBe(b.marks);
    expect(gradeBranch(b, 0 === b.correct ? 1 : 0).earned).toBe(0);
  });

  it("إكمال الفراغ: يقبل الصيغ المقبولة بعد التطبيع العربي", () => {
    const b = find<FillBranch>("q6a");
    expect(b.accept).toContain("ذهاب");
    expect(gradeBranch(b, "ذهاب").earned).toBe(1);
    expect(gradeBranch(b, "الذهاب").earned).toBe(1);
    expect(gradeBranch(b, "ذَهَاب").earned).toBe(1); // التشكيل يُزال
    expect(gradeBranch(b, "ذَهَابًا").earned).toBe(1); // صيغة مقبولة أخرى بعد إزالة التشكيل
    expect(gradeBranch(b, "مذهب").earned).toBe(0);
  });

  it("صح/خطأ مع التصحيح: نصف العلامة للحكم ونصفها للتصحيح", () => {
    const b = find<TfBranch>("q1c");
    const bad = (a: string) => gradeBranch(b, { judge: a as "صح" | "خطأ" });
    expect(bad("صح").earned).toBe(0);
    expect(gradeBranch(b, { judge: "خطأ" }).earned).toBe(b.judgeMarks);
    expect(gradeBranch(b, { judge: "خطأ", fix: b.correctFix }).earned).toBe(b.judgeMarks + b.fixMarks);
    const wrongFix = b.correctFix === 0 ? 1 : 0;
    expect(gradeBranch(b, { judge: "خطأ", fix: wrongFix }).earned).toBe(b.judgeMarks);
  });

  it("التصنيف: توزيع متساوٍ على العناصر", () => {
    const b = find<ClassifyBranch>("q8a");
    const all = Object.fromEntries(b.items.map((it, i) => [i, it.correct]));
    expect(gradeBranch(b, all).earned).toBe(b.marks);
    // نصف العناصر صحيحة = نصف العلامة
    const half = Object.fromEntries(b.items.map((it, i) => [i, i % 2 === 0 ? it.correct : (it.correct + 1) % b.categories.length]));
    expect(gradeBranch(b, half).earned).toBe(b.marks / 2);
  });

  it("الفراغات (أركان الجملة): توزيع متساوٍ على الأركان", () => {
    const b = find<SlotsBranch>("q5b");
    const all = Object.fromEntries(b.slots.map((sl, i) => [i, sl.correct]));
    expect(gradeBranch(b, all).earned).toBe(b.marks);
    const partial = { ...all };
    delete partial[0];
    expect(gradeBranch(b, partial).earned).toBe(1); // 1.5 × 2/3
  });

  it("الفرع اليدوي: لا علامة آلية قبل تصحيح المعلم، ويُقبل تصحيح المعلم", () => {
    const b = find<{ id: string; marks: number; keyStatus: string }>("q4b");
    expect(b.keyStatus).toBe("manual");
    expect(gradeBranch(b as never, "إجابة ما").status).toBe("pending");
    expect(gradeBranch(b as never, "إجابة ما", 1).earned).toBe(1);
    expect(gradeBranch(b as never, "إجابة ما", 2).status).toBe("correct");
    expect(gradeBranch(b as never, "إجابة ما", 5).earned).toBe(2); // لا يتجاوز العلامة
  });
});

describe("النتيجة الكلية", () => {
  it("إجابات كاملة صحيحة: 38/40 آلية بانتظار التصحيح اليدوي", () => {
    const res = computeResults(QUESTIONS, perfectAnswers());
    expect(res.autoEarned).toBe(38);
    expect(res.autoMax).toBe(38);
    expect(res.manualMax).toBe(2);
    expect(res.pending).toBe(1);
    expect(res.finalized).toBe(false);
    expect(res.totalMax).toBe(40);
    expect(res.percent).toBe(100);
  });

  it("مع تصحيح المعلم الكامل: 40/40 نهائية", () => {
    const res = computeResults(QUESTIONS, perfectAnswers(), { q4b: 2 });
    expect(res.finalized).toBe(true);
    expect(res.totalEarned).toBe(40);
    expect(res.totalMax).toBe(40);
    expect(res.percent).toBe(100);
  });

  it("لا إجابات: صفر آلية وكل الفروع غير مجابة أو معلّقة", () => {
    const res = computeResults(QUESTIONS, {});
    expect(res.autoEarned).toBe(0);
    expect(res.counts.blank + res.counts.pending).toBe(30);
    expect(res.counts.blank).toBe(29);
    expect(res.counts.pending).toBe(1);
  });

  it("لا علامات سالبة: الإجابات الخاطئة لا تخصم", () => {
    const a = perfectAnswers();
    a.q1a = 0 !== find<McqBranch>("q1a").correct ? 0 : 1;
    const res = computeResults(QUESTIONS, a, { q4b: 2 });
    expect(res.totalEarned).toBe(39);
  });

  it("لا يفترض 100: المجموع الفعلي 40", () => {
    expect(totalMarks(QUESTIONS)).toBe(40);
    expect(marksSplit(QUESTIONS)).toEqual({ auto: 38, manual: 2 });
  });

  it("توزيع الدروس يجمّع 38 آلية + 2 يدوية = 40 بلا احتساب مزدوج", () => {
    const res = computeResults(QUESTIONS, perfectAnswers(), { q4b: 2 });
    const lessons = lessonTotals(res);
    expect(lessons.reduce((s, l) => s + l.max, 0)).toBe(40);
    expect(lessons.reduce((s, l) => s + l.awarded, 0)).toBe(40);
    expect(lessons.length).toBe(7);
  });
});

describe("حالة الأسئلة والأدوات", () => {
  it("questionState: full / partial / none", () => {
    const a = perfectAnswers();
    delete a.q1b;
    expect(questionState(QUESTIONS[0], a)).toBe("partial");
    delete a.q1a;
    delete a.q1c;
    expect(questionState(QUESTIONS[0], a)).toBe("none");
    expect(questionState(QUESTIONS[1], a)).toBe("full");
  });

  it("branchComplete: صح/خطأ يحتاج حكمًا، والخاطئ يحتاج تصحيحًا أيضًا", () => {
    const b = find<TfBranch>("q1c");
    expect(branchComplete(b, { judge: "خطأ" })).toBe(false);
    expect(branchComplete(b, { judge: "خطأ", fix: 0 })).toBe(true);
  });

  it("normAr يوحّد التشكيل والهمزات والألف المقصورة", () => {
    expect(normAr("أَكْرَمَ")).toBe("اكرم");
    expect(normAr("إِلى")).toBe("الي");
    expect(normAr("  بَيْت  ")).toBe("بيت");
  });

  it("mmss ينسّق الوقت", () => {
    expect(mmss(0)).toBe("00:00");
    expect(mmss(2400)).toBe("40:00");
    expect(mmss(65)).toBe("01:05");
  });

  it("كل فرع مصنّف في درس واحد والتوزيع يكمل", () => {
    const ids = QUESTIONS.flatMap((q) => q.branches.map((b) => b.id));
    expect(ids.every((id) => BRANCH_LESSON[id])).toBe(true);
    expect(new Set(Object.values(BRANCH_LESSON)).size).toBe(7);
  });
});
