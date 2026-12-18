import { EXAM_ID, EXAM_TITLE, TOTAL_MARKS } from "../config";
import { gradeAll, type Answers } from "./grading";
import { buildReport } from "./report";
import { lessonTotals } from "./lessons";

const URL = "https://script.google.com/macros/s/AKfycbwqv4hE1AFy73L7MhyhFwXx0nl4QF5-Nme5jvP-ank-BY_LQr91xA8A_IiQqMuTdh8B/exec";
const TOKEN = "7U25pymFzsSqmt8ejzPOTPTFJmSvj9Rm";
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
const delays = [2000, 5000];
const LAST_KEY = `last:${EXAM_ID}`;
const gradeLabel = (n:number) => n >= 90 ? "Excellent" : n >= 75 ? "Good" : n >= 50 ? "Developing" : "Needs Support";
export function createPayload(input:{attemptId:string;studentName:string;startAt:string;submitAt:string;answers:Answers}) {
  const result=gradeAll(input.answers);
  const lessons=lessonTotals(result);
  const details=result.mains.flatMap(m=>m.subs.map((g,i)=>({q:m.number,qTitle:m.main.teacherLabel,lessons:`Lesson ${g.sub.source.lesson}`,label:`${m.number}.${String.fromCharCode(97+i)}`,status:g.status,awarded:g.marks,marks:1,studentAnswer:g.studentText,correctAnswer:g.correctText})));
  const summary={total:result.score,max:TOTAL_MARKS,percentage:result.percent,gradeLabel:gradeLabel(result.percent),fullQuestions:result.mains.filter(m=>m.marks===m.maxMarks).length,partialQuestions:result.mains.filter(m=>m.marks>0&&m.marks<m.maxMarks).length,wrongQuestions:result.mains.filter(m=>m.marks===0).length,correctSubparts:result.correct,partialSubparts:0,wrongSubparts:result.incorrect,unansweredSubparts:result.unanswered};
  const start=new Date(input.startAt), end=new Date(input.submitAt);
  return {token:TOKEN,attemptId:input.attemptId,examId:EXAM_ID,examTitle:EXAM_TITLE,studentName:input.studentName,startAt:start.toISOString(),submitAt:end.toISOString(),elapsedSec:Math.max(0,Math.floor((end.getTime()-start.getTime())/1000)),summary,lessons,details,reportText:buildReport(input.studentName,result)};
}
export async function sendExamSubmission(input:{attemptId:string;studentName:string;startAt:string;submitAt:string;answers:Answers}, fetcher:typeof fetch=fetch):Promise<boolean>{
  const payload=createPayload(input), key=PENDING_PREFIX+input.attemptId;
  try{localStorage.setItem(LAST_KEY,JSON.stringify(payload))}catch{/* storage optional */}
  for(let i=0;i<3;i++){if(i) await new Promise(r=>setTimeout(r,delays[i-1]));try{const c=new AbortController(),timer=setTimeout(()=>c.abort(),30000);const res=await fetcher(URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload),signal:c.signal});clearTimeout(timer);const body=await res.text();if(JSON.parse(body).ok===true){localStorage.removeItem(key);return true}}catch{/* retry */}}
  try{localStorage.setItem(key,JSON.stringify(payload))}catch{/* storage optional */}return false;
}
export async function resendLastSubmission(fetcher:typeof fetch=fetch){try{const payload=JSON.parse(localStorage.getItem(LAST_KEY)||"null");if(payload?.examId!==EXAM_ID)return false;const key=PENDING_PREFIX+payload.attemptId;for(let i=0;i<3;i++){if(i)await new Promise(r=>setTimeout(r,delays[i-1]));try{const c=new AbortController(),timer=setTimeout(()=>c.abort(),30000);const r=await fetcher(URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload),signal:c.signal});clearTimeout(timer);if(JSON.parse(await r.text()).ok===true){localStorage.removeItem(key);return true}}catch{/* retry */}}localStorage.setItem(key,JSON.stringify(payload));return false}catch{return false}}
export async function retryPending(fetcher:typeof fetch=fetch){try{const keys=Object.keys(localStorage).filter(k=>k.startsWith(PENDING_PREFIX));for(const key of keys){const raw=localStorage.getItem(key);const payload=raw&&JSON.parse(raw);if(payload?.examId!==EXAM_ID)continue;for(let i=0;i<3;i++){if(i)await new Promise(r=>setTimeout(r,delays[i-1]));try{const c=new AbortController(),timer=setTimeout(()=>c.abort(),30000);const r=await fetcher(URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload),signal:c.signal});clearTimeout(timer);if(JSON.parse(await r.text()).ok===true){localStorage.removeItem(key);break}}catch{/* retry */}}}}catch{/* storage unavailable */}}
