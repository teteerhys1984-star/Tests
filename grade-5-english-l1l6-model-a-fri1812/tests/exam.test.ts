import { describe, expect, it } from "vitest";
import { ALL_SUBS, QUESTIONS, TOTAL_MARKS } from "../src/data/exam";
import { EXAM_ID } from "../src/config";
import { gradeAll } from "../src/lib/grading";
import { lessonOverlap, lessonTotals } from "../src/lib/lessons";
import { createPayload, PENDING_PREFIX } from "../src/lib/submission";

describe("Grade 5 English Model A source and scoring",()=>{
 it("isolates the exam, counts all source subparts once and has no hint fields",()=>{
  expect(EXAM_ID).toBe("grade-5-english-l1l6-model-a-fri1812");
  expect(QUESTIONS).toHaveLength(15); expect(ALL_SUBS).toHaveLength(45); expect(TOTAL_MARKS).toBe(45);
  expect(new Set(ALL_SUBS.map(s=>s.id)).size).toBe(45);
  expect(JSON.stringify(ALL_SUBS).toLowerCase()).not.toContain('"hint"');
  expect(PENDING_PREFIX).toBe(`pending:${EXAM_ID}:`);
 });
 it("grades full credit, normalizes case/punctuation and maps lesson totals without overlap",()=>{
  const answers=Object.fromEntries(ALL_SUBS.map(s=>[s.id,s.kind==="order"?s.answer.toLowerCase().replace(/[.]/g,"").split(" ").map(word=>s.tokens!.findIndex((t,i)=>t.toLowerCase()===word && !s.answer.toLowerCase().replace(/[.]/g,"").split(" ").slice(0,s.answer.toLowerCase().replace(/[.]/g,"").split(" ").indexOf(word)).includes(t.toLowerCase()))).join(","):s.answer]));
  answers.q1a="LIBRARY";
  const result=gradeAll(answers);
  expect(result.score).toBe(45);
  expect(lessonOverlap()).toBe(0);
  expect(lessonTotals(result).reduce((n,x)=>n+x.max,0)).toBe(45);
  expect(lessonTotals(result).reduce((n,x)=>n+x.awarded,0)).toBe(45);
 });
 it("emits the required Sheets fields and stable detail/lesson structure",()=>{
  const payload=createPayload({attemptId:"test-id",studentName:"Test Student",startAt:"2026-12-18T10:00:00Z",submitAt:"2026-12-18T10:01:00Z",answers:{}});
  expect(Object.keys(payload)).toEqual(expect.arrayContaining(["token","attemptId","examId","examTitle","studentName","startAt","submitAt","elapsedSec","summary","lessons","details","reportText"]));
  expect(payload.elapsedSec).toBe(60); expect(payload.details).toHaveLength(45); expect(payload.lessons).toHaveLength(6);
  expect(payload.summary).toHaveProperty("unansweredSubparts",45);
 });
});
