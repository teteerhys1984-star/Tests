import { EXAM_ID, EXAM_TITLE, SHEETS_TOKEN, SHEETS_URL } from "../config";
import { QUESTIONS } from "../exam";
import { getBranchGrade } from "../exam/grading";
import { answerToPlain, buildAttemptReport, richToPlain } from "../exam/report";
import type { Attempt } from "../exam/types";

function gradeLabel(p:number){return p>=95?"Excellent":p>=85?"Very Good":p>=75?"Good":p>=65?"Acceptable":p>=50?"Weak":"Needs Support";}
export const PENDING_PREFIX = `pending:${EXAM_ID}:`;
export const pendingKey = (id: string) => `${PENDING_PREFIX}${id}`;
export function buildSubmissionPayload(attempt: Attempt, startAt: string, submitAt = new Date().toISOString()) {
 const grade = attempt.grade;
 const lessons = [1,2,3,4].map((n) => { const qs=QUESTIONS.filter(q=>q.lesson===n); const max=qs.flatMap(q=>q.branches).reduce((s,b)=>s+b.marks,0); const awarded=qs.flatMap(q=>q.branches).reduce((s,b)=>s+(getBranchGrade(grade,b.id)?.earned??0),0); return {title:`الدرس ${n}`,awarded,max}; });
 const fullQuestions=grade.questions.filter(q=>q.earned===q.max).length;
 const partialQuestions=grade.questions.filter(q=>q.earned>0&&q.earned<q.max).length;
 const wrongQuestions=grade.questions.filter(q=>q.earned===0).length;
 const percentage=grade.max?grade.score/grade.max*100:0;
 return {token:SHEETS_TOKEN,attemptId:attempt.id,examId:EXAM_ID,examTitle:EXAM_TITLE,studentName:attempt.studentName,startAt,submitAt,elapsedSec:Math.max(0,Math.floor((Date.parse(submitAt)-Date.parse(startAt))/1000)),summary:{total:grade.score,max:grade.max,percentage:Math.round(percentage*10)/10,gradeLabel:gradeLabel(percentage),fullQuestions,partialQuestions,wrongQuestions,correctSubparts:grade.correct,partialSubparts:grade.questions.flatMap(q=>q.branches).filter(b=>b.earned>0&&b.earned<b.max).length,wrongSubparts:grade.questions.flatMap(q=>q.branches).filter(b=>b.earned===0&&b.answered).length,unansweredSubparts:grade.unanswered},lessons,details:QUESTIONS.flatMap(q=>q.branches.map(b=>{const g=getBranchGrade(grade,b.id)!;return {q:q.number,qTitle:richToPlain(q.context),lessons:`الدرس ${q.lesson}`,label:b.label,status:!g.answered?"لم يُجب":g.fullyCorrect?"إجابة صحيحة":g.earned?"إجابة جزئية":"إجابة خاطئة",awarded:g.earned,marks:b.marks,studentAnswer:answerToPlain(b,attempt.answers[b.id]),correctAnswer:richToPlain(b.key.final)}})),reportText:buildAttemptReport(attempt)};
}
export async function sendWithRetry(payload: ReturnType<typeof buildSubmissionPayload>, fetchImpl: typeof fetch = fetch): Promise<boolean> {
 for(let i=0;i<3;i++){ if(i) await new Promise(r=>setTimeout(r,i===1?2000:5000)); const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),30000); try { const response=await fetchImpl(SHEETS_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload),signal:controller.signal}); const body=await response.text(); if(response.ok){try{const d=JSON.parse(body);if(d.ok===true||d.duplicate===true){try{localStorage.removeItem(pendingKey(payload.attemptId))}catch{/* storage unavailable */}return true}}catch{/* no acknowledgement */}} }catch{/* retry */}finally{clearTimeout(timer)} }
 try{localStorage.setItem(pendingKey(payload.attemptId),JSON.stringify(payload))}catch{/* inaccessible */} return false;
}
export async function retryPending() { for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith(PENDING_PREFIX))continue;try{const p=JSON.parse(localStorage.getItem(key)!);if(await sendWithRetry(p)){localStorage.removeItem(key);i--;}}catch{/* retry next visit */}} }
export function isSubmissionPending(id:string){try{return !!localStorage.getItem(pendingKey(id))}catch{return false}}
export function submissionStatus(attempt:Attempt){return isSubmissionPending(attempt.id)?"تعذر الإرسال؛ محفوظ لإعادة المحاولة":"تم التسليم محلياً؛ لا يوجد تأكيد خارجي"}
export async function resendAttempt(id:string){try{const raw=localStorage.getItem(pendingKey(id));if(!raw)return false;const ok=await sendWithRetry(JSON.parse(raw));if(ok)localStorage.removeItem(pendingKey(id));return ok}catch{return false}}
