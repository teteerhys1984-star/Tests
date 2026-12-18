import { EXAM_QUESTIONS, TOTAL_MARKS, markBranch } from './examData';
export const EXAM_ID = 'grade-4-english-l1l7-grammar-model-b-fri1812';
export const EXAM_TITLE = 'Grade 4 English-L1L7&Grammar-Model-B-FRI1812';
const URL = 'https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec';
const TOKEN = '7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm';
export const PREFIX = `pending:${EXAM_ID}:`;
export type Answers = Record<string, string>;
export function makePayload(studentName: string, answers: Answers, attemptId: string, startAt: string, submitAt: string, reportText: string) {
  const details = EXAM_QUESTIONS.flatMap(q => q.branches.map(b => {
    const r = markBranch(b, answers[b.id] ?? '');
    const lesson = b.source.startsWith('Grade 4') ? `Lesson ${b.source.match(/Lesson (\d+)/)?.[1]}` : 'Grammar';
    return {q:q.n, qTitle:`Question ${q.n}`, lessons:lesson, label:b.label, status:r.isEmpty?'unanswered':r.isCorrect?'correct':r.isPartial?'partial':'wrong', awarded:r.score, marks:1, studentAnswer:answers[b.id] ?? '', correctAnswer:b.correct};
  }));
  const total = details.reduce((n,d)=>n+d.awarded,0);
  const counts = (status: string) => details.filter(d=>d.status===status).length;
  const scores = EXAM_QUESTIONS.map(q=>details.filter(d=>d.q===q.n).reduce((n,d)=>n+d.awarded,0));
  return {token:TOKEN, attemptId, examId:EXAM_ID, examTitle:EXAM_TITLE, studentName, startAt, submitAt, elapsedSec:Math.max(0,Math.floor((Date.parse(submitAt)-Date.parse(startAt))/1000)), summary:{total,max:TOTAL_MARKS,percentage:Math.round(total/TOTAL_MARKS*1000)/10,gradeLabel:total/TOTAL_MARKS>=0.5?'Pass':'Needs practice',fullQuestions:scores.filter(x=>x===3).length,partialQuestions:scores.filter(x=>x>0&&x<3).length,wrongQuestions:scores.filter(x=>x===0).length,correctSubparts:counts('correct'),partialSubparts:counts('partial'),wrongSubparts:counts('wrong'),unansweredSubparts:counts('unanswered')}, lessons:[...Array.from({length:7},(_,i)=>`Lesson ${i+1}`),'Grammar'].map(title=>({title,awarded:details.filter(d=>d.lessons===title).reduce((n,d)=>n+d.awarded,0),max:details.filter(d=>d.lessons===title).length})),details,reportText};
}
export type Payload = ReturnType<typeof makePayload>;
export async function send(payload: Payload, opts: {fetchImpl?:typeof fetch, sleep?:(n:number)=>Promise<void>, timeout?:number, storage?:Storage} = {}): Promise<boolean> {
  let storage: Storage | undefined; try { storage=opts.storage ?? localStorage; storage.setItem(PREFIX+payload.attemptId,JSON.stringify(payload)); } catch { /* storage unavailable */ }
  const key=PREFIX+payload.attemptId;
  for (let i=0;i<3;i++) {
    if (i) await (opts.sleep ?? (ms=>new Promise(r=>setTimeout(r,ms))))(i===1?2000:5000);
    const controller=new AbortController(); let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeout=new Promise<never>((_,reject)=>{timer=setTimeout(()=>{controller.abort(); reject(new Error('timeout'));},opts.timeout ?? 30000)});
      const response=await Promise.race([(opts.fetchImpl ?? fetch)(URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),redirect:'follow',signal:controller.signal}).then(r=>r.text()),timeout]);
      const result=JSON.parse(response);
      if (result.ok===true || result.duplicate===true) { try { storage?.removeItem(key); } catch { /* ignored */ } return true; }
    } catch { /* retry */ } finally { if(timer) clearTimeout(timer); }
  }
  return false;
}
export function retryPending() {
  try { for (let i=0;i<localStorage.length;i++) {const k=localStorage.key(i); if(k?.startsWith(PREFIX)) { const raw=localStorage.getItem(k); if(raw) {const p=JSON.parse(raw) as Payload; if(k===PREFIX+p.attemptId && p.examId===EXAM_ID) void send(p); } }} } catch { /* storage unavailable */ }
}
