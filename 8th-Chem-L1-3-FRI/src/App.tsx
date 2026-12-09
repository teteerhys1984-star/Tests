import { useCallback, useEffect, useMemo, useState } from "react";
import { StartScreen } from "@/components/StartScreen";
import { ExamScreen } from "@/components/ExamScreen";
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
import { downloadReport } from "@/lib/report";
import { TeacherEntryContext } from "@/lib/teacherEntry";

type Phase = "start" | "exam" | "results" | "teacher";

interface Resumed {
  name: string;
  order: string[];
  answers: AnswerMap;
  current: number;
}

function readResume(): Resumed | null {
  const a = loadAttempt();
  if (!a || a.submitted) return null;
  if (!a.name || !Array.isArray(a.order) || a.order.length !== DISPLAY_ORDER.length) return null;
  return { name: a.name, order: a.order, answers: a.answers ?? {}, current: a.current ?? 0 };
}

export default function App() {
  const resumed = useMemo(() => readResume(), []);

  const [phase, setPhase] = useState<Phase>(resumed ? "exam" : "start");
  const [name, setName] = useState(resumed?.name ?? "");
  const [order, setOrder] = useState<string[]>(resumed?.order ?? DISPLAY_ORDER);
  const [answers, setAnswers] = useState<AnswerMap>(resumed?.answers ?? {});
  const [current, setCurrent] = useState<number>(resumed?.current ?? 0);
  const [grade, setGrade] = useState<ExamGrade | null>(null);
  const [soundOn, setSoundOn] = useState<boolean>(() => loadSoundPref());
  const [returnPhase, setReturnPhase] = useState<Phase>("start");

  const questions = useMemo(() => orderedQuestions(order), [order]);

  /* الحفظ التلقائي أثناء الاختبار */
  useEffect(() => {
    if (phase !== "exam" || !name) return;
    saveAttempt({ name, order, answers, current, submitted: false });
  }, [phase, name, order, answers, current]);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      saveSoundPref(!prev);
      return !prev;
    });
  }, []);

  const handleStart = useCallback(
    (studentName: string) => {
      const freshOrder = DISPLAY_ORDER;
      setName(studentName);
      setOrder(freshOrder);
      setAnswers({});
      setCurrent(0);
      setGrade(null);
      setPhase("exam");
      saveAttempt({ name: studentName, order: freshOrder, answers: {}, current: 0, submitted: false });
      if (soundOn) playStart();
    },
    [soundOn],
  );

  const setAnswer = useCallback((id: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }, []);

  const handleSubmit = useCallback(() => {
    const g = gradeExam(questions, answers);
    setGrade(g);
    pushResult({
      name,
      obtained: g.obtained,
      max: g.max,
      percent: g.percent,
      order,
      answers,
      correct: g.correct,
      partial: g.partial,
      wrong: g.wrong,
      unanswered: g.unanswered,
    });
    clearAttempt();
    setPhase("results");
    if (soundOn) playSubmit();
    window.scrollTo({ top: 0 });
  }, [questions, answers, name, order, soundOn]);

  const handleRestart = useCallback(() => {
    clearAttempt();
    setName("");
    setAnswers({});
    setCurrent(0);
    setGrade(null);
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

  return (
    <TeacherEntryContext.Provider value={openTeacher}>
      {phase === "start" && (
        <StartScreen
          onStart={handleStart}
          soundOn={soundOn}
          onToggleSound={toggleSound}
        />
      )}

      {phase === "exam" && (
        <ExamScreen
          name={name}
          questions={questions}
          answers={answers}
          setAnswer={setAnswer}
          current={Math.min(current, questions.length - 1)}
          setCurrent={setCurrent}
          onSubmit={handleSubmit}
          soundOn={soundOn}
          onToggleSound={toggleSound}
        />
      )}

      {phase === "results" && grade && (
        <ResultsScreen
          name={name}
          grade={grade}
          onDownload={() => downloadReport(name, grade)}
          onRestart={handleRestart}
        />
      )}

      {phase === "teacher" && <TeacherArea onExit={exitTeacher} />}
    </TeacherEntryContext.Provider>
  );
}
