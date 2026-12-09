import assert from 'node:assert/strict';
import { buildPayload } from '../src/lib/payload';
import { gradeAll } from '../src/lib/grading';
import { sendWithRetry, retryPending, pendingKey } from '../src/lib/submit';

async function main() {
  const map = new Map<string,string>();
  const storage = { get length(){return map.size}, key:(i:number)=>Array.from(map.keys())[i] ?? null, getItem:(k:string)=>map.get(k)??null, setItem:(k:string,v:string)=>{map.set(k,v)}, removeItem:(k:string)=>{map.delete(k)} };
  const payload = buildPayload({name:'Test',startAt:'2026-12-09T00:00:00.000Z',started:true,submitted:false,current:0,answers:{}}, gradeAll({}), 'test-attempt', new Date('2026-12-09T00:01:00Z'));
  assert.equal(payload.summary.max,40); assert.equal(payload.summary.unansweredSubparts,32); assert.equal(payload.details.length,32); assert.equal(payload.lessons.reduce((s,l)=>s+l.max,0),40);
  const bodies:string[]=[]; const delays:number[]=[];
  const ok = await sendWithRetry(payload, {storage, sleep:async ms=>{delays.push(ms)}, fetchImpl:async (_url,init)=>{assert.equal((init.headers as Record<string,string>)['Content-Type'],'text/plain;charset=utf-8'); bodies.push(init.body as string); throw Error('mock failure')}});
  assert.equal(ok,false); assert.deepEqual(delays,[2000,5000]); assert.equal(bodies.length,3); assert.ok(bodies.every(b=>b===bodies[0])); assert.ok(storage.getItem(pendingKey('test-attempt')));
  const sent = await retryPending({storage, sleep:async()=>{}, fetchImpl:async (_url,init)=>{assert.equal(JSON.parse(init.body as string).attemptId,'test-attempt'); return {text:async()=>JSON.stringify({ok:true})}}});
  assert.equal(sent,1); assert.equal(storage.length,0); console.log('Mock Sheets retry, payload, pending and resend: passed');
}
void main();
