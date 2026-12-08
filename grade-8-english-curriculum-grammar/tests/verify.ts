import assert from 'node:assert/strict';
import { QUESTIONS as SOURCE_QUESTIONS, SEQUENCE as SOURCE_SEQUENCE } from '../../8th-English-Curr&Gram/src/data/exam';
import { QUESTIONS, SEQUENCE, TOTAL_MARKS } from '../src/data/exam';
import { gradeExam, expectedTotal, saveState, loadState, type ExamState } from '../src/lib/core';
import { buildPayload, sendWithRetry, retryPending, pendingKey } from '../src/lib/submit';

// Compare every educational field with the original; placeholders are deliberately removed.
assert.deepEqual(QUESTIONS, JSON.parse(JSON.stringify(SOURCE_QUESTIONS, (key, value) => key === 'placeholder' ? undefined : value)));
assert.deepEqual(SEQUENCE, SOURCE_SEQUENCE);
const ids = QUESTIONS.flatMap(q => q.subparts.map(s => s.id));
assert.equal(QUESTIONS.length, 15); assert.equal(ids.length, 59); assert.equal(new Set(ids).size, ids.length);
assert.equal(new Set(SEQUENCE).size, QUESTIONS.length);
assert.equal(expectedTotal(), TOTAL_MARKS); assert.equal(expectedTotal(), 100);
for (const q of QUESTIONS) { assert.equal(q.marks, q.subparts.reduce((a,s)=>a+s.marks,0)); for (const s of q.subparts) if(s.kind==='mc') assert.ok(typeof s.answer === 'number' && s.options && s.answer >= 0 && s.answer < s.options.length); }
const answers = Object.fromEntries(QUESTIONS.flatMap(q=>q.subparts.map(s=>[s.id,s.answer])));
assert.equal(gradeExam(answers).total, expectedTotal()); assert.equal(gradeExam({}).total,0);
const map = new Map<string,string>();
const storage = {get length(){return map.size}, key(i:number){return [...map.keys()][i] ?? null},getItem(k:string){return map.get(k) ?? null},setItem(k:string,v:string){map.set(k,v)},removeItem(k:string){map.delete(k)}};
Object.assign(globalThis, {localStorage: storage});
const state: ExamState = {name:'Test Student',answers,index:3,submitted:false,startAt:'2026-12-08T00:00:00.000Z'};
saveState(state); assert.deepEqual(loadState(),state);
const payload = buildPayload('test-attempt',state); assert.equal(payload.details.length,59); assert.equal(payload.summary.total,100);
const calls: string[] = [];
const opts = {storage, sleep: async()=>{}, fetchImpl: async (_url:string, init:RequestInit) => {calls.push(String(init.body)); throw Error('offline')}};
assert.equal(await sendWithRetry(payload,opts),false); assert.equal(calls.length,3); assert.ok(calls.every(x=>JSON.parse(x).attemptId==='test-attempt')); assert.ok(map.has(pendingKey('test-attempt')));
let resent = ''; assert.equal(await retryPending({storage, sleep: async()=>{},fetchImpl: async(_url,init)=>{resent=String(init.body); return {text:async()=>'{"ok":true}'}}}),1); assert.equal(JSON.parse(resent).attemptId,'test-attempt'); assert.ok(!map.has(pendingKey('test-attempt')));
console.log('OK: 15 questions, 59 subparts, 100 marks, grading, storage and mock retry');
