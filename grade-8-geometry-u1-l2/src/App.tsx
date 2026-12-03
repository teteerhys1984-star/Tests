import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AnswerValue, AnswerMap, Attempt } from './data/types';
import { examQuestions } from './data/exam';
import { gradeExam, summarize } from './lib/grading';
import {
  clearSession,
  loadSession,
  loadSoundMuted,
  newAttemptId,
  saveAttempt,
  saveSession,
  saveSoundMuted,
  type ActiveSession,
} from './lib/storage';
import { playStartSound, playSubmitSound, setMuted as setAudioMuted } from './lib/audio';
import { buildReport } from './lib/report';
import {
  buildPayload,
  retryPending,
  sendWithRetry,
  type SendStatus,
} from './lib/submit';
import { StartPage } from './pages/StartPage';
import { ExamPage } from './pages/ExamPage';
import { ResultPage } from './pages/ResultPage';
import { TeacherPage } from './pages/TeacherPage';

type View = 'start' | 'exam' | 'result' | 'teacher';

export default function App() {
  const [session, setSession] = useState<ActiveSession | null>(() => loadSession());
  const [view, setView] = useState<View>(() => (loadSession() ? 'exam' : 'start'));
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [muted, setMuted] = useState<boolean>(() => loadSoundMuted());
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');

  useEffect(() => {
    setAudioMuted(muted);
    saveSoundMuted(muted);
  }, [muted]);

  /* عند تحميل التطبيق: إعادة بصمت لإرسال أي نتيجة بقيت معلّقة لهذا الاختبار فقط. */
  useEffect(() => {
    void retryPending();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [view]);

  const start = useCallback((studentName: string, section: string) => {
    const next: ActiveSession = {
      studentName,
      section,
      startedAt: Date.now(),
      answers: {},
      currentIndex: 0,
      savedAt: Date.now(),
    };
    setSession(next);
    saveSession(next);
    setSendStatus('idle');
    playStartSound();
    setView('exam');
  }, []);

  const updateAnswer = useCallback((partId: string, value: AnswerValue) => {
    setSession((current) => {
      if (!current) return current;
      const answers: AnswerMap = { ...current.answers, [partId]: value };
      const next: ActiveSession = { ...current, answers };
      saveSession(next);
      return next;
    });
  }, []);

  const navigate = useCallback((index: number) => {
    setSession((current) => {
      if (!current) return current;
      const clamped = Math.min(Math.max(index, 0), examQuestions.length - 1);
      const next: ActiveSession = { ...current, currentIndex: clamped };
      saveSession(next);
      return next;
    });
  }, []);

  const submit = useCallback(() => {
    if (!session) return;
    const submittedAt = Date.now();
    const elapsedSeconds = Math.max(0, Math.round((submittedAt - session.startedAt) / 1000));
    const scores = gradeExam(examQuestions, session.answers);
    const summary = summarize(examQuestions, scores);
    const result: Attempt = {
      id: newAttemptId(),
      studentName: session.studentName,
      section: session.section,
      startedAt: session.startedAt,
      submittedAt,
      elapsedSeconds,
      answers: session.answers,
      score: summary.score,
      total: summary.total,
      questions: scores,
      correctParts: summary.correctParts,
      wrongParts: summary.wrongParts,
      unansweredParts: summary.unansweredParts,
    };
    saveAttempt(result);
    clearSession();
    playSubmitSound();
    setAttempt(result);
    setSession(null);
    setView('result');
    /* إرسال النتيجة إلى المعلّم وفق عقد grade5-math-unit1 (في الخلفية، وبالمعرّف نفسه). */
    const payload = buildPayload(result, examQuestions, buildReport(result, examQuestions));
    setSendStatus('sending');
    void sendWithRetry(payload).then((ok) => setSendStatus(ok ? 'success' : 'failed'));
  }, [session]);

  /** زر إعادة الإرسال المستقل في صفحة النتيجة — نفس attemptId ونفس الحمولة الحتمية. */
  const resend = useCallback(() => {
    if (!attempt) return;
    setSendStatus('sending');
    void sendWithRetry(buildPayload(attempt, examQuestions)).then((ok) =>
      setSendStatus(ok ? 'success' : 'failed'),
    );
  }, [attempt]);

  const restart = useCallback(() => {
    clearSession();
    setSession(null);
    setAttempt(null);
    setView('start');
  }, []);

  const toggleMute = useCallback(() => setMuted((v) => !v), []);

  const content = useMemo(() => {
    if (view === 'teacher') {
      return <TeacherPage onExit={() => setView(session ? 'exam' : attempt ? 'result' : 'start')} />;
    }
    if (view === 'result' && attempt) {
      return (
        <ResultPage
          attempt={attempt}
          questions={examQuestions}
          onRestart={restart}
          onTeacher={() => setView('teacher')}
          sendStatus={sendStatus}
          onResend={resend}
        />
      );
    }
    if (view === 'exam' && session) {
      return (
        <ExamPage
          session={session}
          questions={examQuestions}
          onAnswer={updateAnswer}
          onNavigate={navigate}
          onSubmit={submit}
          muted={muted}
          onToggleMute={toggleMute}
        />
      );
    }
    return (
      <StartPage
        onStart={start}
        onTeacher={() => setView('teacher')}
        muted={muted}
        onToggleMute={toggleMute}
      />
    );
  }, [attempt, muted, navigate, resend, restart, session, start, submit, toggleMute, updateAnswer, view]);

  return <div className="app" dir="rtl" lang="ar">{content}</div>;
}
