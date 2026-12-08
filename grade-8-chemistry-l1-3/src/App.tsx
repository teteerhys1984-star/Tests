import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  gradeExam,
  clearState,
  downloadReport,
  loadMuted,
  loadState,
  loadAttempts,
  saveAttempt,
  saveMuted,
  saveState,
  type Answer,
  type AnswerMap,
  type ExamResult,
} from "./lib/core";
import {
  buildPayload,
  hasReceipt,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type AttemptMeta,
  type SendStatus,
} from "./lib/submit";
import { EXAM_ID } from "./config";
import { playStart, playSubmit } from "./lib/sound";
import { QUESTIONS } from "./data/exam";
import { StartScreen } from "./components/StartScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ReviewScreen } from "./components/ReviewScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { TeacherArea } from "./components/TeacherArea";

type Screen = "start" | "quiz" | "review" | "results" | "teacher";

function buildEmptyAnswers(): AnswerMap {
  const map: AnswerMap = {};
  QUESTIONS.forEach((q) =>
    q.parts.forEach((p) => {
      switch (p.kind) {
        case "mcq":
          map[p.id] = { kind: "mcq", value: null };
          break;
        case "tf":
          map[p.id] = { kind: "tf", judgment: null, correction: null };
          break;
        case "fill":
          map[p.id] = {
            kind: "fill",
            values: p.blanks!.map(() => ""),
          };
          break;
        case "match":
          map[p.id] = {
            kind: "match",
            values: p.rows!.map(() => ""),
          };
          break;
      }
    }),
  );
  return map;
}

export default function App() {
  const restored = useMemo(() => loadState(), []);
  const [screen, setScreen] = useState<Screen>(
    restored ? (restored.submitted ? "results" : "quiz") : "start",
  );
  const [name, setName] = useState(restored?.name ?? "");
  const [answers, setAnswers] = useState<AnswerMap>(
    restored?.answers ?? buildEmptyAnswers(),
  );
  const [submitted, setSubmitted] = useState<boolean>(
    restored?.submitted ?? false,
  );
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [result, setResult] = useState<ExamResult | null>(
    restored && restored.submitted
      ? gradeExam(restored.name, restored.answers)
      : null,
  );

  /* معرّف المحاولة: يبقى نفسه في إعادة الإرسال اليدوي، ويُجدَّد عند محاولة جديدة */
  const attemptIdRef = useRef<string>(restored?.attemptId ?? newAttemptId());
  const startedAtRef = useRef<number>(restored?.startedAt ?? Date.now());
  const submittedAtRef = useRef<number>(restored?.submittedAt ?? 0);
  const payloadRef = useRef<ReturnType<typeof buildPayload> | null>(null);
  const [sendStatus, setSendStatus] = useState<SendStatus>(() =>
    restored?.attemptId && hasReceipt(restored.attemptId) ? "success" : "idle",
  );

  /* autosave — answers and progress only */
  useEffect(() => {
    if (screen === "quiz" || screen === "review" || screen === "results") {
      saveState({
        name,
        answers,
        submitted,
        attemptId: attemptIdRef.current,
        startedAt: startedAtRef.current,
        submittedAt: submittedAtRef.current || undefined,
      });
    }
  }, [screen, name, answers, submitted]);

  /* إعادة إرسال ما بقي معلّقاً في المحاولات السابقة لهذا الاختبار فقط */
  useEffect(() => {
    let alive = true;
    void retryPending({ excludeAttemptId: attemptIdRef.current }).then((sent) => {
      if (alive && sent > 0 && hasReceipt(attemptIdRef.current)) {
        setSendStatus("success");
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const setAnswer = useCallback((partId: string, a: Answer) => {
    setAnswers((prev) => ({ ...prev, [partId]: a }));
  }, []);

  const handleStart = useCallback(
    (studentName: string) => {
      const fresh = buildEmptyAnswers();
      attemptIdRef.current = newAttemptId();
      startedAtRef.current = Date.now();
      submittedAtRef.current = 0;
      payloadRef.current = null;
      setName(studentName);
      setAnswers(fresh);
      setSubmitted(false);
      setResult(null);
      setSendStatus("idle");
      saveState({
        name: studentName,
        answers: fresh,
        submitted: false,
        attemptId: attemptIdRef.current,
        startedAt: startedAtRef.current,
      });
      setScreen("quiz");
      playStart(muted);
    },
    [muted],
  );

  const deliver = useCallback((payload: ReturnType<typeof buildPayload>) => {
    payloadRef.current = payload;
    setSendStatus("sending");
    void sendWithRetry(payload).then((ok) => {
      setSendStatus(ok ? "success" : "failed");
    });
  }, []);

  const handleSubmit = useCallback(() => {
    const r = gradeExam(name, answers);
    const now = Date.now();
    submittedAtRef.current = now;
    setResult(r);
    setSubmitted(true);
    saveState({
      name,
      answers,
      submitted: true,
      attemptId: attemptIdRef.current,
      startedAt: startedAtRef.current,
      submittedAt: now,
    });
    saveAttempt({
      name: r.name,
      earned: r.earned,
      max: r.max,
      percent: r.percent,
      correctCount: r.correctCount,
      wrongCount: r.wrongCount,
      blankCount: r.blankCount,
      perQuestion: r.questions.map((q) => ({
        id: q.question.id,
        earned: q.earned,
        max: q.max,
      })),
    });
    const meta: AttemptMeta = {
      attemptId: attemptIdRef.current,
      studentName: name,
      startedAt: startedAtRef.current,
      submittedAt: now,
    };
    deliver(buildPayload(meta, r));
    setScreen("results");
    playSubmit(muted);
    window.scrollTo({ top: 0 });
  }, [name, answers, muted, deliver]);

  const handleResend = useCallback(() => {
    if (payloadRef.current) {
      deliver(payloadRef.current);
      return;
    }
    if (!result) return;
    deliver(
      buildPayload(
        {
          attemptId: attemptIdRef.current,
          studentName: name,
          startedAt: startedAtRef.current,
          submittedAt: submittedAtRef.current || Date.now(),
        },
        result,
      ),
    );
  }, [deliver, result, name]);

  const handleRestart = useCallback(() => {
    clearState();
    const fresh = buildEmptyAnswers();
    attemptIdRef.current = newAttemptId();
    startedAtRef.current = Date.now();
    submittedAtRef.current = 0;
    payloadRef.current = null;
    setAnswers(fresh);
    setSubmitted(false);
    setResult(null);
    setName("");
    setSendStatus("idle");
    setScreen("start");
    window.scrollTo({ top: 0 });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  }, []);

  useEffect(() => {
    if (screen === "results" || screen === "teacher" || screen === "review")
      window.scrollTo({ top: 0 });
  }, [screen]);

  // keep the teacher attempts list fresh when entering the area
  useEffect(() => {
    if (screen === "teacher") loadAttempts();
  }, [screen]);

  if (screen === "teacher") {
    return <TeacherArea onBack={() => setScreen(submitted ? "results" : "quiz")} />;
  }

  if (screen === "results" && result) {
    return (
      <ResultsScreen
        result={result}
        onDownload={() => downloadReport(result)}
        onRestart={handleRestart}
        onOpenTeacher={() => setScreen("teacher")}
        muted={muted}
        onToggleMute={toggleMute}
        sendStatus={sendStatus}
        onResend={handleResend}
        examId={EXAM_ID}
      />
    );
  }

  if (screen === "review") {
    return (
      <ReviewScreen
        name={name}
        answers={answers}
        onBack={() => setScreen("quiz")}
        onConfirm={handleSubmit}
      />
    );
  }

  if (screen === "quiz" && name) {
    return (
      <QuizScreen
        name={name}
        answers={answers}
        setAnswer={setAnswer}
        onSubmit={() => setScreen("review")}
        onRestart={handleRestart}
        muted={muted}
        onToggleMute={toggleMute}
      />
    );
  }

  return (
    <StartScreen
      onStart={handleStart}
      onOpenTeacher={() => setScreen("teacher")}
      onToggleMute={toggleMute}
      muted={muted}
    />
  );
}
