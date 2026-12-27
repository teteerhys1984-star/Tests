import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Lock,
  Printer,
  Send,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import {
  EXAM_QUESTIONS,
  READING_PASSAGE,
  READING_SOURCE,
  TOTAL_MARKS,
  type Subpart,
} from "../examData";
import { scoreExam, type ExamScore } from "../utils/marking";
import {
  clearAttempts,
  loadAttempts,
  type AnswerState,
  type StoredAttempt,
} from "../utils/storage";
import {
  listPending,
  removePending,
  submitToSheets,
  type SubmissionPayload,
  type SubmitResult,
} from "../utils/submit";

const PASSWORD = "somer173";

function SubpartKey({ sub }: { sub: Subpart }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white print-avoid-break">
      <div className="border-b border-slate-100 bg-slate-50 px-3 py-2 sm:px-4">
        <p className="font-display text-[14px] font-black text-[#0a2f52]">
          Question {sub.questionId} · Part {sub.part} — {sub.marks} marks
        </p>
        <p className="text-[13px] font-semibold text-slate-600">{sub.instruction}</p>
        <p className="mt-1 text-[12px] text-slate-500">
          <span className="font-bold text-slate-600">Source: </span>
          {sub.lesson} · {sub.workbookPattern}
        </p>
        <p className="text-[12px] text-slate-500">
          <span className="font-bold text-slate-600">Marking: </span>
          {sub.markingNote}
        </p>
      </div>
      <div className="space-y-2 p-3 sm:p-4">
        {sub.kind === "choose-form" &&
          sub.items.map((it) => (
            <div key={it.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">
                {it.id}: {it.lead} ___ {it.tail}
              </p>
              <p className="text-slate-600">
                Options: {it.options.map((o) => `${o.label}. ${o.text}`).join(" · ")}
              </p>
              <p className="font-bold text-emerald-700">
                Answer: {it.answer}. {it.answerText} (2 marks)
              </p>
              <p className="text-slate-500">Why: {it.explanation}</p>
            </div>
          ))}
        {sub.kind === "wordbank" &&
          sub.sentences.map((s) => (
            <div key={s.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">
                {s.id}: {s.before} ___ {s.after}
              </p>
              <p className="font-bold text-emerald-700">Answer: {s.answer} (2 marks)</p>
              <p className="text-slate-500">Why: {s.explanation}</p>
            </div>
          ))}
        {sub.kind === "wordbank" && (
          <p className="text-[12.5px] text-slate-500">
            Word box: {sub.bank.join(", ")}. Extra word (if any) must stay unused.
          </p>
        )}
        {(sub.kind === "map-mcq" || sub.kind === "mini-mcq" || sub.kind === "reading-mcq") &&
          sub.items.map((it) => (
            <div key={it.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">
                {it.id}: {it.prompt}
              </p>
              <p className="text-slate-600">
                Options: {it.options.map((o) => `${o.label}. ${o.text}`).join(" · ")}
              </p>
              <p className="font-bold text-emerald-700">
                Answer: {it.answer} (2 marks)
              </p>
              <p className="text-slate-500">Why: {it.explanation}</p>
            </div>
          ))}
        {sub.kind === "truefalse" &&
          sub.items.map((it) => (
            <div key={it.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">
                {it.id}: {it.prompt}
              </p>
              <p className="font-bold text-emerald-700">
                Answer: {it.answer ? "True" : "False"} (2 marks)
              </p>
              <p className="text-slate-500">Why: {it.explanation}</p>
            </div>
          ))}
        {sub.kind === "matching" &&
          sub.pairs.map((p) => (
            <div key={p.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">{p.id}: {p.left}</p>
              <p className="font-bold text-emerald-700">Answer: {p.answer} (2 marks)</p>
              <p className="text-slate-500">Why: {p.explanation}</p>
            </div>
          ))}
        {sub.kind === "matching" && (
          <p className="text-[12.5px] text-slate-500">Right pool: {sub.rightPool.join(" | ")}</p>
        )}
        {sub.kind === "ordering" &&
          sub.items.map((it) => (
            <div key={it.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">
                {it.id}: {it.shuffled.join(" / ")}
              </p>
              <p className="font-bold text-emerald-700">Answer: {it.correctSentence} (2 marks; 1 if all words are used and the first word is correct)</p>
              <p className="text-slate-500">Why: {it.explanation}</p>
            </div>
          ))}
        {sub.kind === "fill" &&
          sub.items.map((it) => (
            <div key={it.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">
                {it.id}: {it.before} ___ {it.after}
              </p>
              <p className="font-bold text-emerald-700">Answer: {it.answer} (2 marks; capitals and spaces ignored)</p>
              <p className="text-slate-500">Why: {it.explanation}</p>
            </div>
          ))}
        {sub.kind === "fill-double" &&
          sub.items.map((it) => (
            <div key={it.id} className="rounded-lg bg-slate-50 px-3 py-2 text-[13.5px]">
              <p className="font-bold text-slate-800">
                {it.id}: {it.before} ___ ___ {it.middle}
              </p>
              <p className="font-bold text-emerald-700">
                Answer: {it.answerBe} + {it.answerVerb} (1 + 1 marks)
              </p>
              <p className="text-slate-500">Why: {it.explanation}</p>
            </div>
          ))}
      </div>
    </div>
  );
}

function AttemptReview({ attempt, onClose }: { attempt: StoredAttempt; onClose: () => void }) {
  const score: ExamScore = useMemo(() => scoreExam(attempt.answers as AnswerState), [attempt]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-3">
          <p className="font-display text-[16px] font-black text-[#0a2f52]">
            {attempt.name} — {attempt.total}/100 ({attempt.percentage}%)
          </p>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl bg-slate-100 px-3 py-1.5 text-[13px] font-bold text-slate-600 hover:bg-slate-200"
          >
            Close
          </button>
        </div>
        <div className="space-y-3 p-4">
          {EXAM_QUESTIONS.map((q) => (
            <div key={q.id} className="rounded-xl border border-slate-200">
              <p className="border-b border-slate-100 bg-slate-50 px-3 py-2 font-display text-[14px] font-black">
                Question {q.id}
              </p>
              <div className="space-y-2 p-3">
                {q.subparts.map((s) => {
                  const sc = score.subparts.find((x) => x.subpartId === s.id)!;
                  return (
                    <div key={s.id} className="rounded-lg border border-slate-100">
                      <p className="bg-slate-50 px-2.5 py-1.5 text-[13px] font-bold">
                        Part {s.part} — {sc.score}/{sc.max}
                      </p>
                      <div className="divide-y divide-slate-50">
                        {sc.items.map((it) => (
                          <div key={it.itemId} className="flex items-start gap-2 px-2.5 py-1.5 text-[13px]">
                            {it.score === it.max ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                            ) : (
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                            )}
                            <div>
                              <p className="font-bold text-slate-700">
                                {it.itemId} [{it.score}/{it.max}]
                              </p>
                              <p className="text-slate-600">Student: {it.studentDisplay}</p>
                              <p className="text-slate-600">Correct: {it.correctDisplay}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TeacherArea({ onBack }: { onBack: () => void }) {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"key" | "attempts" | "print" | "sheets">("key");
  const [attempts, setAttempts] = useState<StoredAttempt[]>(() => loadAttempts());
  const [review, setReview] = useState<StoredAttempt | null>(null);
  const [pending, setPending] = useState<SubmissionPayload[]>(() => listPending());
  const [sheetsMsg, setSheetsMsg] = useState("");
  const refreshPending = () => setPending(listPending());

  const resendOne = async (p: SubmissionPayload) => {
    setSheetsMsg("Sending…");
    const res: SubmitResult = await submitToSheets(p);
    refreshPending();
    setSheetsMsg(res.ok ? `Sent (${res.attempts} attempt(s)).` : `Failed: ${res.error}`);
  };
  const resendAll = async () => {
    if (pending.length === 0) return;
    setSheetsMsg("Sending all pending…");
    const results = await Promise.all(pending.map((p) => submitToSheets(p)));
    refreshPending();
    const ok = results.filter((r) => r.ok).length;
    setSheetsMsg(`Done: ${ok}/${results.length} sent.`);
  };
  const dropPending = (attemptId: string) => {
    removePending(attemptId);
    refreshPending();
    setSheetsMsg("Removed from the pending queue.");
  };

  if (!authed) {
    return (
      <div className="map-grid-bg flex min-h-[calc(100vh-64px)] items-center justify-center bg-[#f5f2ec] px-3 py-8">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-[#0a2f52] px-6 py-5 text-center">
            <span className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <Lock className="h-6 w-6 text-cyan-300" />
            </span>
            <h2 className="font-display text-[22px] font-black text-white">Teacher Area</h2>
            <p className="text-[13px] text-slate-300">Answer key and results are protected.</p>
          </div>
          <div className="space-y-3 p-6">
            <label htmlFor="tpass" className="text-[14px] font-bold text-slate-700">
              Password
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
              <input
                id="tpass"
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => {
                  setPw(e.target.value);
                  setErr("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (pw === PASSWORD) setAuthed(true);
                    else setErr("Incorrect password. Please try again.");
                  }
                }}
                placeholder="Enter teacher password…"
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 py-3 pl-10 pr-12 text-[15px] font-semibold outline-none focus:border-cyan-500 focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                title={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {err && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-[13px] font-bold text-red-600 ring-1 ring-red-100">
                {err}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                if (pw === PASSWORD) setAuthed(true);
                else setErr("Incorrect password. Please try again.");
              }}
              className="w-full rounded-xl bg-[#0a2f52] py-3 font-display text-[15px] font-black text-white hover:bg-[#0f3d68]"
            >
              Open Teacher Area
            </button>
            <button
              type="button"
              onClick={onBack}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-[14px] font-bold text-slate-500 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Exam
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="map-grid-bg min-h-[calc(100vh-64px)] bg-[#f5f2ec]">
      <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-5 sm:py-6">
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-bold text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div className="ml-auto flex gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {(
              [
                { k: "key", label: "Exam & Key", icon: BookOpen },
                { k: "attempts", label: "Attempts", icon: Users },
                { k: "sheets", label: "Sheets", icon: Send },
                { k: "print", label: "Print", icon: Printer },
              ] as const
            ).map((t) => (
              <button
                key={t.k}
                type="button"
                onClick={() => setTab(t.k)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-black ${
                  tab === t.k ? "bg-[#0a2f52] text-white" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>
        </div>

        {tab === "key" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-[#0a2f52] p-4 text-white sm:p-5">
              <h2 className="font-display text-[20px] font-black">Examination & Answer Key</h2>
              <p className="mt-1 text-[13.5px] text-slate-200">
                7 questions · 14 subparts · 50 items · {TOTAL_MARKS} marks. Every item is worth 2
                marks. Order is mixed (7, 9, 5, 10, 8, 6, 8) — never in textbook sequence. One
                reading passage only (Question 5).
              </p>
              <div className="mt-3 grid gap-2 text-[12.5px] sm:grid-cols-3">
                <div className="rounded-xl bg-white/10 p-2.5 ring-1 ring-white/20">
                  <span className="font-black text-cyan-200">Q1 L7 · Q2 L9 · Q3 L5 · Q4 L10</span>
                  <br />Hobbies · Directions · Subjects · Present continuous
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 ring-1 ring-white/20">
                  <span className="font-black text-cyan-200">Q5 L8 · Q6 L6 · Q7 L8</span>
                  <br />Reading (Jenny) · Home · Town places
                </div>
                <div className="rounded-xl bg-white/10 p-2.5 ring-1 ring-white/20">
                  <span className="font-black text-cyan-200">Partial credit</span>
                  <br />Q4B 1+1 · Ordering 1 if first word correct
                </div>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-cyan-200 bg-white p-4 sm:p-5">
              <p className="mb-1 font-display text-[15px] font-black text-[#0a2f52]">
                The single reading passage (Question 5)
              </p>
              <p className="mb-2 text-[12px] font-semibold text-slate-500">{READING_SOURCE}</p>
              <p className="rounded-xl bg-slate-50 p-3 text-[14px] leading-relaxed text-slate-700">
                {READING_PASSAGE}
              </p>
            </div>

            {EXAM_QUESTIONS.map((q) => (
              <div key={q.id} className="space-y-2">
                <h3 className="font-display text-[17px] font-black text-[#0a2f52]">
                  Question {q.id}
                </h3>
                <div className="grid gap-3">
                  {q.subparts.map((s) => (
                    <SubpartKey key={s.id} sub={s} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "attempts" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4">
              <Users className="h-5 w-5 text-cyan-600" />
              <p className="font-display text-[16px] font-black text-[#0a2f52]">
                Student Attempts ({attempts.length})
              </p>
              <span className="text-[12px] text-slate-400">Stored on this device only. No time data is kept.</span>
              {attempts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearAttempts();
                    setAttempts([]);
                  }}
                  className="ml-auto flex items-center gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-[13px] font-bold text-red-500 hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" /> Clear
                </button>
              )}
            </div>
            {attempts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <FileText className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                <p className="font-bold text-slate-500">No attempts yet on this device.</p>
                <p className="text-[13px] text-slate-400">
                  Submitted exams from this browser will appear here for review.
                </p>
              </div>
            ) : (
              <div className="grid gap-2">
                {attempts.map((a, i) => (
                  <div
                    key={`${a.name}-${i}`}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0a2f52] font-display text-[16px] font-black text-white">
                      {a.name.trim().charAt(0).toUpperCase() || "?"}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-800">{a.name}</p>
                      <p className="text-[12.5px] text-slate-500">
                        {a.correct} correct · {a.incorrect} incorrect · {a.unanswered} unanswered
                      </p>
                    </div>
                    <span className="ml-auto rounded-full bg-slate-100 px-3 py-1.5 font-display text-[14px] font-black text-[#0a2f52]">
                      {a.total}/100
                    </span>
                    <button
                      type="button"
                      onClick={() => setReview(a)}
                      className="rounded-xl bg-cyan-600 px-3 py-2 text-[13px] font-black text-white hover:bg-cyan-500"
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "sheets" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4">
              <Send className="h-5 w-5 text-cyan-600" />
              <p className="font-display text-[16px] font-black text-[#0a2f52]">
                Google Sheets Submissions
              </p>
              <span className="text-[12px] text-slate-400">
                Failed submissions are queued locally and retried automatically on the next load.
              </span>
              {pending.length > 0 && (
                <button
                  type="button"
                  onClick={resendAll}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 px-3 py-2 text-[13px] font-black text-white hover:bg-cyan-500"
                >
                  <Send className="h-4 w-4" /> Resend all ({pending.length})
                </button>
              )}
            </div>

            {sheetsMsg && (
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-[13px] font-semibold text-slate-600 ring-1 ring-slate-200">
                {sheetsMsg}
              </p>
            )}

            {pending.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <FileText className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                <p className="font-bold text-slate-500">No pending submissions.</p>
                <p className="text-[13px] text-slate-400">
                  Submitted results are delivered automatically. Failed ones will appear here.
                </p>
              </div>
            ) : (
              <div className="grid gap-2">
                {pending.map((p) => (
                  <div
                    key={p.attemptId}
                    className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-slate-800">
                        {p.studentName || "(no name)"} · {p.examTitle}
                      </p>
                      <p className="text-[12px] text-slate-500">
                        attemptId: {p.attemptId} · {p.summary.score}/{p.summary.total} (
                        {p.summary.percent}%)
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void resendOne(p)}
                        className="rounded-xl bg-cyan-600 px-3 py-2 text-[13px] font-black text-white hover:bg-cyan-500"
                      >
                        Resend
                      </button>
                      <button
                        type="button"
                        onClick={() => dropPending(p.attemptId)}
                        className="rounded-xl bg-slate-100 px-3 py-2 text-[13px] font-black text-slate-500 hover:bg-slate-200"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "print" && (
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 no-print">
              <p className="font-display text-[16px] font-black text-[#0a2f52]">Print Center</p>
              <p className="mb-3 text-[13.5px] text-slate-500">
                Print the full examination with the answer key, or the student attempts list. The
                print layout is clean and paper-friendly.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0a2f52] px-4 py-3 font-display text-[14px] font-black text-white hover:bg-[#0f3d68]"
                >
                  <Printer className="h-4 w-4" /> Print Exam + Answer Key
                </button>
              </div>
            </div>
            {/* print content */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-display text-[20px] font-black">English Exam – Grade 4 (Print Copy)</h2>
              <p className="text-[13px] text-slate-500">
                Lessons 5–10 · 7 questions · 14 subparts · 100 marks · Name: _______________
              </p>
              <div className="mt-4 space-y-4">
                {EXAM_QUESTIONS.map((q) => (
                  <div key={q.id} className="print-avoid-break rounded-xl border border-slate-200 p-3">
                    <p className="font-display text-[15px] font-black">Question {q.id}</p>
                    {q.id === 5 && (
                      <p className="mt-1 rounded-lg bg-slate-50 p-2 text-[12px] leading-relaxed">
                        {READING_PASSAGE}
                      </p>
                    )}
                    {q.subparts.map((s) => (
                      <div key={s.id} className="mt-2">
                        <p className="text-[13px] font-bold">
                          Part {s.part} — {s.instruction} [{s.marks} marks]
                        </p>
                        <p className="text-[12px] text-slate-500">
                          Key:{" "}
                          {s.kind === "choose-form" && s.items.map((i) => `${i.id}=${i.answer}`).join(", ")}
                          {s.kind === "wordbank" && s.sentences.map((x) => `${x.id}=${x.answer}`).join(", ")}
                          {(s.kind === "map-mcq" || s.kind === "mini-mcq" || s.kind === "reading-mcq") &&
                            s.items.map((i) => `${i.id}=${i.answer}`).join(", ")}
                          {s.kind === "truefalse" && s.items.map((i) => `${i.id}=${i.answer ? "True" : "False"}`).join(", ")}
                          {s.kind === "matching" && s.pairs.map((p) => `${p.id}→${p.answer}`).join("; ")}
                          {s.kind === "ordering" && s.items.map((i) => `${i.id}: ${i.correctSentence}`).join(" | ")}
                          {s.kind === "fill" && s.items.map((i) => `${i.id}=${i.answer}`).join(", ")}
                          {s.kind === "fill-double" && s.items.map((i) => `${i.id}=${i.answerBe} ${i.answerVerb}`).join(", ")}
                        </p>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {review && <AttemptReview attempt={review} onClose={() => setReview(null)} />}
    </div>
  );
}
