import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, PENDING_PREFIX, SOURCE_FOLDER, STORAGE_KEYS } from "@/config";
import { EXAM_META, getPublicQuestions, getFullQuestions } from "@/lib/exam-data";
import { gradeExam } from "@/lib/grader";
import { lessonOverlap, lessonTotals, questionLessons } from "@/lib/submit";

const full = getFullQuestions();
const pub = getPublicQuestions();

const questionMarks = (q: (typeof full)[number]) =>
  q.branches.reduce((s, b) => s + b.points, 0);

describe("محتوى الاختبار كما هو في المصدر", () => {
  it("الأعداد والعلامة الكلية المستخرجة من المصدر", () => {
    expect(full).toHaveLength(10);
    expect(full.reduce((n, q) => n + q.branches.length, 0)).toBe(36);
    expect(full.reduce((n, q) => n + questionMarks(q), 0)).toBe(100);
    expect(EXAM_META.totalPoints).toBe(100);
    expect(EXAM_META.totalQuestions).toBe(10);
    // مجموع فروع كل سؤال يطابق totalPoints المعلن له في المصدر
    for (const q of full) expect(questionMarks(q)).toBe(q.totalPoints);
  });

  it("توزيع الأقسام كما يعلنه المصدر: 40 + 30 + 30", () => {
    const sec: Record<string, { questions: number; points: number }> = {};
    for (const q of full) {
      const row = (sec[q.section] ??= { questions: 0, points: 0 });
      row.questions += 1;
      row.points += q.totalPoints;
    }
    expect(sec.reading).toEqual({ questions: 4, points: 40 });
    expect(sec.grammar).toEqual({ questions: 3, points: 30 });
    expect(sec.dictation).toEqual({ questions: 3, points: 30 });
    expect(EXAM_META.sectionTargets.reading.points).toBe(40);
    expect(EXAM_META.sectionTargets.grammar.points).toBe(30);
    expect(EXAM_META.sectionTargets.dictation.points).toBe(30);
  });

  it("توزيع الدروس وتداخل الأسئلة المشتركة", () => {
    const totals = lessonTotals(
      gradeExam("T-LESSONS", "طالب تجريبي", {})
    );
    const maxBy = Object.fromEntries(totals.map((l) => [l.title, l.max]));
    expect(maxBy["الدرس الأول: السمكة الذهبية"]).toBe(38);
    expect(maxBy["الدرس الثاني: بالرأي والرأي الآخر"]).toBe(41);
    expect(maxBy["الدرس الثالث: لغتي"]).toBe(42);
    // 38 + 41 + 42 = 121 > 100 بسبب تداخل حقيقي بين السؤالين 5 و8
    expect(totals.reduce((s, l) => s + l.max, 0)).toBe(121);
    const overlap = lessonOverlap();
    expect(overlap.map((q) => q.id)).toEqual(["q5", "q8"]);
    for (const q of overlap) expect(questionLessons(q).length).toBeGreaterThan(1);
    // السؤال المشترك لا يُحتسب مرتين في العلامة الكلية (الإجمالي 100 فقط)
    expect(full.reduce((n, q) => n + questionMarks(q), 0)).toBe(100);
  });

  it("الأسئلة العامة لا تحمل مفاتيح الإجابة ولا تلميحات", () => {
    const json = JSON.stringify(pub);
    expect(json).not.toContain("answerKey");
    expect(json).not.toContain("modelAnswerSummary");
    expect(json).not.toContain("ruleOrEvidence");
    expect(json).not.toContain("explanation");
    expect(json).not.toContain("acceptedAlternatives");
    expect(json).not.toContain("correctMcq");
    expect(json).not.toContain("blankSpecs");
    expect(json).not.toContain("irabSpecs");
    // multiSelectHintCount عدّاد واجهة (عدد الخيارات المطلوب اختيارها) وليس تلميحاً بإجابة
    expect(json.replace(/multiSelectHintCount/g, "").toLowerCase()).not.toContain("hint");
    expect(json).not.toContain("تلميح");
    expect(json).not.toContain("الإجابة النموذجية");
    // المفاتيح موجودة فقط في النسخة الكاملة (للمصحّح ومنطقة المعلم بعد التسليم)
    expect(JSON.stringify(getFullQuestions())).toContain("answerKey");
  });

  it("عزل EXAM_ID ومفاتيح التخزين عن أي اختبار سابق", () => {
    expect(EXAM_ID).toBe("grade-5-arabic-u1l1-3-fri2");
    expect(EXAM_TITLE).toBe("Grade 5 Arabic U1L1-3-FRI2");
    expect(SOURCE_FOLDER).toBe("5th-Arabic-U1L1L3-FRI2");
    expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
    for (const key of Object.values(STORAGE_KEYS)) {
      expect(key).toContain(EXAM_ID);
      // مفاتيح الاختبار السابق لا تُستخدم هنا
      expect(key).not.toContain("grade-5-arabic-u1l1-3-fri:");
      expect(key).not.toContain("arabic_g5_u1");
    }
  });

  it("لا يظهر الإجابة النموذجية في أي نص مرئي للطالب قبل التسليم", () => {
    for (const q of pub) {
      for (const b of q.branches) {
        const visible = [
          b.prompt,
          ...(b.mcqOptions ?? []).map((o) => o.text),
          ...(b.multiOptions ?? []).map((o) => o.label),
          ...(b.blanks ?? []).map((f) => f.label),
          b.tfStatement ?? "",
          ...(b.irabGroups ?? []).flatMap((g) => g.fields.map((f) => f.label)),
        ].join(" ");
        expect(visible).not.toContain("الإجابة النموذجية");
        expect(visible).not.toContain("التفسير");
        const fullBranch = full
          .find((x) => x.id === q.id)!
          .branches.find((x) => x.id === b.id)!;
        // ملخّص الإجابة لا يظهر في واجهة الطالب
        expect(visible).not.toContain(fullBranch.answerKey.modelAnswerSummary);
      }
    }
  });
});
