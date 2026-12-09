import { EXAM_ID, SHEETS_TOKEN } from '../config';
import { QUESTIONS } from '../data/questions';
import type { ExamState, ExamSummary } from './types';
import { buildReportText } from './report';
import { markupToPlain } from './markup';

export interface SubmissionPayload {
  token: string; attemptId: string; examId: string; examTitle: string; studentName: string;
  startAt: string; submitAt: string; elapsedSec: number;
  summary: { total: number; max: number; percentage: number; gradeLabel: string; fullQuestions: number; partialQuestions: number; wrongQuestions: number; correctSubparts: number; partialSubparts: number; wrongSubparts: number; unansweredSubparts: number };
  lessons: {title: string; awarded: number; max: number}[];
  details: {q: number; qTitle: string; lessons: string; label: string; status: string; awarded: number; marks: number; studentAnswer: string; correctAnswer: string}[];
  reportText: string;
}
export function buildPayload(state: ExamState, result: ExamSummary, attemptId: string, submitAt = new Date()): SubmissionPayload {
  const start = state.startAt && !isNaN(Date.parse(state.startAt)) ? new Date(state.startAt) : submitAt;
  const details = result.questions.flatMap((q, qi) => q.parts.map((r, pi) => {
    const part = QUESTIONS[qi].parts[pi];
    return {q:q.qid, qTitle:markupToPlain(QUESTIONS[qi].intro), lessons:`${part.ref.unit} — ${part.ref.lesson}`, label:part.id, status:({correct:"إجابة صحيحة",partial:"إجابة صحيحة جزئياً",wrong:"إجابة خاطئة",blank:"لم يُجب"})[r.status], awarded:r.earned, marks:r.max, studentAnswer:r.studentPlain, correctAnswer:r.correctPlain};
  }));
  const lessons = Array.from(new Set(details.map(d => d.lessons))).map(title => ({title, awarded:details.filter(d=>d.lessons===title).reduce((s,d)=>s+d.awarded,0), max:details.filter(d=>d.lessons===title).reduce((s,d)=>s+d.marks,0)}));
  const count = (status:string) => details.filter(d=>d.status===status).length;
  return {token:SHEETS_TOKEN, attemptId, examId:EXAM_ID, examTitle:'Grade 8 Algebra U1&U2-Norm', studentName:state.name, startAt:start.toISOString(), submitAt:submitAt.toISOString(), elapsedSec:Math.max(0,Math.floor((submitAt.getTime()-start.getTime())/1000)), summary:{total:result.total,max:result.max,percentage:result.percent,gradeLabel:result.percent >= 95 ? 'ممتاز' : result.percent >= 85 ? 'جيد جداً' : result.percent >= 75 ? 'جيد' : result.percent >= 65 ? 'مقبول' : result.percent >= 50 ? 'ضعيف' : 'يحتاج إلى دعم',fullQuestions:result.questions.filter(q=>q.earned===q.max).length,partialQuestions:result.questions.filter(q=>q.earned>0&&q.earned<q.max).length,wrongQuestions:result.questions.filter(q=>q.earned===0).length,correctSubparts:count('إجابة صحيحة'),partialSubparts:count('إجابة صحيحة جزئياً'),wrongSubparts:count('إجابة خاطئة'),unansweredSubparts:count('لم يُجب')},lessons,details,reportText:buildReportText(state.name,result)};
}
export function newAttemptId(): string { return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`; }
