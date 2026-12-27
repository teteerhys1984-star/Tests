import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Figure } from "../components/Math";
import { Exam } from "../pages/Exam";
import { ENRICH } from "../data/enrich";
import { groups, items, TOTAL_FIELDS, TOTAL_MARKS } from "../data/exam";
import { KEYS, validateKeys } from "../data/keys";
import { gradeExam, runCheck } from "../lib/grade";
import { correctAnswerText } from "../lib/report";
import { correctAnswers, withOverride } from "./fixtures";

describe("النموذج ج المستقل — تمارين الانحدار", () => {
  it("يحفظ البنية 46 سؤالاً و10 مجموعات و61 حقل إجابة و600 علامة", () => {
    expect(items).toHaveLength(46);
    expect(groups).toHaveLength(10);
    expect(TOTAL_FIELDS).toBe(61);
    expect(TOTAL_MARKS).toBe(600);
    expect(ENRICH).toHaveLength(46);
    expect(() => validateKeys()).not.toThrow();
  });

  it("يستخدم قيم النموذج ج ومفاتيحه وليس قيم النموذج أ أو ب", () => {
    expect(items[0].choices?.[1]).toBe("@2/3@");
    expect(items[3].prompt).toContain("√192");
    expect(KEYS[11].checks[0]).toMatchObject({ kind: "num", value: 7 / 24 });
    expect(KEYS[13].checks[0]).toMatchObject({ kind: "num", value: 5 / 9 });
    expect(KEYS[14].checks[0]).toMatchObject({ kind: "num", value: 0.01, form: "power10" });
    expect(KEYS[16].checks[0]).toMatchObject({ kind: "num", value: 5.08e-4, form: "standard" });
    expect(KEYS[22].checks[0]).toMatchObject({ kind: "expr", expr: "7x+2" });
  });

  it("يقبل الخيارين المكافئين ج ود في السؤال الخامس من الاختيار", () => {
    const check = KEYS[4].checks[0];
    expect(check).toMatchObject({ kind: "mcq", correct: [2, 3] });
    expect(runCheck(check, "2")).toBe(true);
    expect(runCheck(check, "3")).toBe(true);
    expect(runCheck(check, "0")).toBe(false);
    expect(correctAnswerText(5, 0)).toContain("ج");
    expect(correctAnswerText(5, 0)).toContain("د");
  });

  it("يربط الإثراء والرسوم والنتائج الهندسية بالمعطيات الصحيحة", () => {
    expect(KEYS[31].checks[0]).toMatchObject({ kind: "len", value: 10 });
    expect(KEYS[33].checks[0]).toMatchObject({ kind: "len", value: 38 });
    expect(KEYS[34].checks[0]).toMatchObject({ kind: "len", value: 7 });
    expect(KEYS[36].checks[0]).toMatchObject({ kind: "len", value: 20 });
    expect(KEYS[37].checks[0]).toMatchObject({ kind: "len", value: 12 });
    expect(KEYS[44].checks[0]).toMatchObject({ kind: "len", value: 13 });
    expect(ENRICH[45].idea).toContain("كل نقطة");
    expect(groups[9]).toContain("@(d)@");

    const midpoints = renderToStaticMarkup(<Figure id={0} />);
    expect(midpoints).toContain('d="M292.5 155L210 280"');
    expect(midpoints).toContain("K/L");
    const thales = renderToStaticMarkup(<Figure id={1} />);
    expect(thales).toContain('d="M155 110L243 78"');
    const bisector = renderToStaticMarkup(<Figure id={2} />);
    expect(bisector).toContain('d="M200 266h14v14"');
    expect(bisector).toContain(">N</text>");
  });

  it("يمنح العلامات الجزئية للحلول الهندسية الصحيحة", () => {
    const answers = withOverride({
      q32f0: "10 cm",
      q32f1: "لأن IJ = BC/2",
      q46f0: "نعم",
      q46f1: "لأن N على محور [BC]",
    });
    const result = gradeExam(answers);
    expect(result.items[31].earned).toBe(12.5);
    expect(result.items[45].earned).toBe(12.5);
  });

  it("تعطي الإجابات النموذجية الكاملة 600/600 وتقبل البديل المكافئ", () => {
    expect(gradeExam(correctAnswers()).total).toBe(600);
    expect(gradeExam({ ...correctAnswers(), q5f0: "3" }).total).toBe(600);
  });

  it("تعرض كل أسئلة النموذج ج ورسومه دون أخطاء KaTeX", () => {
    const answers = correctAnswers();
    for (const item of items) {
      const html = renderToStaticMarkup(
        <Exam
          name="طالب"
          answers={answers}
          idx={item.n - 1}
          onAnswer={() => {}}
          onGo={() => {}}
          onReview={() => {}}
        />,
      );
      expect(html).not.toContain("katex-error");
      expect(html).not.toContain("@");
    }
  });
});
