import { useEffect, useMemo, useState } from "react";
import { ExamRunner } from "./components/ExamRunner";
import { Intro } from "./components/Intro";
import { Results } from "./components/Results";
import { ContactBar, StudentHeader, useOpenDetailsForPrint } from "./components/Shared";
import { TeacherArea } from "./components/TeacherArea";
import type { Choice } from "./data/exam";
import { gradeExam, loadAttempts, loadMuted, loadSession, saveAttempt, saveMuted, saveSession, type StudentSession } from "./lib/exam-engine";
import { buildPayload, retryPending, sendWithRetry } from "./lib/submit";
import { playLocalSound } from "./lib/sound";

export default function App() {
  const [session, setSession] = useState<StudentSession>(loadSession);
  const [attempts, setAttempts] = useState(loadAttempts);
  const [muted, setMuted] = useState(loadMuted);
  const [area, setArea] = useState<"student" | "teacher">("student");
  const [sendStatus, setSendStatus] = useState<"idle" | "sending" | "success" | "failed">("idle");
  useEffect(() => { void retryPending(); }, []);
  const send = (attempt: ReturnType<typeof gradeExam>) => { setSendStatus("sending"); void sendWithRetry(buildPayload(attempt)).then(ok => setSendStatus(ok ? "success" : "failed")); };
  const [storageHealthy, setStorageHealthy] = useState(true);
  useOpenDetailsForPrint();

  useEffect(() => { setStorageHealthy(saveSession(session)); }, [session]);
  useEffect(() => saveMuted(muted), [muted]);

  const currentAttempt = useMemo(() => session.resultId ? attempts.find((attempt) => attempt.id === session.resultId) : undefined, [attempts, session.resultId]);

  const start = () => {
    if (!session.studentName.trim()) return;
    playLocalSound("start", muted);
    setSession((current) => ({ ...current, studentName: current.studentName.trim(), started: true, startAt: new Date().toISOString(), resultId: undefined }));
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const submit = () => {
    if (!window.confirm("راجع إجاباتك باستخدام أزرار التنقل. هل تريد تسليم الاختبار الآن؟")) return;
    const attempt = { ...gradeExam(session.studentName.trim(), session.answers), startAt: session.startAt, submitAt: new Date().toISOString() };
    send(attempt);
    saveAttempt(attempt);
    setAttempts((current) => [attempt, ...current.filter((item) => item.id !== attempt.id)]);
    setSession((current) => ({ ...current, resultId: attempt.id }));
    playLocalSound("submit", muted);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const restart = () => {
    setSession((current) => ({ studentName: current.studentName, started: false, answers: {} }));
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (area === "teacher") return <TeacherArea attempts={attempts} onExit={() => setArea("student")} />;

  const studentView = !session.started
    ? <Intro studentName={session.studentName} onNameChange={(studentName) => setSession((current) => ({ ...current, studentName }))} onStart={start} />
    : currentAttempt
      ? <><Results attempt={currentAttempt} onRestart={restart} /><div className="site-container no-print" role="status"><p>{sendStatus === "sending" ? "جارٍ إرسال النتيجة" : sendStatus === "success" ? "تم تأكيد استلام النتيجة" : sendStatus === "failed" ? "تعذر الإرسال؛ ستُعاد المحاولة تلقائياً" : ""}</p><button type="button" className="secondary-button" disabled={sendStatus === "sending"} onClick={() => send(currentAttempt)}>إعادة إرسال النتيجة</button></div></>
      : <ExamRunner answers={session.answers} storageHealthy={storageHealthy} onAnswer={(id, choice: Choice) => setSession((current) => ({ ...current, answers: { ...current.answers, [id]: choice } }))} onSubmit={submit} />;

  return (
    <div className="student-shell">
      <StudentHeader muted={muted} onToggleSound={() => setMuted((value) => !value)} onTeacher={() => setArea("teacher")} compact={session.started} />
      {studentView}
      <ContactBar />
    </div>
  );
}
