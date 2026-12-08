import { useCallback, useEffect, useRef, useState } from "react";
import { ContactBar } from "./components/ContactBar";
import { ExamScreen } from "./components/ExamScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { ReviewScreen } from "./components/ReviewScreen";
import { StartScreen } from "./components/StartScreen";
import { TeacherArea } from "./components/TeacherArea";
import { EXAM } from "./data/exam";
import { gradeAttempt, type Answers, type ExamResult } from "./lib/grading";
import { playStart, playSubmit, setMuted } from "./lib/sound";
import {
  clearState,
  loadSound,
  loadState,
  saveAttempt,
  saveSound,
  saveState,
  type AttemptState,
} from "./lib/store";
import {
  buildPayload,
  newAttemptId,
  retryPending,
  sendWithRetry,
  type SendStatus,
} from "./lib/submit";

type Screen = "start" | "exam" | "review" | "results" | "teacher";

export default function App() {
  /* Read on every mount, so a restored attempt is there on the first paint. */
  const [savedAttempt] = useState(() => loadState());
  const [screen, setScreen] = useState<Screen>("start");
  const [attemptId, setAttemptId] = useState(savedAttempt?.attemptId || "");
  const [name, setName] = useState(savedAttempt?.name ?? "");
  const [startAt, setStartAt] = useState(savedAttempt?.startAt || "");
  const [submitAt, setSubmitAt] = useState(savedAttempt?.submitAt || "");
  const [elapsedSec, setElapsedSec] = useState(savedAttempt?.elapsedSec ?? 0);
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(savedAttempt?.index ?? 0, 0), EXAM.length - 1),
  );
  const [answers, setAnswers] = useState<Answers>(savedAttempt?.answers ?? {});
  const [submitted, setSubmitted] = useState(Boolean(savedAttempt?.submitted));
  const [result, setResult] = useState<ExamResult | null>(null);
  const [sendStatus, setSendStatus] = useState<SendStatus>("idle");
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSound());
  const [hasSaved, setHasSaved] = useState(
    Boolean(savedAttempt && !savedAttempt.submitted && savedAttempt.name.trim()),
  );
  const [ready, setReady] = useState(false);
  const [fromTeacher, setFromTeacher] = useState<Screen>("start");
  const retriedRef = useRef(false);

  /* restore a previous attempt — including the exact question order */
  useEffect(() => {
    setMuted(!soundOn);
    if (savedAttempt && savedAttempt.submitted && savedAttempt.name.trim()) {
      setResult(gradeAttempt(savedAttempt.name, savedAttempt.answers));
      setScreen("results");
    }
    if (window.location.hash === "#teacher") {
      setFromTeacher(savedAttempt?.submitted ? "results" : savedAttempt ? "exam" : "start");
      setScreen("teacher");
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* إعادة إرسال أي نتيجة معلّقة لهذا الاختبار عند فتح التطبيق (بالـ attemptId نفسه) */
  useEffect(() => {
    if (retriedRef.current) return;
    retriedRef.current = true;
    void retryPending();
  }, []);

  /* autosave */
  useEffect(() => {
    if (!ready || !name || screen === "teacher") return;
    const state: AttemptState = {
      attemptId,
      name,
      startAt,
      submitAt: submitAt || undefined,
      elapsedSec: elapsedSec || undefined,
      index,
      answers,
      submitted,
    };
    saveState(state);
  }, [ready, attemptId, name, startAt, submitAt, elapsedSec, index, answers, submitted, screen]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    saveSound(next);
    setMuted(!next);
  };

  const start = (givenName: string) => {
    setName(givenName);
    setAttemptId(newAttemptId());
    setStartAt(new Date().toISOString());
    setSubmitAt("");
    setElapsedSec(0);
    setIndex(0);
    setAnswers({});
    setSubmitted(false);
    setResult(null);
    setSendStatus("idle");
    setHasSaved(false);
    setScreen("exam");
    playStart();
  };

  const resume = () => setScreen("exam");

  const answer = (key: string, value: string | number | string[]) =>
    setAnswers((prev) => ({ ...prev, [key]: value }));

  const goTo = (i: number) => setIndex(Math.min(Math.max(i, 0), EXAM.length - 1));

  const openReview = () => {
    setScreen("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const editFromReview = useCallback((i: number) => {
    setIndex(Math.min(Math.max(i, 0), EXAM.length - 1));
    setScreen("exam");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const sendResult = useCallback(
    async (id: string, studentName: string, startedAt: string, submittedAt: string, elapsed: number, given: Answers) => {
      const payload = buildPayload({
        attemptId: id,
        studentName,
        startAt: startedAt,
        submitAt: submittedAt,
        elapsedSec: elapsed,
        answers: given,
      });
      setSendStatus("sending");
      const ok = await sendWithRetry(payload);
      setSendStatus(ok ? "success" : "failed");
    },
    [],
  );

  const submit = () => {
    const r = gradeAttempt(name, answers);
    const submittedAt = new Date().toISOString();
    const startedAt = startAt || submittedAt;
    const elapsed = Math.max(
      0,
      Math.floor((new Date(submittedAt).getTime() - new Date(startedAt).getTime()) / 1000),
    );
    const id = attemptId || newAttemptId();

    setResult(r);
    setSubmitted(true);
    setAttemptId(id);
    setStartAt(startedAt);
    setSubmitAt(submittedAt);
    setElapsedSec(elapsed);
    setScreen("results");
    saveAttempt({
      attemptId: id,
      name: r.name,
      score: r.score,
      total: r.total,
      percent: r.percent,
      correct: r.correct,
      wrong: r.wrong,
      unanswered: r.unanswered,
      submitAt: submittedAt,
      elapsedSec: elapsed,
    });
    saveState({
      attemptId: id,
      name,
      startAt: startedAt,
      submitAt: submittedAt,
      elapsedSec: elapsed,
      index,
      answers,
      submitted: true,
    });
    playSubmit();
    window.scrollTo({ top: 0, behavior: "smooth" });
    void sendResult(id, name, startedAt, submittedAt, elapsed, answers);
  };

  const resend = () => {
    if (!result) return;
    void sendResult(
      attemptId || newAttemptId(),
      name,
      startAt || submitAt,
      submitAt || new Date().toISOString(),
      elapsedSec,
      answers,
    );
  };

  const restart = () => {
    clearState();
    setName("");
    setAttemptId("");
    setStartAt("");
    setSubmitAt("");
    setElapsedSec(0);
    setAnswers({});
    setIndex(0);
    setSubmitted(false);
    setResult(null);
    setSendStatus("idle");
    setHasSaved(false);
    setScreen("start");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openTeacher = () => {
    setFromTeacher(screen === "teacher" ? fromTeacher : screen);
    setScreen("teacher");
    window.scrollTo({ top: 0 });
  };

  const closeTeacher = () => {
    setScreen(fromTeacher);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden">
      <main className="flex-1">
        {screen === "start" && (
          <StartScreen
            savedName={name}
            hasSavedAttempt={hasSaved}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onStart={start}
            onResume={resume}
          />
        )}

        {screen === "exam" && (
          <ExamScreen
            name={name}
            index={index}
            answers={answers}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onIndex={goTo}
            onAnswer={answer}
            onReview={openReview}
          />
        )}

        {screen === "review" && (
          <ReviewScreen
            name={name}
            answers={answers}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onEdit={editFromReview}
            onBack={() => setScreen("exam")}
            onConfirm={submit}
          />
        )}

        {screen === "results" && result && (
          <ResultsScreen
            result={result}
            sendStatus={sendStatus}
            meta={{ attemptId, startAt, submitAt, elapsedSec }}
            soundOn={soundOn}
            onToggleSound={toggleSound}
            onResend={resend}
            onRestart={restart}
          />
        )}

        {screen === "teacher" && <TeacherArea onBack={closeTeacher} />}
      </main>

      <ContactBar onOpenTeacher={screen === "teacher" ? undefined : openTeacher} />
    </div>
  );
}
