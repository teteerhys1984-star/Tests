import { ContactFooter } from "@/components/ContactFooter";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  BrandEmblemIcon,
  KeyIcon,
  LayersIcon,
  PenNibIcon,
  UserIcon,
} from "@/components/Icons";
import { SoundToggle } from "@/components/SoundToggle";
import { STORAGE_KEYS } from "@/lib/progress";
import { playStartChime } from "@/lib/sound";
import { newAttemptId } from "@/lib/submit";
import type { StudentAnswers } from "@/lib/types";
import { FormEvent, useEffect, useState } from "react";

interface SavedDraft {
  studentName: string;
  answers: StudentAnswers;
  currentIndex: number;
  attemptId?: string;
  startAt?: string;
}

interface StartScreenProps {
  /** بدء اختبار جديد باسم الطالب والانتقال إلى شاشة الأسئلة. */
  onStart: () => void;
  /** متابعة مسودة محفوظة. */
  onResume: () => void;
  /** فتح منطقة المعلم. */
  onTeacher: () => void;
}

export function StartScreen({ onStart, onResume, onTeacher }: StartScreenProps) {
  const [studentName, setStudentName] = useState("");
  const [error, setError] = useState("");
  const [savedDraft, setSavedDraft] = useState<SavedDraft | null>(null);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEYS.draft);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<SavedDraft>;
        if (
          parsed &&
          typeof parsed.studentName === "string" &&
          parsed.studentName.trim().length > 0
        ) {
          setSavedDraft({
            studentName: parsed.studentName.trim(),
            answers:
              parsed.answers && typeof parsed.answers === "object"
                ? parsed.answers
                : {},
            currentIndex:
              typeof parsed.currentIndex === "number" ? parsed.currentIndex : 0,
            attemptId: typeof parsed.attemptId === "string" ? parsed.attemptId : undefined,
            startAt: typeof parsed.startAt === "string" ? parsed.startAt : undefined,
          });
        }
      } catch {
        // ignore corrupted local storage
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleStart = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = studentName.trim();
    if (!trimmed) {
      setError("يرجى كتابة اسم الطالب قبل بدء الاختبار.");
      return;
    }
    if (trimmed.length < 2) {
      setError("يرجى كتابة الاسم كاملاً (حرفين على الأقل).");
      return;
    }

    setError("");
    const newDraft: SavedDraft = {
      studentName: trimmed,
      answers: {},
      currentIndex: 0,
      attemptId: newAttemptId(),
      startAt: new Date().toISOString(),
    };
    try {
      window.localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(newDraft));
    } catch {
      // ignore storage quota errors
    }
    playStartChime();
    onStart();
  };

  const handleResume = () => {
    playStartChime();
    onResume();
  };

  const handleDiscardDraft = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.draft);
    } catch {
      // ignore
    }
    setSavedDraft(null);
  };

  const savedBranchKeys = savedDraft
    ? Object.keys(savedDraft.answers).length
    : 0;

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F8F7F2]">
      {/* Top Bar */}
      <header className="border-b border-[#E6E4D9] bg-[#F8F7F2]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandEmblemIcon className="h-9 w-9 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-[#28352F]">
                اللغة العربية
              </div>
              <div className="truncate text-[11px] text-[#778078] sm:text-xs">
                الصف الخامس الأساسي – الفصل الأول
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <SoundToggle />
            <button
              type="button"
              onClick={onTeacher}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E6E4D9] bg-white px-3 py-1.5 text-xs font-medium text-[#28352F] transition-colors hover:border-[#315C50] hover:text-[#315C50] cursor-pointer"
            >
              <KeyIcon className="h-3.5 w-3.5 shrink-0 text-[#C99A55]" />
              <span>منطقة المعلم</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Welcome Card */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="card-calm p-6 sm:p-10">
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#315C50]/10 border border-[#315C50]/15">
              <BrandEmblemIcon className="h-11 w-11" />
            </div>

            <span className="inline-flex items-center rounded-full border border-[#C99A55]/40 bg-[#F1E5CB] px-3.5 py-1 text-xs font-semibold text-[#6E4F1D]">
              اختبار إلكتروني تفاعلي
            </span>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#28352F] sm:text-3xl">
              اختبار مادة اللغة العربية – الصف الخامس الأساسي
            </h1>
            <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#778078] sm:text-[15px]">
              اختبار متكامل يتكوّن من <span className="num-en font-semibold text-[#28352F]">10</span> أسئلة
              رئيسية متفرعة ومخلوطة الترتيب، بمجموع كلي قدره{" "}
              <span className="num-en font-semibold text-[#28352F]">100</span> علامة، وتُحفظ إجاباتك
              تلقائياً أثناء الحل.
            </p>
          </div>

          {/* 3 Sections Distribution */}
          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] p-4 text-center">
              <div className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#315C50]/10 text-[#315C50]">
                <BookOpenIcon className="h-4 w-4" />
              </div>
              <div className="text-sm font-bold text-[#28352F]">
                الفهم القرائي
              </div>
              <div className="num-en mt-1 text-xs text-[#778078]">
                4 أسئلة • 40 علامة
              </div>
            </div>

            <div className="rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] p-4 text-center">
              <div className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F1E5CB] text-[#8A652A]">
                <LayersIcon className="h-4 w-4" />
              </div>
              <div className="text-sm font-bold text-[#28352F]">
                قواعد اللغة
              </div>
              <div className="num-en mt-1 text-xs text-[#778078]">
                3 أسئلة • 30 علامة
              </div>
            </div>

            <div className="rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] p-4 text-center">
              <div className="mx-auto mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0EFE7] text-[#2E5242]">
                <PenNibIcon className="h-4 w-4" />
              </div>
              <div className="text-sm font-bold text-[#28352F]">الإملاء</div>
              <div className="num-en mt-1 text-xs text-[#778078]">
                3 أسئلة • 30 علامة
              </div>
            </div>
          </div>

          {/* Resume Saved Draft Notice */}
          {savedDraft && (
            <div className="mt-6 rounded-xl border border-[#C99A55]/45 bg-[#F1E5CB]/45 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-[#28352F]">
                    توجد محاولة محفوظة للطالب: {savedDraft.studentName}
                  </p>
                  <p className="num-en mt-0.5 text-xs text-[#6E4F1D]">
                    يمكنك متابعة الحل من حيث توقفت ({savedBranchKeys} فرعاً فيه
                    إدخال محفوظ).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResume}
                    className="rounded-lg bg-[#315C50] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#26493F] cursor-pointer"
                  >
                    استكمال الاختبار
                  </button>
                  <button
                    type="button"
                    onClick={handleDiscardDraft}
                    className="rounded-lg border border-[#C99A55]/50 bg-white px-3 py-2 text-xs font-medium text-[#6E4F1D] transition-colors hover:bg-[#F8F7F2] cursor-pointer"
                  >
                    حذف المسودة
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Single Mandatory Field: Student Name ONLY */}
          <form onSubmit={handleStart} noValidate className="mt-7 space-y-4">
            <div className="mx-auto max-w-md">
              <label
                htmlFor="student-name-input"
                className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-[#28352F]"
              >
                <UserIcon className="h-4 w-4 text-[#315C50]" />
                <span>اسم الطالب</span>
                <span className="text-[#8B3F37]" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id="student-name-input"
                name="studentName"
                type="text"
                dir="rtl"
                required
                maxLength={120}
                value={studentName}
                onChange={(e) => {
                  setStudentName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="اكتب اسمك الكامل هنا..."
                autoComplete="name"
                className="w-full rounded-xl border border-[#E6E4D9] bg-[#F8F7F2] px-4 py-3 text-base text-[#28352F] placeholder:text-[#778078]/80 focus:border-[#315C50] focus:bg-white focus:outline-none"
              />
              {error && (
                <p
                  role="alert"
                  className="mt-2 text-xs font-medium text-[#8B3F37]"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#315C50] px-6 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#26493F] cursor-pointer"
              >
                <span>بدء الاختبار</span>
                <ArrowLeftIcon className="h-4 w-4" />
              </button>
            </div>
          </form>

          {/* Calm Student Instructions */}
          <div className="mt-8 rounded-xl border border-[#E6E4D9] bg-[#F0EFE7]/65 p-4 sm:p-5">
            <h2 className="mb-2.5 text-xs font-bold text-[#315C50]">
              إرشادات الاختبار
            </h2>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#28352F] sm:text-[13px]">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C99A55]" />
                <span>
                  اقرأ النصوص والأبيات الشعرية المعروضة بدقة قبل الإجابة عن كل
                  فرع.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C99A55]" />
                <span>
                  يمكنك التنقّل بحرية بين الأسئلة العشرة، وتُحفظ إجاباتك
                  تلقائياً في المتصفح.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C99A55]" />
                <span>
                  عند الانتهاء اضغط زر «تسليم الاختبار» للانتقال مباشرةً إلى
                  صفحة النتائج والتفسيرات الكاملة.
                </span>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <ContactFooter />
    </div>
  );
}
