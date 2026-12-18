import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { EXAM_QUESTIONS, MARKS_PER_BRANCH, TOTAL_MARKS } from "../src/data/exam";
import { EXAM_ID, EXAM_TITLE } from "../src/config";
import { analyzeExam, lessonNumbers } from "../src/lib/report";
import { examStorageKey, EXAM_STORAGE_PREFIX, readStoredJSON, removeStored, writeStored } from "../src/lib/storage";
import { isAnswered, scoreBranch } from "../src/utils/examLogic";

const repoFile = (relative: string) => fileURLToPath(new URL(`../../${relative}`, import.meta.url));
const branchList = EXAM_QUESTIONS.flatMap((question) => question.branches);

function correctInput(branch: (typeof branchList)[number]): string | string[] {
  return branch.type === "ordering" ? [...(branch.correctOrder ?? [])] : branch.answer;
}

describe("Grade 8 English Model B source content", () => {
  it("keeps the requested stable identity and exact source count/marks", () => {
    expect(EXAM_ID).toBe("grade-8-english-l1l6-model-b-fri1812");
    expect(EXAM_TITLE).toBe("Grade 8 English-L1L6-Model-B-FRI1812");
    expect(EXAM_QUESTIONS.map((question) => question.n)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(EXAM_QUESTIONS.every((question) => question.branches.length === 3)).toBe(true);
    expect(branchList).toHaveLength(45);
    expect(new Set(branchList.map((branch) => branch.id)).size).toBe(45);
    expect(branchList.every((branch) => branch.marks === MARKS_PER_BRANCH && branch.marks === 2)).toBe(true);
    expect(branchList.reduce((sum, branch) => sum + branch.marks, 0)).toBe(TOTAL_MARKS);
    expect(TOTAL_MARKS).toBe(90);
  });

  it("has an internally consistent correct answer and accepted-answer key for every branch", () => {
    for (const branch of branchList) {
      expect(branch.prompt.trim(), branch.id).not.toBe("");
      expect(branch.answer.trim(), branch.id).not.toBe("");
      expect(branch.explanation.trim(), branch.id).not.toBe("");
      expect(branch.source, branch.id).toMatch(/Lesson [1-6]/);
      expect(lessonNumbers(branch).length, branch.id).toBeGreaterThan(0);
      expect(lessonNumbers(branch).every((lesson) => lesson >= 1 && lesson <= 6), branch.id).toBe(true);
      expect(scoreBranch(branch, correctInput(branch)), branch.id).toMatchObject({ score: branch.marks, status: "correct" });
      for (const accepted of branch.accepted) {
        if (branch.type !== "ordering") {
          expect(scoreBranch(branch, accepted), `${branch.id}: ${accepted}`).toMatchObject({ score: branch.marks, status: "correct" });
        }
      }
      if (branch.options) {
        expect(new Set(branch.options).size, branch.id).toBe(branch.options.length);
        expect(branch.options, branch.id).toContain(branch.answer);
      }
    }
  });

  it("accepts supported equivalents, awards only appropriate partial credit, and marks blanks", () => {
    const hyphenated = branchList.find((branch) => branch.id === "6b")!;
    expect(scoreBranch(hyphenated, "self esteem").status).toBe("correct");
    const typo = branchList.find((branch) => branch.id === "2a")!;
    expect(scoreBranch(typo, "souven ir").score).toBeLessThanOrEqual(typo.marks);
    expect(scoreBranch(typo, "souvenrr").status).toBe("partial");
    const choice = branchList.find((branch) => branch.id === "1a")!;
    expect(scoreBranch(choice, "understand")).toMatchObject({ score: 0, status: "wrong" });
    expect(isAnswered("")).toBe(false);
    expect(scoreBranch(choice, "")).toMatchObject({ score: 0, status: "unanswered" });
    const order = branchList.find((branch) => branch.id === "13a")!;
    expect(scoreBranch(order, order.correctOrder!.slice(0, -1)).status).toBe("partial");
    const passageFill = branchList.find((branch) => branch.id === "8c")!;
    expect(scoreBranch(passageFill, "not magnificent").score).toBeLessThan(passageFill.marks);
  });

  it("keeps partial, wrong, and unanswered summaries aligned with one mark per subpart", () => {
    const answers: Record<string, string | string[]> = Object.fromEntries(branchList.map((branch) => [branch.id, correctInput(branch)]));
    answers["1a"] = "understand";
    answers["2a"] = "souvenrr";
    delete answers["2b"];
    for (const id of ["5a", "5b", "5c"]) delete answers[id];
    const { summary } = analyzeExam(answers);
    expect(summary).toMatchObject({
      total: 79,
      max: 90,
      fullQuestions: 12,
      partialQuestions: 2,
      wrongQuestions: 1,
      correctSubparts: 39,
      partialSubparts: 1,
      wrongSubparts: 1,
      unansweredSubparts: 4,
    });
  });

  it("fixes the prefilled past-perfect blank without accepting a duplicated auxiliary", () => {
    const branch = branchList.find((item) => item.id === "5c")!;
    expect(branch.prompt).toContain("I had already ___ working");
    expect(branch.answer).toBe("finished");
    expect(branch.accepted).toEqual(["finished"]);
    expect(scoreBranch(branch, "finished").status).toBe("correct");
  });

  it("attributes the one shared vocabulary item to both lessons without double-counting the final mark", () => {
    const allCorrect = Object.fromEntries(branchList.map((branch) => [branch.id, correctInput(branch)]));
    const analysis = analyzeExam(allCorrect);
    expect(analysis.summary).toMatchObject({ total: 90, max: 90, fullQuestions: 15, correctSubparts: 45 });
    expect(analysis.details).toHaveLength(45);
    expect(analysis.details.reduce((sum, detail) => sum + detail.marks, 0)).toBe(90);
    expect(analysis.details.reduce((sum, detail) => sum + detail.awarded, 0)).toBe(90);
    expect(analysis.lessons.map((lesson) => lesson.max)).toEqual([22, 18, 12, 20, 14, 6]);
    expect(analysis.lessons.reduce((sum, lesson) => sum + lesson.max, 0)).toBe(92);
    expect(analysis.details.find((detail) => detail.label === "14c")?.lessons).toBe("Lesson 6 + Lesson 4");
    expect(lessonNumbers(branchList.find((branch) => branch.id === "14c")!)).toEqual([6, 4]);
  });

  it("contains no pre-answer Hint control, keeps post-answer explanations, and preserves the original stylesheet", () => {
    const app = readFileSync(repoFile("grade-8-english-l1l6-model-b-fri1812/src/App.tsx"), "utf8");
    const sourceCss = readFileSync(repoFile("8th-English-L1L6-Model-B-FRI1812/src/index.css"), "utf8");
    const appCss = readFileSync(repoFile("grade-8-english-l1l6-model-b-fri1812/src/index.css"), "utf8");
    expect(app).not.toMatch(/>\s*Hints?\s*</i);
    expect(app).not.toMatch(/\bshowHint\b|\bhintButton\b/i);
    expect(branchList.every((branch) => !Object.hasOwn(branch, "hint"))).toBe(true);
    expect(branchList.every((branch) => Boolean(branch.explanation))).toBe(true);
    expect(appCss).toBe(sourceCss);
    expect(app).toContain("{branch.explanation}");
  });

  it("registers only the deployable exam and excludes the source project from publication", () => {
    const script = readFileSync(repoFile("landing/scripts/build-exams.sh"), "utf8");
    const workflow = readFileSync(repoFile(".github/workflows/deploy.yml"), "utf8");
    const registry = JSON.parse(readFileSync(repoFile("landing/exams.json"), "utf8")) as {
      overrides: Record<string, { grade: number; semester: number; subject: string; title: string; addedAt: string }>;
    };
    expect(script).toContain('"8th-English-L1L6-Model-B-FRI1812"');
    expect(workflow).toContain('"8th-English-L1L6-Model-B-FRI1812"');
    expect(registry.overrides[EXAM_ID]).toEqual({
      grade: 8,
      semester: 1,
      subject: "english",
      title: EXAM_TITLE,
      addedAt: "18-12-2026",
    });
    expect(registry.overrides).not.toHaveProperty("8th-English-L1L6-Model-B-FRI1812");
    expect(EXAM_STORAGE_PREFIX).toBe(`${EXAM_ID}:v1:`);
    expect(examStorageKey("answers")).toBe(`${EXAM_ID}:v1:answers`);
  });

  it("reads, writes, and removes only this exam’s namespaced progress", () => {
    const untouched = JSON.stringify({ untouched: true });
    const values = new Map<string, string>([["other-exam:v1:answers", untouched]]);
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
      removeItem: (key: string) => { values.delete(key); },
    };
    vi.stubGlobal("localStorage", storage);
    try {
      writeStored("answers", JSON.stringify({ "1a": "understands" }));
      expect(readStoredJSON("answers", {})).toEqual({ "1a": "understands" });
      expect(values.get("other-exam:v1:answers")).toBe(untouched);
      removeStored("answers");
      expect(values.has(examStorageKey("answers"))).toBe(false);
      expect(values.has("other-exam:v1:answers")).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
