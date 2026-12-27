import { useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  Download,
  MinusCircle,
  Printer,
  RotateCcw,
  Send,
  UserPlus,
  XCircle,
} from "lucide-react";
import { EXAM_QUESTIONS, READING_PASSAGE } from "../examData";
import type { ExamScore } from "../utils/marking";
import { downloadTxtReport } from "../utils/report";
import type { SubmitStatus } from "../utils/submit";

function verdict(score: ExamScore): { title: string; text: string } {
  const p = score.percentage;
  if (p >= 90) return { title: "Outstanding Explorer!", text: "You completed the expedition with excellent English. Brilliant work!" };
  if (p >= 75) return { title: "Great Expedition!", text: "You solved most challenges very well. Keep exploring!" };
  if (p >= 60) return { title: "Good Journey!", text: "You finished the route. Check the answers below and try again to improve." };
  if (p >= 40) return { title: "Keep Trying, Explorer!", text: "You reached the end. Study the explanations and attempt the route again." };
  return { title: "Expedition Complete!", text: "Well done for finishing. Read the explanations carefully and try once more." };
}

export function ResultsPage({
  name,
  score,
  submitStatus,
  onResend,
  onRestart,
  onNewStudent,
}: {
  name: string;
  score: ExamScore;
  submitStatus: SubmitStatus;
  onResend: () => void;
  onRestart: () => void;
  onNewStudent: () => void;
}) {
  const [open, setOpen] = useState<Record<number, boolean>>({ 1: true });
  const v = verdict(score);
  const pct = score.percentage;

  const statusMeta =
    submitStatus === "sent"
      ? { cls: "bg-emerald-50 text-emerald-700 ring-emerald-100", label: "Sent to Google Sheets" }
      : submitStatus === "sending"
        ? { cls: "bg-cyan-50 text-cyan-700 ring-cyan-100", label: "Sending results to Google Sheets…" }
        : submitStatus === "failed"
          ? { cls: "bg-red-50 text-red-600 ring-red-100", label: "Sending failed — your results are saved on this device" }
          : { cls: "bg-slate-50 text-slate-600 ring-slate-200", label: "Results saved on this device" };

  return (
    <div className="map-grid-bg min-h-[calc(100vh-64px)] bg-[#f5f2ec]">
      <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-5 sm:py-6">
        {/* score hero */}
        <div className="animate-slide-up overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm print-shadow-none">
          <div className="bg-[#0a2f52] px-5 py-6 text-center sm:px-8 sm:py-8">
            <p className="mb-1 text-[12px] font-black tracking-[0.2em] text-cyan-300">
              FINAL RESULTS
            </p>
            <h2 className="font-display text-[26px] font-black text-white sm:text-[34px]">{v.title}</h2>
            <p className="mx-auto mt-1 max-w-xl text-[14px] text-slate-200">{v.text}</p>
            <p className="mx-auto mt-3 inline-block rounded-full bg-white/10 px-4 py-1.5 text-[14px] font-bold text-white ring-1 ring-white/25">
              Student: {name}
            </p>
            <div className="mx-auto mt-5 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-2xl bg-white px-2 py-3 sm:py-4">
                <p className="flex items-center justify-center gap-1 text-[11px] font-black tracking-wider text-slate-400">
                  <Award className="h-3.5 w-3.5" /> SCORE
                </p>
                <p className="font-display text-[24px] font-black text-[#0a2f52] sm:text-[32px]">
                  {score.total}
                  <span className="text-[15px] font-extrabold text-slate-400">/100</span>
                </p>
              </div>
              <div className="rounded-2xl bg-white px-2 py-3 sm:py-4">
                <p className="text-[11px] font-black tracking-wider text-slate-400">PERCENT</p>
                <p className="font-display text-[24px] font-black text-cyan-600 sm:text-[32px]">{pct}%</p>
              </div>
              <div className="rounded-2xl bg-white px-2 py-3 sm:py-4">
                <p className="text-[11px] font-black tracking-wider text-slate-400">SUBPARTS</p>
                <p className="font-display text-[15px] font-black text-slate-700 sm:mt-1 sm:text-[17px]">
                  {score.correct} <span className="text-emerald-500">right</span> · {score.incorrect}{" "}
                  <span className="text-red-400">wrong</span>
                </p>
                <p className="text-[12px] font-bold text-slate-400">{score.unanswered} unanswered</p>
              </div>
            </div>
            {/* bar */}
            <div className="mx-auto mt-4 h-3 max-w-2xl overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2 p-4 sm:flex-row sm:p-5 no-print">
            <button
              type="button"
              onClick={() => downloadTxtReport(name, score)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 font-display text-[15px] font-black text-white hover:bg-cyan-500"
            >
              <Download className="h-4.5 w-4.5" /> Download Report (TXT)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-display text-[15px] font-black text-slate-700 hover:border-slate-300"
            >
              <Printer className="h-4.5 w-4.5" /> Print Results
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-display text-[15px] font-black text-slate-500 hover:border-slate-300"
            >
              <RotateCcw className="h-4 w-4" /> Try Again
            </button>
            <button
              type="button"
              onClick={onNewStudent}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3 font-display text-[14px] font-black text-slate-500 hover:border-cyan-300 hover:text-cyan-700"
            >
              <UserPlus className="h-4 w-4" /> New Student
            </button>
          </div>
          <div className="flex items-center gap-2 p-4 sm:p-5 no-print">
            <span
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-bold ring-1 ${statusMeta.cls}`}
            >
              {submitStatus === "sent" && <CheckCircle2 className="h-4 w-4" />}
              {submitStatus === "failed" && <XCircle className="h-4 w-4" />}
              {statusMeta.label}
            </span>
            {submitStatus === "failed" && (
              <button
                type="button"
                onClick={onResend}
                className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-[13px] font-black text-white hover:bg-red-500"
              >
                <Send className="h-4 w-4" /> Resend
              </button>
            )}
          </div>
        </div>

        {/* details */}
        <div className="space-y-3">
          {EXAM_QUESTIONS.map((q) => {
            const subs = score.subparts.filter((s) => s.questionId === q.id);
            const qScore = subs.reduce((a, b) => a + b.score, 0);
            const qMax = subs.reduce((a, b) => a + b.max, 0);
            const isOpen = !!open[q.id];
            return (
              <div
                key={q.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm print-avoid-break print-shadow-none"
              >
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [q.id]: !o[q.id] }))}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 sm:px-5 no-print"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a2f52] font-display text-[16px] font-black text-white">
                    {q.id}
                  </span>
                  <span className="font-display text-[16px] font-black text-slate-900">
                    Question {q.id}
                  </span>
                  <span
                    className={`ml-auto rounded-full px-3 py-1 font-display text-[13px] font-black ${
                      qScore === qMax
                        ? "bg-emerald-100 text-emerald-700"
                        : qScore === 0
                          ? "bg-red-50 text-red-500"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {qScore}/{qMax}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <div className="hidden px-4 pt-3 sm:px-5 print-block">
                  <p className="font-display text-[16px] font-black text-slate-900">
                    Question {q.id} — {qScore}/{qMax} marks
                  </p>
                </div>
                {(isOpen || true) && (
                  <div className={`${isOpen ? "block" : "hidden"} print-block space-y-4 px-4 pb-4 sm:px-5 sm:pb-5`}>
                    {q.id === 5 && (
                      <div className="rounded-xl border border-cyan-200 bg-cyan-50/60 p-3 sm:p-4">
                        <p className="mb-1.5 text-[12px] font-black tracking-wider text-cyan-800">
                          READING PASSAGE — JENNY'S TOWN
                        </p>
                        <p className="text-[14px] leading-relaxed text-slate-700">{READING_PASSAGE}</p>
                      </div>
                    )}
                    {q.subparts.map((s) => {
                      const sc = score.subparts.find((x) => x.subpartId === s.id)!;
                      return (
                        <div key={s.id} className="rounded-xl border border-slate-200">
                          <div
                            className={`flex items-center gap-2 rounded-t-xl px-3 py-2 ${
                              sc.score === sc.max
                                ? "bg-emerald-50"
                                : sc.score === 0
                                  ? "bg-red-50"
                                  : "bg-amber-50"
                            }`}
                          >
                            <span className="font-display text-[14px] font-black text-slate-800">
                              Part {s.part}
                            </span>
                            <span className="text-[12px] font-semibold text-slate-500">{s.instruction}</span>
                            <span className="ml-auto rounded-full bg-white px-2.5 py-0.5 font-display text-[12px] font-black text-slate-700 ring-1 ring-slate-200">
                              {sc.score}/{sc.max}
                            </span>
                          </div>
                          <div className="divide-y divide-slate-100">
                            {sc.items.map((it) => (
                              <div key={it.itemId} className="px-3 py-2.5 sm:px-4">
                                <div className="flex items-start gap-2">
                                  {it.score === it.max ? (
                                    <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-500" />
                                  ) : it.score > 0 ? (
                                    <MinusCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-500" />
                                  ) : (
                                    <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red-400" />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[13px] font-black tracking-wide text-slate-400">
                                      {it.itemId} · {it.score}/{it.max} MARKS
                                    </p>
                                    <p className="mt-0.5 text-[14px] text-slate-700">
                                      <span className="font-bold">Your answer: </span>
                                      <span className={it.correct ? "font-semibold text-emerald-700" : "font-semibold text-slate-900"}>
                                        {it.studentDisplay}
                                      </span>
                                    </p>
                                    <p className="text-[14px] text-slate-700">
                                      <span className="font-bold">Correct answer: </span>
                                      <span className="font-semibold text-[#0a2f52]">{it.correctDisplay}</span>
                                    </p>
                                    <p className="mt-1 rounded-lg bg-slate-50 px-2.5 py-1.5 text-[13px] leading-relaxed text-slate-600">
                                      <span className="font-bold text-slate-700">Why: </span>
                                      {it.explanation}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center text-[13px] text-slate-500 no-print">
          Tip: use Download Report to keep a TXT copy, or Print Results for a paper copy.
        </div>
      </div>
    </div>
  );
}
