/**
 * ثبات بيانات المصدر: الأسئلة والخيارات والإجابات والشروحات والترتيب والعلامات
 * في التطبيق الجديد مطابقة حرفياً لملف المصدر 8th-Algebra-U1-U2-U3 (fixture مستخرج
 * منه مباشرة)، ولا يوجد أي حقل تلميح (hint) في البيانات أو الواجهات.
 */
import { describe, expect, it } from "vitest";
import ref from "./source-exam-reference.json";
import {
  ALL_ITEMS,
  EXAM_TITLE,
  QUESTIONS,
  TOTAL_ITEMS,
  TOTAL_POINTS,
  TOTAL_QUESTIONS,
  UNITS,
} from "../data/exam";

/** بيانات المصدر كما استُخرجت — تُقارن هيكلياً بلا افتراض أنواع JSON الضيقة. */
const refQuestions = ref.QUESTIONS as unknown as typeof QUESTIONS;
const refUnits = ref.UNITS as unknown as typeof UNITS;

describe("preservation of the uploaded source exam", () => {
  it("TOTAL_QUESTIONS/TOTAL_ITEMS/TOTAL_POINTS match the source (10 / 44 / 100)", () => {
    expect(TOTAL_QUESTIONS).toBe(ref.TOTAL_QUESTIONS);
    expect(TOTAL_ITEMS).toBe(ref.TOTAL_ITEMS);
    expect(TOTAL_POINTS).toBe(ref.TOTAL_POINTS);
    expect([TOTAL_QUESTIONS, TOTAL_ITEMS, TOTAL_POINTS]).toEqual([10, 44, 100]);
  });

  it("QUESTIONS deep-equal the source fixture (order, options, answers, solutions, points)", () => {
    expect(QUESTIONS).toEqual(refQuestions);
  });

  it("ALL_ITEMS keeps the source order and content", () => {
    const flat = QUESTIONS.flatMap((q) => q.subparts.flatMap((s) => s.items));
    expect(flat).toEqual(ALL_ITEMS);
    expect(ALL_ITEMS).toEqual(refQuestions.flatMap((q) => q.subparts.flatMap((s) => s.items)));
  });

  it("UNITS and EXAM_TITLE are preserved", () => {
    expect(UNITS).toEqual(refUnits);
    expect(EXAM_TITLE).toBe(ref.EXAM_TITLE);
  });

  it("every scored item keeps solution + rule (post-answer feedback intact)", () => {
    for (const it of ALL_ITEMS) {
      expect(it.solution && it.solution.length > 0, `solution of ${it.id}`).toBe(true);
      expect(it.rule && it.rule.length > 0, `rule of ${it.id}`).toBe(true);
      expect(it.points).toBeGreaterThan(0);
    }
  });

  it("per-question marks still sum to 10 per question and 100 overall", () => {
    for (const q of QUESTIONS) {
      const sum = q.subparts.reduce(
        (t, sp) => t + sp.items.reduce((u, it) => u + it.points, 0),
        0,
      );
      expect(sum, `question ${q.id}`).toBe(10);
    }
    expect(QUESTIONS.reduce((t) => t + 10, 0)).toBe(TOTAL_POINTS);
  });
});

describe("no hints anywhere", () => {
  const HINT_KEYS = /^(hint|hints|tip|tips|تلميح|تلميحات)$/i;

  it("no item/subpart/question carries a hint-like field", () => {
    for (const q of QUESTIONS) {
      for (const key of Object.keys(q)) expect(HINT_KEYS.test(key), `question ${q.id}.${key}`).toBe(false);
      for (const sp of q.subparts) {
        for (const key of Object.keys(sp)) expect(HINT_KEYS.test(key), `subpart ${sp.id}.${key}`).toBe(false);
        for (const it of sp.items) {
          for (const key of Object.keys(it)) expect(HINT_KEYS.test(key), `item ${it.id}.${key}`).toBe(false);
          for (const o of it.options ?? []) {
            for (const key of Object.keys(o)) expect(HINT_KEYS.test(key), `option ${o.id}.${key}`).toBe(false);
          }
        }
      }
    }
  });

  it("no source fixture object carries a hint-like field either", () => {
    const seen: unknown[] = [ref];
    while (seen.length) {
      const cur = seen.pop() as Record<string, unknown> | string | number | boolean | null;
      if (cur && typeof cur === "object" && !Array.isArray(cur)) {
        for (const [k, v] of Object.entries(cur)) {
          expect(HINT_KEYS.test(k), `key ${k}`).toBe(false);
          seen.push(v);
        }
      } else if (Array.isArray(cur)) {
        seen.push(...(cur as unknown[]));
      }
    }
  });
});
