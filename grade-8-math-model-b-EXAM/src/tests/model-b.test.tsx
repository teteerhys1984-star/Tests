import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Figure } from "../components/Math";
import { ENRICH } from "../data/enrich";
import { groups, items, TOTAL_FIELDS, TOTAL_MARKS } from "../data/exam";
import { KEYS, validateKeys } from "../data/keys";
import { gradeExam, runCheck } from "../lib/grade";
import { fullAnswers } from "./fixtures";

describe("النموذج ب المستقل — تمارين الانحدار", () => {
  it("يحفظ البنية 37 سؤالاً و10 مجموعات و600 علامة مع 42 حقل إجابة", () => {
    expect(items).toHaveLength(37);
    expect(groups).toHaveLength(10);
    expect(TOTAL_FIELDS).toBe(42);
    expect(TOTAL_MARKS).toBe(600);
    expect(() => validateKeys()).not.toThrow();
  });

  it("يستخدم قيم النموذج ب ومفاتيحه وليس قيم النموذج أ", () => {
    expect(items[0].prompt).toContain("@5x + 7@");
    expect(items[3].prompt).toContain("@√50@");
    expect(items[11].prompt).toContain("@1/18 + 5/8@");
    expect(KEYS[11].checks[0]).toMatchObject({ kind: "num", value: 49 / 72 });
    expect(KEYS[27].checks[0]).toMatchObject({ kind: "len", value: 5 });
    expect(KEYS[36].weights).toEqual([10, 5]);
  });

  it("يقبل اسم محور BC ومقارنة NB = NC مع علامات جزئية مستقلتين", () => {
    const answers = {
      ...fullAnswers(),
      q37f0: "محور القطعة [BC]",
      q37f1: "NB=NC",
    };
    const result = gradeExam(answers);
    expect(result.items[36].earned).toBe(15);
    expect(result.items[36].fields.map((field) => field.earned)).toEqual([10, 5]);
    expect(runCheck(KEYS[36].checks[1], "NC = NB")).toBe(true);
    expect(runCheck(KEYS[36].checks[1], "NB > NC")).toBe(false);
  });

  it("يربط الإثراء والرسوم بالمعطيات الصحيحة", () => {
    expect(ENRICH).toHaveLength(37);
    expect(ENRICH[36].tip).toContain("NB = NC");
    expect(KEYS[36].solution).not.toContain("يمر بالرأس");
    expect(groups[9]).toContain("@(d)@");

    const congruent = renderToStaticMarkup(<Figure id={0} />);
    expect(congruent).toContain('d="M120 90L280 210"');
    expect(congruent).not.toContain("M60 60L340 240");
    const midpoints = renderToStaticMarkup(<Figure id={1} />);
    expect(midpoints).toContain('d="M120 145L200 260"');
    const thales = renderToStaticMarkup(<Figure id={2} />);
    expect(thales).toContain('d="M146.67 106.67L253.33 106.67"');
    const bisector = renderToStaticMarkup(<Figure id={3} />);
    expect(bisector).toContain('d="M200 266h14v14"');
  });
});
