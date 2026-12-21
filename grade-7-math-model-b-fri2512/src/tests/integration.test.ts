import { describe, expect, it, vi } from 'vitest';
import { fresh, qs, totals } from '../exam';
import { grade, report } from '../grade';
import { EXAM_ID, STORAGE_KEYS } from '../config';
import { buildPayload, sendSubmission, retryPending, pendingKey, ATTEMPT_TIMEOUT_MS } from '../lib/submit';
import { buildReportText, summarize } from '../lib/report';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { T } from '../Tools';
import './original-check';
describe('content and grading', () => {
 it('keeps 10 questions, 32 branches and 100 marks',()=>{expect(totals).toEqual([12,8,5,7,7,9,10,14,12,16]);expect(qs).toHaveLength(32);});
 it('counts partial credit without exceeding branch maximum',()=>{let a=fresh(); a.answers[13]={steps:'11²=121'}; let r=grade(13,a.answers[13],a.answers); expect(r.total).toBe(1); expect(r.parts.reduce((s,p)=>s+p.max,0)).toBe(qs[13].m); expect(report(fresh().answers).sum).toBe(0);});
 it('scopes storage keys',()=>{expect(Object.values(STORAGE_KEYS).every(k=>k.includes(EXAM_ID))).toBe(true); expect(EXAM_ID).not.toBe('grade-7-math-model-a-fri2512');});
 it('isolates rendered math left-to-right inside RTL content',()=>{const html=renderToStaticMarkup(createElement(T,{v:'سرعة 80 km/h'}));expect(html).toContain('dir="ltr"');expect(html).toContain('سرعة');});
});
describe('Sheets mock',()=>{
 const make=()=>{const a=fresh(); a.name='Test'; a.meta={attemptId:'same-id',startAt:'2026-12-21T00:00:00.000Z',submitAt:'2026-12-21T00:01:00.000Z',elapsedMs:60000};return buildPayload(a,buildReportText(a));};
 function store(){const m=new Map<string,string>();return {get length(){return m.size},key:(i:number)=>[...m.keys()][i]??null,getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v)},removeItem:(k:string)=>{m.delete(k)}};}
 it('sends contract and status using mock fetch',async()=>{const p=make(), fetchImpl=vi.fn(async()=>({text:async()=>'{"ok":true}'})), storage=store(); expect(await sendSubmission(p,{fetchImpl,storage})).toBe('success');expect(fetchImpl.mock.calls.length).toBe(1);expect(p.details).toHaveLength(32);expect(p.lessons).toHaveLength(10);expect(p.summary).toEqual(summarize(fresh()));expect(p.elapsedSec).toBe(60); expect(ATTEMPT_TIMEOUT_MS).toBe(30000); });
 it('retries at 2s and 5s and persists then resends same ID',async()=>{const p=make(),storage=store(),sleep=vi.fn(async(_ms:number)=>{}), fetchImpl=vi.fn(async()=>{throw new Error('offline')});expect(await sendSubmission(p,{fetchImpl,storage,sleep})).toBe('failed');expect(fetchImpl).toHaveBeenCalledTimes(3);expect(sleep.mock.calls.map(x=>x[0])).toEqual([2000,5000]);expect(JSON.parse(storage.getItem(pendingKey('same-id'))!).attemptId).toBe('same-id');let bodies:string[]=[]; expect(await retryPending({storage,fetchImpl:async(_url,init)=>{bodies.push(String(init.body)); expect((init.headers as Record<string,string>)['Content-Type']).toBe('text/plain;charset=utf-8');return {text:async()=>'{"ok":true}'}}})).toBe(1);expect(JSON.parse(bodies[0]).attemptId).toBe('same-id');expect(storage.length).toBe(0);});
});
