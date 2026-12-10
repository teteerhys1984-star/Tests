import { describe, expect, it } from "vitest";
import { getFullQuestions, getPublicQuestions } from "@/lib/exam-data";
import { gradeExam } from "@/lib/grader";
import type { BranchAnswerValue, FullBranch, StudentAnswers } from "@/lib/types";

/** إجابة نموذجية كاملة لكل فرع تُشتق من مفتاح المصدر نفسه. */
function modelAnswerFor(b: FullBranch): BranchAnswerValue {
  const key = b.answerKey;
  switch (b.kind) {
    case "mcq":
      return key.correctMcq ?? "";
    case "multi_select":
      return key.correctMultiIds ?? [];
    case "classify":
      return { ...(key.classifyAnswers ?? {}) };
    case "order_sequence": {
      const out: Record<string, string> = {};
      for (const [id, pos] of Object.entries(key.sequenceAnswers ?? {})) {
        out[id] = String(pos);
      }
      return out;
    }
    case "true_false_correct": {
      const out: Record<string, string> = { verdict: key.tfCorrectVerdict ?? "true" };
      if (key.tfCorrectOption) out.correction = key.tfCorrectOption;
      return out;
    }
    case "justify_structured": {
      const out: Record<string, Record<string, string>> = {};
      for (const [gid, steps] of Object.entries(key.justifyAnswers ?? {})) {
        out[gid] = { ...steps };
      }
      return out;
    }
    case "short_blanks": {
      const out: Record<string, string> = {};
      for (const spec of key.blankSpecs ?? []) out[spec.id] = spec.canonical;
      return out;
    }
    case "irab_blanks": {
      const out: Record<string, string> = {};
      for (const spec of key.irabSpecs ?? []) out[spec.id] = spec.canonical;
      return out;
    }
  }
}

function modelAnswers(): StudentAnswers {
  const answers: StudentAnswers = {};
  for (const q of getFullQuestions()) {
    for (const b of q.branches) answers[b.id] = modelAnswerFor(b);
  }
  return answers;
}

const byId = (id: string) => {
  for (const q of getFullQuestions()) {
    const b = q.branches.find((x) => x.id === id);
    if (b) return b;
  }
  throw new Error(`فرع غير موجود: ${id}`);
};

describe("آلة التصحيح", () => {
  it("الإجابة النموذجية الكاملة تُحصل على 100 من 100 وكل الفروع صحيحة", () => {
    const r = gradeExam("T-FULL", "طالب تجريبي", modelAnswers());
    expect(r.totalScore).toBe(100);
    expect(r.maxScore).toBe(100);
    expect(r.percentage).toBe(100);
    expect(r.correctCount).toBe(36);
    expect(r.partialCount).toBe(0);
    expect(r.wrongCount).toBe(0);
    expect(r.unansweredCount).toBe(0);
    for (const q of r.questions) {
      expect(q.earned).toBe(q.max);
      for (const b of q.branches) expect(b.status).toBe("correct");
    }
  });

  it("عدم الإجابة عن أي شيء: صفر وكل الفروع غير مجابة", () => {
    const r = gradeExam("T-EMPTY", "طالب تجريبي", {});
    expect(r.totalScore).toBe(0);
    expect(r.unansweredCount).toBe(36);
    expect(r.correctCount).toBe(0);
    expect(r.partialCount).toBe(0);
    expect(r.wrongCount).toBe(0);
  });

  it("إجابة خاطئة في اختيار من متعدد: صفر لهذا الفرع وباقي الفروع غير مجابة", () => {
    const target = byId("q1_a");
    expect(target.kind).toBe("mcq");
    const wrong = target.mcqOptions!.find(
      (o) => o.letter !== target.answerKey.correctMcq
    )!.letter;
    const r = gradeExam("T-WRONG", "طالب تجريبي", { [target.id]: wrong });
    const graded = r.questions
      .find((q) => q.branches.some((b) => b.id === target.id))!
      .branches.find((b) => b.id === target.id)!;
    expect(graded.status).toBe("wrong");
    expect(graded.earned).toBe(0);
    expect(r.totalScore).toBe(0);
    expect(r.wrongCount).toBe(1);
    expect(r.unansweredCount).toBe(35);
  });

  it("اختيار جزئي من متعدد يمنح علامة جزئية لا صحيحة ولا خاطئة", () => {
    const multi = getFullQuestions()
      .flatMap((q) => q.branches)
      .find((b) => b.kind === "multi_select")!;
    const correct = multi.answerKey.correctMultiIds!;
    expect(correct.length).toBeGreaterThan(1);
    const partialAnswer = [correct[0]];
    const r = gradeExam("T-PARTIAL", "طالب تجريبي", { [multi.id]: partialAnswer });
    const graded = r.questions
      .find((q) => q.branches.some((b) => b.id === multi.id))!
      .branches.find((b) => b.id === multi.id)!;
    expect(graded.status).toBe("partial");
    expect(graded.earned).toBeGreaterThan(0);
    expect(graded.earned).toBeLessThan(graded.max);
    expect(r.partialCount).toBeGreaterThanOrEqual(1);
  });

  it("يقبل الإجابة الصحيحة مكافئة لغوياً بلا تشكيل", () => {
    const blanks = getFullQuestions()
      .flatMap((q) => q.branches)
      .find((b) => b.kind === "short_blanks" && (b.answerKey.blankSpecs ?? []).length > 0)!;
    const spec = blanks.answerKey.blankSpecs![0];
    const withTashkeel: Record<string, string> = {};
    const withoutTashkeel: Record<string, string> = {};
    for (const s of blanks.answerKey.blankSpecs ?? []) {
      withTashkeel[s.id] = s.canonical;
      withoutTashkeel[s.id] = s.canonical.replace(/[ً-ٰٟـ]/g, "");
    }
    const r1 = gradeExam("T-TASHKEEL-1", "طالب تجريبي", { [blanks.id]: withTashkeel });
    const r2 = gradeExam("T-TASHKEEL-2", "طالب تجريبي", { [blanks.id]: withoutTashkeel });
    const g1 = r1.questions.find((q) => q.branches.some((b) => b.id === blanks.id))!
      .branches.find((b) => b.id === blanks.id)!;
    const g2 = r2.questions.find((q) => q.branches.some((b) => b.id === blanks.id))!
      .branches.find((b) => b.id === blanks.id)!;
    expect(g1.earned).toBe(blanks.points);
    expect(g2.earned).toBe(blanks.points);
    expect(g2.status).toBe("correct");
    expect(spec.canonical.length).toBeGreaterThan(0);
  });

  it("إعراب خاطئ يمنح صفرإجابة إعراب صحيحة (canonical) تُحسب من المفتاح", () => {
    const irab = getFullQuestions()
      .flatMap((q) => q.branches)
      .find((b) => b.kind === "irab_blanks" && (b.answerKey.irabSpecs ?? []).length > 0)!;
    const correct: Record<string, string> = {};
    const wrong: Record<string, string> = {};
    for (const s of irab.answerKey.irabSpecs ?? []) {
      correct[s.id] = s.canonical;
      wrong[s.id] = "خطأ تماماً ولا علاقة له بالإعراب";
    }
    const rc = gradeExam("T-IRAB-OK", "طالب تجريبي", { [irab.id]: correct });
    const rw = gradeExam("T-IRAB-BAD", "طالب تجريبي", { [irab.id]: wrong });
    const gc = rc.questions.find((q) => q.branches.some((b) => b.id === irab.id))!
      .branches.find((b) => b.id === irab.id)!;
    const gw = rw.questions.find((q) => q.branches.some((b) => b.id === irab.id))!
      .branches.find((b) => b.id === irab.id)!;
    expect(gc.earned).toBe(irab.points);
    expect(gc.status).toBe("correct");
    expect(gw.earned).toBe(0);
    expect(gw.status).toBe("wrong");
  });

  it("حالة تسليم واحدة لكل فرع: صحيح/جزئي/خاطئ/غير مجابة", () => {
    const answers = modelAnswers();
    // أفسد فرعاً واحداً فقط
    const target = getFullQuestions()[0].branches[0];
    if (target.kind === "mcq") {
      answers[target.id] = target.mcqOptions!.find(
        (o) => o.letter !== target.answerKey.correctMcq
      )!.letter;
    }
    const r = gradeExam("T-STATUSES", "طالب تجريبي", answers);
    const statuses = r.questions.flatMap((q) => q.branches.map((b) => b.status));
    expect(statuses).toContain("correct");
    expect(new Set(statuses).size).toBeLessThanOrEqual(3);
    const sum =
      r.correctCount + r.partialCount + r.wrongCount + r.unansweredCount;
    expect(sum).toBe(36);
    expect(r.totalScore).toBeLessThan(100);
  });

  it("الواجهة العامة متطابقة مع الأسئلة الكاملة في الأعداد والعلامات", () => {
    const pub = getPublicQuestions();
    expect(pub).toHaveLength(10);
    for (let i = 0; i < pub.length; i++) {
      expect(pub[i].id).toBe(getFullQuestions()[i].id);
      expect(pub[i].totalPoints).toBe(getFullQuestions()[i].totalPoints);
      expect(pub[i].branches).toHaveLength(getFullQuestions()[i].branches.length);
      for (let j = 0; j < pub[i].branches.length; j++) {
        expect(pub[i].branches[j].points).toBe(
          getFullQuestions()[i].branches[j].points
        );
        expect(pub[i].branches[j]).not.toHaveProperty("answerKey");
      }
    }
  });
});
