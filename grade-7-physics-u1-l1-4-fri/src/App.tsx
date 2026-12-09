import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import StartScreen from "./screens/Start";
import QuizScreen from "./screens/Quiz";
import ReviewScreen from "./screens/Review";
import ResultsScreen from "./screens/Results";
import TeacherScreen from "./screens/Teacher";
import { ContactBar } from "./components/Shell";
import { QUESTIONS } from "./data/questions";
import { gradeTest, type Answers, type AnswerValue } from "./lib/grading";
import { buildReport } from "./lib/report";
import { playStart, playSubmit } from "./lib/sound";
import {
  clearAttempt,
  loadAttempt,
  loadSoundPref,
  pushResult,
  saveAttempt,
  saveSoundPref,
  type Phase,
} from "./lib/storage";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
  type SubmissionPayload,
} from "./lib/submit";

const LAST_INDEX = QUESTIONS.length - 1;

interface Resumed {
  name: string;
  answers: Answers;
  index: number;
  phase: Phase;
  startedAt: string;
}

function readResume(): Resumed | null {
  const a = loadAttempt();
  if (!a || a.submitted || !a.name) return null;
  return {
    name: a.name,
    answers: a.answers,
    index: Math.min(a.index, LAST_INDEX),
    phase: a.phase === "start" ? "quiz" : a.phase,
    startedAt: a.startedAt,
  };
}

export default function App() {
  const resumed = useMemo(() => readResume(), []);

  const [phase, setPhase] = useState<Phase>(resumed?.phase ?? "start");
  const [name, setName] = useState(resumed?.name ?? "");
  const [answers, setAnswers] = useState<Answers>(resumed?.answers ?? {});
  const [index, setIndex] = useState(resumed?.index ?? 0);
  const [startedAt, setStartedAt] = useState<string | null>(resumed?.startedAt ?? null);
  const [teacher, setTeacher] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSoundPref());
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const outbox = useRef<SubmissionPayload | null>(null);
  const sending = useRef<string | null>(null);
  const submitted = useRef(false);

  const startAt = useMemo(() => (startedAt ? new Date(startedAt) : new Date()), [startedAt]);

  /* إعادة إرسال معلّقات هذا الاختبار فقط، بصمت، عند فتح الصفحة. */
  useEffect(() => {
    void retryPending();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [phase, index]);

  /* حفظ التقدم تلقائياً أثناء الاختبار والمراجعة. */
  useEffect(() => {
    if (teacher || phase === "start" || !name) return;
    saveAttempt({
      version: 1,
      name,
      phase,
      answers,
      index,
      startedAt: startedAt ?? new Date().toISOString(),
      submitted: false,
    });
  }, [answers, index, name, phase, startedAt, teacher]);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      saveSoundPref(!prev);
      return !prev;
    });
  }, []);

  const handleStart = useCallback((studentName: string) => {
    const start = new Date().toISOString();
    submitted.current = false;
    outbox.current = null;
    sending.current = null;
    setName(studentName);
    setAnswers({});
    setIndex(0);
    setStartedAt(start);
    setSendStatus("idle");
    setPhase("quiz");
    saveAttempt({ version: 1, name: studentName, phase: "quiz", answers: {}, index: 0, startedAt: start, submitted: false });
    if (soundOn) playStart();
  }, [soundOn]);

  const setAnswer = useCallback((branchId: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [branchId]: value }));
  }, []);

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current === payload.attemptId) return;
    outbox.current = payload;
    sending.current = payload.attemptId;
    setSendStatus("sending");
    void sendWithRetry(payload).then((accepted) => {
      if (sending.current === payload.attemptId) sending.current = null;
      if (outbox.current?.attemptId === payload.attemptId) setSendStatus(accepted ? "success" : "failed");
    });
  }, []);

  const handleResend = useCallback(() => {
    if (outbox.current) sendResult(outbox.current);
  }, [sendResult]);

  const handleSubmit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;

    const submitDate = new Date();
    const startDate = startedAt && Number.isFinite(Date.parse(startedAt)) ? startAt : submitDate;
    const elapsedMs = Math.max(0, submitDate.getTime() - startDate.getTime());
    const frozen: Answers = { ...answers };
    const result = gradeTest(frozen);
    const reportText = buildReport(name, frozen);

    pushResult({
      name,
      total: result.total,
      max: result.max,
      percent: result.percent,
      correct: result.correctBranches,
      wrong: result.wrongBranches,
      unanswered: result.unansweredBranches,
      submittedAt: submitDate.toISOString(),
    });
    setAnswers(frozen);
    clearAttempt();
    setPhase("results");
    if (soundOn) playSubmit();
    window.scrollTo({ top: 0 });

    /* الإرسال لا يعطّل التصحيح ولا التقرير المحلي. */
    try {
      const payload = buildPayload({
        attemptId: newAttemptId(),
        meta: { studentName: name, startAt: startDate, submitAt: submitDate, elapsedMs },
        answers: frozen,
        reportText,
      });
      outbox.current = payload;
      sendResult(payload);
    } catch {
      outbox.current = null;
      setSendStatus("failed");
    }
  }, [answers, name, sendResult, soundOn, startAt, startedAt]);

  const handleRestart = useCallback(() => {
    clearAttempt();
    submitted.current = false;
    outbox.current = null;
    sending.current = null;
    setName("");
    setAnswers({});
    setIndex(0);
    setStartedAt(null);
    setSendStatus("idle");
    setPhase("start");
  }, []);

  const editQuestion = useCallback((i: number) => {
    setIndex(Math.min(Math.max(0, i), LAST_INDEX));
    setPhase("quiz");
  }, []);

  if (teacher) {
    return <TeacherScreen onClose={() => setTeacher(false)} />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <main className="flex-1">
        {phase === "start" && <StartScreen onStart={handleStart} savedName={name} />}

        {phase === "quiz" && (
          <QuizScreen
            name={name}
            answers={answers}
            index={Math.min(index, LAST_INDEX)}
            onIndex={setIndex}
            onAnswer={setAnswer}
            onReview={() => setPhase("review")}
            soundOn={soundOn}
            onToggleSound={toggleSound}
          />
        )}

        {phase === "review" && (
          <ReviewScreen
            name={name}
            answers={answers}
            onEditQuestion={editQuestion}
            onConfirm={handleSubmit}
            onBack={() => setPhase("quiz")}
          />
        )}

        {phase === "results" && (
          <ResultsScreen
            name={name}
            answers={answers}
            onRestart={handleRestart}
            sendStatus={sendStatus}
            onResend={handleResend}
          />
        )}
      </main>

      <ContactBar onTeacher={() => setTeacher(true)} teacherOpen={false} />
    </div>
  );
}
