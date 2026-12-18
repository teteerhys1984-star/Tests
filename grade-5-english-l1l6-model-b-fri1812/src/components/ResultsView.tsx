import React from "react";
import {
  CheckCircle2,
  XCircle,
  MinusCircle,
  Download,
  RotateCcw,
  Award,
  Send,
  Loader2,
  CloudCheck,
  CloudOff,
} from "lucide-react";
import type { ExamResult } from "../types/exam";
import {
  downloadTxtReport,
  getDisplayCorrectAnswer,
  getDisplaySubmittedAnswer,
} from "../utils/grading";
import type { SendStatus } from "../utils/submission";
import { CelebrationIllustration } from "./Illustrations";

interface ResultsViewProps {
  result: ExamResult;
  onRetake: () => void;
  sendStatus: SendStatus;
  onResend: () => void;
  isSending: boolean;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  result,
  onRetake,
  sendStatus,
  onResend,
  isSending,
}) => {
  const encouragement =
    result.percentage >= 90
      ? "Wonderful job! You did amazingly well!"
      : result.percentage >= 75
        ? "Great work! Keep shining and learning!"
        : result.percentage >= 50
          ? "Good effort! Review the answers below to learn even more!"
          : "Nice try! Read the explanations below and try again!";

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:py-8">
      {/* Score Summary Card */}
      <div className="overflow-hidden rounded-3xl border-2 border-rose-100 bg-white shadow-lg shadow-rose-100/60">
        <div className="bg-gradient-to-r from-rose-400 via-pink-500 to-violet-600 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                <Award className="h-3.5 w-3.5" />
                <span>Exam Results</span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Well done, {result.studentName}!
              </h1>
              <p className="mt-1 text-sm font-medium text-rose-50 sm:text-base">
                {encouragement}
              </p>
            </div>
            <div className="shrink-0 rounded-2xl bg-white/95 p-2 shadow-md">
              <CelebrationIllustration className="h-24 w-24" />
            </div>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
            <div className="col-span-2 rounded-2xl border-2 border-violet-100 bg-violet-50/70 p-4 text-center sm:col-span-1">
              <div className="text-xs font-bold uppercase tracking-wider text-violet-700">
                Final Score
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-[#2d2438]">
                {result.score} / {result.totalMarks}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-pink-100 bg-pink-50/70 p-4 text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-pink-700">
                Percentage
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-pink-700">
                {result.percentage}%
              </div>
            </div>

            <div className="rounded-2xl border-2 border-emerald-100 bg-emerald-50/70 p-4 text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Correct
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-emerald-700">
                {result.correctCount}
              </div>
            </div>

            <div className="rounded-2xl border-2 border-rose-100 bg-rose-50/70 p-4 text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-700">
                Incorrect
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-rose-700">
                {result.incorrectCount}
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border-2 border-slate-100 bg-slate-50 p-4 text-center sm:col-span-1">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Unanswered
              </div>
              <div className="mt-1 font-display text-2xl font-bold text-slate-700">
                {result.unansweredCount}
              </div>
            </div>
          </div>

          {/* Student Name & Actions */}
          <div className="mt-6 flex flex-col items-stretch justify-between gap-3 border-t border-rose-100 pt-5 sm:flex-row sm:items-center">
            <div className="text-sm font-bold text-[#4b3869]">
              Student Name:{" "}
              <span className="text-base text-pink-600">
                {result.studentName}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => downloadTxtReport(result)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:brightness-105"
              >
                <Download className="h-4 w-4" />
                <span>Download TXT Report</span>
              </button>

              <button
                type="button"
                onClick={onRetake}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-5 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-50"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Start New Attempt</span>
              </button>
            </div>
          </div>

          {/* Sheets delivery status + resend (same attemptId) */}
          {sendStatus !== "idle" && (
            <div className="mt-4 flex flex-col items-stretch justify-between gap-3 rounded-2xl border-2 border-violet-100 bg-violet-50/60 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#43335a]">
                {sendStatus === "sending" ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
                    <span>Sending your result to the teacher&hellip;</span>
                  </>
                ) : sendStatus === "success" ? (
                  <>
                    <CloudCheck className="h-5 w-5 text-emerald-600" />
                    <span>Your result was delivered to the teacher.</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="h-5 w-5 text-rose-600" />
                    <span>
                      Could not send your result now. It is saved on this
                      device and will be re-sent automatically when the exam
                      opens again.
                    </span>
                  </>
                )}
              </div>
              {sendStatus === "failed" && (
                <button
                  type="button"
                  onClick={onResend}
                  disabled={isSending}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-violet-300 bg-white px-5 py-2.5 text-sm font-bold text-violet-800 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>Resend Result</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Detailed Review of All 15 Main Questions & 45 Sub-questions */}
      <div className="mt-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#2d2438]">
          Detailed Answer Review
        </h2>

        {result.gradedQuestions.map((gq) => (
          <div
            key={gq.question.id}
            className="rounded-3xl border-2 border-violet-100 bg-white p-5 shadow-xs sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 pb-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#2d2438] sm:text-xl">
                  Question {gq.question.number}
                </h3>
                <p className="text-sm font-medium text-[#5c4d73]">
                  {gq.question.instruction}
                </p>
              </div>
              <span className="rounded-full bg-violet-100 px-3.5 py-1 text-xs font-extrabold text-violet-800">
                {gq.marksAwarded} / 3 marks
              </span>
            </div>

            {gq.question.passage && (
              <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/40 px-4 py-3 text-sm text-[#4a3520]">
                <strong>Passage:</strong> {gq.question.passage.title}
              </div>
            )}

            <div className="mt-4 space-y-3">
              {gq.items.map((item) => {
                const sq = item.subQuestion;
                const statusBadge = !item.isAnswered ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                    <MinusCircle className="h-3.5 w-3.5" />
                    Unanswered (0/1)
                  </span>
                ) : item.isCorrect ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Correct (1/1)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                    <XCircle className="h-3.5 w-3.5" />
                    Incorrect (0/1)
                  </span>
                );

                const cardColor = !item.isAnswered
                  ? "border-slate-200 bg-slate-50/60"
                  : item.isCorrect
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-rose-200 bg-rose-50/40";

                return (
                  <div
                    key={sq.id}
                    className={`rounded-2xl border-2 p-4 ${cardColor}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white font-display text-xs font-bold text-[#4b3869] shadow-xs">
                          {sq.label}
                        </span>
                        <div className="text-sm font-bold text-[#2d2438] sm:text-base">
                          {sq.promptArabic ? (
                            <span>
                              Translate:{" "}
                              <span
                                dir="rtl"
                                lang="ar"
                                className="rounded-lg bg-amber-100 px-2 py-0.5 text-base font-bold text-[#3b2314]"
                              >
                                {sq.promptArabic}
                              </span>
                            </span>
                          ) : sq.matchPrompt ? (
                            sq.matchPrompt
                          ) : (
                            <span className="whitespace-pre-line">
                              {sq.prompt}
                            </span>
                          )}
                        </div>
                      </div>
                      {statusBadge}
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                      <div className="rounded-xl bg-white/85 px-3 py-2">
                        <span className="font-semibold text-slate-500">
                          Your Answer:{" "}
                        </span>
                        <span
                          className={`font-bold ${
                            item.isCorrect
                              ? "text-emerald-700"
                              : item.isAnswered
                                ? "text-rose-700"
                                : "text-slate-500"
                          }`}
                        >
                          {getDisplaySubmittedAnswer(sq, item.submittedAnswer)}
                        </span>
                      </div>
                      <div className="rounded-xl bg-white/85 px-3 py-2">
                        <span className="font-semibold text-slate-500">
                          Correct Answer:{" "}
                        </span>
                        <span className="font-bold text-emerald-700">
                          {getDisplayCorrectAnswer(sq)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2.5 rounded-xl bg-white/70 px-3 py-2 text-xs font-medium text-[#43335a] sm:text-sm">
                      <strong className="text-violet-800">Explanation: </strong>
                      {sq.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
