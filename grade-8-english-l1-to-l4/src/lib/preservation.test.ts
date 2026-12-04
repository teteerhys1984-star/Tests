/**
 * اختبار الحفاظ على المحتوى: البيانات مطابقة بعمق لـ fixture مستخرج من ملف
 * المصدر `8th-Eng-L1-2-3-4/src/data/exam.ts` وقت التنفيذ (نفس الأسئلة
 * والخيارات والإجابات والشروحات والترتيب والعلامات).
 *
 * يتحقق أيضًا من عدم وجود أي حقول تلميحات (hints) في البيانات.
 */
import { describe, expect, it } from "vitest";
import { EXAM, TOTAL_MARKS, TOTAL_SUBPARTS, TOTAL_TIME_SEC, type ExamQuestion } from "../data/exam";
import reference from "./source-exam-reference.json";

interface Fixture {
  totalMarks: number;
  totalSubparts: number;
  totalTimeSec: number;
  exam: ExamQuestion[];
}

const fixture = reference as unknown as Fixture;

describe("preservation against source fixture", () => {
  it("totals match the source", () => {
    expect(TOTAL_MARKS).toBe(fixture.totalMarks);
    expect(TOTAL_SUBPARTS).toBe(fixture.totalSubparts);
    expect(TOTAL_TIME_SEC).toBe(fixture.totalTimeSec);
  });

  it("question order and numbering are unchanged", () => {
    expect(EXAM.map((q) => q.n)).toEqual(fixture.exam.map((q) => q.n));
    expect(EXAM.map((q) => q.title)).toEqual(fixture.exam.map((q) => q.title));
    expect(EXAM.map((q) => q.lessons)).toEqual(fixture.exam.map((q) => q.lessons));
    expect(EXAM.map((q) => q.instruction)).toEqual(fixture.exam.map((q) => q.instruction));
    expect(EXAM.map((q) => q.skill)).toEqual(fixture.exam.map((q) => q.skill));
    expect(EXAM.map((q) => q.sourceRef)).toEqual(fixture.exam.map((q) => q.sourceRef));
  });

  it("every subpart is deep-equal to the source (prompt, options, correct, alternatives, explanation, marks, vocabAr)", () => {
    expect(JSON.parse(JSON.stringify(EXAM))).toEqual(JSON.parse(JSON.stringify(fixture.exam)));
  });

  it("marks per question are unchanged", () => {
    const marks = (qs: ExamQuestion[]) => qs.map((q) => q.subparts.map((s) => s.marks));
    expect(marks(EXAM)).toEqual(marks(fixture.exam));
  });

  it("no hints exist anywhere in the data (before or after conversion)", () => {
    const scan = (obj: unknown): string[] => {
      const hits: string[] = [];
      const walk = (v: unknown, path: string) => {
        if (Array.isArray(v)) {
          v.forEach((x, i) => walk(x, `${path}[${i}]`));
        } else if (v && typeof v === "object") {
          for (const [k, val] of Object.entries(v)) {
            if (/hint/i.test(k)) hits.push(`${path}.${k}`);
            walk(val, `${path}.${k}`);
          }
        }
      };
      walk(obj, "$");
      return hits;
    };
    expect(scan(EXAM)).toEqual([]);
    expect(scan(fixture.exam)).toEqual([]);
  });

  it("all subpart kinds are only the three source kinds", () => {
    const kinds = new Set<string>();
    for (const q of EXAM) for (const sp of q.subparts) kinds.add(sp.kind);
    expect([...kinds].sort()).toEqual(["choice2", "mcq", "translation"]);
  });

  it("mcq options are 4 with correct letter in A-D; choice2 has 2 options", () => {
    for (const q of EXAM) {
      for (const sp of q.subparts) {
        if (sp.kind === "mcq") {
          expect(sp.options).toHaveLength(4);
          expect(["A", "B", "C", "D"]).toContain(sp.correct);
        } else if (sp.kind === "choice2") {
          expect(sp.options).toHaveLength(2);
          expect(["A", "B"]).toContain(sp.correct);
        } else {
          expect(sp.correct.length).toBeGreaterThan(0);
          expect(sp.vocabAr && sp.vocabAr.length).toBeGreaterThan(0);
        }
        expect(sp.explanation.length).toBeGreaterThan(0);
        expect(sp.marks).toBeGreaterThan(0);
      }
    }
  });
});
