import { describe, expect, it } from "vitest";
import { ALL_BRANCHES, QUESTIONS, TOTAL_MARKS } from "../src/exam/data";
import { EXAM_ID } from "../src/config";
import { STORAGE_KEYS } from "../src/lib/storage";

describe("content integrity (source snapshot)", () => {
  it("has 12 questions, 3 branches each, 36 branches, ids 1..12 in order", () => {
    expect(QUESTIONS.map((q) => q.id)).toEqual([1,2,3,4,5,6,7,8,9,10,11,12]);
    for (const q of QUESTIONS) expect(q.branches).toHaveLength(3);
    expect(ALL_BRANCHES).toHaveLength(36);
    expect(ALL_BRANCHES.map((b) => b.id)).toEqual(QUESTIONS.flatMap((q) => q.branches.map((b) => b.id)));
  });
  it("total marks 100 with distribution 2x16, 3x12, 4x8", () => {
    expect(TOTAL_MARKS).toBe(100);
    const dist: Record<number, number> = {};
    for (const b of ALL_BRANCHES) dist[b.marks] = (dist[b.marks] ?? 0) + 1;
    expect(dist).toEqual({ 2: 16, 3: 12, 4: 8 });
  });
  it("every branch: 4 distinct options, valid key, non-empty explain/why, unique prompt", () => {
    const prompts = new Set<string>();
    for (const b of ALL_BRANCHES) {
      expect(b.options).toHaveLength(4);
      expect(b.correct).toBeGreaterThanOrEqual(0); expect(b.correct).toBeLessThan(4);
      expect(new Set(b.options.map((o) => o.text)).size).toBe(4);
      expect(b.options.every((o) => o.text.trim() && o.why.trim())).toBe(true);
      expect(b.explain.trim()).not.toBe("");
      expect(prompts.has(b.prompt)).toBe(false); prompts.add(b.prompt);
    }
  });
  it("no displayed hints in exam data", () => {
    const blob = JSON.stringify(QUESTIONS);
    expect(/hint/i.test(blob)).toBe(false);
    expect(blob.includes("تلميح")).toBe(false);
  });
  it("storage keys are isolated under EXAM_ID", () => {
    for (const v of Object.values(STORAGE_KEYS)) expect(v.startsWith(`${EXAM_ID}:`)).toBe(true);
    expect(STORAGE_KEYS.session).not.toContain("chem7-u4-l1");
  });
});
