import { useEffect, useState } from "react";
import { QUESTIONS } from "./data/questions";
import { gradeAll } from "./lib/grading";
import {
  clearState,
  loadMuted,
  loadState,
  pushAttempt,
  saveMuted,
  saveState,
  type Answers,
  type AnswerValue,
} from "./lib/store";
import { playStartChime, playSubmitChime } from "./lib/sound";
import { StartScreen } from "./components/StartScreen";
import { QuizScreen } from "./components/QuizScreen";
import { ResultsScreen } from "./components/ResultsScreen";
import { TeacherArea } from "./components/TeacherArea";

export default function App() {
  /* المسارات: واجهة الطالب افتراضياً، ومنطقة المعلم عبر ‎#/teacher */
  const [route, setRoute] = useState(() => window.location.hash);
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const [muted, setMuted] = useState(loadMuted);
  const toggleMute = () =>
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });

  /* حالة الاختبار — تُستعاد من localStorage عند إعادة التحميل */
  const initial = loadState();
  const [name, setName] = useState<string>(initial?.name ?? "");
  const [answers, setAnswers] = useState<Answers>(initial?.answers ?? {});
  const [submitted, setSubmitted] = useState<boolean>(initial?.submitted ?? false);

  /* حفظ تلقائي عند كل تغيير */
  useEffect(() => {
    if (name) saveState({ name, answers, submitted });
  }, [name, answers, submitted]);

  const handleStart = (studentName: string) => {
    setName(studentName);
    setAnswers({});
    setSubmitted(false);
    saveState({ name: studentName, answers: {}, submitted: false });
    playStartChime(muted);
    window.scrollTo({ top: 0 });
  };

  const handleAnswer = (partId: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [partId]: value }));
  };

  const handleSubmit = () => {
    /* تسليم فوري: بلا رسالة تأكيد ولا نافذة «هل أنت متأكد؟» */
    const summary = gradeAll(QUESTIONS, answers);
    pushAttempt({
      name,
      score: summary.total,
      totalParts: QUESTIONS.reduce((a, q) => a + q.parts.length, 0),
      correct: summary.counts.correct,
      partial: summary.counts.partial,
      wrong: summary.counts.wrong,
      blank: summary.counts.blank,
      perQuestion: summary.perQuestion,
    });
    setSubmitted(true);
    playSubmitChime(muted);
    window.scrollTo({ top: 0 });
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0 });
  };

  const handleHome = () => {
    clearState();
    setName("");
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0 });
  };

  if (route === "#/teacher") {
    return (
      <TeacherArea
        onExit={() => {
          window.location.hash = "";
        }}
      />
    );
  }

  if (!name) {
    return <StartScreen onStart={handleStart} />;
  }

  if (!submitted) {
    return (
      <QuizScreen
        studentName={name}
        answers={answers}
        onAnswer={handleAnswer}
        onSubmit={handleSubmit}
        muted={muted}
        onToggleMute={toggleMute}
      />
    );
  }

  return (
    <ResultsScreen studentName={name} answers={answers} onRetry={handleRetry} onHome={handleHome} />
  );
}
