import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as data from "../exam/data";
import {
  EXAM_ADDED_AT,
  EXAM_GRADE,
  EXAM_ID,
  EXAM_SEMESTER,
  EXAM_SUBJECT,
  EXAM_TITLE,
} from "../config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, "../..");
const REPO_ROOT = path.resolve(APP_ROOT, "..");
const SOURCE_DIR = path.join(REPO_ROOT, "3rd-Eng-L1-7");

function hasHintKeys(val: unknown): boolean {
  if (!val || typeof val !== "object") return false;
  if (Array.isArray(val)) return val.some(hasHintKeys);
  for (const [k, v] of Object.entries(val)) {
    if (/hint/i.test(k)) return true;
    if (hasHintKeys(v)) return true;
  }
  return false;
}

describe("source content preservation & platform identity", () => {
  it("matches exact platform identity constants", () => {
    expect(EXAM_ID).toBe("grade-3-english-l1-to-l7");
    expect(EXAM_TITLE).toBe("Grade 3 English L1-7");
    expect(EXAM_GRADE).toBe(3);
    expect(EXAM_SEMESTER).toBe(1);
    expect(EXAM_SUBJECT).toBe("english");
    expect(EXAM_ADDED_AT).toMatch(/^\d{2}-\d{2}-\d{4}$/);
    expect(data.EXAM_META.teacherPassword).toBe("somer173");
  });

  it("preserves src/exam/data.ts verbatim from 3rd-Eng-L1-7", () => {
    const srcData = fs.readFileSync(path.join(SOURCE_DIR, "src/exam/data.ts"), "utf8");
    const appData = fs.readFileSync(path.join(APP_ROOT, "src/exam/data.ts"), "utf8");
    expect(appData).toBe(srcData);
  });

  it("preserves original CSS, stimulus panels, icons, Welcome, and Teacher styling", () => {
    for (const rel of [
      "src/index.css",
      "src/exam/icons.tsx",
      "src/exam/ui.tsx",
      "src/exam/Welcome.tsx",
      "src/exam/Teacher.tsx",
    ]) {
      const srcFile = fs.readFileSync(path.join(SOURCE_DIR, rel), "utf8");
      const appFile = fs.readFileSync(path.join(APP_ROOT, rel), "utf8");
      expect(appFile).toBe(srcFile);
    }
  });

  it("contains zero hint fields anywhere in exam data", () => {
    expect(hasHintKeys(data.QUESTIONS)).toBe(false);
    expect(hasHintKeys(data.EXAM_META)).toBe(false);
    expect(hasHintKeys(data.LESSONS)).toBe(false);
  });

  it("preserves all 10 questions, 56 subparts, 56 marks, 7 lessons, stimuli, and explanations", () => {
    expect(data.QUESTIONS).toHaveLength(10);
    expect(data.TOTAL_MARKS).toBe(56);
    expect(data.TOTAL_SUBS).toBe(56);
    expect(data.QUESTIONS.map((q) => q.subs.length)).toEqual([4, 4, 5, 4, 5, 4, 6, 14, 5, 5]);
    expect(Object.keys(data.LESSONS).map(Number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const q of data.QUESTIONS) {
      expect(q.title.length).toBeGreaterThan(0);
      expect(q.instruction.length).toBeGreaterThan(0);
      for (const s of q.subs) {
        expect(s.mark).toBe(1);
        expect(s.explain.length).toBeGreaterThan(10);
      }
    }
  });

  it("has no duplicated question numbers, labels, or choices in prompts", () => {
    const ids = new Set<string>();
    for (const q of data.QUESTIONS) {
      // Question title must not duplicate 'Q1.' prefix since badge renders q.n
      expect(q.title).not.toMatch(/^Q?\d+[.)]\s/i);
      for (const s of q.subs) {
        expect(ids.has(s.id)).toBe(false);
        ids.add(s.id);
        // Subpart prompt must not start with 'a)' or '1.' since SubPart renders the label
        expect(s.prompt).not.toMatch(/^[a-z]\)\s/i);
        expect(s.prompt).not.toMatch(/^\d+[.)]\s/);
        if (s.options) {
          const texts = s.options.map((o) => o.text);
          expect(new Set(texts).size).toBe(texts.length);
          for (const o of s.options) {
            expect(o.text).not.toMatch(/^[A-D][.)]\s/);
          }
        }
      }
    }
  });
});
