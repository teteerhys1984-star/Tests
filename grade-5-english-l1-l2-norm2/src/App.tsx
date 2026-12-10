import { useCallback, useEffect, useMemo, useState } from "react";
import { EXAM_TITLE } from "./config";
import { QUESTIONS, progressOf, scoreExam } from "./data/exam";
import { addAttempt, emptyState, loadMuted, loadState, saveMuted, saveState, type ExamState } from "./lib/store";
import { playStart, playSubmit } from "./lib/sound";
import { downloadReport } from "./lib/report";
import { createAttemptId, hasPending, loadLastPayload, loadLastSendStatus, makePayload, retryPending, sendWithRetry, type SendStatus } from "./lib/submission";
import QuestionView from "./components/QuestionView";
import ReviewView from "./components/ReviewView";
import ResultsView from "./components/ResultsView";
import TeacherArea from "./components/TeacherArea";
import ContactBar from "./components/ContactBar";
import { IconArrowLeft, IconArrowRight, IconCap, IconCheck, IconDownload, IconLock, IconSend, IconUser, IconVolume, IconVolumeOff } from "./components/icons";

const useHash = () => {
  const [h, setH] = useState(() => window.location.hash);
  useEffect(() => {
    const f = () => setH(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
};

export default function App() {
  const hash = useHash();
  const [state, setState] = useState<ExamState>(loadState);
  const [muted, setMuted] = useState<boolean>(loadMuted);
  const [nameInput, setNameInput] = useState(state.name);
  const [nameError, setNameError] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [sendStatus, setSendStatus] = useState<SendStatus>(loadLastSendStatus);

  // automatic saving of answers and progress
  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const attemptId = state.submitted ? state.attemptId : "";
    const hadCurrentPending = !!attemptId && hasPending(attemptId);
    if (hadCurrentPending) setSendStatus("sending");
    void retryPending().then(() => {
      if (!attemptId) return;
      if (hasPending(attemptId)) setSendStatus("failed");
      else if (hadCurrentPending) setSendStatus("success");
      else {
        const last = loadLastPayload();
        setSendStatus(last?.attemptId === attemptId ? loadLastSendStatus() : "idle");
      }
    }).catch(() => setSendStatus("failed"));
  }, []);

  const toggleMute = () => {
    setMuted((m) => {
      saveMuted(!m);
      return !m;
    });
  };

  const setAnswer = useCallback((id: string, value: string) => {
    setState((s) => (s.submitted ? s : { ...s, answers: { ...s.answers, [id]: value } }));
  }, []);

  const goTo = (i: number) => {
    setState((s) => ({ ...s, current: Math.max(0, Math.min(QUESTIONS.length - 1, i)) }));
  };

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [state.current, state.started, state.submitted, reviewing]);

  const start = () => {
    const n = nameInput.trim();
    if (!n) {
      setNameError(true);
      return;
    }
    playStart(muted);
    const startAt = new Date().toISOString();
    setReviewing(false);
    setSendStatus("idle");
    setState({ ...emptyState(), name: n, started: true, attemptId: createAttemptId(), startAt });
  };

  const submit = () => {
    if (state.submitted) return;
    const answers = { ...state.answers };
    const now = new Date();
    const parsedStart = state.startAt ? new Date(state.startAt) : now;
    const startAt = Number.isNaN(parsedStart.getTime()) ? now : parsedStart;
    const attemptId = state.attemptId || createAttemptId();
    const payload = makePayload({
      attemptId,
      studentName: state.name,
      startAt,
      submitAt: now,
      answers,
    });
    addAttempt(state.name, answers);
    setState((s) => ({ ...s, submitted: true, attemptId, startAt: startAt.toISOString(), submitAt: now.toISOString() }));
    setReviewing(false);
    setSendStatus("sending");
    playSubmit(muted);
    void sendWithRetry(payload).then((ok) => setSendStatus(ok ? "success" : "failed")).catch(() => setSendStatus("failed"));
  };

  const resend = async () => {
    if (!state.submitted) return;
    const existing = loadLastPayload();
    const attemptId = state.attemptId || existing?.attemptId || createAttemptId();
    const startParsed = new Date(state.startAt);
    const submitParsed = new Date(state.submitAt);
    const startAt = Number.isNaN(startParsed.getTime()) ? new Date() : startParsed;
    const submitAt = Number.isNaN(submitParsed.getTime()) ? new Date() : submitParsed;
    const payload = existing?.attemptId === attemptId
      ? existing
      : makePayload({ attemptId, studentName: state.name, startAt, submitAt, answers: state.answers });
    setSendStatus("sending");
    try { setSendStatus(await sendWithRetry(payload) ? "success" : "failed"); }
    catch { setSendStatus("failed"); }
  };

  const newAttempt = () => {
    setState(emptyState());
    setNameInput("");
    setReviewing(false);
    setSendStatus("idle");
    window.location.hash = "";
  };

  const result = useMemo(() => (state.submitted ? scoreExam(state.answers) : null), [state.submitted, state.answers]);
  const answeredCount = QUESTIONS.reduce((s, q) => s + q.items.filter((i) => (state.answers[i.id] ?? "").trim() !== "").length, 0);
  const totalBranches = QUESTIONS.reduce((s, q) => s + q.items.length, 0);

  /* ───────── teacher area (separate entrance: #/teacher) ───────── */
  if (hash.startsWith("#/teacher")) {
    return (
      <div className="print-pad min-h-screen pb-24">
        <TeacherArea current={state} onExit={() => (window.location.hash = "")} onNewAttempt={newAttempt} />
        <ContactBar />
      </div>
    );
  }

  const header = (
    <header className="no-print border-b border-line bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <IconCap size={22} />
          </span>
          <div className="en min-w-0 leading-tight">
            <p className="truncate text-base font-extrabold">{EXAM_TITLE}</p>
            <p className="truncate text-sm text-muted">English · Semester 1</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3 text-sm font-bold text-primary-dark hover:bg-bg2"
            aria-pressed={muted}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            title={muted ? "Sound is off" : "Sound is on"}
          >
            {muted ? <IconVolumeOff size={18} /> : <IconVolume size={18} />}
            <span className="en hidden sm:inline">{muted ? "Sound off" : "Sound on"}</span>
          </button>
          <a
            href="#/teacher"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-3 text-sm font-bold text-muted hover:bg-bg2"
            aria-label="Teacher area"
          >
            <IconLock size={16} />
            <span className="en hidden sm:inline">Teacher</span>
          </a>
        </div>
      </div>
    </header>
  );

  /* ───────── welcome ───────── */
  if (!state.started) {
    return (
      <div className="min-h-screen pb-24">
        {header}
        <main className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
          <div className="card overflow-hidden">
            <div className="bg-gradient-to-br from-bg2 via-bg2 to-[#fbeaf1] px-6 py-8 sm:px-10">
              <p className="en text-sm font-extrabold uppercase tracking-widest text-primary-dark">Welcome</p>
              <h1 className="en mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">{EXAM_TITLE}</h1>
              <p className="en mt-1 text-lg text-muted">Semester 1 · Lessons 1 &amp; 2</p>
              <p dir="rtl" className="ar mt-3 text-base text-muted">اختبار اللغة الإنجليزية – الصف الخامس – الفصل الأول</p>
            </div>
            <div className="space-y-6 px-6 py-7 sm:px-10">
              <ul className="en space-y-2.5 text-[1.02rem]">
                {[
                  "There are 10 questions. Some have small parts.",
                  "Your answers are saved automatically on this device.",
                  "You can move between the questions as you like.",
                  "There are no hints. Review your answers before submitting to see your result.",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal/50 text-ink"><IconCheck size={14} /></span>
                    {t}
                  </li>
                ))}
              </ul>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  start();
                }}
                className="space-y-3"
              >
                <label htmlFor="student-name" className="flex items-center gap-2 text-base font-extrabold">
                  <IconUser size={18} className="text-primary" />
                  <span className="en">Your name</span>
                  <span dir="rtl" className="ar text-sm font-semibold text-muted">اسم الطالبة</span>
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    setNameError(false);
                  }}
                  maxLength={60}
                  autoComplete="off"
                  dir="auto"
                  className={`field w-full text-lg ${nameError ? "!border-[#C9708F]" : ""}`}
                  placeholder="Write your name"
                  aria-required="true"
                  aria-invalid={nameError}
                />
                {nameError && (
                  <p role="alert" className="text-sm font-bold text-[#B0476F]">
                    <span className="en">Please write your name first.</span> <span dir="rtl" className="ar inline-block">يرجى كتابة الاسم أولاً.</span>
                  </p>
                )}
                <button type="submit" className="btn btn-primary w-full py-3 text-lg">
                  <span className="en">Start the test</span>
                  <IconArrowRight size={20} />
                </button>
              </form>
            </div>
          </div>
        </main>
        <ContactBar />
      </div>
    );
  }

  /* ───────── results ───────── */
  if (state.submitted && result) {
    return (
      <div className="min-h-screen pb-24">
        {header}
        <main className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:py-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="en">
              <h1 className="text-2xl font-extrabold sm:text-3xl">Your results</h1>
              <p className="text-muted">Well done for finishing the test!</p>
            </div>
            <button className="btn btn-primary" onClick={() => downloadReport(state.name, state.answers, result, {
              startAt: state.startAt ? new Date(state.startAt) : undefined,
              submitAt: state.submitAt ? new Date(state.submitAt) : undefined,
            })}>
              <IconDownload size={18} />
              <span className="en">Download report (TXT)</span>
            </button>
          </div>
          <section className="card flex flex-wrap items-center justify-between gap-3 p-4" aria-live="polite">
            <p className="en min-w-0 flex-1 text-sm font-semibold">
              {sendStatus === "sending" && "Sending results to Google Sheets…"}
              {sendStatus === "success" && "The receiving server confirmed this submission."}
              {sendStatus === "failed" && "Delivery was not confirmed. The result is saved for automatic retry when possible."}
              {sendStatus === "idle" && "Delivery has not been confirmed yet."}
            </p>
            <button className="btn btn-ghost" onClick={() => void resend()} disabled={sendStatus === "sending"}>
              <IconSend size={17} /><span className="en">Resend to teacher</span>
            </button>
          </section>
          <ResultsView name={state.name} result={result} />
        </main>
        <ContactBar />
      </div>
    );
  }

  if (reviewing) {
    return (
      <div className="min-h-screen pb-24">
        {header}
        <main className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:py-8">
          <ReviewView
            answers={state.answers}
            answeredCount={answeredCount}
            totalBranches={totalBranches}
            onEdit={(questionIndex) => { goTo(questionIndex); setReviewing(false); }}
            onSubmit={submit}
          />
        </main>
        <ContactBar />
      </div>
    );
  }

  /* ───────── exam ───────── */
  const q = QUESTIONS[state.current] ?? QUESTIONS[0];
  const idx = QUESTIONS.indexOf(q);
  const isLast = idx === QUESTIONS.length - 1;
  const pct = Math.round((answeredCount / totalBranches) * 100);

  return (
    <div className="min-h-screen pb-24">
      {header}
      <main className="mx-auto max-w-4xl space-y-5 px-4 py-5 sm:py-7">
        {/* progress + navigator */}
        <div className="card p-4 sm:p-5">
          <div className="en mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">
              Hello, <b className="text-ink" dir="auto">{state.name}</b>
            </p>
            <p className="text-sm font-bold text-primary-dark tabular-nums">
              {answeredCount} of {totalBranches} parts answered
            </p>
          </div>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-bg2" aria-hidden="true">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
          <nav aria-label="Questions" className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {QUESTIONS.map((qq, i) => {
              const p = progressOf(qq, state.answers);
              const cur = i === idx;
              const base = "relative flex h-11 items-center justify-center rounded-xl border-[1.5px] text-base font-extrabold transition";
              const tone = cur
                ? "border-primary bg-primary text-white"
                : p === "all"
                  ? "border-teal bg-teal/35 text-ink hover:bg-teal/50"
                  : p === "some"
                    ? "border-yellow bg-yellow/35 text-ink hover:bg-yellow/50"
                    : "border-line bg-white text-muted hover:bg-bg2";
              return (
                <button
                  key={qq.id}
                  onClick={() => goTo(i)}
                  className={`${base} ${tone}`}
                  aria-current={cur ? "step" : undefined}
                  aria-label={`Question ${i + 1}: ${p === "all" ? "answered" : p === "some" ? "partly answered" : "not answered"}`}
                >
                  {i + 1}
                  {p === "all" && !cur && <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-teal text-ink"><IconCheck size={10} strokeWidth={3.5} /></span>}
                </button>
              );
            })}
          </nav>
          <div className="en mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-teal/60" /> Answered</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-yellow/70" /> Partly answered</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded border border-line bg-white" /> Not answered</span>
          </div>
        </div>

        <QuestionView q={q} index={idx} answers={state.answers} onChange={setAnswer} />

        {/* bottom navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button className="btn btn-ghost" onClick={() => goTo(idx - 1)} disabled={idx === 0}>
            <IconArrowLeft size={18} />
            <span className="en">Previous</span>
          </button>
          <button className="btn btn-primary order-last w-full sm:order-none sm:w-auto" onClick={() => setReviewing(true)}>
            <IconCheck size={18} />
            <span className="en">Review answers</span>
          </button>
          <button className="btn btn-ghost" onClick={() => goTo(idx + 1)} disabled={isLast}>
            <span className="en">Next</span>
            <IconArrowRight size={18} />
          </button>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
