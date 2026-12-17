import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import katex from "katex";
import { build } from "esbuild";

const readJson = async (path) => JSON.parse(await readFile(path, "utf8"));
const exam = await readJson("src/content/exam.json");
const registry = await readJson("src/content/lesson-registry.json");
const scenes = await readJson("src/content/geometry-scenes.json");
const lessonsById = new Map(registry.lessons.map((lesson) => [lesson.id, lesson]));

assert.equal(exam.questions.length, 15, "Expected exactly 15 main questions");
assert(exam.questions.every((question) => question.parts.length === 3), "Every question must have exactly three branches");
assert.equal(exam.questions.reduce((sum, question) => sum + question.parts.length, 0), 45, "Expected exactly 45 branches");

const questionCounts = new Map();
const branchIds = new Set();
let maximumScore = 0;
for (const question of exam.questions) {
  questionCounts.set(question.unitId, (questionCounts.get(question.unitId) ?? 0) + 1);
  assert(question.sourceLessons.length > 0, `${question.id} has no source lesson`);
  assert(question.context, `${question.id} has no context`);
  for (const lessonId of question.sourceLessons) {
    assert(lessonId >= 1 && lessonId <= 18, `${question.id} references out-of-scope lesson ${lessonId}`);
    const lesson = lessonsById.get(lessonId);
    assert(lesson, `${question.id} references an unregistered lesson ${lessonId}`);
    assert.equal(lesson.unitId, question.unitId, `${question.id} unit does not match lesson ${lessonId}`);
    for (const reference of [lesson.contentRef, lesson.practiceRef, lesson.assessmentRef]) {
      const path = reference.startsWith("lesson-") ? `src/content/${reference}` : `src/content/${reference}`;
      await readFile(path, "utf8");
    }
  }
  for (const part of question.parts) {
    assert(!branchIds.has(part.id), `Duplicate branch id ${part.id}`);
    branchIds.add(part.id);
    assert(part.prompt && part.skill && part.modelAnswer, `${part.id} is missing question metadata`);
    assert(part.solution?.length, `${part.id} has no model steps`);
    assert(part.rubric?.length, `${part.id} has no scoring rubric`);
    const rubricMaximum = part.rubric.reduce((sum, criterion) => sum + criterion.marks, 0);
    assert(Math.abs(rubricMaximum - part.maxScore) < 1e-9, `${part.id} rubric totals ${rubricMaximum}, not ${part.maxScore}`);
    maximumScore += part.maxScore;
    if (part.mode === "proof") {
      assert(part.proofSlots?.length, `${part.id} proof does not use organized blanks`);
      const proofMaximum = part.proofSlots.reduce((sum, slot) => sum + slot.marks, 0);
      assert(Math.abs(proofMaximum - part.maxScore) < 1e-9, `${part.id} proof slots do not total its mark`);
    }
    if (part.mode === "diagram") {
      assert(part.diagram, `${part.id} has no diagram configuration`);
      assert(scenes[part.diagram.scene], `${part.id} references missing scene ${part.diagram.scene}`);
      assert(part.diagram.tools.length > 0, `${part.id} has no drawing tool`);
      assert(part.diagram.expectedElements.length > 0, `${part.id} has no expected drawing relationship`);
      for (const tool of part.diagram.tools) assert(["point", "center", "angle", "height", "line"].includes(tool.id), `${part.id} has unsupported tool ${tool.id}`);
    }
  }
}

assert.deepEqual(Object.fromEntries([...questionCounts].sort()), { 1: 4, 2: 3, 3: 4, 4: 2, 5: 2 });
assert.equal(maximumScore, 100, "The total score must be exactly 100");
assert.equal(branchIds.size, 45);

const examText = JSON.stringify(exam);
for (const excluded of ["وحدات القياس", "مقياس الرسم", "المعدل والحركة المنتظمة"]) {
  assert(!examText.includes(excluded), `Excluded topic found in exam: ${excluded}`);
}
function checkForbiddenKeys(value, location = "exam") {
  if (Array.isArray(value)) return value.forEach((entry, index) => checkForbiddenKeys(entry, `${location}[${index}]`));
  if (!value || typeof value !== "object") return;
  for (const [key, child] of Object.entries(value)) {
    assert(!/^(?:section|class|division|timer|time|elapsed|duration|countdown)$/i.test(key), `Forbidden field ${location}.${key}`);
    checkForbiddenKeys(child, `${location}.${key}`);
  }
}
checkForbiddenKeys(exam);

let formulaCount = 0;
function validateTex(value, location = "exam") {
  if (typeof value === "string") {
    for (const match of value.matchAll(/\\\((.+?)\\\)/g)) {
      formulaCount += 1;
      try {
        katex.renderToString(match[1], { throwOnError: true, strict: "ignore" });
      } catch (error) {
        throw new Error(`Invalid KaTeX at ${location}: ${match[1]} (${error.message})`);
      }
    }
    return;
  }
  if (Array.isArray(value)) return value.forEach((entry, index) => validateTex(entry, `${location}[${index}]`));
  if (value && typeof value === "object") Object.entries(value).forEach(([key, child]) => validateTex(child, `${location}.${key}`));
}
validateTex(exam);
assert(formulaCount > 150, `Expected broad KaTeX coverage, found ${formulaCount} inline formulas`);

const parallelogram = scenes.parallelogram.points;
const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
assert.deepEqual(midpoint(parallelogram.A, parallelogram.C), midpoint(parallelogram.B, parallelogram.D), "Parallelogram diagonals must bisect each other");
const area = scenes.area.points;
const baseVector = [area.B[0] - area.A[0], area.B[1] - area.A[1]];
const heightVector = [area.H[0] - area.D[0], area.H[1] - area.D[1]];
assert.equal(baseVector[0] * heightVector[0] + baseVector[1] * heightVector[1], 0, "The height must be perpendicular to its base");
const rectangle = scenes.rectangle;
assert.deepEqual(rectangle.center, [(rectangle.points.A[0] + rectangle.points.C[0]) / 2, (rectangle.points.A[1] + rectangle.points.C[1]) / 2]);
assert(rectangle.axes.every((axis) => axis.start[axis.kind === "horizontal" ? 1 : 0] === rectangle.center[axis.kind === "horizontal" ? 1 : 0]));
const crossing = scenes.transversal;
assert.equal(crossing.lines[0].start[1], crossing.lines[0].end[1]);
assert.equal(crossing.lines[1].start[1], crossing.lines[1].end[1]);
const radians = Math.atan2(crossing.transversal.end[1] - crossing.transversal.start[1], crossing.transversal.end[0] - crossing.transversal.start[0]);
const acute = Math.atan2(Math.abs(Math.sin(radians)), Math.abs(Math.cos(radians))) * 180 / Math.PI;
assert(Math.abs((180 - acute) - 120) < 1, `Given angle in transversal scene should be 120 degrees, got ${180 - acute}`);
assert.equal(-5 / 6 < -3 / 4 && -3 / 4 < 1 / 2, true);

const output = join(tmpdir(), "math7-exam-grading-check.mjs");
await build({ entryPoints: ["src/lib/grading.ts"], outfile: output, bundle: true, platform: "node", format: "esm", logLevel: "silent" });
const { gradePart, gradeAttempt, normalizeMath } = await import(pathToFileURL(output).href);
const diagrams = {};
const allParts = exam.questions.flatMap((question) => question.parts);
for (const part of allParts) {
  if (part.mode === "math") {
    assert(part.accepted?.length, `${part.id} math branch has no accepted answer`);
    assert.equal(gradePart(part, { final: part.accepted[0] }).earned, part.maxScore, `${part.id} does not accept its first model variant`);
  }
  if (part.mode === "choice") assert.equal(gradePart(part, { choice: part.correctChoice }).earned, part.maxScore, `${part.id} choice key does not grade correctly`);
  if (part.mode === "proof") {
    const proof = Object.fromEntries(part.proofSlots.map((slot) => [slot.id, slot.accepted[0]]));
    assert.equal(gradePart(part, { proof }).earned, part.maxScore, `${part.id} proof model does not receive full credit`);
  }
  if (part.mode === "diagram") {
    const diagram = part.diagram;
    const scene = scenes[diagram.scene];
    const drawing = diagram.expectedElements.map((element) => {
      if (element.kind === "angle") return { kind: "angle", zone: element.zone };
      if (element.kind === "center") return { kind: "center", label: element.label, x: scene.center[0], y: scene.center[1] };
      if (element.kind === "point") return {
        kind: "point",
        label: element.label,
        x: 240 + element.coordinate[0] * 24,
        y: 160 - element.coordinate[1] * 24,
      };
      if (element.kind === "segment") {
        const from = scene.points[element.from]; const to = scene.points[element.to];
        return { kind: "segment", x1: from[0], y1: from[1], x2: to[0], y2: to[1] };
      }
      if (element.kind === "line") {
        const axis = scene.axes.find((entry) => entry.kind === element.axis);
        return { kind: "line", x1: axis.start[0], y1: axis.start[1], x2: axis.end[0], y2: axis.end[1], axis: element.axis };
      }
      return element;
    });
    diagrams[part.id]={drawing};
    assert.equal(gradePart(part, { drawing }).earned, part.maxScore, `${part.id} expected drawing does not receive full credit`);
  }
}

const partialChecks = [
  { id: "q01c", answer: { drawing: [{ kind: "angle", zone: "A:ne" }] }, earned: 1 },
  { id: "q05b", answer: { proof: { parallelAB: "DC" } }, earned: 0.6 },
  { id: "q08b", answer: { drawing: [{ kind: "segment", x1: 130, y1: 90, x2: 200, y2: 210 }] }, earned: 1 },
  { id: "q09a", answer: { drawing: [{ kind: "line", x1: 100, y1: 150, x2: 370, y2: 150 }] }, earned: 1.5 },
  { id: "q10a", answer: { drawing: [{ kind: "point", label: "Q", x: 192, y: 160 }] }, earned: 2 },
];
for (const check of partialChecks) {
  const part = allParts.find((candidate) => candidate.id === check.id);
  assert.equal(gradePart(part, check.answer).earned, check.earned, `${check.id} partial credit is incorrect`);
}

assert.equal(normalizeMath("1\\frac{4}{5}"), "(1)+(4)/(5)");
const fullyCorrect = {};
for (const part of allParts) {
  if (part.mode === "math") fullyCorrect[part.id] = { final: part.accepted[0] };
  if (part.mode === "choice") fullyCorrect[part.id] = { choice: part.correctChoice };
  if (part.mode === "proof") fullyCorrect[part.id] = { proof: Object.fromEntries(part.proofSlots.map((slot) => [slot.id, slot.accepted[0]])) };
}
const result = gradeAttempt(exam.questions, { answers: fullyCorrect });
assert.equal(result.score, maximumScore - allParts.filter(p => p.mode === "diagram").reduce((sum,p) => sum + p.maxScore, 0));
assert.equal(result.correct, 39);
assert.equal(result.unanswered, 6);
assert.equal(gradeAttempt(exam.questions,{answers:{...fullyCorrect,...diagrams}}).score,maximumScore);

console.log(`Exam checks passed: ${exam.questions.length} questions, ${branchIds.size} branches, 100 marks, ${formulaCount} inline KaTeX formulas.`);
console.log("Curriculum, excluded lessons, drawing geometry, answer keys, rubric totals, and partial-credit cases verified.");