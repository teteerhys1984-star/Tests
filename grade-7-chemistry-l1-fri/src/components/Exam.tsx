import { useMemo, useState } from "react";
import { QUESTIONS, TOTAL_PARTS, LESSON_META } from "../data/quiz";
import { partHasAnswer } from "../lib/grading";
import type { AnswerMap, AnswerValue, Part, Question } from "../types";
import { QuestionArt, BrandMark } from "./Art";
import { ContactBar } from "./ContactBar";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckIcon,
  LockIcon,
  SoundOffIcon,
  SoundOnIcon,
} from "./Icons";
import { RichText } from "./TeX";

type ExamProps = {
  studentName: string;
  answers: AnswerMap;
  currentIndex: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onAnswer: (partId: string, value: AnswerValue) => void;
  onNavigate: (index: number, options?: { scroll?: boolean }) => void;
  onSubmit: () => void;
  onTeacher: () => void;
};

function questionProgress(question: Question, answers: AnswerMap) {
  const total = question.parts.length;
  const answered = question.parts.filter((part) => partHasAnswer(part, answers[part.id])).length;
  return { answered, total, complete: answered === total, started: answered > 0 };
}

function OptionButton({
  selected,
  multiple,
  children,
  onClick,
}: {
  selected: boolean;
  multiple?: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-right text-[13px] leading-6 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E] ${
        selected
          ? "border-[#A99BC8] bg-[#F0EDF6] text-[#302D3A]"
          : "border-[#E8E3ED] bg-white text-[#4A4554] hover:border-[#C9C1D6] hover:bg-[#F8F7FC]"
      }`}
    >
      <span
        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
          multiple ? "rounded-md" : "rounded-full"
        } ${selected ? "border-[#796A9E] bg-[#796A9E] text-white" : "border-[#C9C1D6] bg-white text-transparent"}`}
        aria-hidden="true"
      >
        <CheckIcon className="h-3.5 w-3.5" strokeWidth={2.4} />
      </span>
      <span className="flex-1"><RichText text={typeof children === "string" ? children : ""} /></span>
    </button>
  );
}

function PartShell({
  part,
  children,
}: {
  part: Part;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-[#E8E3ED] bg-white px-3.5 py-4 sm:px-5">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-[#F4E5EC] px-1 text-xs font-bold text-[#9A6A82]">
          {part.label}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium leading-7 text-[#302D3A] sm:text-sm">
            <RichText text={part.prompt} />
          </div>
          <div className="mt-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

function PartView({
  part,
  value,
  onChange,
}: {
  part: Part;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
}) {
  switch (part.kind) {
    case "mcq": {
      const selected = typeof value === "number" ? value : -1;
      return (
        <PartShell part={part}>
          <div className="grid gap-2" role="radiogroup" aria-label={part.prompt}>
            {part.options.map((option, index) => (
              <OptionButton key={index} selected={selected === index} onClick={() => onChange(index)}>
                {option}
              </OptionButton>
            ))}
          </div>
        </PartShell>
      );
    }
    case "multi": {
      const selected = Array.isArray(value) ? (value as number[]) : [];
      return (
        <PartShell part={part}>
          <div className="grid gap-2">
            {part.options.map((option, index) => (
              <OptionButton
                key={index}
                multiple
                selected={selected.includes(index)}
                onClick={() =>
                  onChange(
                    selected.includes(index)
                      ? selected.filter((item) => item !== index)
                      : [...selected, index],
                  )
                }
              >
                {option}
              </OptionButton>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-[#817B8D]">يمكن اختيار أكثر من عبارة.</p>
        </PartShell>
      );
    }
    case "tf": {
      const current = typeof value === "boolean" ? value : undefined;
      return (
        <PartShell part={part}>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "صحيحة", truth: true },
              { label: "خاطئة", truth: false },
            ].map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => onChange(option.truth)}
                aria-pressed={current === option.truth}
                className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E] ${
                  current === option.truth
                    ? "border-[#A99BC8] bg-[#F0EDF6] text-[#605080]"
                    : "border-[#E8E3ED] bg-white text-[#817B8D] hover:bg-[#F8F7FC]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </PartShell>
      );
    }
    case "fields": {
      const current = (value && typeof value === "object" && !Array.isArray(value)
        ? value
        : {}) as Record<string, string>;
      return (
        <PartShell part={part}>
          <div className="grid gap-3 sm:grid-cols-2">
            {part.fields.map((field) => (
              <label key={field.id} className="block">
                <span className="mb-1.5 block text-[11px] font-medium text-[#817B8D]">
                  <RichText text={field.label} />
                </span>
                <input
                  value={current[field.id] ?? ""}
                  onChange={(event) => onChange({ ...current, [field.id]: event.target.value })}
                  inputMode={field.numeric ? "numeric" : "text"}
                  dir={field.numeric ? "ltr" : "auto"}
                  placeholder={field.placeholder ?? (field.numeric ? "اكتبي العدد" : "اكتبي الإجابة")}
                  className={`min-h-11 w-full rounded-xl border border-[#E8E3ED] bg-[#F8F7FC] px-3 py-2 text-[13px] text-[#302D3A] outline-none placeholder:text-[#A9A3B5] focus:border-[#A99BC8] focus:bg-white focus:ring-4 focus:ring-[#F0EDF6] ${
                    field.numeric ? "text-center font-semibold" : ""
                  }`}
                />
              </label>
            ))}
          </div>
        </PartShell>
      );
    }
    case "match": {
      const current = (value && typeof value === "object" && !Array.isArray(value)
        ? value
        : {}) as Record<string, string | number>;
      return (
        <PartShell part={part}>
          <div className="space-y-2">
            {part.rows.map((row) => {
              const selected =
                typeof current[row.id] === "number" ? String(current[row.id]) : "";
              return (
                <div
                  key={row.id}
                  className="grid items-center gap-2 rounded-xl border border-[#E8E3ED] bg-[#FBF9FD] p-2.5 sm:grid-cols-[minmax(90px,0.7fr)_1.3fr]"
                >
                  <span className="text-[13px] font-semibold text-[#302D3A]">{row.item}</span>
                  <select
                    value={selected}
                    onChange={(event) =>
                      onChange({
                        ...current,
                        [row.id]: event.target.value === "" ? "" : Number(event.target.value),
                      })
                    }
                    className="min-h-10 w-full rounded-lg border border-[#E8E3ED] bg-white px-2.5 text-[12px] text-[#4A4554] outline-none focus:border-[#A99BC8] focus:ring-4 focus:ring-[#F0EDF6]"
                    aria-label={`اختيار ${row.item}`}
                  >
                    <option value="">اختاري…</option>
                    {row.options.map((option, index) => (
                      <option key={index} value={index}>{option}</option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </PartShell>
      );
    }
    case "order": {
      const order = Array.isArray(value) && (value as number[]).length === part.options.length
        ? (value as number[])
        : part.options.map((_, index) => index);
      const move = (position: number, direction: -1 | 1) => {
        const target = position + direction;
        if (target < 0 || target >= order.length) return;
        const next = [...order];
        [next[position], next[target]] = [next[target], next[position]];
        onChange(next);
      };
      return (
        <PartShell part={part}>
          <p className="mb-2 text-[10px] text-[#817B8D]">رتّبي من الأعلى إلى الأسفل باستخدام الأسهم.</p>
          <ol className="space-y-2">
            {order.map((optionIndex, position) => (
              <li
                key={part.options[optionIndex]}
                className="flex items-center gap-2 rounded-xl border border-[#E8E3ED] bg-[#FBF9FD] px-2.5 py-2"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F0EDF6] text-[11px] font-bold text-[#796A9E]">
                  {position + 1}
                </span>
                <span className="flex-1 text-[12px] leading-6 text-[#302D3A]">{part.options[optionIndex]}</span>
                <span className="flex shrink-0 flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => move(position, -1)}
                    disabled={position === 0}
                    aria-label="تقديم البند"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E8E3ED] bg-white text-[#796A9E] transition-colors hover:bg-[#F0EDF6] disabled:opacity-30"
                  >
                    <ArrowUpIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(position, 1)}
                    disabled={position === order.length - 1}
                    aria-label="تأخير البند"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E8E3ED] bg-white text-[#796A9E] transition-colors hover:bg-[#F0EDF6] disabled:opacity-30"
                  >
                    <ArrowDownIcon className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ol>
        </PartShell>
      );
    }
    case "short": {
      const current = typeof value === "string" ? value : "";
      return (
        <PartShell part={part}>
          <textarea
            value={current}
            onChange={(event) => onChange(event.target.value)}
            rows={4}
            placeholder="اكتبي تفسيرك العلمي هنا…"
            className="w-full resize-y rounded-xl border border-[#E8E3ED] bg-[#F8F7FC] px-3 py-2.5 text-[13px] leading-7 text-[#302D3A] outline-none placeholder:text-[#A9A3B5] focus:border-[#A99BC8] focus:bg-white focus:ring-4 focus:ring-[#F0EDF6]"
          />
        </PartShell>
      );
    }
  }
}

export function Exam({
  studentName,
  answers,
  currentIndex,
  soundEnabled,
  onToggleSound,
  onAnswer,
  onNavigate,
  onSubmit,
  onTeacher,
}: ExamProps) {
  const question = QUESTIONS[currentIndex];
  const progress = useMemo(
    () => QUESTIONS.map((item) => questionProgress(item, answers)),
    [answers],
  );
  const answeredParts = QUESTIONS.flatMap((item) =>
    item.parts.filter((part) => partHasAnswer(part, answers[part.id])),
  ).length;
  const completedQuestions = progress.filter((item) => item.complete).length;
  const currentProgress = progress[currentIndex];
  const progressPercent = Math.round((answeredParts / TOTAL_PARTS) * 100);
  const [reviewOpen, setReviewOpen] = useState(false);
  const unanswered = QUESTIONS.flatMap((item, qi) =>
    item.parts
      .filter((part) => !partHasAnswer(part, answers[part.id]))
      .map((part) => ({ qi, label: part.label })),
  );
  const openReview = () => setReviewOpen(true);

  return (
    <div className="min-h-screen bg-[#F8F7FC]">
      <header className="sticky top-0 z-30 border-b border-[#E8E3ED] bg-[#F8F7FC]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark size={34} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold text-[#302D3A]">{LESSON_META.title}</p>
              <p className="truncate text-[10px] text-[#817B8D]">{LESSON_META.subject} · {LESSON_META.grade}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-1.5 rounded-xl border border-[#E8E3ED] bg-white px-2.5 py-1.5 sm:flex">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F4E5EC] text-[10px] font-bold text-[#9A6A82]">
                {studentName.trim().charAt(0) || "ط"}
              </span>
              <span className="max-w-32 truncate text-[11px] font-medium text-[#302D3A]">{studentName}</span>
            </div>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? "كتم الصوت" : "تشغيل الصوت"}
              title={soundEnabled ? "الصوت مفعّل" : "الصوت مكتوم"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8E3ED] bg-white text-[#796A9E] transition-colors hover:bg-[#F0EDF6]"
            >
              {soundEnabled ? <SoundOnIcon className="h-4.5 w-4.5" /> : <SoundOffIcon className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-4 px-3 py-4 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <aside className="space-y-3 lg:sticky lg:top-[70px]">
          <div className="rounded-2xl border border-[#E8E3ED] bg-white p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#302D3A]">تقدّمك</p>
              <span className="text-[10px] font-medium text-[#817B8D]">
                <span dir="ltr">{completedQuestions}/{QUESTIONS.length}</span> أسئلة
              </span>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#F0EDF6]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPercent} aria-label="نسبة أجزاء الأسئلة المجابة">
              <div className="h-full rounded-full bg-[#91BEB5] transition-[width] duration-300" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="mt-1.5 text-[10px] text-[#817B8D]">
              <span dir="ltr">{answeredParts}</span> من <span dir="ltr">{TOTAL_PARTS}</span> فروع مُجابة
            </p>

            <div className="mt-3 grid grid-cols-5 gap-1.5 lg:grid-cols-4">
              {QUESTIONS.map((item, index) => {
                const state = progress[index];
                const active = index === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(index)}
                    aria-label={`السؤال ${index + 1}${active ? " (الحالي)" : ""}${state.complete ? " — مكتمل" : state.started ? " — قيد الإجابة" : " — لم يُجب"}`}
                    aria-current={active ? "step" : undefined}
                    className={`relative flex h-9 items-center justify-center rounded-xl border text-[11px] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E] ${
                      active
                        ? "border-[#796A9E] bg-[#796A9E] text-white"
                        : state.complete
                          ? "border-[#91BEB5]/50 bg-[#91BEB5]/15 text-[#4C7A71]"
                          : state.started
                            ? "border-[#DDAFC3]/60 bg-[#F4E5EC] text-[#9A6A82]"
                            : "border-[#E8E3ED] bg-white text-[#817B8D] hover:bg-[#F8F7FC]"
                    }`}
                  >
                    {index + 1}
                    {state.complete ? (
                      <span className="absolute -left-0.5 -top-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#91BEB5] text-white">
                        <CheckIcon className="h-2 w-2" strokeWidth={3} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[9px] text-[#817B8D]">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#91BEB5]" /> مكتمل</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#DDAFC3]" /> قيد الإجابة</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full border border-[#C9C1D6] bg-white" /> لم يُجب</span>
            </div>

            <button
              type="button"
              onClick={openReview}
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#796A9E] px-3 py-2.5 text-[12px] font-bold text-white shadow-[0_4px_14px_rgba(121,106,158,0.2)] transition-colors hover:bg-[#6B5C90] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E]"
            >
              تسليم الاختبار
            </button>
            <p className="mt-2 text-center text-[9px] leading-4 text-[#817B8D]">تُحفظ الإجابات تلقائياً على هذا الجهاز.</p>
          </div>

          <button
            type="button"
            onClick={onTeacher}
            className="mx-auto flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] text-[#817B8D] transition-colors hover:text-[#796A9E]"
          >
            <LockIcon className="h-3.5 w-3.5" />
            منطقة المعلم
          </button>
        </aside>

        <main className="min-w-0">
          <div className="mb-2 flex items-center justify-between rounded-xl border border-[#E8E3ED] bg-white px-3 py-2 lg:hidden">
            <span className="text-[10px] text-[#817B8D]">السؤال <span dir="ltr">{currentIndex + 1}/{QUESTIONS.length}</span></span>
            <div className="h-1.5 w-32 overflow-hidden rounded-full bg-[#F0EDF6]">
              <div className="h-full rounded-full bg-[#91BEB5]" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="max-w-28 truncate text-[10px] font-medium text-[#796A9E]">{studentName}</span>
          </div>

          <article className="overflow-hidden rounded-[24px] border border-[#E8E3ED] bg-white shadow-[0_6px_26px_rgba(48,45,58,0.045)]">
            <div className="border-b border-[#E8E3ED] bg-[#FBF9FD] px-4 py-4 sm:px-6 sm:py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#796A9E] text-sm font-bold text-white shadow-[0_3px_10px_rgba(121,106,158,0.18)]">
                    {question.number}
                  </span>
                  <div>
                    <p className="text-[10px] font-medium text-[#A99BC8]">السؤال الرئيسي</p>
                    <h2 className="mt-0.5 text-lg font-extrabold leading-7 text-[#302D3A] sm:text-xl">{question.title}</h2>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[#E8E3ED] bg-white px-2.5 py-1 text-[10px] font-medium text-[#817B8D]">
                  {currentProgress.answered === currentProgress.total ? "مكتمل" : currentProgress.started ? "قيد الإجابة" : "لم يُجب"}
                </span>
              </div>
              {question.intro ? (
                <p className="mt-3 text-[12px] leading-7 text-[#817B8D] sm:text-[13px] sm:leading-7">
                  <RichText text={question.intro} />
                </p>
              ) : null}
              {question.figure ? (
                <div className="mt-3.5">
                  <QuestionArt type={question.figure} />
                </div>
              ) : null}
            </div>

            <div className="space-y-3 p-3 sm:p-5">
              {question.parts.map((part) => (
                <PartView
                  key={part.id}
                  part={part}
                  value={answers[part.id]}
                  onChange={(value) => onAnswer(part.id, value)}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E3ED] bg-[#FBF9FD] px-3 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => onNavigate(currentIndex - 1)}
                disabled={currentIndex === 0}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#E8E3ED] bg-white px-3 py-2 text-[11px] font-medium text-[#4A4554] transition-colors hover:bg-[#F0EDF6] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowRightIcon className="h-4 w-4 text-[#796A9E]" />
                السابق
              </button>
              <span className="text-[10px] text-[#817B8D]">
                <span dir="ltr">{currentIndex + 1}</span> من <span dir="ltr">{QUESTIONS.length}</span>
              </span>
              {currentIndex < QUESTIONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => onNavigate(currentIndex + 1)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#796A9E] px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#6B5C90]"
                >
                  السؤال التالي
                  <ArrowLeftIcon className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={openReview}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-[#796A9E] px-4 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#6B5C90]"
                >
                  تسليم الاختبار
                  <ArrowLeftIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </article>

          <div className="mt-3 flex justify-end lg:hidden">
            <button
              type="button"
              onClick={openReview}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[#796A9E] bg-white px-4 py-2 text-[11px] font-bold text-[#796A9E]"
            >
              تسليم الاختبار
            </button>
          </div>
        </main>
      </div>

      {reviewOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#302D3A]/50 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="مراجعة الإجابات قبل التسليم">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[24px] border border-[#E8E3ED] bg-white p-5 shadow-xl">
            <h2 className="text-base font-extrabold text-[#302D3A]">مراجعة الإجابات قبل التسليم</h2>
            <p className="mt-1 text-[11px] leading-6 text-[#817B8D]">
              أجبتِ عن <span dir="ltr">{answeredParts}</span> من <span dir="ltr">{TOTAL_PARTS}</span> فرعاً في <span dir="ltr">{completedQuestions}</span> من <span dir="ltr">{QUESTIONS.length}</span> أسئلة.
            </p>
            {unanswered.length > 0 ? (
              <div className="mt-3 rounded-xl bg-[#F4E5EC]/60 px-3 py-2.5">
                <p className="text-[11px] font-bold text-[#9A6A82]">فروع لم تُجب عنها بعد ({unanswered.length}):</p>
                <p className="mt-1 text-[11px] leading-6 text-[#4A4554]">
                  {unanswered.map((u) => `السؤال ${u.qi + 1} (${u.label})`).join("، ")}
                </p>
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-[#91BEB5]/15 px-3 py-2.5 text-[11px] font-semibold text-[#4C7A71]">أجبتِ عن جميع الفروع.</p>
            )}
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                className="inline-flex min-h-10 items-center rounded-xl border border-[#E8E3ED] bg-white px-4 py-2 text-[11px] font-semibold text-[#4A4554] transition-colors hover:bg-[#F0EDF6]"
              >
                العودة للمراجعة
              </button>
              <button
                type="button"
                onClick={() => {
                  setReviewOpen(false);
                  onSubmit();
                }}
                className="inline-flex min-h-10 items-center rounded-xl bg-[#796A9E] px-4 py-2 text-[11px] font-bold text-white transition-colors hover:bg-[#6B5C90]"
              >
                تأكيد التسليم
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ContactBar compact />
    </div>
  );
}
