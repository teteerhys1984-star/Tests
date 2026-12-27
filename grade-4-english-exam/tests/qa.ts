/* Exam-specific grading, answer-key, and structure checks for Grade 4 English-EXAM.
   Run via: npx esbuild tests/qa.ts --bundle --platform=node --format=esm --outfile=.tmp-test/qa.mjs && node .tmp-test/qa.mjs
*/
import {
  EXAM_QUESTIONS,
  READING_PASSAGE,
  TOTAL_MARKS,
  TOTAL_QUESTIONS,
  TOTAL_SUBPARTS,
  allSubparts,
  type Subpart,
} from "../src/examData";
import { scoreExam, scoreSubpart } from "../src/utils/marking";
import { buildTxtReport } from "../src/utils/report";
import type { AnswerState } from "../src/utils/storage";

let fails = 0;
const ok = (c: boolean, m: string) => {
  if (!c) {
    fails++;
    console.log("FAIL:", m);
  } else {
    console.log("ok  :", m);
  }
};

/* -------------------------------------------------------------- structure */
ok(EXAM_QUESTIONS.length === 7, `7 questions (got ${EXAM_QUESTIONS.length})`);
ok(
  EXAM_QUESTIONS.every((q) => q.subparts.length === 2),
  "2 subparts (A + B) per question"
);
ok(TOTAL_QUESTIONS === 7, "TOTAL_QUESTIONS = 7");
ok(TOTAL_SUBPARTS === 14, "TOTAL_SUBPARTS = 14");
ok(allSubparts().length === 14, "allSubparts() = 14");
ok(TOTAL_MARKS === 100, `TOTAL_MARKS = 100 (got ${TOTAL_MARKS})`);

const marksSum = allSubparts().reduce((t, s) => t + s.marks, 0);
ok(marksSum === 100, `subpart marks sum to 100 (got ${marksSum})`);

// each subpart's item max total must equal its declared marks
let itemMaxOk = true;
for (const s of allSubparts()) {
  const itemMax = scoreSubpart(s, {}).items.reduce((t, i) => t + i.max, 0);
  if (itemMax !== s.marks) itemMaxOk = false;
}
ok(itemMaxOk, "each subpart item max total equals declared marks");

// exactly one reading passage (Question 5)
ok(EXAM_QUESTIONS.filter((q) => q.id === 5).length === 1, "exactly one reading question (Q5)");
ok(/Jenny/.test(READING_PASSAGE), "reading passage present (Jenny's town)");

/* ------------------------------------------------------- perfect scoring */
// Answers are stored keyed by item id (one entry per item), matching the app.
function perfect(s: Subpart): Record<string, unknown> {
  switch (s.kind) {
    case "choose-form":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "wordbank":
      return Object.fromEntries(s.sentences.map((i) => [i.id, i.answer]));
    case "map-mcq":
    case "mini-mcq":
    case "reading-mcq":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "truefalse":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "matching":
      return Object.fromEntries(s.pairs.map((i) => [i.id, i.answer]));
    case "ordering":
      return Object.fromEntries(s.items.map((i) => [i.id, i.correct]));
    case "fill":
      return Object.fromEntries(s.items.map((i) => [i.id, i.answer]));
    case "fill-double":
      return Object.fromEntries(
        s.items.map((i) => [i.id, { be: i.answerBe, verb: i.answerVerb }])
      );
  }
}

const all: AnswerState = {};
for (const s of allSubparts()) all[s.id] = perfect(s);

const rFull = scoreExam(all);
ok(rFull.total === 100, `perfect answers = 100 (got ${rFull.total})`);
ok(rFull.correct === 14, `perfect = 14 correct subparts (got ${rFull.correct})`);
ok(rFull.percentage === 100, `perfect percentage = 100 (got ${rFull.percentage})`);

const rEmpty = scoreExam({});
ok(rEmpty.total === 0, "empty answers = 0");
ok(rEmpty.unanswered === 14, `empty = 14 unanswered (got ${rEmpty.unanswered})`);

/* -------------------------------------------------- partial credit checks */
const sub = (id: string) => allSubparts().find((s) => s.id === id)!;
const earned = (id: string, a: Record<string, unknown>) =>
  scoreSubpart(sub(id), a).score;

// 4B fill-double: 1 mark for correct be, 1 for correct -ing verb
ok(
  earned("4B", {
    "4B-1": { be: "are", verb: "sit" },
    "4B-2": { be: "am", verb: "send" },
    "4B-3": { be: "is", verb: "take" },
  }) === 3,
  "4B partial: 1 mark per item (be only) = 3"
);
ok(
  earned("4B", {
    "4B-1": { be: "are", verb: "sitting" },
    "4B-2": { be: "am", verb: "sending" },
    "4B-3": { be: "is", verb: "taking" },
  }) === 6,
  "4B full = 6"
);

// ordering: perfect 2, first-word-correct-but-not-perfect 1, wrong 0
ok(
  earned("2B", {
    "2B-1": ["Go", "straight", "on."],
    "2B-2": ["Turn", "left."],
    "2B-3": ["Go", "past", "the", "park."],
    "2B-4": ["It's", "on", "the", "right."],
  }) === 8,
  "2B full = 8"
);
ok(
  earned("2B", {
    "2B-1": ["Go", "on", "straight."],
    "2B-2": ["Turn", "left."],
    "2B-3": ["Go", "past", "the", "park."],
    "2B-4": ["It's", "on", "the", "right."],
  }) === 7,
  "2B one swap = 7 (1 + 2 + 2 + 2)"
);
ok(
  earned("2B", {
    "2B-1": ["on", "Go", "straight."],
    "2B-2": ["Turn", "left."],
    "2B-3": ["Go", "past", "the", "park."],
    "2B-4": ["It's", "on", "the", "right."],
  }) === 6,
  "2B wrong first word = 6 (0+2+2+2)"
);

// wordbank: exact word (case/spaces ignored), extra word unused
ok(earned("1B", { "1B-1": "reading", "1B-2": "camera", "1B-3": "piano" }) === 6, "1B full = 6");
ok(
  earned("1B", { "1B-1": "Reading", "1B-2": "CAMERA", "1B-3": "piano" }) === 6,
  "1B case-insensitive = 6"
);
ok(earned("1B", { "1B-1": "read", "1B-2": "camera", "1B-3": "piano" }) === 4, "1B one wrong = 4");

// choose-form: correct letter only
ok(earned("1A", { "1A-1": "A", "1A-2": "B", "1A-3": "B", "1A-4": "B" }) === 8, "1A full = 8");
ok(earned("1A", { "1A-1": "B", "1A-2": "B", "1A-3": "B", "1A-4": "B" }) === 6, "1A one wrong = 6");

// matching: exact right text
ok(
  earned("3A", { "3A-1": "English", "3A-2": "music", "3A-3": "art", "3A-4": "geography" }) === 8,
  "3A full = 8"
);
ok(
  earned("7A", {
    "7A-1": "… to borrow books.",
    "7A-2": "… to buy some bread.",
    "7A-3": "… to see old things.",
    "7A-4": "… to walk and relax.",
  }) === 8,
  "7A full = 8"
);

// reading MCQ (5A) — answers must match the passage
ok(
  earned("5A", { "5A-1": "B", "5A-2": "C", "5A-3": "D", "5A-4": "C" }) === 8,
  "5A full = 8 (B/C/D/C)"
);
ok(
  earned("5A", { "5A-1": "A", "5A-2": "B", "5A-3": "C", "5A-4": "D" }) === 0,
  "5A all wrong = 0"
);

// true/false (5B)
ok(
  earned("5B", { "5B-1": true, "5B-2": false, "5B-3": true, "5B-4": false }) === 8,
  "5B full = 8 (T/F/T/F)"
);
ok(
  earned("5B", { "5B-1": false, "5B-2": true, "5B-3": false, "5B-4": true }) === 0,
  "5B all wrong = 0"
);

// map MCQ (2A)
ok(earned("2A", { "2A-1": "B", "2A-2": "C", "2A-3": "D" }) === 6, "2A full = 6 (B/C/D)");
// mini MCQ (7B)
ok(earned("7B", { "7B-1": "A", "7B-2": "B", "7B-3": "C" }) === 6, "7B full = 6 (A/B/C)");
// fill (4A -ing)
ok(
  earned("4A", { "4A-1": "surfing", "4A-2": "cooking", "4A-3": "writing", "4A-4": "chatting" }) === 8,
  "4A full = 8"
);
ok(
  earned("4A", { "4A-1": "surf", "4A-2": "cooking", "4A-3": "writing", "4A-4": "chatting" }) === 6,
  "4A one wrong = 6"
);

/* ----------------------------------------- reading comprehension alignment */
ok(
  /south of Britain/.test(READING_PASSAGE) && /walking around the city every morning/.test(READING_PASSAGE),
  "passage supports 5A-1 (south) and 5A-2 (walking)"
);
ok(
  /between the museum and the post office/.test(READING_PASSAGE),
  "passage supports 5A-4 (cinema between museum and post office)"
);
ok(
  /crowded in the evening/.test(READING_PASSAGE),
  "passage supports 5B-2 (crowded in the evening, so 'morning' is False)"
);
ok(
  /the library is behind the park/.test(READING_PASSAGE),
  "passage supports 5B-3 (library behind the park)"
);

/* ------------------------------------------------------- no hint fields */
let noHints = true;
for (const s of allSubparts()) {
  const items: any[] =
    s.kind === "wordbank"
      ? (s as any).sentences
      : s.kind === "matching"
        ? (s as any).pairs
        : (s as any).items ?? [];
  for (const it of items) {
    if (it && "hint" in it) noHints = false;
  }
}
ok(noHints, "no question hint fields remain in the data");

/* ------------------------------------------------------------- report */
const rep = buildTxtReport("Lina", rFull);
ok(rep.includes("Student Name: Lina"), "report contains student name");
ok(rep.includes("Final Score: 100 / 100"), "report contains final score");
ok(!/\bhint\b/i.test(rep), "report contains no hint wording");

console.log(fails ? `${fails} FAILURES` : "ALL PASSED");
