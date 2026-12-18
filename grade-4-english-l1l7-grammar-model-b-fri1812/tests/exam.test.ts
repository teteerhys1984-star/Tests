import { describe, expect, it, vi } from 'vitest';
import { EXAM_QUESTIONS, TOTAL_MARKS, markBranch } from '../src/examData';
import { EXAM_ID, PREFIX, makePayload, send } from '../src/submission';
const all = EXAM_QUESTIONS.flatMap(q => q.branches);
const answers = Object.fromEntries(all.map(b => [b.id,b.correct]));
const payload = () => makePayload('Test Student',answers,'test-attempt','2026-12-18T00:00:00Z','2026-12-18T00:01:00Z','test report');
function storage(): Storage { const map=new Map<string,string>(); return {get length(){return map.size},clear(){map.clear()},getItem(k){return map.get(k) ?? null},key(i){return [...map.keys()][i] ?? null},removeItem(k){map.delete(k)},setItem(k,v){map.set(k,v)}}; }
describe('exam integrity and grading',()=>{
 it('preserves 20 questions, 60 uniquely identified branches and 60 marks',()=>{expect(EXAM_QUESTIONS).toHaveLength(20);expect(all).toHaveLength(60);expect(new Set(all.map(b=>b.id)).size).toBe(60);expect(TOTAL_MARKS).toBe(60);for(const b of all){expect(markBranch(b,b.correct).score).toBe(1);if(b.kind==='choice')expect(b.options).toContain(b.correct)}});
 it('marks blank, incorrect, typo and accepted equivalents',()=>{expect(markBranch(all[0],'').isEmpty).toBe(true);expect(markBranch(all[0],'frend').score).toBe(.5);expect(markBranch(all[1],'tree').score).toBe(0);expect(markBranch(all.find(b=>b.id==='10c')!,'SPECTACLES').score).toBe(1);expect(markBranch(all.find(b=>b.id==='13b')!,'The cat feeds Lina').score).toBe(1)});
 it('builds a consistent, non-overlapping payload',()=>{const p=payload();expect(p.summary.total).toBe(60);expect(p.summary.max).toBe(60);expect(p.summary.fullQuestions).toBe(20);expect(p.lessons.reduce((n,l)=>n+l.max,0)).toBe(60);expect(p.details).toHaveLength(60);expect(p.examId).toBe(EXAM_ID)});
 it('retries failures on the same id and isolates pending data',async()=>{const store=storage(), waits:number[]=[];store.setItem('pending:another:1','keep');const fetchImpl=vi.fn(async()=>{throw new Error('offline')}) as unknown as typeof fetch;expect(await send(payload(),{storage:store,fetchImpl,sleep:async n=>{waits.push(n)}})).toBe(false);expect(fetchImpl).toHaveBeenCalledTimes(3);expect(waits).toEqual([2000,5000]);expect(store.getItem(PREFIX+'test-attempt')).toBeTruthy();expect(store.getItem('pending:another:1')).toBe('keep');});
 it('clears only confirmed server acceptance (mock fetch)',async()=>{const store=storage();const fetchImpl=vi.fn(async()=>new Response('{"ok":true}')) as unknown as typeof fetch;expect(await send(payload(),{storage:store,fetchImpl})).toBe(true);expect(store.getItem(PREFIX+'test-attempt')).toBeNull();expect((vi.mocked(fetchImpl).mock.calls[0][1]?.headers as Record<string,string>)['Content-Type']).toBe('text/plain;charset=utf-8')});
});
