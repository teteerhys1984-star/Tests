import { describe, expect, it } from "vitest";
import type { AnswerMap, NumericPart, OrderPart, Part } from "../types";
import { QUESTIONS, QUESTION_ORDER, TOTAL_MARKS, TOTAL_PARTS, getOrderedQuestions, getPart } from "../data/questions";
import { LESSONS, LESSON_BY_ID, UNITS } from "../data/lessons";
import { FIGURE_META } from "../components/figures";
import { gradeExam, gradePart, normalizeDigits, parseNumeric } from "../lib/math";
import {
  gradeLabel,
  lessonMarkTotals,
  lessonOverlap,
  lessonTotals,
  overlapMarks,
  unitOverlap,
  unitTotals,
} from "../lib/distribution";
import { runVerification } from "../lib/verify";

/** يبني إجابة كاملة الدرجة لكل فرع من مفتاح المصدر نفسه (لا يعيد حساب المفتاح). */
function perfectAnswers(): AnswerMap {
  const answers: AnswerMap = {};
  for (const q of QUESTIONS) {
    for (const p of q.parts) {
      if (p.kind === "mcq") answers[p.id] = { kind: "mcq", value: p.correct };
      else if (p.kind === "numeric") {
        // نستعمل الكسر المقبول إن وُجد لاختبار مسار الكسور أيضًا، وإلا القيمة العددية.
        const fraction = p.accepted?.find((a) => a.includes("/"));
        answers[p.id] = { kind: "numeric", value: fraction ?? String(p.value) };
      } else if (p.kind === "point") answers[p.id] = { kind: "point", x: String(p.x), y: String(p.y) };
      else answers[p.id] = { kind: "order", value: [...p.correctOrder] };
    }
  }
  return answers;
}

describe("بنك الأسئلة: البنية والمحافظة على المصدر", () => {
  it("يحوي 15 سؤالًا و66 فرعًا و100 علامة بالترتيب الأصلي q1..q15", () => {
    expect(QUESTIONS).toHaveLength(15);
    expect(QUESTION_ORDER).toEqual(Array.from({ length: 15 }, (_, i) => `q${i + 1}`));
    expect(QUESTIONS.map((q) => q.id)).toEqual(QUESTION_ORDER);
    expect(TOTAL_PARTS).toBe(66);
    expect(TOTAL_MARKS).toBe(100);
    const allParts = QUESTIONS.flatMap((q) => q.parts);
    expect(allParts).toHaveLength(66);
    expect(new Set(allParts.map((p) => p.id)).size).toBe(66);
    expect(allParts.reduce((s, p) => s + p.marks, 0)).toBe(100);
    expect(getOrderedQuestions(QUESTION_ORDER).map((q) => q.id)).toEqual(QUESTION_ORDER);
    allParts.forEach((p) => expect(getPart(p.id)?.id).toBe(p.id));
  });

  it("يحافظ على عدد الفروع والعلامات والدروس لكل سؤال", () => {
    const expected: Record<string, { parts: number; marks: number; lessons: number[] }> = {
      q1: { parts: 3, marks: 5, lessons: [6] },
      q2: { parts: 5, marks: 7.5, lessons: [5] },
      q3: { parts: 4, marks: 6.5, lessons: [9] },
      q4: { parts: 4, marks: 7, lessons: [2] },
      q5: { parts: 7, marks: 7, lessons: [11] },
      q6: { parts: 4, marks: 6, lessons: [1] },
      q7: { parts: 4, marks: 6, lessons: [14, 16] },
      q8: { parts: 4, marks: 7, lessons: [10] },
      q9: { parts: 4, marks: 7, lessons: [7] },
      q10: { parts: 5, marks: 7.5, lessons: [3] },
      q11: { parts: 5, marks: 7, lessons: [12] },
      q12: { parts: 4, marks: 6, lessons: [15] },
      q13: { parts: 4, marks: 7, lessons: [4] },
      q14: { parts: 4, marks: 6, lessons: [13] },
      q15: { parts: 5, marks: 7.5, lessons: [8] },
    };
    for (const q of QUESTIONS) {
      const e = expected[q.id];
      expect(q.parts.length, q.id).toBe(e.parts);
      expect(q.parts.reduce((s, p) => s + p.marks, 0), q.id).toBeCloseTo(e.marks, 8);
      expect([...new Set(q.parts.map((p) => p.lessonId))], q.id).toEqual(e.lessons);
      q.parts.forEach((p, i) => expect(p.id).toBe(`${q.id}${"abcdefghijklmnopqrstuvwxyz"[i]}`));
    }
  });

  it("أنواع الفروع: 26 اختيار من متعدد، 33 عدديًا، 5 نقاط، 2 ترتيب، و4 قواعد جزئية عددية", () => {
    const kinds: Record<string, number> = {};
    let partialRules = 0;
    for (const p of QUESTIONS.flatMap((q) => q.parts)) {
      kinds[p.kind] = (kinds[p.kind] ?? 0) + 1;
      if (p.kind === "numeric") partialRules += p.partial?.length ?? 0;
    }
    expect(kinds).toEqual({ point: 5, numeric: 33, mcq: 26, order: 2 });
    expect(partialRules).toBe(4);
  });

  it("لا توجد تلميحات قبل الإجابة، وكل فرع يحتفظ بالشرح والتفسير والمفتاح", () => {
    for (const q of QUESTIONS) {
      for (const p of q.parts) {
        const bag = p as unknown as Record<string, unknown>;
        for (const key of Object.keys(bag)) {
          expect(key.toLowerCase()).not.toMatch(/hint|تلميح/);
        }
        expect(p.prompt.trim().length).toBeGreaterThan(0);
        expect(p.answerTex.trim().length).toBeGreaterThan(0);
        expect(p.steps.length).toBeGreaterThan(0);
        expect(p.explanation.trim().length).toBeGreaterThan(0);
        expect(p.marks).toBeGreaterThan(0);
        expect(p.sourcePage).toBeGreaterThan(0);
        expect(LESSON_BY_ID[p.lessonId]).toBeDefined();
      }
    }
  });

  it("كل الرسومات العشرة موجودة ومعرّفاتها صالحة ومربوطة بالأسئلة", () => {
    const ids = new Set(FIGURE_META.map((f) => f.id));
    expect(ids.size).toBe(10);
    const used = new Set<string>();
    for (const q of QUESTIONS) {
      if (q.figure) {
        expect(ids.has(q.figure)).toBe(true);
        used.add(q.figure);
      }
      for (const p of q.parts) {
        if (p.figure) {
          expect(ids.has(p.figure)).toBe(true);
          used.add(p.figure);
        }
      }
    }
    expect(used).toEqual(ids);
  });
});

describe("التوزيع على الوحدات والدروس وعدم الاحتساب المزدوج", () => {
  const blank = gradeExam({});

  it("الوحدات: و1=40، و2=14.5، و3=33.5، و4=12؛ المجموع 100 و66 فرعًا", () => {
    expect(UNITS.map((u) => u.id)).toEqual([1, 2, 3, 4]);
    const units = unitTotals(blank);
    expect(units.map((u) => ({ id: u.id, parts: u.partCount, max: u.max }))).toEqual([
      { id: 1, parts: 25, max: 40 },
      { id: 2, parts: 9, max: 14.5 },
      { id: 3, parts: 24, max: 33.5 },
      { id: 4, parts: 8, max: 12 },
    ]);
    expect(units.reduce((s, u) => s + u.max, 0)).toBeCloseTo(TOTAL_MARKS, 8);
    expect(units.reduce((s, u) => s + u.partCount, 0)).toBe(TOTAL_PARTS);
  });

  it("الدروس 1..16: مجموع العلامات 100 ومجموع الفروع 66 بلا تداخل", () => {
    expect(LESSONS.map((l) => l.id)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    const expectedMax = [6, 7, 7.5, 7, 7.5, 5, 7, 7.5, 6.5, 7, 7, 7, 6, 3, 6, 3];
    const expectedParts = [4, 4, 5, 4, 5, 3, 4, 5, 4, 4, 7, 5, 4, 2, 4, 2];
    const lessons = lessonMarkTotals(blank);
    expect(lessons.map((l) => l.max)).toEqual(expectedMax);
    expect(lessons.map((l) => l.partCount)).toEqual(expectedParts);
    expect(lessons.reduce((s, l) => s + l.max, 0)).toBeCloseTo(100, 8);
    expect(lessons.reduce((s, l) => s + l.partCount, 0)).toBe(66);
    expect(lessonOverlap()).toEqual([]);
    expect(unitOverlap()).toEqual([]);
    expect(overlapMarks()).toBe(0);
    expect(lessonTotals(blank).every((l) => l.awarded === 0)).toBe(true);
  });

  it("q7 يجمع الدرسين 14 و16 داخل الوحدة الرابعة ولا يُحسب فرعه مرتين", () => {
    const q7 = QUESTIONS.find((q) => q.id === "q7")!;
    const lessons = lessonMarkTotals(blank);
    expect(lessons.find((l) => l.id === 14)?.max).toBe(3);
    expect(lessons.find((l) => l.id === 16)?.max).toBe(3);
    expect(unitTotals(blank).find((u) => u.id === 4)?.max).toBe(12);
    expect(q7.parts.reduce((s, p) => s + p.marks, 0)).toBe(6);
    // حتى لو وُسم فرع مستقبلي بدرسين، تبقى maxTotal مساوية لمجموع الفروع مرة واحدة.
    const res = gradeExam(perfectAnswers());
    expect(res.maxTotal).toBe(100);
    expect(unitTotals(res).reduce((s, u) => s + u.awarded, 0)).toBeCloseTo(100, 8);
  });
});

describe("التصحيح: المفتاح الكامل والجزئي وقواعد الإدخال", () => {
  it("الإجابات الصحيحة كلها تعطي 100/100 و66 فرعًا صحيحًا", () => {
    const res = gradeExam(perfectAnswers());
    expect(res.total).toBe(100);
    expect(res.maxTotal).toBe(100);
    expect(res.percentage).toBe(100);
    expect(res.correctCount).toBe(66);
    expect(res.partialCount).toBe(0);
    expect(res.wrongCount).toBe(0);
    expect(res.unansweredCount).toBe(0);
    expect(lessonTotals(res).every((l) => l.awarded === l.max)).toBe(true);
    expect(gradeLabel(res.percentage)).toBe("ممتاز");
  });

  it("كل صيغ accepted في الفروع العددية تمنح العلامة الكاملة", () => {
    let checked = 0;
    for (const p of QUESTIONS.flatMap((q) => q.parts)) {
      if (p.kind !== "numeric") continue;
      for (const accepted of p.accepted ?? []) {
        const r = gradePart(p, { kind: "numeric", value: accepted });
        expect(r.status, `${p.id}: ${accepted}`).toBe("correct");
        expect(r.earned).toBe(p.marks);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(8);
  });

  it("ترك الاختبار فارغًا يعطي 0/100 و66 فرعًا غير مجاب", () => {
    const res = gradeExam({});
    expect(res.total).toBe(0);
    expect(res.maxTotal).toBe(100);
    expect(res.percentage).toBe(0);
    expect(res.unansweredCount).toBe(66);
    expect(gradeLabel(res.percentage)).toBe("يحتاج إلى دعم");
  });

  it("قواعد العلامة الجزئية العددية: q4d وq8c وq10e", () => {
    const num = (id: string) => getPart(id) as NumericPart;
    const q4d = gradePart(num("q4d"), { kind: "numeric", value: "0" });
    expect([q4d.status, q4d.earned, q4d.max]).toEqual(["partial", 0.5, 1]);
    expect(q4d.partialReason).toContain("(-25)+25=0");

    const q8c = gradePart(num("q8c"), { kind: "numeric", value: "30000" });
    expect([q8c.status, q8c.earned, q8c.max]).toEqual(["partial", 1, 2]);

    for (const v of ["100", "-100"]) {
      const q10e = gradePart(num("q10e"), { kind: "numeric", value: v });
      expect([q10e.status, q10e.earned, q10e.max]).toEqual(["partial", 0.5, 1]);
    }
    // قيمة قريبة لكنها ليست خطوة وسيطة لا تمنح جزئية.
    expect(gradePart(num("q10e"), { kind: "numeric", value: "400" }).earned).toBe(0);
    expect(gradePart(num("q8c"), { kind: "numeric", value: "300" }).earned).toBe(0);
  });

  it("النقاط: نصف العلامة لكل إحداثي صحيح (q1a = 2 → 1، q7d = 2 → 1)", () => {
    const q1a = getPart("q1a")!;
    expect(gradePart(q1a, { kind: "point", x: "-3", y: "0" }).earned).toBe(1);
    const half = gradePart(q1a, { kind: "point", x: "0", y: "2" });
    expect([half.status, half.earned]).toEqual(["partial", 1]);
    expect(gradePart(q1a, { kind: "point", x: "2", y: "-3" }).status).toBe("wrong");
    const q12a = getPart("q12a")!;
    expect(gradePart(q12a, { kind: "point", x: "-3", y: "2" }).earned).toBe(0.75);
  });

  it("الترتيب: متناسب مع المواضع الصحيحة ومقرب إلى ربع علامة", () => {
    const q4a = getPart("q4a") as OrderPart;
    expect(q4a.correctOrder).toEqual(["n5", "n1", "z", "p2", "p3"]);
    // موضعان صحيحان من 5: 2 * 2/5 = 0.8 → 0.75
    const r = gradePart(q4a, { kind: "order", value: ["n5", "p3", "n1", "p2", "z"] });
    expect(r.status).toBe("partial");
    expect(r.earned).toBe(0.75);
    const reverse = gradePart(q4a, { kind: "order", value: ["p3", "p2", "z", "n1", "n5"] });
    expect(reverse.earned).toBe(0.5); // الصفر وحده في موضعه: 2/5 = 0.4 → 0.5
    expect(gradePart(q4a, { kind: "order", value: ["p3", "p2", "n1", "z", "n5"] }).earned).toBe(0);
  });

  it("تحليل الأعداد: أرقام عربية وفارسية، فاصلة عشرية عربية، كسور، سالب يونيكود، وحدات وبادئة x=", () => {
    expect(normalizeDigits("١٢٣۴۵")).toBe("12345");
    expect(parseNumeric("٧/٢٠")).toBeCloseTo(0.35, 10);
    expect(parseNumeric("١،٥".replace("،", "٫"))).toBeCloseTo(1.5, 10);
    expect(parseNumeric("35/100")).toBeCloseTo(0.35, 10);
    expect(parseNumeric("-21/126")).toBeCloseTo(-21 / 126, 10);
    expect(parseNumeric("80/120")).toBeCloseTo(80 / 120, 10);
    expect(parseNumeric("1 1/2")).toBeCloseTo(1.5, 10);
    expect(parseNumeric("-1 1/2")).toBeCloseTo(-1.5, 10);
    expect(parseNumeric("-0 1/2")).toBeCloseTo(-0.5, 10);
    expect(parseNumeric("1_1/2")).toBeCloseTo(1.5, 10);
    expect(parseNumeric("−3/4")).toBeCloseTo(-0.75, 10);
    expect(parseNumeric("x = -25")).toBe(-25);
    expect(parseNumeric("24 cm^2")).toBe(24);
    expect(parseNumeric("68°")).toBe(68);
    expect(parseNumeric("1/0")).toBeNull();
    expect(parseNumeric("abc")).toBeNull();
    const q2a = getPart("q2a") as NumericPart;
    expect(gradePart(q2a, { kind: "numeric", value: "١/١٢" }).status).toBe("correct");
    const q13b = getPart("q13b") as NumericPart;
    for (const v of ["7/20", "0.35", "٣٥/١٠٠"]) {
      expect(gradePart(q13b, { kind: "numeric", value: v }).status).toBe("correct");
    }
  });

  it("اختيار من متعدد: يميز الصحيح من الخاطئ بلا علامة سالبة", () => {
    const mcqs = QUESTIONS.flatMap((q) => q.parts).filter((p): p is Part & { kind: "mcq" } => p.kind === "mcq");
    expect(mcqs).toHaveLength(26);
    for (const p of mcqs) {
      expect(p.correct).toBeGreaterThanOrEqual(0);
      expect(p.correct).toBeLessThan(p.options.length);
      for (let i = 0; i < p.options.length; i++) {
        const r = gradePart(p, { kind: "mcq", value: i });
        if (i === p.correct) expect([r.status, r.earned], p.id).toEqual(["correct", p.marks]);
        else expect([r.status, r.earned], p.id).toEqual(["wrong", 0]);
      }
    }
  });

  it("تحقق حسابي مستقل من مفاتيح رقمية ونقطية مختارة", () => {
    const valueOf = (id: string) => (getPart(id) as NumericPart).value;
    expect(valueOf("q2a")).toBeCloseTo(-3 / 4 + 5 / 6, 12);
    expect(valueOf("q2b")).toBeCloseTo((-7 / 9) * (3 / 14), 12);
    expect(valueOf("q2c")).toBeCloseTo(5 / 8 / (-15 / 16), 12);
    expect(valueOf("q2e")).toBeCloseTo(3.6 * 0.5 - 0.3, 12);
    expect(valueOf("q6a")).toBe(8 * 10 ** 7);
    expect(valueOf("q8a")).toBe(8 * 3);
    expect(valueOf("q8b")).toBe(54 / 6);
    expect(valueOf("q8c")).toBe(3);
    expect(valueOf("q9d")).toBe(5 * -3 - 2);
    expect(valueOf("q10a")).toBe(42);
    expect(valueOf("q10e")).toBe(-400);
    expect(valueOf("q15d")).toBe(54 / 6);
    // متوازي الأضلاع في q3: AC^2 = AB^2 + AD^2 - 2·AB·AD·cos(60°) = 49
    expect(valueOf("q3c")).toBeCloseTo(Math.sqrt(5 ** 2 + 8 ** 2 - 2 * 5 * 8 * Math.cos(Math.PI / 3)), 12);
  });

  it("فحوص التحقق المدمجة (بما فيها KaTeX المشدد والتوزيع) تمر كلها", () => {
    const checks = runVerification();
    expect(checks.length).toBe(30);
    const failed = checks.filter((c) => !c.pass);
    expect(failed).toEqual([]);
  });
});
