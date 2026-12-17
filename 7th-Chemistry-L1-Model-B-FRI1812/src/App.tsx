import { useEffect, useMemo, useState } from "react";
import { ExamRunner } from "./components/ExamRunner";
import { Intro } from "./components/Intro";
import { Results } from "./components/Results";
import { ContactBar, StudentHeader, useOpenDetailsForPrint } from "./components/Shared";
import { TeacherArea } from "./components/TeacherArea";
import type { Choice } from "./data/exam";
import { gradeExam, loadAttempts, loadMuted, loadSession, saveAttempt, saveMuted, saveSession, type StudentSession } from "./lib/exam-engine";
import { playLocalSound } from "./lib/sound";

export default function App() {
  const [session, setSession] = useState<StudentSession>(loadSession);
  const [attempts, setAttempts] = useState(loadAttempts);
  const [muted, setMuted] = useState(loadMuted);
  const [area, setArea] = useState<"student" | "teacher">("student");
  const [storageHealthy, setStorageHealthy] = useState(true);
  useOpenDetailsForPrint();

  useEffect(() => { setStorageHealthy(saveSession(session)); }, [session]);
  useEffect(() => saveMuted(muted), [muted]);

  const currentAttempt = useMemo(() => session.resultId ? attempts.find((attempt) => attempt.id === session.resultId) : undefined, [attempts, session.resultId]);

  const start = () => {
    if (!session.studentName.trim()) return;
    playLocalSound("start", muted);
    setSession((current) => ({ ...current, studentName: current.studentName.trim(), started: true, resultId: undefined }));
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const submit = () => {
    const attempt = gradeExam(session.studentName.trim(), session.answers);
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
      ? <Results attempt={currentAttempt} onRestart={restart} />
      : <ExamRunner answers={session.answers} storageHealthy={storageHealthy} onAnswer={(id, choice: Choice) => setSession((current) => ({ ...current, answers: { ...current.answers, [id]: choice } }))} onSubmit={submit} />;

  return (
    <div className="student-shell">
      <StudentHeader muted={muted} onToggleSound={() => setMuted((value) => !value)} onTeacher={() => setArea("teacher")} compact={session.started} />
      {studentView}
      <ContactBar />
    </div>
  );
}
