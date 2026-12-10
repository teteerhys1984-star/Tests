import { useMemo, useState } from "react";
import { LESSON_META, TOTAL_PARTS } from "../data/quiz";
import { downloadTextFile, latexToPlain } from "../lib/report";
import type { PartResult, Submission } from "../types";
import { BrandMark } from "./Art";
import { ContactBar } from "./ContactBar";
import {
  CheckIcon,
  ChevronDownIcon,
  DownloadIcon,
  LockIcon,
  PrinterIcon,
  RefreshIcon,
  ScoreIcon,
  SparkleIcon,
  UserIcon,
  XIcon,
} from "./Icons";
import { PlainText, RichText } from "./TeX";
import { gradeLabel, type SendStatus } from "../lib/submit";

const statusMeta = {
  correct: { label: "صحيحة", className: "bg-[#91BEB5]/15 text-[#4C7A71] border-[#91BEB5]/45", icon: "check" },
  partial: { label: "جزئية", className: "bg-[#D6B979]/15 text-[#8D712D] border-[#D6B979]/50", icon: "partial" },
  wrong: { label: "خاطئة", className: "bg-[#F4E5EC] text-[#9A6A82] border-[#DDAFC3]/60", icon: "x" },
  blank: { label: "غير مجابة", className: "bg-[#F0EDF6] text-[#817B8D] border-[#E8E3ED]", icon: "blank" },
} as const;

function StatusChip({ status }: { status: keyof typeof statusMeta }) {
  const meta = statusMeta[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-semibold ${meta.className}`}>
      {status === "correct" ? <CheckIcon className="h-2.5 w-2.5" strokeWidth={3} /> : status === "wrong" ? <XIcon className="h-2.5 w-2.5" strokeWidth={3} /> : null}
      {meta.label}
    </span>
  );
}

function ScoreRing({ score, total }: { score: number; total: number }) {
  const percentage = total ? Math.round((score / total) * 100) : 0;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={`النتيجة ${score} من ${total}`}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#F0EDF6" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#796A9E"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[28px] font-extrabold leading-none text-[#302D3A]">{score}</span>
        <span className="mt-1 text-[10px] text-[#817B8D]">من {total}</span>
      </div>
    </div>
  );
}

function UnitRows({ part }: { part: PartResult }) {
  if (part.units.length === 0) return null;
  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-[#E8E3ED]">
      <table className="w-full border-collapse text-[10px]">
        <thead>
          <tr className="bg-[#F0EDF6] text-[#796A9E]">
            <th className="px-2 py-1.5 text-right font-semibold">المعيار / الفرع</th>
            <th className="px-2 py-1.5 text-right font-semibold">إجابتك</th>
            <th className="px-2 py-1.5 text-right font-semibold">النموذج</th>
            <th className="px-2 py-1.5 text-center font-semibold">العلامة</th>
          </tr>
        </thead>
        <tbody>
          {part.units.map((unit) => (
            <tr key={unit.id} className="border-t border-[#EDE9F2] align-top text-[#4A4554]">
              <td className="px-2 py-1.5"><RichText text={unit.label} /></td>
              <td className="px-2 py-1.5"><PlainText text={unit.student || "—"} /></td>
              <td className="px-2 py-1.5 text-[#817B8D]"><RichText text={unit.model} /></td>
              <td className="whitespace-nowrap px-2 py-1.5 text-center font-semibold text-[#796A9E]" dir="ltr">
                {unit.earned} / {unit.points}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SubmissionDetails({
  submission,
  interactive = true,
}: {
  submission: Submission;
  interactive?: boolean;
}) {
  const [openQuestions, setOpenQuestions] = useState<string[]>(
    submission.questions.map((question) => question.questionId),
  );
  const allOpen = openQuestions.length === submission.questions.length;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-[#302D3A]">التصحيح التفصيلي</h2>
          <p className="mt-0.5 text-[11px] text-[#817B8D]">إجابتك، الإجابة النموذجية، التفسير، والعلامات الجزئية لكل فرع.</p>
        </div>
        {interactive ? (
          <button
            type="button"
            onClick={() =>
              setOpenQuestions(allOpen ? [] : submission.questions.map((question) => question.questionId))
            }
            className="rounded-xl border border-[#E8E3ED] bg-white px-3 py-1.5 text-[10px] font-medium text-[#796A9E] transition-colors hover:bg-[#F0EDF6]"
          >
            {allOpen ? "طيّ الكل" : "عرض الكل"}
          </button>
        ) : null}
      </div>

      <div className="space-y-2.5">
        {submission.questions.map((question, index) => {
          const open = openQuestions.includes(question.questionId);
          return (
            <section key={question.questionId} className="overflow-hidden rounded-2xl border border-[#E8E3ED] bg-white">
              <button
                type="button"
                onClick={() =>
                  interactive
                    ? setOpenQuestions((current) =>
                        current.includes(question.questionId)
                          ? current.filter((id) => id !== question.questionId)
                          : [...current, question.questionId],
                      )
                    : undefined
                }
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-2 bg-[#FBF9FD] px-3.5 py-3 text-right transition-colors hover:bg-[#F4F2F8]"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#796A9E] text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] font-bold text-[#302D3A]">{question.title}</span>
                    <span className="mt-0.5 block text-[9px] text-[#817B8D]">{question.parts.length} فروع</span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#796A9E] ring-1 ring-[#E8E3ED]" dir="ltr">
                    {question.earned} / {question.points}
                  </span>
                  <ChevronDownIcon className={`h-4 w-4 text-[#A99BC8] transition-transform ${open ? "rotate-180" : ""}`} />
                </span>
              </button>

              {open ? (
                <div className="space-y-2 p-2.5 sm:p-3">
                  {question.parts.map((part) => (
                    <div key={part.partId} className="rounded-xl border border-[#E8E3ED] bg-[#FDFCFE] p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[#F4E5EC] px-1 text-[10px] font-bold text-[#9A6A82]">{part.label}</span>
                          <StatusChip status={part.status} />
                        </div>
                        <span className="text-[10px] font-bold text-[#796A9E]" dir="ltr">{part.earned} / {part.points}</span>
                      </div>
                      <div className="mt-2 grid gap-2 md:grid-cols-2">
                        <div className="rounded-lg bg-[#F8F7FC] px-2.5 py-2">
                          <p className="text-[9px] font-semibold text-[#817B8D]">إجابتك</p>
                          <p className="mt-0.5 text-[11px] leading-6 text-[#302D3A]">
                            <PlainText text={part.studentAnswer || "لم تُجب"} />
                          </p>
                        </div>
                        <div className="rounded-lg bg-[#F0EDF6]/65 px-2.5 py-2">
                          <p className="text-[9px] font-semibold text-[#817B8D]">الإجابة النموذجية</p>
                          <p className="mt-0.5 text-[11px] leading-6 text-[#302D3A]"><RichText text={part.modelAnswer} /></p>
                        </div>
                      </div>
                      <div className="mt-2 rounded-lg border border-[#91BEB5]/30 bg-[#91BEB5]/8 px-2.5 py-2">
                        <p className="flex items-center gap-1 text-[9px] font-semibold text-[#4C7A71]">
                          <SparkleIcon className="h-3 w-3" /> التفسير العلمي
                        </p>
                        <p className="mt-0.5 text-[11px] leading-6 text-[#3E554F]"><RichText text={part.explanation} /></p>
                      </div>
                      <UnitRows part={part} />
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function PrintReport({ submission }: { submission: Submission }) {
  return (
    <div className="print-only p-6 text-right" dir="rtl">
      <h1 className="text-xl font-bold">تقرير اختبار {LESSON_META.subject} — {LESSON_META.grade}</h1>
      <p className="mt-1 text-sm">{LESSON_META.unit} — {LESSON_META.lessonNumber}: {LESSON_META.title}</p>
      <p className="text-sm">اسم الطالبة: {submission.studentName}</p>
      <p className="text-sm">العلامة النهائية: {submission.score} من {submission.total} — النسبة: {submission.percentage}%</p>
      <p className="text-sm">صحيحة: {submission.correct} — جزئية: {submission.partial} — خاطئة: {submission.wrong} — غير مجابة: {submission.blank}</p>
      <hr className="my-3 border-[#E8E3ED]" />
      {submission.questions.map((question, index) => (
        <section key={question.questionId} className="mb-3 break-inside-avoid">
          <h2 className="text-sm font-bold">السؤال {index + 1}: {question.title} — {question.earned} / {question.points}</h2>
          {question.parts.map((part) => (
            <div key={part.partId} className="mb-1 text-xs">
              <p className="font-semibold">الفرع ({part.label}) — {part.earned} / {part.points} — {statusMeta[part.status].label}</p>
              <p>إجابة الطالبة: {latexToPlain(part.studentAnswer) || "لم تُجب"}</p>
              <p>الإجابة النموذجية: {latexToPlain(part.modelAnswer)}</p>
              <p>التفسير: {latexToPlain(part.explanation)}</p>
              {part.units.length > 1 ? (
                <div className="mt-0.5 ps-3">
                  {part.units.map((unit) => (
                    <p key={unit.id}>• {latexToPlain(unit.label)}: {unit.earned} / {unit.points} — إجابة الطالبة: {latexToPlain(unit.student) || "—"} — النموذج: {latexToPlain(unit.model)}</p>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

export function Results({
  submission,
  onRetry,
  onTeacher,
  sendStatus = "idle",
  onResend,
}: {
  submission: Submission;
  onRetry: () => void;
  onTeacher: () => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const stats = useMemo(
    () => [
      { label: "صحيحة", value: submission.correct, color: "text-[#4C7A71]", bg: "bg-[#91BEB5]/15" },
      { label: "جزئية", value: submission.partial, color: "text-[#8D712D]", bg: "bg-[#D6B979]/15" },
      { label: "خاطئة", value: submission.wrong, color: "text-[#9A6A82]", bg: "bg-[#F4E5EC]" },
      { label: "غير مجابة", value: submission.blank, color: "text-[#817B8D]", bg: "bg-[#F0EDF6]" },
    ],
    [submission],
  );

  return (
    <div className="min-h-screen bg-[#F8F7FC]">
      <header className="border-b border-[#E8E3ED] bg-white no-print">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandMark size={36} />
            <div>
              <p className="text-sm font-bold text-[#302D3A]">نتيجة الاختبار</p>
              <p className="text-[10px] text-[#817B8D]">{LESSON_META.title} · {LESSON_META.grade}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadTextFile(submission)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-[#F0EDF6] px-3 py-1.5 text-[11px] font-semibold text-[#796A9E] transition-colors hover:bg-[#E7E2F0]"
            >
              <DownloadIcon className="h-4 w-4" />
              <span className="hidden sm:inline">تنزيل التقرير TXT</span>
              <span className="sm:hidden">TXT</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-[#E8E3ED] bg-white px-3 py-1.5 text-[11px] font-medium text-[#4A4554] transition-colors hover:bg-[#F8F7FC]"
            >
              <PrinterIcon className="h-4 w-4 text-[#796A9E]" />
              <span className="hidden sm:inline">طباعة</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-6 sm:py-6 no-print">
        <section className="overflow-hidden rounded-[24px] border border-[#E8E3ED] bg-white shadow-[0_6px_26px_rgba(48,45,58,0.045)]">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FBF9FD] px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4E5EC] text-[#9A6A82]">
                <UserIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] text-[#817B8D]">اسم الطالبة</p>
                <h1 className="text-lg font-extrabold text-[#302D3A] sm:text-xl">{submission.studentName}</h1>
                <p className="mt-0.5 text-[10px] text-[#817B8D]">{LESSON_META.unit} · {LESSON_META.lessonNumber}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#91BEB5]/40 bg-[#91BEB5]/12 px-3 py-1 text-[10px] font-semibold text-[#4C7A71]">
              <CheckIcon className="h-3 w-3" /> تم تسليم الاختبار
            </span>
          </div>

          <div className="grid items-center gap-4 px-4 py-5 sm:px-6 md:grid-cols-[auto_1fr]">
            <div className="flex justify-center md:justify-start">
              <ScoreRing score={submission.score} total={submission.total} />
            </div>
            <div>
              <div className="flex flex-wrap items-end gap-3">
                <div>
                  <p className="text-[10px] text-[#817B8D]">النسبة المئوية</p>
                  <p className="text-2xl font-extrabold text-[#796A9E]"><span dir="ltr">{submission.percentage}%</span></p>
                </div>
                <div className="mb-1 rounded-xl bg-[#F0EDF6] px-3 py-1 text-[10px] font-medium text-[#796A9E]">
                  العلامة النهائية <span className="font-bold" dir="ltr">{submission.score} / {submission.total}</span>
                </div>
                <div className="mb-1 rounded-xl bg-[#91BEB5]/15 px-3 py-1 text-[10px] font-bold text-[#4C7A71]">
                  التقدير: {gradeLabel(submission.percentage)}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.label} className={`rounded-xl ${stat.bg} px-3 py-2`}>
                    <p className={`text-lg font-bold ${stat.color}`} dir="ltr">{stat.value}</p>
                    <p className="text-[9px] text-[#817B8D]">{stat.label}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[9px] leading-4 text-[#817B8D]">تُحسب هذه العدادات على مستوى فروع الأسئلة الـ<span dir="ltr">{TOTAL_PARTS}</span>.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E8E3ED] bg-[#FBF9FD] px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#E8E3ED] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#796A9E] transition-colors hover:bg-[#F0EDF6]"
            >
              <RefreshIcon className="h-4 w-4" /> محاولة جديدة
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile(submission)}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#796A9E] px-3.5 py-2 text-[11px] font-bold text-white transition-colors hover:bg-[#6B5C90]"
            >
              <DownloadIcon className="h-4 w-4" /> تنزيل التقرير الكامل
            </button>
          </div>
        </section>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E8E3ED] bg-white px-3.5 py-2.5 text-[10px] text-[#817B8D]">
          <ScoreIcon className="h-4 w-4 shrink-0 text-[#A99BC8]" />
          التصحيح تم آلياً وفق مفتاح إجابة الدرس، والإجابات النصية قُبلت بمعايير علمية لا بمطابقة حرفية.
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8E3ED] bg-white px-3.5 py-2.5 text-[10px] text-[#817B8D]">
          <span>
            {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلم…"}
            {sendStatus === "success" && "تم إرسال النتيجة إلى المعلم بنجاح."}
            {sendStatus === "failed" && "تعذّر تأكيد إرسال النتيجة — حُفظت محلياً وستُعاد تلقائياً عند فتح الاختبار."}
            {sendStatus === "idle" && "لم يُرسل بعد."}
          </span>
          {sendStatus === "failed" && onResend ? (
            <button
              type="button"
              onClick={onResend}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-[#796A9E] px-3 py-1.5 text-[10px] font-bold text-white transition-colors hover:bg-[#6B5C90]"
            >
              <RefreshIcon className="h-3.5 w-3.5" /> إعادة الإرسال
            </button>
          ) : null}
        </div>

        <div className="mt-4">
          <SubmissionDetails submission={submission} />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onTeacher}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] text-[#817B8D] hover:text-[#796A9E]"
          >
            <LockIcon className="h-3.5 w-3.5" /> منطقة المعلم
          </button>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-medium text-[#796A9E] hover:bg-[#F0EDF6]"
          >
            <RefreshIcon className="h-3.5 w-3.5" /> البدء من جديد
          </button>
        </div>
      </main>

      <PrintReport submission={submission} />
      <div className="no-print">
        <ContactBar compact />
      </div>
    </div>
  );
}
