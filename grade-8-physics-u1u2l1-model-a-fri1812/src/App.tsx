import { useCallback, useEffect, useState } from 'react';
import { Exam } from './components/Exam';
import { Landing } from './components/Landing';
import { Results } from './components/Results';
import { ReviewScreen } from './components/ReviewScreen';
import { Teacher } from './components/Teacher';
import { QUESTIONS } from './data/exam';
import { buildReport } from './lib/report';
import { gradeAll } from './lib/grade';
import { addAttempt, emptySession, getAttempt, loadSession, saveSession, type Attempt, type Session } from './lib/store';
import { soundStart, soundSubmit } from './lib/sound';
import { buildPayload, retryPending, sendWithRetry, type SendStatus } from './lib/submit';

const isTeacherRoute = () => window.location.hash.startsWith('#/teacher');

export default function App() {
  const [teacher, setTeacher] = useState(isTeacherRoute());
  useEffect(() => {
    /* إعادة إرسال المحاولات المعلّقة لهذا الاختبار فقط، بصمت، عند فتح الصفحة. */
    void retryPending();
    const h = () => {
      setTeacher(isTeacherRoute());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  return teacher ? <Teacher /> : <Student />;
}

function Student() {
  const [session, setSessionState] = useState<Session>(() => {
    const s = loadSession();
    // إن حُذفت المحاولة المسلَّمة من منطقة المعلم نعود إلى الصفحة الأولى
    if (s.attemptId !== null && !getAttempt(s.attemptId)) return { ...emptySession(), name: s.name };
    return { ...s, q: Math.min(Math.max(s.q, 0), QUESTIONS.length - 1) };
  });
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');

  const setSession = useCallback((f: (s: Session) => Session) => setSessionState((s) => f(s)), []);
  useEffect(() => saveSession(session), [session]);

  const start = (name: string) => {
    soundStart();
    setSessionState((s) => ({
      name,
      started: true,
      q: 0,
      answers: s.started ? s.answers : {},
      attemptId: null,
      reviewing: false,
      startedAt: s.started && s.startedAt ? s.startedAt : new Date().toISOString(),
    }));
    window.scrollTo({ top: 0 });
  };

  const deliver = useCallback(async (att: Attempt) => {
    const graded = gradeAll(att.answers, att.overrides);
    const payload = buildPayload({
      attemptId: att.publicId,
      studentName: att.name,
      startAt: new Date(att.startedAt),
      submitAt: new Date(att.submittedAt),
      answers: att.answers,
      reportText: buildReport(att.name, att.answers, graded),
    });
    setSendStatus('sending');
    const ok = await sendWithRetry(payload);
    setSendStatus(ok ? 'success' : 'failed');
  }, []);

  const submit = () => {
    const startedAt = session.startedAt ?? new Date().toISOString();
    const att = addAttempt(session.name, session.answers, startedAt);
    soundSubmit();
    setSessionState((s) => ({ ...s, attemptId: att.id, reviewing: false }));
    window.scrollTo({ top: 0 });
    void deliver(att);
  };

  const newAttempt = () => {
    setSessionState({ ...emptySession(), name: session.name });
    setSendStatus('idle');
    window.scrollTo({ top: 0 });
  };

  const currentAttempt = session.attemptId !== null ? getAttempt(session.attemptId) : undefined;

  if (session.attemptId !== null && currentAttempt) {
    return (
      <Results
        key={currentAttempt.publicId}
        name={currentAttempt.name}
        answers={currentAttempt.answers}
        overrides={currentAttempt.overrides}
        onNew={newAttempt}
        sendStatus={sendStatus}
        onResend={() => void deliver(currentAttempt)}
      />
    );
  }
  if (session.started && session.reviewing) {
    return <ReviewScreen session={session} onBack={() => setSession((s) => ({ ...s, reviewing: false }))} onConfirm={submit} />;
  }
  if (session.started) {
    return <Exam session={session} setSession={setSession} onSubmit={() => setSession((s) => ({ ...s, reviewing: true }))} />;
  }
  return <Landing initialName={session.name} onStart={start} />;
}
