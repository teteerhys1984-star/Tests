import { useCallback, useEffect, useState } from 'react';
import type { BranchAnswer } from '@/data/types';
import { QUESTIONS } from '@/data/exam';
import { describeAnswer } from '@/lib/describe';
import { gradeExam } from '@/lib/grade';
import { Rich } from '@/lib/rich';
import { buildReport } from '@/lib/report';
import { buildPayload, pendingKey, resendPending, retryPending, sendWithRetry } from '@/lib/submit';
import { playStart, playSubmit } from '@/lib/sound';
import { addAttempt, emptySession, loadSession, saveSession, type Session } from '@/lib/storage';
import { Teacher } from '@/components/Teacher';
import { Results, TestView, Welcome } from '@/components/Student';
import { ContactBar } from '@/components/common';
import { Figure } from '@/components/diagrams';
const isTeacher = () => window.location.hash.startsWith('#/teacher');
const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
export default function App() {
  const [teacher, setTeacher] = useState(isTeacher());
  const [s, setS] = useState<Session>(loadSession);
  const [review, setReview] = useState(false);
  const [sendStatus, setSendStatus] = useState('');
  const [sending, setSending] = useState(false);
  useEffect(() => { const h = () => { setTeacher(isTeacher()); window.scrollTo(0,0); }; window.addEventListener('hashchange',h); return () => window.removeEventListener('hashchange',h); }, []);
  useEffect(() => { saveSession(s); }, [s]);
  useEffect(() => { void retryPending(); }, []);
  const setAnswer = useCallback((id: string, a: BranchAnswer) => setS(p => ({...p,answers:{...p.answers,[id]:a}})), []);
  if (teacher) return <Teacher />;
  const start = () => { playStart(); setS(p => ({...p,name:p.name.trim(), phase:'test',startAt:p.startAt ?? new Date().toISOString(),publicId:p.publicId ?? newId()})); window.scrollTo(0,0); };
  const submit = () => {
    const g = gradeExam(s.answers), now = new Date(), id = s.publicId ?? newId();
    const payload = buildPayload({attemptId:id,studentName:s.name.trim(),startAt:new Date(s.startAt ?? now.toISOString()),submitAt:now,answers:s.answers,reportText:buildReport(s.name,s.answers,g)});
    try { localStorage.setItem(pendingKey(id), JSON.stringify(payload)); } catch { /* storage unavailable */ }
    const att = addAttempt({name:s.name.trim(),total:g.total,max:g.max,answers:s.answers,counts:g.counts});
    const next: Session = {...s,phase:'results',attemptId:att.id,publicId:id}; saveSession(next); setS(next); setReview(false); playSubmit(); window.scrollTo(0,0);
    setSending(true); setSendStatus('جارٍ إرسال النتيجة…');
    void sendWithRetry(payload).then(ok => setSendStatus(ok ? 'أكد الخادم الاستلام.' : 'تعذر تأكيد الإرسال؛ يمكنك إعادة المحاولة.')).finally(() => setSending(false));
  };
  const resend = () => {
    if (!s.publicId || sending) return;
    setSending(true); setSendStatus('جارٍ إعادة الإرسال…');
    void resendPending(s.publicId).then(ok => setSendStatus(ok ? 'أكد الخادم الاستلام.' : 'لا توجد حمولة معلّقة أو تعذر تأكيد الإرسال.')).finally(() => setSending(false));
  };
  const restart = () => { setS({...emptySession(),name:s.name}); setSendStatus(''); window.scrollTo(0,0); };
  if (s.phase === 'results') return <Results name={s.name} answers={s.answers} onRestart={restart} onResend={resend} sendStatus={sendStatus} />;
  if (s.phase === 'test' && review) return <div className="page"><main className="res-main"><section className="score-card"><h1>مراجعة الإجابات قبل التسليم</h1><p>يمكنك العودة لتعديل أي فرع قبل التسليم النهائي.</p><button className="btn ghost" onClick={() => setReview(false)}>العودة للاختبار</button>{QUESTIONS.map((q,qi) => <article className="rq" key={q.id}><h2>السؤال {q.n}</h2><div className="qtext"><Rich text={q.text}/></div>{q.figure && <Figure id={q.figure}/>} {q.branches.map((b,i) => <div className="rb" key={b.id}><strong>{['أ','ب','ج'][i]} — {b.marks} علامات</strong><p><Rich text={b.prompt}/></p>{b.kind === "mcq" && b.options.find(o => o.key === s.answers[b.id]?.choice)?.figure && <Figure caption={false} id={b.options.find(o => o.key === s.answers[b.id]?.choice)!.figure!}/>} {describeAnswer(b,s.answers[b.id]).map((line,j) => <p key={j}><Rich text={line}/></p>)}</div>)}<button className="btn ghost" onClick={() => {setS(p => ({...p,q:qi}));setReview(false);window.scrollTo(0,0);}}>تعديل السؤال {q.n}</button></article>)}<button className="btn submit" onClick={submit}>تأكيد التسليم النهائي</button></section></main><ContactBar/></div>;
  if (s.phase === 'test') return <TestView name={s.name} answers={s.answers} setAnswer={setAnswer} q={Math.min(s.q,QUESTIONS.length-1)} setQ={i => setS(p => ({...p,q:i}))} onSubmit={() => {setReview(true);window.scrollTo(0,0);}} />;
  return <Welcome name={s.name} setName={n => setS(p => ({...p,name:n}))} onStart={start} hasProgress={false} />;
}
