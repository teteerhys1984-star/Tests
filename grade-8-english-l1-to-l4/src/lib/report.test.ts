/**
 * اختبارات التقرير العربي وتوزيع الدروس والتقدير — نفس أرقام واجهة النتيجة
 * وحمولة الإرسال وتقرير TXT.
 */
import { describe, expect, it } from "vitest";
import { EXAM, TOTAL_MARKS } from "../data/exam";
import { summarize, type Answers } from "./grade";
import {
  buildReport,
  buildReportFromResults,
  gradeLabel,
  lessonTotals,
  LESSONS,
  questionLessonIds,
  validateReport,
  type AttemptMeta,
} from "./report";

const meta: AttemptMeta = {
  studentName: "سارة أحمد",
  section: "الثامن ب",
  startedAt: new Date("2026-12-04T08:00:00Z").getTime(),
  submittedAt: new Date("2026-12-04T09:00:00Z").getTime(),
  elapsedSec: 3600,
};

const allCorrect = (): Answers => {
  const a: Answers = {};
  for (const q of EXAM) for (const sp of q.subparts) a[sp.id] = sp.correct;
  return a;
};

describe("gradeLabel thresholds (identical to grade5-math-unit1)", () => {
  it("maps percentage bands to the six labels", () => {
    expect(gradeLabel(100)).toBe("ممتاز");
    expect(gradeLabel(95)).toBe("ممتاز");
    expect(gradeLabel(94.9)).toBe("جيد جداً");
    expect(gradeLabel(85)).toBe("جيد جداً");
    expect(gradeLabel(84.9)).toBe("جيد");
    expect(gradeLabel(75)).toBe("جيد");
    expect(gradeLabel(74.9)).toBe("مقبول");
    expect(gradeLabel(65)).toBe("مقبول");
    expect(gradeLabel(64.9)).toBe("ضعيف");
    expect(gradeLabel(50)).toBe("ضعيف");
    expect(gradeLabel(49.9)).toBe("يحتاج إلى دعم");
    expect(gradeLabel(0)).toBe("يحتاج إلى دعم");
  });
});

describe("lesson distribution", () => {
  it("maps each question to the lessons named in its source data", () => {
    expect(questionLessonIds(1)).toEqual([3]);
    expect(questionLessonIds(2)).toEqual([1]);
    expect(questionLessonIds(3)).toEqual([4]);
    expect(questionLessonIds(4)).toEqual([2]);
    expect(questionLessonIds(5)).toEqual([1, 2, 3, 4]);
    expect(questionLessonIds(6)).toEqual([1, 2, 3, 4]);
    expect(questionLessonIds(7)).toEqual([3]);
    expect(questionLessonIds(8)).toEqual([4]);
    expect(questionLessonIds(9)).toEqual([3, 4]);
    expect(questionLessonIds(10)).toEqual([2, 3, 4]);
  });

  it("returns one row per lesson with max > 0 and consistent awarded", () => {
    const rows = lessonTotals(summarize(allCorrect()).results);
    expect(rows).toHaveLength(LESSONS.length);
    for (const r of rows) {
      expect(r.max).toBeGreaterThan(0);
      expect(r.awarded).toBe(r.max); // perfect attempt
    }
    // الدرس الثالث يغطيه الأسئلة 1,5,6,7,9,10 — مجموعها 4+8+12+5+6+5
    const l3 = rows.find((r) => r.title.includes("Lesson 3"))!;
    expect(l3.max).toBe(4 + 8 + 12 + 5 + 6 + 5);
  });

  it("empty attempt gives awarded 0 for every lesson", () => {
    const rows = lessonTotals(summarize({}).results);
    for (const r of rows) {
      expect(r.awarded).toBe(0);
      expect(r.max).toBeGreaterThan(0);
    }
  });
});

describe("Arabic TXT report", () => {
  it("contains name, section, score, percentage, grade, distribution and footer", () => {
    const answers = allCorrect();
    const text = buildReport(meta, answers);
    expect(text).toContain("سارة أحمد");
    expect(text).toContain("الشعبة                 : الثامن ب");
    expect(text).toContain(`${TOTAL_MARKS} / ${TOTAL_MARKS}`);
    expect(text).toContain("100.0 %");
    expect(text).toContain("ممتاز");
    expect(text).toContain("توزيع العلامات على الدروس");
    for (const l of LESSONS) expect(text).toContain(l.title);
    expect(text).toContain("Eng. Somer Shaheen");
    expect(text).toContain("انتهى التقرير.");
    expect(text).toContain("Grade 8 English L1 to L4");
  });

  it("includes every subpart with student answer, correct answer and explanation", () => {
    const answers = allCorrect();
    const text = buildReportFromResults(meta, answers, summarize(answers).results);
    for (const q of EXAM) {
      expect(text).toContain(`السؤال ${q.n}: ${q.title}`);
      for (const sp of q.subparts) {
        expect(text).toContain(`الفرع ${sp.id}`);
        expect(text).toContain("الشرح: ");
        expect(text).toContain(sp.explanation);
      }
    }
    expect(validateReport(text, meta, answers)).toEqual([]);
  });

  it("marks unanswered parts and shows the grade of an empty attempt", () => {
    const text = buildReport(meta, {});
    expect(text).toContain("(no answer)");
    expect(text).toContain("يحتاج إلى دعم");
    expect(text).toContain("0 / 60");
    expect(text).toContain("لم يُجب");
  });

  it("section defaults to غير محددة when missing", () => {
    const text = buildReport({ ...meta, section: "" }, {});
    expect(text).toContain("الشعبة                 : غير محددة");
  });

  it("elapsed time is HH:MM:SS", () => {
    const text = buildReport({ ...meta, elapsedSec: 3661 }, {});
    expect(text).toContain("01:01:01");
  });
});
