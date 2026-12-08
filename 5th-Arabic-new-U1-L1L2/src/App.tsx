import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ContactBar from "./components/ContactBar";
import QuizScreen from "./components/QuizScreen";
import ResultsScreen from "./components/ResultsScreen";
import StartScreen from "./components/StartScreen";
import TeacherArea from "./components/TeacherArea";
import { DISPLAY_ORDER } from "./data/questions";
import { gradeTest } from "./lib/grade";
import { buildReport, downloadReport, safeFileName } from "./lib/report";
import { safePlay } from "./lib/sound";
import {
  clearAttempt,
  isSoundMuted,
  loadAttempt,
  nextRecordId,
  questionsFor,
  saveAttempt,
  saveRecord,
  setSoundMuted as persistMute,
  validOrder,
  type Attempt,
} from "./lib/storage";

type View = "start" | "quiz" | "results" | "teacher";

export default function App() {
  const [view, setView] = useState<View>("start");
  const [returnTo, setReturnTo] = useState<View>("start");

  const [name, setName] = useState("");
  const [order, setOrder] = useState<string[]>(() => [...DISPLAY_ORDER]);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [current, setCurrent] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [recordId, setRecordId] = useState<number | null>(null);
  const [muted, setMuted] = useState<boolean>(() => isSoundMuted());
  const [hasSaved, setHasSaved] = useState(false);
  const restored = useRef(false);

  /* ---------- استعادة المحاولة المحفوظة ---------- */
  useEffect(() => {
    const a = loadAttempt();
    if (!a || restored.current) return;
    restored.current = true;
    setName(a.name);
    setOrder(validOrder(a.order));
    setAnswers(a.answers);
    setCurrent(Math.min(Math.max(a.current, 0), DISPLAY_ORDER.length - 1));
    setSubmitted(a.submitted);
    setHasSaved(true);
    if (a.submitted) setView("results");
  }, []);

  const questions = useMemo(() => questionsFor(order), [order]);
  const result = useMemo(
    () => gradeTest(questions, answers),
    [questions, answers]
  );

  /* ---------- الحفظ التلقائي ---------- */
  const persist = useCallback((patch: Partial<Attempt>) => {
    const base: Attempt = {
      v: 1,
      name,
      order,
      answers,
      current,
      submitted,
      ...(patch as Partial<Attempt>),
    };
    saveAttempt(base);
  }, [name, order, answers, current, submitted]);

  useEffect(() => {
    if (!hasSaved && view === "start") return;
    persist({});
  }, [persist, view, hasSaved]);

  /* ---------- الصوت ---------- */
  const toggleMute = () => {
    setMuted((m) => {
      persistMute(!m);
      return !m;
    });
  };

  /* ---------- بدء الاختبار ---------- */
  const start = () => {
    if (!name.trim()) return;
    setOrder([...DISPLAY_ORDER]);
    setAnswers({});
    setCurrent(0);
    setSubmitted(false);
    setRecordId(null);
    setHasSaved(true);
    saveAttempt({
      v: 1,
      name: name.trim(),
      order: [...DISPLAY_ORDER],
      answers: {},
      current: 0,
      submitted: false,
    });
    setView("quiz");
    safePlay("start", muted);
    window.scrollTo({ top: 0 });
  };

  const resume = () => {
    setView("quiz");
    safePlay("start", muted);
    window.scrollTo({ top: 0 });
  };

  /* ---------- تغيير إجابة ---------- */
  const answer = (qid: string, value: any) => {
    setAnswers((prev) => {
      const next = { ...prev, [qid]: value };
      saveAttempt({
        v: 1,
        name,
        order,
        answers: next,
        current,
        submitted,
      });
      return next;
    });
  };

  const goCurrent = (i: number) => {
    const clamped = Math.min(Math.max(i, 0), questions.length - 1);
    setCurrent(clamped);
    saveAttempt({ v: 1, name, order, answers, current: clamped, submitted });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------- التسليم الفوري ---------- */
  const submit = () => {
    const res = gradeTest(questions, answers);
    const id = recordId ?? nextRecordId();
    setRecordId(id);
    saveRecord({
      id,
      name: name.trim() || "طالبة",
      order,
      answers,
      total: res.total,
      marks: res.marks,
      percent: res.percent,
    });
    setSubmitted(true);
    saveAttempt({
      v: 1,
      name,
      order,
      answers,
      current,
      submitted: true,
    });
    safePlay("submit", muted);
    setView("results");
    window.scrollTo({ top: 0 });
  };

  /* ---------- تقرير TXT ---------- */
  const download = () => {
    const text = buildReport({
      name: name.trim() || "طالبة",
      order,
      questions,
      answers,
      result,
    });
    downloadReport(text, safeFileName(name.trim()));
  };

  /* ---------- إعادة الاختبار ---------- */
  const restart = () => {
    clearAttempt();
    setName("");
    setOrder([...DISPLAY_ORDER]);
    setAnswers({});
    setCurrent(0);
    setSubmitted(false);
    setRecordId(null);
    setHasSaved(false);
    setView("start");
    window.scrollTo({ top: 0 });
  };

  const openTeacher = () => {
    setReturnTo(view === "teacher" ? "start" : view);
    setView("teacher");
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    document.title =
      view === "teacher"
        ? "منطقة المعلم – اختبار اللغة العربية"
        : view === "results"
          ? "النتائج – اختبار اللغة العربية – الصف الخامس"
          : "اختبار اللغة العربية – الصف الخامس";
  }, [view]);

  return (
    <div className="flex min-h-screen flex-col bg-paper paper-grid">
      {view === "teacher" ? (
        <>
          <TeacherArea onExit={() => setView(returnTo)} />
          <div className="flex-1" />
          <ContactBar />
        </>
      ) : view === "results" ? (
        <>
          <ResultsScreen
            name={name.trim() || "طالبة"}
            questions={questions}
            result={result}
            onDownload={download}
            onRestart={restart}
            muted={muted}
            onToggleMute={toggleMute}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      ) : view === "quiz" ? (
        <>
          <QuizScreen
            studentName={name.trim() || "طالبة"}
            questions={questions}
            answers={answers}
            current={current}
            onCurrent={goCurrent}
            onAnswer={answer}
            onSubmit={submit}
            muted={muted}
            onToggleMute={toggleMute}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      ) : (
        <>
          <StartScreen
            name={name}
            onName={setName}
            onStart={start}
            onResume={hasSaved && !submitted ? resume : null}
            muted={muted}
            onToggleMute={toggleMute}
            onOpenTeacher={openTeacher}
          />
          <div className="flex-1" />
          <ContactBar />
        </>
      )}
    </div>
  );
}
