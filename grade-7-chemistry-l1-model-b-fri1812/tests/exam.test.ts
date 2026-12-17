import { describe, it, expect, vi } from 'vitest';
import katex from 'katex';
import { exam, allBranches, totalMarks, validateExam } from '../src/data/exam';
import { gradeExam } from '../src/lib/exam-engine';
import { buildPayload, sendWithRetry, retryPending, pendingKey } from '../src/lib/submit';

describe('exam', () => {
  it('validates structure, grading and partial marks', () => {
    expect(validateExam().errors).toEqual([]);
    expect(exam).toHaveLength(12); expect(allBranches).toHaveLength(36); expect(totalMarks).toBe(100);
    const full = Object.fromEntries(allBranches.map(b => [b.id,b.correct]));
    expect(gradeExam('Test',full).score).toBe(totalMarks);
    expect(gradeExam('Test',{}).unansweredCount).toBe(36);
    const b=exam[0].branches[0]; const partial=gradeExam('Test',{[b.id]:b.correct});
    expect(partial.score).toBe(b.marks); expect(partial.questionScores[exam[0].id]).toBe(b.marks);
    expect(gradeExam('Test',{[b.id]:b.correct === 'A' ? 'B' : 'A'}).score).toBe(0);
  });
  it('renders all source maths', () => {
    for (const b of allBranches) {
      const strings=[b.prompt,b.explanation,...b.options.flatMap(o=>[o.text,o.why]),...(b.figure?.kind==='table' ? [...b.figure.columns,...b.figure.rows.flat()] : [])];
      for(const str of strings) for (const m of str.matchAll(/\[\[([\s\S]*?)\]\]/g)) expect(() => katex.renderToString(m[1],{throwOnError:true,strict:'ignore'}), `${b.id}: ${m[1]}`).not.toThrow();
    }
  });
  it('sends reference payload, retries, persists and recovers using mock fetch', async () => {
    const a={...gradeExam('Test', {[allBranches[0].id]:allBranches[0].correct},'mock-id'),startAt:'2026-12-17T10:00:00Z',submitAt:'2026-12-17T10:01:00Z'};
    const p=buildPayload(a); expect(Object.keys(p)).toEqual(['token','attemptId','examId','examTitle','studentName','startAt','submitAt','elapsedSec','summary','lessons','details','reportText']);
    expect(p.details).toHaveLength(36); expect(p.summary.partialQuestions).toBe(1); expect(p.elapsedSec).toBe(60);
    const map=new Map<string,string>(); const storage={get length(){return map.size},key:(i:number)=>[...map.keys()][i]??null,getItem:(k:string)=>map.get(k)??null,setItem:(k:string,v:string)=>{map.set(k,v)},removeItem:(k:string)=>{map.delete(k)}};
    const fetchImpl=vi.fn(async (_url:string, _init:RequestInit)=>({text:async()=>'{"ok":false}'})); const sleep=vi.fn(async (_ms:number)=>{});
    expect(await sendWithRetry(p,{storage,fetchImpl,sleep})).toBe(false); expect(fetchImpl).toHaveBeenCalledTimes(3); expect(sleep.mock.calls.map(c=>c[0])).toEqual([2000,5000]);
    expect(fetchImpl.mock.calls[0][1].headers).toEqual({'Content-Type':'text/plain;charset=utf-8'}); expect(map.has(pendingKey('mock-id'))).toBe(true);
    const success=vi.fn(async (_url:string,_init:RequestInit)=>({text:async()=>'{"ok":true}'})); expect(await retryPending({storage,fetchImpl:success,sleep})).toBe(1); expect(JSON.parse(success.mock.calls[0][1].body as string).attemptId).toBe('mock-id'); expect(map.size).toBe(0);
  });
});
