import { useEffect, useMemo, useState } from "react";
import type { AnswerMap, AnswerValue, StoredAttempt } from "./types";
import { QUESTION_ORDER, TOTAL_PARTS, getOrderedQuestions } from "./data/questions";
import { gradeExam } from "./lib/math";
import { downloadTextReport } from "./lib/report";
import { StartScreen, TeacherLogin } from "./components/StartScreen";
import { QuestionView } from "./components/QuestionView";
import { ResultDetails, ResultSummary } from "./components/ResultDetails";
import { TeacherArea } from "./components/TeacherArea";
import { ContactBar, SoundToggle, playChime } from "./components/ContactBar";
import { Icons } from "./components/Icons";
import { M } from "./components/MathText";

const ATTEMPT_KEY = "math7-exam-attempt-v1";
const ATTEMPTS_KEY = "math7-exam-attempts-v1";
const SOUND_KEY = "math7-exam-sound-v1";

type Screen = "start" | "exam" | "results" | "teacherLogin" | "teacher";

interface AttemptState {
  name: string;
  started: boolean;
  submitted: boolean;
  order: string[];
  answers: AnswerMap;
  currentQuestion: number;
}

const emptyAttempt = (): AttemptState => ({
  name: "",
  started: false,
  submitted: false,
  order: [...QUESTION_ORDER],
  answers: {},
  currentQuestion: 0,
});

function loadAttempt(): AttemptState {
  try {
    const raw = localStorage.getItem(ATTEMPT_KEY);
    if (!raw) return emptyAttempt();
    const parsed = JSON.parse(raw) as Partial<AttemptState>;
    const validOrder = Array.isArray(parsed.order) &&
      parsed.order.length === QUESTION_ORDER.length &&
      QUESTION_ORDER.every((id) => parsed.order!.includes(id));
    return {
      name: typeof parsed.name === "string" ? parsed.name.slice(0, 60) : "",
      started: Boolean(parsed.started),
      submitted: Boolean(parsed.submitted),
      order: validOrder ? parsed.order! : [...QUESTION_ORDER],
      answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
      currentQuestion: typeof parsed.currentQuestion === "number" ? Math.max(0, Math.min(14, parsed.currentQuestion)) : 0,
    };
  } catch {
    return emptyAttempt();
  }
}

function loadAttempts(): StoredAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function answerExists(answer: AnswerValue | undefined): boolean {
  if (!answer) return false;
  if (answer.kind === "mcq") return answer.value !== null;
  if (answer.kind === "numeric") return answer.value.trim() !== "";
  if (answer.kind === "point") return answer.x.trim() !== "" || answer.y.trim() !== "";
  return answer.value.length > 0;
}

export default function App() {
  const [attempt, setAttempt] = useState<AttemptState>(() => loadAttempt());
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => loadAttempts());
  const [screen, setScreen] = useState<Screen>(() => {
    const saved = loadAttempt();
    return saved.started && saved.submitted && saved.name ? "results" : "start";
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem(SOUND_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const [currentPartId, setCurrentPartId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(ATTEMPT_KEY, JSON.stringify(attempt));
    } catch {
      // يستمر الاختبار في الجلسة حتى إذا منع المتصفح التخزين.
    }
  }, [attempt]);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, soundEnabled ? "on" : "off");
    } catch {
      // تفضيل صوتي غير جوهري.
    }
  }, [soundEnabled]);

  const ordered = useMemo(() => getOrderedQuestions(attempt.order), [attempt.order]);
  const result = useMemo(() => gradeExam(attempt.answers, attempt.order), [attempt.answers, attempt.order]);
  const answeredParts = useMemo(
    () => ordered.flatMap((q) => q.parts).filter((p) => answerExists(attempt.answers[p.id])).length,
    [ordered, attempt.answers],
  );

  const startNew = (name: string) => {
    setAttempt({
      name,
      started: true,
      submitted: false,
      order: [...QUESTION_ORDER],
      answers: {},
      currentQuestion: 0,
    });
    setCurrentPartId(null);
    setScreen("exam");
    playChime("start", soundEnabled);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetToStart = () => {
    setAttempt(emptyAttempt());
    setCurrentPartId(null);
    setScreen("start");
  };

  const submit = () => {
    const finalResult = gradeExam(attempt.answers, attempt.order);
    const submittedAttempt = { ...attempt, submitted: true, started: true };
    setAttempt(submittedAttempt);
    const record: StoredAttempt = {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `attempt-${attempts.length + 1}`,
      name: submittedAttempt.name,
      answers: submittedAttempt.answers,
      order: submittedAttempt.order,
      result: finalResult,
    };
    const nextAttempts = [...attempts, record];
    setAttempts(nextAttempts);
    try {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(nextAttempts));
    } catch {
      // النتيجة الحالية تبقى ظاهرة حتى دون أرشيف محلي.
    }
    setScreen("results");
    playChime("submit", soundEnabled);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const updateAnswer = (partId: string, value: AnswerValue) => {
    setAttempt((prev) => ({
      ...prev,
      answers: { ...prev.answers, [partId]: value },
    }));
  };

  const selectQuestion = (index: number) => {
    setAttempt((prev) => ({ ...prev, currentQuestion: index }));
    setCurrentPartId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const focusPart = (partId: string) => {
    setCurrentPartId(partId);
    window.setTimeout(() => {
      document.getElementById(`part-${partId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 0);
  };

  const questionStatus = (index: number): "none" | "partial" | "all" => {
    const q = ordered[index];
    if (!q) return "none";
    const answered = q.parts.filter((p) => answerExists(attempt.answers[p.id])).length;
    if (answered === 0) return "none";
    return answered === q.parts.length ? "all" : "partial";
  };

  const toggleSound = () => setSoundEnabled((v) => !v);

  if (screen === "teacherLogin") {
    return <TeacherLogin onSuccess={() => setScreen("teacher")} onBack={() => setScreen("start")} />;
  }

  if (screen === "teacher") {
    return (
      <TeacherArea
        attempts={attempts}
        onLogout={() => setScreen("start")}
        onBack={() => setScreen(attempt.started && !attempt.submitted ? "exam" : "start")}
      />
    );
  }

  if (screen === "results" && attempt.name) {
    return (
      <div className="min-h-screen bg-[#F8F7FC]">
        <header className="no-print border-b border-[#E5E0EE] bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <div className="flex items-center gap-2 font-bold text-[#302D40]">
              <Icons.book size={21} className="text-[#7664A8]" /> رياضيات الصف السابع
            </div>
            <SoundToggle enabled={soundEnabled} onToggle={toggleSound} />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">
          <ResultSummary
            name={attempt.name}
            result={result}
            onDownload={() => downloadTextReport(attempt.name, result, attempt.answers, attempt.order)}
            onPrint={() => window.print()}
            onHome={() => setScreen("start")}
          />
          <div className="mb-4 mt-8 flex items-center gap-2">
            <Icons.file size={20} className="text-[#7664A8]" />
            <h2 className="text-xl font-bold text-[#302D40]">الحلول والتصحيح التفصيلي</h2>
          </div>
          <ResultDetails result={result} answers={attempt.answers} order={attempt.order} />
        </main>
        <ContactBar />
      </div>
    );
  }

  if (screen === "exam" && attempt.started && attempt.name) {
    const current = ordered[attempt.currentQuestion] ?? ordered[0];
    return (
      <div className="min-h-screen bg-[#F8F7FC]">
        <header className="no-print sticky top-0 z-30 border-b border-[#E5E0EE] bg-white/95 backdrop-blur">
          <div className="mx-auto max-w-5xl px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-bold text-[#302D40]">
                <Icons.book size={20} className="text-[#7664A8]" />
                <span className="hidden sm:inline">رياضيات الصف السابع</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden text-left text-xs text-[#777286] sm:block">
                  <p className="font-semibold text-[#302D40]">{attempt.name}</p>
                  <p>
                    أُنجز <M tex={String(answeredParts)} /> من <M tex={String(TOTAL_PARTS)} /> فرعًا
                  </p>
                </div>
                <SoundToggle enabled={soundEnabled} onToggle={toggleSound} />
              </div>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F0ECF8]">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#7664A8] to-[#B6A8D8] transition-all"
                style={{ width: `${(answeredParts / TOTAL_PARTS) * 100}%` }}
              />
            </div>
          </div>
        </header>
        <main>
          <QuestionView
            question={current}
            questionIndex={attempt.currentQuestion}
            totalQuestions={ordered.length}
            answers={attempt.answers}
            currentPartId={currentPartId}
            onAnswer={updateAnswer}
            onSelectQuestion={selectQuestion}
            onFocusPart={focusPart}
            onPrev={() => selectQuestion(Math.max(0, attempt.currentQuestion - 1))}
            onNext={() => selectQuestion(Math.min(ordered.length - 1, attempt.currentQuestion + 1))}
            onSubmit={submit}
            isQuestionAnswered={questionStatus}
          />
        </main>
        <ContactBar />
      </div>
    );
  }

  return (
    <StartScreen
      savedName={attempt.started ? attempt.name : ""}
      hasSaved={attempt.started && Boolean(attempt.name)}
      savedSubmitted={attempt.submitted}
      savedProgress={answeredParts}
      totalParts={TOTAL_PARTS}
      soundEnabled={soundEnabled}
      onToggleSound={toggleSound}
      onStart={startNew}
      onResume={() => setScreen(attempt.submitted ? "results" : "exam")}
      onNewAttempt={resetToStart}
      onTeacher={() => setScreen("teacherLogin")}
    />
  );
}

