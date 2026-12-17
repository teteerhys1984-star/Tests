import { describe, expect, it } from "vitest";
import { QUESTIONS, TITLE, TOTAL_MARKS, TOTAL_PARTS } from "../src/data";
import { LESSONS, UNIT_TITLES } from "../src/data/registry";
import { EXAM_ID, EXAM_TITLE, ADDED_AT, TEACHER_PASSWORD } from "../src/config";
import { STORAGE_KEYS } from "../src/lib/store";
import { gradeAll } from "../src/lib/grading";
import { completeAnswers } from "./fixtures";

const allParts = QUESTIONS.flatMap((q) => q.parts);

describe("content integrity (source snapshot)", () => {
  it("has 15 questions, 3 parts each, 45 parts, total marks 100", () => {
    expect(QUESTIONS).toHaveLength(15);
    for (const q of QUESTIONS) expect(q.parts).toHaveLength(3);
    expect(TOTAL_PARTS).toBe(45);
    expect(allParts).toHaveLength(45);
    expect(TOTAL_MARKS).toBe(100);
  });

  it("keeps the intentionally mixed display order from the source", () => {
    expect(QUESTIONS.map((q) => q.id)).toEqual([
      "u3a", "u1b", "u5a", "u2a", "u4a", "u1c", "u3b", "u2b", "u5b",
      "u3c", "u1d", "u4b", "u2c", "u3d", "u1a",
    ]);
    const dist: Record<number, number> = {};
    QUESTIONS.forEach((q) => (dist[q.unit] = (dist[q.unit] ?? 0) + 1));
    expect(dist).toEqual({ 1: 4, 2: 3, 3: 4, 4: 2, 5: 2 });
  });

  it("every part: positive marks, prompt, source lesson 1..18, and a solution key", () => {
    const lessonsUsed = new Set<number>();
    for (const p of allParts) {
      expect(p.marks).toBeGreaterThan(0);
      expect(p.prompt.trim()).not.toBe("");
      expect(p.src.lesson).toBeGreaterThanOrEqual(1);
      expect(p.src.lesson).toBeLessThanOrEqual(18);
      expect(p.src.skill.trim()).not.toBe("");
      expect(p.key.solution.length).toBeGreaterThan(0);
      lessonsUsed.add(p.src.lesson);
    }
    // كل دروس الوحدات 1–5 مغطاة
    expect([...lessonsUsed].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);
  });

  it("rubric marks sum to the part marks for math and figure parts", () => {
    for (const p of allParts) {
      if (p.kind === "math" || p.kind === "figure") {
        const sum = p.rubric.reduce((s, c) => s + c.marks, 0);
        expect(Math.abs(sum - p.marks)).toBeLessThan(1e-9);
      }
      if (p.kind === "choice") {
        expect(p.options.length).toBeGreaterThanOrEqual(3);
        expect(p.options.some((o) => o.id === p.correct)).toBe(true);
        expect(p.why.trim()).not.toBe("");
      }
    }
  });

  it("question mark totals and exam sum are consistent", () => {
    const perQuestion = QUESTIONS.map((q) => q.parts.reduce((s, p) => s + p.marks, 0));
    expect(perQuestion.reduce((s, x) => s + x, 0)).toBe(100);
    expect(perQuestion.every((m) => m > 0)).toBe(true);
  });

  it("the answer key (demo answers) grades to a perfect 100", () => {
    const tot = gradeAll(QUESTIONS, completeAnswers());
    expect(tot.total).toBe(100);
    expect(tot.correct).toBe(45);
    expect(tot.partial).toBe(0);
    expect(tot.wrong).toBe(0);
    expect(tot.blank).toBe(0);
  });

  it("no hints or solutions leak into student-facing question content", () => {
    // الحقول التي يراها الطالب قبل الإجابة: intro وprompt وlines وoptions وlabels
    for (const q of QUESTIONS) {
      expect(/hint|تلميح/i.test(q.intro)).toBe(false);
      for (const p of q.parts) {
        expect(/hint|تلميح/i.test(p.prompt)).toBe(false);
        if (p.kind === "blanks") {
          for (const ln of p.lines) expect(/hint|تلميح/i.test(ln)).toBe(false);
          for (const b of Object.values(p.blanks)) expect(/hint|تلميح/i.test(b.show)).toBe(false);
        }
        if (p.kind === "choice") for (const o of p.options) expect(/hint|تلميح/i.test(o.label ?? "")).toBe(false);
        // مفاتيح الحل والتفسيرات لا تظهر إلا بعد التسليم (PartReview/KeyBox بعد التسليم وحده)
        if (p.kind === "blanks" || p.kind === "choice") {
          expect(JSON.stringify(p)).not.toContain('"hint"');
        }
      }
    }
    // أي hint موجود يجب أن يكون داخل rubric معايير التصحيح فقط (يُعرض بعد التسليم وحده)
    for (const p of allParts) {
      if (p.kind === "math" || p.kind === "figure") {
        const withoutRubric = JSON.stringify({ ...p, rubric: undefined });
        expect(withoutRubric).not.toContain('"hint"');
        for (const c of p.rubric) {
          if (c.hint) expect(c.hint.trim()).not.toBe("");
        }
      }
    }
  });

  it("math expressions use $…$ delimiters so Rich can isolate them LTR", () => {
    const check = (s: string, where: string) => {
      const dollars = (s.match(/\$/g) ?? []).length;
      expect(dollars % 2, `unbalanced $ in ${where}`).toBe(0);
    };
    for (const q of QUESTIONS) {
      check(q.intro, `${q.id}.intro`);
      for (const p of q.parts) {
        check(p.prompt, `${p.id}.prompt`);
        if (p.kind === "blanks") p.lines.forEach((l, i) => check(l, `${p.id}.line${i}`));
        if (p.kind === "choice") p.options.forEach((o) => o.label && check(o.label, `${p.id}.opt`));
        for (const s of p.key.solution) check(s, `${p.id}.key`);
      }
    }
  });

  it("storage keys are isolated under EXAM_ID", () => {
    for (const v of Object.values(STORAGE_KEYS)) expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
    expect(STORAGE_KEYS.state).toBe(`${EXAM_ID}:state:v1`);
    expect(STORAGE_KEYS.attempts).toBe(`${EXAM_ID}:attempts:v1`);
    expect(STORAGE_KEYS.mute).toBe(`${EXAM_ID}:mute:v1`);
  });

  it("identity, teacher gate, and addedAt are fixed as required", () => {
    expect(EXAM_ID).toBe("grade-7-math-u1-5-model-a-fri1812");
    expect(EXAM_TITLE).toBe("Grade 7 Math-U1-5-Model-A-FRI1812");
    expect(ADDED_AT).toBe("17-12-2026");
    expect(TEACHER_PASSWORD).toBe("somer173");
    expect(/^\d{2}-\d{2}-\d{4}$/.test(ADDED_AT)).toBe(true);
  });

  it("title and lesson registry cover the five units of the source", () => {
    expect(TITLE).toContain("الصف السابع");
    expect(Object.keys(UNIT_TITLES)).toHaveLength(5);
    expect(Object.keys(LESSONS)).toHaveLength(18);
  });
});
