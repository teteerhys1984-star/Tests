"use client";

import {
  DownloadIcon,
  PrinterIcon,
  UserIcon,
} from "@/components/Icons";
import { SectionBadge } from "@/components/SectionBadge";
import { formatScore } from "@/lib/arabic-normalize";
import { downloadTxtReport } from "@/lib/report-txt";
import type { ExamSection, GradedAttempt, GradedStatus } from "@/lib/types";
import Link from "next/link";
import { useState } from "react";

interface ResultsViewProps {
  result: GradedAttempt;
  showNewAttemptLink?: boolean;
}

type FilterMode = "all" | ExamSection | "review";

function statusMeta(status: GradedStatus): {
  label: string;
  classes: string;
} {
  switch (status) {
    case "correct":
      return {
        label: "صحيحة",
        classes: "border-[#315C50]/25 bg-[#315C50]/10 text-[#315C50]",
      };
    case "partial":
      return {
        label: "جزئية",
        classes: "border-[#C99A55]/45 bg-[#F1E5CB] text-[#6E4F1D]",
      };
    case "wrong":
      return {
        label: "خاطئة",
        classes: "border-[#B86B62]/35 bg-[#F9ECEA] text-[#8B3F37]",
      };
    case "unanswered":
      return {
        label: "غير مجابة",
        classes: "border-[#E6E4D9] bg-[#F0EFE7] text-[#778078]",
      };
  }
}

function getEncouragementLabel(percentage: number): string {
  if (percentage >= 90) return "أداء متميّز ومستوى راقٍ في اللغة العربية";
  if (percentage >= 75) return "أداء جيد جداً، واصل هذا الجهد الطيّب";
  if (percentage >= 60) return "أداء جيد، وتفيدك مراجعة القواعد والتفسيرات أدناه";
  return "بداية طيّبة، راجع الإجابات النموذجية والقواعد لتعزيز فهمك";
}

export function ResultsView({
  result,
  showNewAttemptLink = true,
}: ResultsViewProps) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const filteredQuestions = result.questions.filter((q) => {
    if (filter === "all") return true;
    if (filter === "review") {
      return q.branches.some((b) => b.status !== "correct");
    }
    return q.section === filter;
  });

  return (
    <div className="space-y-6">
      {/* Main Score Summary Card */}
      <div className="card-calm p-6 sm:p-8 print-break-inside-avoid">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E6E4D9] bg-[#F0EFE7] px-3.5 py-1 text-xs font-medium text-[#28352F]">
              <UserIcon className="h-3.5 w-3.5 text-[#315C50]" />
              <span>اسم الطالب:</span>
              <span className="font-bold text-[#315C50]">
                {result.studentName}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-[#28352F] sm:text-3xl">
              نتيجة اختبار اللغة العربية
            </h1>
            <p className="text-sm text-[#778078]">
              {getEncouragementLabel(result.percentage)}
            </p>
            <p className="num-en text-xs text-[#778078]">
              رمز المحاولة: <span dir="ltr">{result.attemptCode}</span>
            </p>
          </div>

          {/* Total Score Box */}
          <div className="flex items-center gap-5 rounded-2xl border border-[#315C50]/20 bg-[#F8F7F2] px-6 py-5">
            <div className="text-center">
              <div className="text-xs font-medium text-[#778078]">
                العلامة النهائية
              </div>
              <div dir="ltr" className="num-en mt-1 text-4xl font-bold text-[#315C50] sm:text-5xl">
                {formatScore(result.totalScore)}
                <span className="text-lg font-medium text-[#778078]">
                  /{formatScore(result.maxScore)}
                </span>
              </div>
            </div>
            <div className="h-12 w-px bg-[#E6E4D9]" />
            <div className="text-center">
              <div className="text-xs font-medium text-[#778078]">
                النسبة المئوية
              </div>
              <div className="num-en mt-1 text-3xl font-bold text-[#C99A55] sm:text-4xl">
                {formatScore(result.percentage)}%
              </div>
            </div>
          </div>
        </div>

        {/* Section Breakdown */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#E6E4D9] pt-6 sm:grid-cols-3">
          {result.sections.map((sec) => (
            <div
              key={sec.section}
              className="rounded-xl border border-[#E6E4D9] bg-[#FDFCF9] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <SectionBadge section={sec.section} label={sec.label} />
                <span dir="ltr" className="num-en text-sm font-bold text-[#28352F]">
                  {formatScore(sec.earned)} / {formatScore(sec.max)}
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#F0EFE7]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, sec.percentage))}%`,
                    backgroundColor:
                      sec.section === "reading"
                        ? "#315C50"
                        : sec.section === "grammar"
                        ? "#C99A55"
                        : "#759B82",
                  }}
                />
              </div>
              <div className="num-en mt-1.5 text-left text-xs text-[#778078]">
                {formatScore(sec.percentage)}%
              </div>
            </div>
          ))}
        </div>

        {/* Answer Status Counters */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[#315C50]/20 bg-[#315C50]/[0.05] px-4 py-3 text-center">
            <div className="num-en text-2xl font-bold text-[#315C50]">
              {result.correctCount}
            </div>
            <div className="text-xs font-medium text-[#28352F]">
              إجابات صحيحة
            </div>
          </div>
          <div className="rounded-xl border border-[#C99A55]/35 bg-[#F1E5CB]/55 px-4 py-3 text-center">
            <div className="num-en text-2xl font-bold text-[#8A652A]">
              {result.partialCount}
            </div>
            <div className="text-xs font-medium text-[#28352F]">
              إجابات جزئية
            </div>
          </div>
          <div className="rounded-xl border border-[#B86B62]/30 bg-[#F9ECEA]/70 px-4 py-3 text-center">
            <div className="num-en text-2xl font-bold text-[#8B3F37]">
              {result.wrongCount}
            </div>
            <div className="text-xs font-medium text-[#28352F]">
              إجابات خاطئة
            </div>
          </div>
          <div className="rounded-xl border border-[#E6E4D9] bg-[#F0EFE7] px-4 py-3 text-center">
            <div className="num-en text-2xl font-bold text-[#778078]">
              {result.unansweredCount}
            </div>
            <div className="text-xs font-medium text-[#28352F]">
              غير مجابة
            </div>
          </div>
        </div>
        <p className="num-en mt-2 text-xs text-[#778078]">
          مجموع الفروع المصحّحة: {result.totalBranches} فرعاً موزّعة على 10 أسئلة رئيسية.
        </p>

        {/* Action Buttons */}
        <div className="no-print mt-6 flex flex-wrap items-center gap-3 border-t border-[#E6E4D9] pt-5">
          <button
            type="button"
            onClick={() => downloadTxtReport(result)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#315C50] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#26493F] cursor-pointer"
          >
            <DownloadIcon className="h-4 w-4" />
            <span>تنزيل التقرير (TXT)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6E4D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#28352F] transition-colors hover:border-[#315C50] hover:bg-[#F8F7F2] cursor-pointer"
          >
            <PrinterIcon className="h-4 w-4 text-[#315C50]" />
            <span>طباعة النتيجة</span>
          </button>

          {showNewAttemptLink && (
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E6E4D9] bg-[#F0EFE7] px-4 py-2.5 text-sm font-medium text-[#28352F] transition-colors hover:border-[#759B82]"
            >
              العودة إلى صفحة البداية
            </Link>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="no-print flex flex-wrap items-center gap-2">
        {(
          [
            { id: "all", label: "جميع الأسئلة (10)" },
            { id: "reading", label: "الفهم القرائي (4)" },
            { id: "grammar", label: "قواعد اللغة (3)" },
            { id: "dictation", label: "الإملاء (3)" },
            { id: "review", label: "تحتاج مراجعة" },
          ] as { id: FilterMode; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            className={`num-en rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              filter === item.id
                ? "border-[#315C50] bg-[#315C50] text-white"
                : "border-[#E6E4D9] bg-white text-[#28352F] hover:border-[#759B82]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Detailed Question-by-Question Review */}
      {filteredQuestions.length === 0 ? (
        <div className="card-calm p-8 text-center text-sm text-[#315C50]">
          ممتاز! جميع الفروع في هذا الاختبار صحيحة بالكامل ولا توجد أسئلة تحتاج إلى مراجعة.
        </div>
      ) : (
        <div className="space-y-5">
          {filteredQuestions.map((q) => (
            <article key={q.id} className="card-calm p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4D9] pb-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="num-en inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#315C50] text-sm font-bold text-white">
                    {q.number}
                  </span>
                  <SectionBadge section={q.section} label={q.sectionLabel} />
                  <h2 className="text-base font-bold text-[#28352F] sm:text-lg">
                    السؤال {q.number}: {q.title}
                  </h2>
                </div>
                <span dir="ltr" className="num-en shrink-0 whitespace-nowrap rounded-full border border-[#E6E4D9] bg-[#F8F7F2] px-3 py-1 text-sm font-bold text-[#315C50]">
                  {formatScore(q.earned)} / {formatScore(q.max)}
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {q.branches.map((b) => {
                  const st = statusMeta(b.status);
                  return (
                    <div
                      key={b.id}
                      className="print-break-inside-avoid rounded-xl border border-[#E6E4D9] bg-[#FDFCF9] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2">
                          <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F0EFE7] text-xs font-bold text-[#28352F]">
                            {b.letter}
                          </span>
                          <h3 className="text-sm font-semibold leading-relaxed text-[#28352F] sm:text-[15px]">
                            {b.prompt}
                          </h3>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.classes}`}
                          >
                            {st.label}
                          </span>
                          <span dir="ltr" className="num-en whitespace-nowrap rounded-full border border-[#E6E4D9] bg-white px-2.5 py-0.5 text-xs font-bold text-[#28352F]">
                            {formatScore(b.earned)} / {formatScore(b.max)}
                          </span>
                        </div>
                      </div>

                      {/* Sub-items breakdown for multi-part branches */}
                      {b.subItems.length > 1 ? (
                        <div className="mt-3 space-y-2">
                          {b.subItems.map((sub, idx) => {
                            const subSt = statusMeta(sub.status);
                            return (
                              <div
                                key={idx}
                                className="rounded-lg border border-[#E6E4D9] bg-white p-3 text-sm"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-[#28352F]">
                                    {sub.label}
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${subSt.classes}`}
                                    >
                                      {subSt.label}
                                    </span>
                                    <span dir="ltr" className="num-en text-xs font-semibold text-[#778078]">
                                      {formatScore(sub.earned)} / {formatScore(sub.max)}
                                    </span>
                                  </div>
                                </div>
                                <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2 sm:text-sm">
                                  <div>
                                    <span className="text-[#778078]">
                                      إجابة الطالب:{" "}
                                    </span>
                                    <span className="font-medium text-[#28352F]">
                                      {sub.studentValue}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-[#778078]">
                                      الإجابة النموذجية:{" "}
                                    </span>
                                    <span className="font-semibold text-[#315C50]">
                                      {sub.modelValue}
                                    </span>
                                  </div>
                                </div>
                                {sub.note && (
                                  <p className="mt-1.5 rounded bg-[#F1E5CB]/50 px-2.5 py-1 text-xs text-[#6E4F1D]">
                                    {sub.note}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-[#E6E4D9] bg-white p-3 text-sm sm:grid-cols-2">
                          <div>
                            <div className="text-xs text-[#778078]">
                              إجابة الطالب
                            </div>
                            <div className="mt-0.5 font-medium text-[#28352F]">
                              {b.studentSummary}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-[#778078]">
                              الإجابة النموذجية
                            </div>
                            <div className="mt-0.5 font-semibold text-[#315C50]">
                              {b.modelSummary}
                            </div>
                          </div>
                          {b.subItems[0]?.note && (
                            <div className="sm:col-span-2 rounded bg-[#F1E5CB]/50 px-2.5 py-1 text-xs text-[#6E4F1D]">
                              {b.subItems[0].note}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Rule / Evidence / Explanation */}
                      <div className="mt-3 space-y-1.5 rounded-lg border border-[#E6E4D9]/80 bg-[#F8F7F2] p-3 text-xs leading-relaxed sm:text-[13px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              b.answerStatus === "official"
                                ? "bg-[#315C50]/10 text-[#315C50]"
                                : "bg-[#F1E5CB] text-[#6E4F1D]"
                            }`}
                          >
                            {b.answerStatus === "official"
                              ? "إجابة معتمدة من المصدر"
                              : "إجابة نموذجية مقترحة"}
                          </span>
                        </div>
                        <p className="text-[#28352F]">
                          <span className="font-semibold text-[#315C50]">
                            القاعدة / الدليل:{" "}
                          </span>
                          {b.ruleOrEvidence}
                        </p>
                        <p className="text-[#28352F]">
                          <span className="font-semibold text-[#315C50]">
                            التفسير:{" "}
                          </span>
                          {b.explanation}
                        </p>
                        {b.acceptedAlternatives.length > 0 && (
                          <p className="text-[#778078]">
                            <span className="font-semibold text-[#28352F]">
                              إجابات بديلة مقبولة:{" "}
                            </span>
                            {b.acceptedAlternatives.join(" — ")}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
