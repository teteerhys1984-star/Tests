import { useEffect, useRef, useState, type FormEvent } from "react";
import { ContactFooter } from "@/components/ContactFooter";
import { Lock, VolumeOff, VolumeOn, X } from "@/components/Icons";
import { QUESTIONS, type Answers } from "@/data/exam";
import { EXAM_ID } from "@/config";
import { sendExamSubmission, resendLastSubmission, retryPending } from "@/lib/submission";
import { playExamSound } from "@/lib/audio";
import { readStorage, writeStorage, type Attempt } from "@/lib/storage";
import { ExamView } from "@/views/ExamView";
import { HomeView } from "@/views/HomeView";
import { ResultsView } from "@/views/ResultsView";
import { TeacherView } from "@/views/TeacherView";

const PROGRESS_KEY = `${EXAM_ID}:progress`;
const ATTEMPTS_KEY = `${EXAM_ID}:attempts`;
const MUTE_KEY = `${EXAM_ID}:muted`;
const TEACHER_PASSWORD = "somer173";

type View = "home" | "exam" | "results" | "teacher";

type Progress = {
  name: string;
  answers: Answers;
  started: boolean;
  submitted: boolean;
  startedAt?: string;
  submittedAt?: string;
  submittedAttemptId?: string;
};

const VALID_BRANCH_IDS = new Set(
  QUESTIONS.flatMap((question) => question.branches.map((branch) => branch.id)),
);

function loadProgress(): Progress {
  const raw = readStorage<Partial<Progress> | null>(PROGRESS_KEY, null);
  if (!raw || typeof raw !== "object") {
    return { name: "", answers: {}, started: false, submitted: false };
  }
  const rawAnswers =
    raw.answers && typeof raw.answers === "object"
      ? (raw.answers as Record<string, unknown>)
      : {};
  const answers: Answers = {};
  for (const [branchId, value] of Object.entries(rawAnswers)) {
    if (VALID_BRANCH_IDS.has(branchId) && typeof value === "string") {
      answers[branchId] = value;
    }
  }
  const name = typeof raw.name === "string" ? raw.name.slice(0, 40) : "";
  return {
    name,
    answers,
    started: raw.started === true,
    submitted: raw.submitted === true && name.trim().length > 0,
  };
}

function loadAttempts(): Attempt[] {
  const raw = readStorage<unknown>(ATTEMPTS_KEY, []);
  if (!Array.isArray(raw)) return [];
  const attempts: Attempt[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Partial<Attempt>;
    if (
      typeof record.id !== "string" ||
      typeof record.name !== "string" ||
      !record.answers ||
      typeof record.answers !== "object"
    ) {
      continue;
    }
    if (record.name.trim().length === 0) continue;
    const answers: Answers = {};
    for (const [branchId, value] of Object.entries(
      record.answers as Record<string, unknown>,
    )) {
      if (VALID_BRANCH_IDS.has(branchId) && typeof value === "string") {
        answers[branchId] = value;
      }
    }
    attempts.push({
      id: record.id,
      name: record.name.slice(0, 80),
      answers,
    });
  }
  return attempts;
}

function viewFromProgress(progress: Progress): View {
  if (progress.submitted) return "results";
  if (progress.started && progress.name.trim().length > 0) return "exam";
  return "home";
}

function makeAttemptId(): string {
  return `attempt-${Math.random().toString(36).slice(2, 10)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

/* ------------------------------------------------------------------ */
/* Shared header                                                      */
/* ------------------------------------------------------------------ */

function Header({
  muted,
  onToggleMute,
  onTeacherClick,
  teacherActive,
  onBrandClick,
}: {
  muted: boolean;
  onToggleMute: () => void;
  onTeacherClick: () => void;
  teacherActive: boolean;
  onBrandClick: () => void;
}) {
  return (
    <header className="site-header">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onBrandClick}
          className="flex min-w-0 items-center gap-3 rounded-2xl text-left"
        >
          <span className="brand-mark" aria-hidden="true">
            Aa
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-lg font-extrabold leading-none sm:text-xl">
              English Exam
            </span>
            <span className="mt-0.5 block text-[0.68rem] font-extrabold uppercase tracking-[0.18em] text-coral-dark">
              Grade 4
            </span>
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Turn sounds on" : "Turn sounds off"}
            title={muted ? "Turn sounds on" : "Turn sounds off"}
          >
            {muted ? (
              <VolumeOff className="h-5 w-5" />
            ) : (
              <VolumeOn className="h-5 w-5" />
            )}
            <span className="hidden text-xs font-extrabold lg:inline">
              {muted ? "Sound off" : "Sound on"}
            </span>
          </button>

          {!teacherActive ? (
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={onTeacherClick}
              aria-label="Open Teacher Area"
              title="Teacher Area"
            >
              <Lock className="h-4 w-4" />
              <span className="hidden sm:inline">Teacher Area</span>
            </button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Teacher Area password gate                                         */
/* ------------------------------------------------------------------ */

function TeacherGate({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (password: string) => boolean;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const accepted = onSubmit(password);
    if (!accepted) {
      setError("That password is not correct. Please try again.");
      setPassword("");
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="teacher-gate-title"
        aria-describedby="teacher-gate-description"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close Teacher Area"
        >
          <X className="h-5 w-5" />
        </button>
        <span className="step-num step-lavender" aria-hidden="true">
          <Lock className="h-5 w-5" />
        </span>
        <h2
          id="teacher-gate-title"
          className="mt-3 font-display text-2xl font-extrabold"
        >
          Teacher Area
        </h2>
        <p
          id="teacher-gate-description"
          className="mt-1 text-sm font-semibold leading-relaxed text-ink-soft"
        >
          Enter the teacher password to open the exam key, marking rules and
          student attempts.
        </p>
        <form onSubmit={handleSubmit} className="mt-4" noValidate>
          <label htmlFor="teacher-password" className="field-label">
            Password
          </label>
          <input
            ref={inputRef}
            id="teacher-password"
            name="teacherPassword"
            type="password"
            className="text-input mt-2"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              if (error) setError("");
            }}
            autoComplete="current-password"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "teacher-password-error" : undefined}
          />
          {error ? (
            <p
              id="teacher-password-error"
              role="alert"
              className="form-error mt-3"
            >
              {error}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Enter Teacher Area
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts);
  const [muted, setMuted] = useState<boolean>(
    () => readStorage<boolean>(MUTE_KEY, false) === true,
  );
  const [view, setView] = useState<View>(() => viewFromProgress(progress));
  const [gateOpen, setGateOpen] = useState(false);
  const [sheetsStatus, setSheetsStatus] = useState<"idle" | "sending" | "success" | "failed">(progress.submitted ? "sending" : "idle");
  const [teacherReturnView, setTeacherReturnView] = useState<View>("home");

  /* Automatic saving: answers, name and status are stored as they change. */
  useEffect(() => {
    writeStorage(PROGRESS_KEY, progress);
  }, [progress]);

  useEffect(() => {
    writeStorage(ATTEMPTS_KEY, attempts);
  }, [attempts]);

  useEffect(() => {
    writeStorage(MUTE_KEY, muted);
  }, [muted]);

  useEffect(() => {
    void retryPending().then((status) => {
      if (status === true) setSheetsStatus("success");
      else if (status === false) setSheetsStatus("failed");
      else setSheetsStatus("idle");
    });
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [view]);

  const handleNameChange = (value: string) => {
    setProgress((previous) => ({ ...previous, name: value }));
  };

  const handleStart = (name: string) => {
    const next: Progress = {
      name,
      answers: {},
      started: true,
      submitted: false,
      startedAt: new Date().toISOString(),
      submittedAt: undefined,
      submittedAttemptId: undefined,
    };
    writeStorage(PROGRESS_KEY, next);
    setProgress(next);
    setView("exam");
    playExamSound("start", muted);
  };

  const handleAnswerChange = (branchId: string, value: string) => {
    setProgress((previous) => ({
      ...previous,
      answers: { ...previous.answers, [branchId]: value },
    }));
  };

  /** Submit immediately, save the attempt and show the results straight away. */
  const handleSubmit = () => {
    const name = progress.name.trim() || "Student";
    const submitAt = new Date().toISOString();
    const attempt: Attempt = {
      id: makeAttemptId(),
      name,
      answers: { ...progress.answers },
      startAt: progress.startedAt ?? submitAt,
      submitAt,
    };
    const nextAttempts = [...attempts, attempt];
    const nextProgress: Progress = {
      ...progress,
      name,
      started: true,
      submitted: true,
      submittedAt: submitAt,
      submittedAttemptId: attempt.id,
    };
    writeStorage(ATTEMPTS_KEY, nextAttempts);
    writeStorage(PROGRESS_KEY, nextProgress);
    setAttempts(nextAttempts);
    setProgress(nextProgress);
    setView("results");
    setSheetsStatus("sending");
    void sendExamSubmission({attemptId: attempt.id, studentName: name, startAt: attempt.startAt!, submitAt, answers: attempt.answers}).then(ok => setSheetsStatus(ok ? "success" : "failed"));
    playExamSound("submit", muted);
  };

  const handleNewExam = () => {
    const next: Progress = {
      name: progress.name,
      answers: {},
      started: false,
      submitted: false,
    };
    writeStorage(PROGRESS_KEY, next);
    setProgress(next);
    setView("home");
  };

  const handleDeleteAttempt = (id: string) => {
    setAttempts((previous) => {
      const next = previous.filter((attempt) => attempt.id !== id);
      writeStorage(ATTEMPTS_KEY, next);
      return next;
    });
  };

  const handleToggleMute = () => {
    setMuted((previous) => !previous);
  };

  const openTeacher = () => {
    setTeacherReturnView(view === "teacher" ? "home" : view);
    setGateOpen(true);
  };

  const handleTeacherUnlock = (password: string): boolean => {
    if (password !== TEACHER_PASSWORD) return false;
    setGateOpen(false);
    setView("teacher");
    return true;
  };

  const handleTeacherBack = () => {
    setView(teacherReturnView === "teacher" ? "home" : teacherReturnView);
  };

  const handleBrandClick = () => {
    if (view === "teacher") {
      handleTeacherBack();
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const backLabel =
    teacherReturnView === "exam"
      ? "Back to exam"
      : teacherReturnView === "results"
        ? "Back to results"
        : "Back to start";

  return (
    <div className="page-shell">
      <Header
        muted={muted}
        onToggleMute={handleToggleMute}
        onTeacherClick={openTeacher}
        teacherActive={view === "teacher"}
        onBrandClick={handleBrandClick}
      />

      <div className="flex-1">
        {view === "home" ? (
          <HomeView
            name={progress.name}
            onNameChange={handleNameChange}
            onStart={handleStart}
            onTeacherClick={openTeacher}
          />
        ) : null}

        {view === "exam" ? (
          <ExamView
            name={progress.name}
            answers={progress.answers}
            onChange={handleAnswerChange}
            onSubmit={handleSubmit}
          />
        ) : null}

        {view === "results" ? (
          <ResultsView
            name={progress.name}
            answers={progress.answers}
            onNewExam={handleNewExam}
            sheetsStatus={sheetsStatus}
            onResend={() => { setSheetsStatus("sending"); void resendLastSubmission(progress.submittedAttemptId).then(ok => setSheetsStatus(ok ? "success" : "failed")); }}
          />
        ) : null}

        {view === "teacher" ? (
          <TeacherView
            onBack={handleTeacherBack}
            backLabel={backLabel}
            attempts={attempts}
            onDeleteAttempt={handleDeleteAttempt}
          />
        ) : null}
      </div>

      {view !== "teacher" ? <ContactFooter /> : null}

      {gateOpen ? (
        <TeacherGate
          onClose={() => setGateOpen(false)}
          onSubmit={handleTeacherUnlock}
        />
      ) : null}
    </div>
  );
}
