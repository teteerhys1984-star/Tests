import { describe, expect, it } from "vitest";
import { EXAM_ID, EXAM_TITLE, ADDED_AT } from "../src/config";
import { QUESTIONS, ALL_BRANCHES, CONTENT_AUDIT } from "../src/exam";
import { gradeExam, buildReferenceAnswers, GRADING_SELF_AUDIT } from "../src/exam/grading";
describe("Model B source conversion",()=>{
 it("uses requested identity/date",()=>{expect(EXAM_ID).toBe("grade-7-physics-u1l1-4-model-b-fri1812");expect(EXAM_TITLE).toBe("Grade 7 Physics-U1L1-4-Model-B-FRI1812");expect(ADDED_AT).toBe("17-12-2026")});
 it("preserves all ten ordered questions, thirty branches, marks and lesson distribution",()=>{expect(QUESTIONS.map(q=>q.number)).toEqual([1,2,3,4,5,6,7,8,9,10]);expect(ALL_BRANCHES).toHaveLength(30);expect(ALL_BRANCHES.reduce((s,b)=>s+b.marks,0)).toBe(100);expect([1,2,3,4].map(n=>QUESTIONS.filter(q=>q.lesson===n).length)).toEqual([3,3,2,2]);expect(QUESTIONS.every(q=>q.branches.length===3)).toBe(true)});
 it("passes embedded content arithmetic and reference grading audits",()=>{expect(CONTENT_AUDIT.ok).toBe(true);expect(gradeExam(buildReferenceAnswers()).score).toBe(100);expect(GRADING_SELF_AUDIT.every(x=>x.ok)).toBe(true)});
});
