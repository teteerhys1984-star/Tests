import { describe, it, expect, vi } from 'vitest';
import { QUESTIONS, TOTAL_MARKS } from '../src/data/exam';
import { KEYS } from '../src/data/keys';
import { gradeBranch, gradeExam, keyMarksSum } from '../src/lib/grade';
import { buildPayload, gradeLabel, pendingKey, resendPending, retryPending, sendWithRetry, ATTEMPT_TIMEOUT_MS } from '../src/lib/submit';
import { EXAM_ID } from '../src/config';

const find = (id: string) => QUESTIONS.flatMap(q => q.branches).find(b => b.id === id)!;
const payload = () => buildPayload({attemptId:'test-attempt',studentName:'طالب تجريبي',startAt:new Date('2026-01-01T00:00:00Z'),submitAt:new Date('2026-01-01T00:01:00Z'),answers:{},reportText:'test'});
function storage() {
  const map = new Map<string,string>();
  return { get length() { return map.size; }, key: (i: number) => [...map.keys()][i] ?? null, getItem: (k: string) => map.get(k) ?? null, setItem: (k: string,v: string) => { map.set(k,v); }, removeItem: (k: string) => {map.delete(k);} };
}
describe('المحتوى والتصحيح', () => {
  it('preserves 10 questions, 30 branches, 100 marks and complete keys', () => {
    expect(QUESTIONS).toHaveLength(10); expect(QUESTIONS.flatMap(q => q.branches)).toHaveLength(30); expect(TOTAL_MARKS).toBe(100);
    for (const q of QUESTIONS) for (const b of q.branches) { expect(KEYS[b.id]?.kind).toBe(b.kind); expect(keyMarksSum(KEYS[b.id],b)).toBe(b.marks); }
    expect(gradeExam({}).total).toBe(0); expect(gradeExam({}).counts.blank).toBe(30);
  });
  it('accepts equivalent units and awards partial marks for wrong sign', () => {
    const b=find('q3b'); expect(gradeBranch(b,KEYS[b.id],{res:{F:{v:'60',u:'N'},d1:{v:'0.45',u:'m'}}}).earned).toBe(3);
    const c=find('q1a'); const good=gradeBranch(c,KEYS[c.id],{res:{q:{v:'-0.0048',u:'μC'}}}); const bad=gradeBranch(c,KEYS[c.id],{res:{q:{v:'0.0048',u:'μC'}}}); expect(good.earned).toBe(1); expect(bad.earned).toBeLessThan(good.earned);
  });
  it('checks independent physics calculations', () => {
    const values: Record<string,Record<string,number>> = { q1a:{q:-3e10*1.6e-19}, q2b:{F:Math.hypot(6,8),L:Math.hypot(6,8)/2},q3a:{F:30+60,d2:30*90/(30+60)},q3b:{F:60,d1:45},q4a:{F2:Math.sqrt(50**2-30**2)},q5a:{F:9e9*4e-6*5e-6/0.3**2},q5b:{F2:9e9*12e-6*5e-6/0.6**2},q6a:{F:50-20,d2:20*30/(50-20)},q6b:{d60:40,d90:60},q7a:{F:Math.hypot(15,8)},q7c:{scale:5,L2:1.6},q8b:{FA:9,FC:1.35,R:10.35},q8c:{R:7.65},q9a:{F1:90,F2:30},q10a:{w:30},q10b:{L:5} };
    for (const [id, fields] of Object.entries(values)) { const key=KEYS[id]; if (key.kind !== 'calc' && key.kind !== 'point') throw new Error(id); for (const [name,num] of Object.entries(fields)) expect(key.results.find(r => r.id===name)?.expected, `${id}/${name}`).toBeCloseTo(num,8); }
  });
  it('grade boundaries', () => { expect([95,85,75,65,50,49.99].map(gradeLabel)).toEqual(['Excellent','Very Good','Good','Acceptable','Weak','Needs Support']); });
  it('allocates the multi-lesson branch without double counting', () => { const p=payload(); expect(p.lessons.map(l=>l.max)).toEqual([39,32,29]); expect(p.lessons.reduce((a,l)=>a+l.max,0)).toBe(p.summary.max); expect(p.details).toHaveLength(30); expect(p.elapsedSec).toBe(60); });
});
describe('Sheets contract using mocks', () => {
  it('retries identical payload, stores failure, then resends same id', async () => {
    const s=storage(), delays:number[]=[]; const fetchImpl=vi.fn(async () => ({text:async ()=>'no'}));
    const p=payload(); expect(await sendWithRetry(p,{storage:s,fetchImpl,sleep:async n=>{delays.push(n);}})).toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(3); expect(delays).toEqual([2000,5000]); expect(ATTEMPT_TIMEOUT_MS).toBe(30000); expect(s.getItem(pendingKey(p.attemptId))).not.toBeNull();
    const init=fetchImpl.mock.calls[0][1] as unknown as {headers:Record<string,string>;body:string};
    expect(init.headers['Content-Type']).toBe('text/plain;charset=utf-8'); expect(JSON.parse(init.body).examId).toBe(EXAM_ID);
    expect(await resendPending(p.attemptId,{storage:s,fetchImpl:async (_u,init) => { expect(JSON.parse(init!.body!).attemptId).toBe(p.attemptId); return {text:async()=>'{"ok":true}'}; }})).toBe(true); expect(s.getItem(pendingKey(p.attemptId))).toBeNull();
  });
  it('automatically retries only this exam pending payloads', async () => { const s=storage(); const p=payload(); s.setItem(pendingKey(p.attemptId),JSON.stringify(p)); s.setItem('pending:other:test','{}'); expect(await retryPending({storage:s,fetchImpl:async()=>({text:async()=>'{"duplicate":true}'})})).toBe(1); expect(s.getItem('pending:other:test')).toBe('{}'); });
});
it('grades a synthetic fully correct attempt at 100/100', () => {
  const lines: Record<string,string[]> = {
    q1a:['q=-n*e','-(3*10^10)*(1.6*10^-19)'], q2b:['F^2=F1^2+F2^2','sqrt(6^2+8^2)'],
    q3a:['F=F1+F2','30+60','30*90/90'], q4a:['F^2=F1^2+F2^2','sqrt(50^2-30^2)'],
    q5a:['F=k*q1*q2/d^2','9*10^9*4*10^-6*5*10^-6/0.3^2'], q5b:['F=k*q1*q2/d^2'],
    q6a:['F=F2-F1','50-20','20*30/30'], q7a:['F^2=F1^2+F2^2','sqrt(15^2+8^2)'],
    q8b:['F=k*q1*q2/d^2','9*10^9*5*10^-6*2*10^-6/0.1^2','9*10^9*3*10^-6*2*10^-6/0.2^2'],
    q9a:['F=F1+F2','120*1.5/2','120*0.5/2'], q10a:['w^2=F1^2+F2^2','sqrt(18^2+24^2)'],
  };
  const answers: import('../src/data/types').AnswerMap = {};
  for (const q of QUESTIONS) for (const b of q.branches) {
    const k=KEYS[b.id];
    if (k.kind==='mcq') answers[b.id]={choice:k.correct};
    if (k.kind==='cloze') answers[b.id]={b:k.correct};
    if (k.kind==='order') answers[b.id]={seq:k.correct};
    if (k.kind==='tf') answers[b.id]={s:Object.fromEntries(Object.entries(k.statements).map(([id,s])=>[id,{t:s.truth?'T':'F', b:s.fix}]))};
    if (k.kind==='calc' || k.kind==='point') answers[b.id]={lines:lines[b.id] ?? [], ...(k.kind==='point'?{pt:k.point}:{}), res:Object.fromEntries(k.results.map(r=>[r.id,{v:String(r.expected),u:r.unit}]))};
  }
  const graded=gradeExam(answers);
  expect(Object.entries(graded.branches).filter(([,g])=>g.status!=='full')).toEqual([]);
  expect(graded.total).toBe(100);
});
