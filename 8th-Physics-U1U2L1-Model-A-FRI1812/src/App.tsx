import { useCallback, useEffect, useState } from 'react';
import { Exam } from './components/Exam';
import { Landing } from './components/Landing';
import { Results } from './components/Results';
import { Teacher } from './components/Teacher';
import { QUESTIONS } from './data/exam';
import { addAttempt, emptySession, getAttempt, loadSession, saveSession, type Session } from './lib/store';
import { soundStart, soundSubmit } from './lib/sound';

const isTeacherRoute = () => window.location.hash.startsWith('#/teacher');

export default function App() {
  const [teacher, setTeacher] = useState(isTeacherRoute());
  useEffect(() => {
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

  const setSession = useCallback((f: (s: Session) => Session) => setSessionState((s) => f(s)), []);
  useEffect(() => saveSession(session), [session]);

  const start = (name: string) => {
    soundStart();
    setSessionState({ name, started: true, q: 0, answers: session.started ? session.answers : {}, attemptId: null });
    window.scrollTo({ top: 0 });
  };

  const submit = () => {
    const att = addAttempt(session.name, session.answers);
    soundSubmit();
    setSessionState((s) => ({ ...s, attemptId: att.id }));
    window.scrollTo({ top: 0 });
  };

  const newAttempt = () => {
    setSessionState({ ...emptySession(), name: session.name });
    window.scrollTo({ top: 0 });
  };

  if (session.attemptId !== null) {
    const att = getAttempt(session.attemptId);
    if (att) return <Results name={att.name} answers={att.answers} overrides={att.overrides} onNew={newAttempt} />;
  }
  if (session.started) return <Exam session={session} setSession={setSession} onSubmit={submit} />;
  return <Landing initialName={session.name} onStart={start} />;
}
