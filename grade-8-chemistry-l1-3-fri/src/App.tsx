import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { StartScreen } from "@/components/StartScreen";
import { ExamScreen } from "@/components/ExamScreen";
import { ReviewScreen } from "@/components/ReviewScreen";
import { ResultsScreen } from "@/components/ResultsScreen";
import { TeacherArea } from "@/components/TeacherArea";
import { DISPLAY_ORDER, orderedQuestions } from "@/data/questions";
import { gradeExam, type AnswerMap, type ExamGrade } from "@/lib/scoring";
import {
  clearAttempt,
  loadAttempt,
  loadSoundPref,
  pushResult,
  saveAttempt,
  saveSoundPref,
} from "@/lib/storage";
import { playStart, playSubmit } from "@/lib/sound";
import { downloadReport, buildReport } from "@/lib/report";
import { TeacherEntryContext } from "@/lib/teacherEntry";
import { buildPayload, newAttemptId, retryPending, sendWithRetry, type SendStatus, type SubmissionPayload } from "@/lib/submit";

type Phase = "start" | "exam" | "review" | "results" | "teacher";

interface Resumed {
  name: string;
  order: string[];
  answers: AnswerMap;
  current: number;
  startedAt: string;
}

function readResume(): Resumed | null {
  const attempt = loadAttempt();
  if (!attempt || attempt.submitted) return null;
  if (!attempt.name || !Array.isArray(attempt.order) || attempt.order.length !== DISPLAY_ORDER.length) return null;
  const startedAt = typeof attempt.startedAt === "string" && Number.isFinite(Date.parse(attempt.startedAt))
    ? attempt.startedAt
    : new Date().toISOString();
  return {
    name: attempt.name,
    order: attempt.order,
    answers: attempt.answers ?? {},
    current: attempt.current ?? 0,
    startedAt,
  };
}

export default function App() {
  const resumed = useMemo(() => readResume(), []);

  const [phase, setPhase] = useState<Phase>(resumed ? "exam" : "start");
  const [name, setName] = useState(resumed?.name ?? "");
  const [order, setOrder] = useState<string[]>(resumed?.order ?? DISPLAY_ORDER);
  const [answers, setAnswers] = useState<AnswerMap>(resumed?.answers ?? {});
  const [current, setCurrent] = useState<number>(resumed?.current ?? 0);
  const [startedAt, setStartedAt] = useState<string | null>(resumed?.startedAt ?? null);
  const [grade, setGrade] = useState<ExamGrade | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSoundPref());
  const [returnPhase, setReturnPhase] = useState<Phase>("start");
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const outbox = useRef<SubmissionPayload | null>(null);
  const sending = useRef<SubmissionPayload | null>(null);
  const submissionStarted = useRef(false);

  const questions = useMemo(() => orderedQuestions(order), [order]);

  // Silent background resend on load; only this EXAM_ID's pending payloads are read.
  useEffect(() => {
    void retryPending();
  }, []);

  /* Save progress while the student is in the exam. */
  useEffect(() => {
    if (phase !== "exam" || !name || !startedAt) return;
    saveAttempt({ name, order, answers, current, startedAt, submitted: false });
  }, [phase, name, order, answers, current, startedAt]);

  const toggleSound = useCallback(() => {
    setSoundOn((previous) => {
      saveSoundPref(!previous);
      return !previous;
    });
  }, []);

  const handleStart = useCallback((studentName: string) => {
    const start = new Date().toISOString();
    submissionStarted.current = false;
    outbox.current = null;
    sending.current = null;
    setName(studentName);
    setOrder(DISPLAY_ORDER);
    setAnswers({});
    setCurrent(0);
    setStartedAt(start);
    setGrade(null);
    setSendStatus("idle");
    setPhase("exam");
    saveAttempt({ name: studentName, order: DISPLAY_ORDER, answers: {}, current: 0, startedAt: start, submitted: false });
    if (soundOn) playStart();
  }, [soundOn]);

  const setAnswer = useCallback((id: string, value: unknown) => {
    setAnswers((previous) => ({ ...previous, [id]: value }));
  }, []);

  const handleReview = useCallback(() => {
    setPhase("review");
    window.scrollTo({ top: 0 });
  }, []);

  const sendResult = useCallback((payload: SubmissionPayload) => {
    if (sending.current?.attemptId === payload.attemptId) return;
    outbox.current = payload;
    sending.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((accepted) => {
      if (sending.current?.attemptId === payload.attemptId) sending.current = null;
      if (outbox.current?.attemptId === payload.attemptId) {
        setSendStatus(accepted ? "success" : "failed");
      }
    });
  }, []);

  const handleResend = useCallback(() => {
    if (outbox.current) sendResult(outbox.current);
  }, [sendResult]);

  const handleSubmit = useCallback(() => {
    if (submissionStarted.current) return;
    submissionStarted.current = true;

    const submittedAt = new Date();
    const start = startedAt && Number.isFinite(Date.parse(startedAt)) ? new Date(startedAt) : submittedAt;
    const elapsedMs = Math.max(0, submittedAt.getTime() - start.getTime());
    const frozenAnswers: AnswerMap = { ...answers };
    const finalGrade = gradeExam(questions, frozenAnswers);
    const reportText = buildReport(name, finalGrade);
    const meta = { studentName: name, startAt: start, submitAt: submittedAt, elapsedMs };

    setGrade(finalGrade);
    pushResult({
      name,
      obtained: finalGrade.obtained,
      max: finalGrade.max,
      percent: finalGrade.percent,
      order,
      answers: frozenAnswers,
      correct: finalGrade.correct,
      partial: finalGrade.partial,
      wrong: finalGrade.wrong,
      unanswered: finalGrade.unanswered,
    });
    setAnswers(frozenAnswers);
    clearAttempt();
    setPhase("results");
    setSendStatus("sending");
    if (soundOn) playSubmit();
    window.scrollTo({ top: 0 });

    // Sending never blocks grading, results, or the local TXT report.
    try {
      const payload = buildPayload({
        attemptId: newAttemptId(),
        meta,
        order: questions,
        answers: frozenAnswers,
        reportText,
      });
      outbox.current = payload;
      sendResult(payload);
    } catch {
      outbox.current = null;
      setSendStatus("failed");
    }
  }, [answers, name, order, questions, sendResult, soundOn, startedAt]);

  const handleRestart = useCallback(() => {
    clearAttempt();
    submissionStarted.current = false;
    outbox.current = null;
    sending.current = null;
    setName("");
    setAnswers({});
    setCurrent(0);
    setStartedAt(null);
    setGrade(null);
    setSendStatus("idle");
    setOrder(DISPLAY_ORDER);
    setPhase("start");
    window.scrollTo({ top: 0 });
  }, []);

  const openTeacher = useCallback(() => {
    setReturnPhase(phase === "teacher" ? "start" : phase);
    setPhase("teacher");
    window.scrollTo({ top: 0 });
  }, [phase]);

  const exitTeacher = useCallback(() => {
    setPhase(returnPhase === "teacher" ? "start" : returnPhase);
    window.scrollTo({ top: 0 });
  }, [returnPhase]);

  const editQuestion = useCallback((index: number) => {
    setCurrent(index);
    setPhase("exam");
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <TeacherEntryContext.Provider value={openTeacher}>
      {phase === "start" && (
        <StartScreen onStart={handleStart} soundOn={soundOn} onToggleSound={toggleSound} />
      )}

      {phase === "exam" && (
        <ExamScreen
          name={name}
          questions={questions}
          answers={answers}
          setAnswer={setAnswer}
          current={Math.min(current, questions.length - 1)}
          setCurrent={setCurrent}
          onReview={handleReview}
          soundOn={soundOn}
          onToggleSound={toggleSound}
        />
      )}

      {phase === "review" && (
        <ReviewScreen
          name={name}
          questions={questions}
          answers={answers}
          onEditQuestion={editQuestion}
          onConfirm={handleSubmit}
        />
      )}

      {phase === "results" && grade && (
        <ResultsScreen
          name={name}
          grade={grade}
          onDownload={() => downloadReport(name, grade)}
          onRestart={handleRestart}
          sendStatus={sendStatus}
          onResend={handleResend}
        />
      )}

      {phase === "teacher" && <TeacherArea onExit={exitTeacher} />}
    </TeacherEntryContext.Provider>
  );
}
