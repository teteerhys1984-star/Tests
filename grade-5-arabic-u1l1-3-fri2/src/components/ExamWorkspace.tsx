
import { BranchInput } from "@/components/BranchInput";
import { ContactFooter } from "@/components/ContactFooter";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BrandEmblemIcon,
  CheckIcon,
  UserIcon,
} from "@/components/Icons";
import { PassageBox } from "@/components/PassageBox";
import { SectionBadge } from "@/components/SectionBadge";
import { SoundToggle } from "@/components/SoundToggle";
import { formatMarksLabel } from "@/lib/arabic-normalize";
import {
  getBranchCompletion,
  getQuestionCompletion,
  STORAGE_KEYS,
} from "@/lib/progress";
import { buildResultTxtReport } from "@/lib/report-txt";
import { playSubmitChime } from "@/lib/sound";
import { apiFetch } from "@/lib/local-api";
import { buildPayload, newAttemptId, type SubmissionPayload } from "@/lib/submit";
import type {
  BranchAnswerValue,
  GradedAttempt,
  PublicQuestion,
  StudentAnswers,
} from "@/lib/types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface SubmittedAttempt {
  attemptCode: string;
  result: GradedAttempt;
  payload: SubmissionPayload;
}

interface ExamWorkspaceProps {
  questions: PublicQuestion[];
  /** يُستدعى بعد نجاح التسليم والتصحيح للانتقال إلى شاشة النتائج. */
  onSubmitted: (submitted: SubmittedAttempt) => void;
  /** العودة إلى صفحة البداية (الشعار). */
  onExit: () => void;
}

interface SavedDraft {
  studentName: string;
  answers: StudentAnswers;
  currentIndex: number;
  attemptId?: string;
  startAt?: string;
}

export function ExamWorkspace({ questions, onSubmitted, onExit }: ExamWorkspaceProps) {
  const [hydrated, setHydrated] = useState(false);
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<StudentAnswers>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"single" | "all">("single");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const isSubmittingRef = useRef(false);
  const attemptIdRef = useRef<string>(newAttemptId());
  const startAtRef = useRef<string>(new Date().toISOString());
  const onExitRef = useRef(onExit);
  onExitRef.current = onExit;

  // Restore saved progress from localStorage
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEYS.draft);
        if (!raw) {
          onExitRef.current();
          return;
        }
        const parsed = JSON.parse(raw) as Partial<SavedDraft>;
        const name =
          typeof parsed.studentName === "string"
            ? parsed.studentName.trim()
            : "";
        if (!name) {
          onExitRef.current();
          return;
        }
        setStudentName(name);
        if (parsed.answers && typeof parsed.answers === "object") {
          setAnswers(parsed.answers);
        }
        if (
          typeof parsed.currentIndex === "number" &&
          parsed.currentIndex >= 0 &&
          parsed.currentIndex < questions.length
        ) {
          setCurrentIndex(parsed.currentIndex);
        }
        if (typeof parsed.attemptId === "string" && parsed.attemptId) {
          attemptIdRef.current = parsed.attemptId;
        }
        if (typeof parsed.startAt === "string" && parsed.startAt) {
          startAtRef.current = parsed.startAt;
        }
        setHydrated(true);
      } catch {
        onExitRef.current();
      }
    });
    return () => {
      active = false;
    };
  }, [questions.length]);

  // Persist changes automatically to localStorage
  useEffect(() => {
    if (!hydrated || !studentName || isSubmittingRef.current) return;
    try {
      const draft: SavedDraft = {
        studentName,
        answers,
        currentIndex,
        attemptId: attemptIdRef.current,
        startAt: startAtRef.current,
      };
      window.localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [hydrated, studentName, answers, currentIndex]);

  const handleBranchChange = useCallback(
    (branchId: string, nextValue: BranchAnswerValue) => {
      setAnswers((prev) => ({
        ...prev,
        [branchId]: nextValue,
      }));
    },
    []
  );

  const stats = useMemo(() => {
    let completedQuestions = 0;
    let partialQuestions = 0;
    let completedBranches = 0;
    let totalBranches = 0;

    for (const q of questions) {
      const qState = getQuestionCompletion(q, answers);
      if (qState === "complete") completedQuestions += 1;
      else if (qState === "partial") partialQuestions += 1;
      for (const b of q.branches) {
        totalBranches += 1;
        if (getBranchCompletion(b, answers[b.id]) === "complete") {
          completedBranches += 1;
        }
      }
    }

    return {
      completedQuestions,
      partialQuestions,
      unansweredQuestions:
        questions.length - completedQuestions - partialQuestions,
      completedBranches,
      totalBranches,
      progressPct:
        totalBranches > 0
          ? Math.round((completedBranches / totalBranches) * 100)
          : 0,
    };
  }, [questions, answers]);

  // Direct, instant submission with ZERO confirmation dialog or modal
  const handleSubmitExam = async () => {
    if (isSubmittingRef.current || !studentName.trim()) return;
    isSubmittingRef.current = true;
    setSubmitting(true);
    setSubmitError("");
    playSubmitChime();

    try {
      const response = await apiFetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: studentName.trim(),
          answers,
          attemptId: attemptIdRef.current,
        }),
      });

      const data = (await response.json()) as {
        attemptCode?: string;
        result?: GradedAttempt;
        error?: string;
      } | null;

      if (!response.ok || !data?.attemptCode || !data?.result) {
        throw new Error(data?.error || "تعذر تسليم الاختبار.");
      }

      const result = data.result;
      const submitAt = new Date();
      const startAt = new Date(startAtRef.current);
      const payload = buildPayload({
        attemptId: attemptIdRef.current,
        result,
        startAt,
        submitAt,
        reportText: buildResultTxtReport(result),
      });

      try {
        window.localStorage.setItem(
          STORAGE_KEYS.lastResult,
          JSON.stringify(result)
        );
        window.localStorage.removeItem(STORAGE_KEYS.draft);
        window.localStorage.setItem(
          STORAGE_KEYS.lastPayload,
          JSON.stringify(payload)
        );
      } catch {
        // ignore storage issues
      }

      onSubmitted({ attemptCode: data.attemptCode, result, payload });
    } catch (err) {
      isSubmittingRef.current = false;
      setSubmitting(false);
      setSubmitError(
        err instanceof Error
          ? err.message
          : "حدث خطأ أثناء تسليم الاختبار. يرجى المحاولة مرة أخرى."
      );
    }
  };

  const goToQuestion = (idx: number) => {
    setCurrentIndex(idx);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#F8F7F2]">
        <div className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="card-calm px-8 py-6 text-center text-sm text-[#778078]">
            جارٍ تجهيز أسئلة الاختبار...
          </div>
        </div>
        <ContactFooter />
      </div>
    );
  }

  const currentQuestion = questions[currentIndex] ?? questions[0];

  const renderQuestionCard = (q: PublicQuestion) => (
    <article
      key={q.id}
      id={`question-card-${q.number}`}
      className="card-calm p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4D9] pb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="num-en inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#315C50] text-sm font-bold text-white">
            {q.number}
          </span>
          <SectionBadge section={q.section} label={q.sectionLabel} />
          <span className="num-en hidden text-xs text-[#778078] sm:inline">
            السؤال {q.number} من {questions.length}
          </span>
        </div>

        <span className="num-en shrink-0 whitespace-nowrap rounded-full border border-[#C99A55]/40 bg-[#F1E5CB]/60 px-3 py-1 text-xs font-bold text-[#6E4F1D]">
          {formatMarksLabel(q.totalPoints)}
        </span>
      </div>

      <h2 className="mt-4 text-lg font-bold leading-relaxed text-[#28352F] sm:text-xl">
        {q.title}
      </h2>

      {q.passage && (
        <div className="mt-4">
          <PassageBox passage={q.passage} />
        </div>
      )}

      <div className="mt-5 space-y-4">
        {q.branches.map((branch) => (
          <BranchInput
            key={branch.id}
            branch={branch}
            value={answers[branch.id]}
            onChange={(nextVal) => handleBranchChange(branch.id, nextVal)}
          />
        ))}
      </div>
    </article>
  );

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F8F7F2]">
      {/* Sticky Exam Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6E4D9] bg-[#F8F7F2]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onExit}
              aria-label="العودة إلى البداية"
              className="shrink-0 cursor-pointer"
            >
              <BrandEmblemIcon className="h-8 w-8 sm:h-9 sm:w-9" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 truncate text-sm font-bold text-[#28352F]">
                <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#315C50]" />
                <span className="truncate">{studentName}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-[#778078]">
                <span className="inline-flex items-center gap-1 text-[#315C50]">
                  <CheckIcon className="h-3 w-3" />
                  <span>محفوظ تلقائياً</span>
                </span>
                <span aria-hidden="true">•</span>
                <span className="num-en">
                  {stats.completedBranches}/{stats.totalBranches} فرعاً
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <SoundToggle />
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmitExam}
              className="rounded-xl bg-[#315C50] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#26493F] disabled:opacity-60 sm:px-5 sm:text-sm cursor-pointer"
            >
              {submitting ? "جارٍ التسليم..." : "تسليم الاختبار"}
            </button>
          </div>
        </div>

        {/* Thin subtle progress line */}
        <div className="h-1 w-full bg-[#E6E4D9]">
          <div
            className="h-full bg-[#759B82] transition-all duration-300"
            style={{ width: `${stats.progressPct}%` }}
          />
        </div>
      </header>

      {/* Main Workspace */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
        {/* Question Navigator Card */}
        <div className="card-calm mb-5 p-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#778078]">
              <span className="font-semibold text-[#28352F]">
                التنقّل بين الأسئلة:
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#315C50]" />
                <span className="num-en">
                  مجاب ({stats.completedQuestions})
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#C99A55] bg-[#F1E5CB]" />
                <span className="num-en">
                  مجاب جزئياً ({stats.partialQuestions})
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm border border-[#E6E4D9] bg-[#F0EFE7]" />
                <span className="num-en">
                  غير مجاب ({stats.unansweredQuestions})
                </span>
              </span>
            </div>

            <div className="inline-flex rounded-lg border border-[#E6E4D9] bg-[#F8F7F2] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setViewMode("single")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  viewMode === "single"
                    ? "bg-white text-[#315C50] border border-[#E6E4D9]"
                    : "text-[#778078] hover:text-[#28352F]"
                }`}
              >
                سؤال بسؤال
              </button>
              <button
                type="button"
                onClick={() => setViewMode("all")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                  viewMode === "all"
                    ? "bg-white text-[#315C50] border border-[#E6E4D9]"
                    : "text-[#778078] hover:text-[#28352F]"
                }`}
              >
                جميع الأسئلة
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
            {questions.map((q, idx) => {
              const state = getQuestionCompletion(q, answers);
              const isCurrent = viewMode === "single" && idx === currentIndex;

              let baseClasses =
                "border-[#E6E4D9] bg-[#F0EFE7] text-[#28352F] hover:border-[#759B82]";
              if (state === "complete") {
                baseClasses = "border-[#315C50] bg-[#315C50] text-white";
              } else if (state === "partial") {
                baseClasses = "border-[#C99A55] bg-[#F1E5CB] text-[#6E4F1D]";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    if (viewMode === "single") {
                      goToQuestion(idx);
                    } else {
                      const el = document.getElementById(
                        `question-card-${q.number}`
                      );
                      el?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                  aria-label={`السؤال ${q.number} (${
                    state === "complete"
                      ? "مجاب"
                      : state === "partial"
                      ? "مجاب جزئياً"
                      : "غير مجاب"
                  })`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`num-en flex h-10 items-center justify-center rounded-xl border text-sm font-bold cursor-pointer ${baseClasses} ${
                    isCurrent
                      ? "ring-2 ring-[#315C50] ring-offset-2 ring-offset-white"
                      : ""
                  }`}
                >
                  {q.number}
                </button>
              );
            })}
          </div>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-[#B86B62]/40 bg-[#F9ECEA] px-4 py-3 text-sm font-medium text-[#8B3F37]"
          >
            {submitError}
          </div>
        )}

        {/* Questions Display */}
        {viewMode === "single" ? (
          <div className="space-y-5">
            {renderQuestionCard(currentQuestion)}

            {/* Bottom Step Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goToQuestion(Math.max(0, currentIndex - 1))}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E6E4D9] bg-white px-4 py-2.5 text-sm font-semibold text-[#28352F] transition-colors hover:border-[#315C50] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
              >
                <ArrowRightIcon className="h-4 w-4" />
                <span>السؤال السابق</span>
              </button>

              <div className="flex items-center gap-2.5">
                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      goToQuestion(
                        Math.min(questions.length - 1, currentIndex + 1)
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-[#315C50] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#26493F] cursor-pointer"
                  >
                    <span>السؤال التالي</span>
                    <ArrowLeftIcon className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitExam}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#C99A55] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#B28442] disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {submitting ? "جارٍ التسليم..." : "تسليم الاختبار"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {questions.map((q) => renderQuestionCard(q))}
            <div className="card-calm flex flex-col items-center justify-between gap-4 p-5 sm:flex-row">
              <div className="text-sm text-[#28352F]">
                <span className="font-bold">تمت مراجعة الأسئلة؟</span>{" "}
                <span className="num-en text-[#778078]">
                  (أجبتَ عن {stats.completedBranches} من {stats.totalBranches}{" "}
                  فرعاً)
                </span>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitExam}
                className="rounded-xl bg-[#315C50] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#26493F] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? "جارٍ التسليم..." : "تسليم الاختبار"}
              </button>
            </div>
          </div>
        )}
      </main>

      <ContactFooter />
    </div>
  );
}
