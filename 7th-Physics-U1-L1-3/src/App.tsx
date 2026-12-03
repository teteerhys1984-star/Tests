import { useCallback, useEffect, useMemo, useState } from "react";
import { ExamScreen } from "./screens/ExamScreen";
import { Intro } from "./screens/Intro";
import { Results } from "./screens/Results";
import { TeacherKey } from "./screens/TeacherKey";
import { QUESTIONS } from "./data/exam";
import { allAnswered, answeredSubCount, gradeExam, totalSubCount } from "./lib/grading";
import { downloadReport } from "./lib/report";
import { playStartSound, playSubmitSound } from "./lib/sound";
import {
  clearState,
  emptyState,
  elapsedMs,
  loadState,
  saveState,
  type PersistedState,
} from "./lib/storage";

const MUTE_KEY = "physics7.muted";

function loadMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function App() {
  const initial = useMemo(() => loadState() ?? emptyState(), []);
  const [state, setState] = useState<PersistedState>(initial);
  const [muted, setMuted] = useState<boolean>(() => loadMuted());
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  /* — الحفظ التلقائي بعد كل تغيير (استعادة بعد التجديد) — */
  useEffect(() => {
    saveState(state);
  }, [state]);

  /* — استعادة الجلسة: إن كانت المحاولة جارية دون وقت مسجّل فنبدأ العدّ من الآن — */
  useEffect(() => {
    if (state.phase === "exam" && state.startEpoch === null) {
      setState((s) => ({ ...s, startEpoch: Date.now() }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* — نبض المؤقّت — */
  useEffect(() => {
    if (state.phase !== "exam") return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [state.phase]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      try {
        window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
      } catch {
        /* تجاهل */
      }
      return next;
    });
  }, []);

  const setAnswer = useCallback((subId: string, value: unknown) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [subId]: value } }));
  }, []);

  const startExam = useCallback(
    (name: string) => {
      if (!muted) playStartSound();
      setState((s) => ({
        ...s,
        phase: "exam",
        name,
        startEpoch: Date.now(),
        answers: {},
        submittedAt: null,
        result: null,
        currentQuestion: 0,
      }));
      setNow(Date.now());
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    [muted]
  );

  const answered = useMemo(
    () => answeredSubCount(QUESTIONS, state.answers),
    [state.answers]
  );
  const total = useMemo(() => totalSubCount(QUESTIONS), []);
  const canSubmit = allAnswered(QUESTIONS, state.answers);

  const submit = useCallback(() => {
    if (!allAnswered(QUESTIONS, state.answers)) return;
    const submittedAt = Date.now();
    const result = gradeExam(state.name, QUESTIONS, state.answers, elapsedMs(state, submittedAt), submittedAt);
    if (!muted) playSubmitSound();
    setState((s) => ({ ...s, phase: "results", result, submittedAt }));
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [state, muted]);

  const retake = useCallback(() => {
    clearState();
    setState(emptyState());
    setNow(Date.now());
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const current = Math.min(Math.max(0, state.currentQuestion), QUESTIONS.length - 1);

  return (
    <>
      {state.phase === "intro" && (
        <Intro
          initialName={state.name}
          muted={muted}
          onToggleMute={toggleMute}
          onStart={startExam}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      {state.phase === "exam" && (
        <ExamScreen
          name={state.name}
          questions={QUESTIONS}
          answers={state.answers}
          setAnswer={setAnswer}
          current={current}
          setCurrent={(index) => {
            setState((s) => ({ ...s, currentQuestion: index }));
            window.scrollTo({ top: 0, behavior: "auto" });
          }}
          elapsed={elapsedMs(state, now)}
          answered={answered}
          total={total}
          canSubmit={canSubmit}
          muted={muted}
          onToggleMute={toggleMute}
          onSubmit={submit}
        />
      )}

      {state.phase === "results" && state.result && (
        <Results
          result={state.result}
          onDownload={() => downloadReport(state.result!)}
          onRetake={retake}
          onOpenTeacher={() => setTeacherOpen(true)}
        />
      )}

      {state.phase === "results" && !state.result && (
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="text-[#C3B5D0]">تعذّر عرض النتيجة المحفوظة.</p>
          <button
            type="button"
            onClick={retake}
            className="mt-4 min-h-12 rounded-xl bg-[#A879D8] px-5 py-3 font-semibold text-[#171024]"
          >
            بدء محاولة جديدة
          </button>
        </div>
      )}

      {teacherOpen && <TeacherKey onClose={() => setTeacherOpen(false)} />}
    </>
  );
}
