import { useState } from "react";
import { LESSON_META } from "../data/quiz";
import { AtomHeroArt, BrandMark } from "./Art";
import { ContactBar } from "./ContactBar";
import { ArrowLeftIcon, LockIcon, SoundOffIcon, SoundOnIcon, SparkleIcon, UserIcon } from "./Icons";

type WelcomeProps = {
  initialName: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStart: (name: string) => void;
  onTeacher: () => void;
};

export function Welcome({
  initialName,
  soundEnabled,
  onToggleSound,
  onStart,
  onTeacher,
}: WelcomeProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const trimmed = name.trim();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F8F7FC] font-[Cairo]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[#F0EDF6]/65" />
      <div className="pointer-events-none absolute -left-20 top-36 h-64 w-64 rounded-full border border-[#E8E3ED]" />
      <div className="pointer-events-none absolute -right-16 bottom-44 h-56 w-56 rounded-full border border-[#F4E5EC]" />

      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6">
        <div className="flex items-center gap-3">
          <BrandMark size={42} />
          <div>
            <p className="text-sm font-bold text-[#302D3A]">مختبر الذرّة</p>
            <p className="text-[11px] text-[#817B8D]">{LESSON_META.subject} · {LESSON_META.grade}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E3ED] bg-white text-[#796A9E] transition-colors hover:bg-[#F0EDF6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E]"
            aria-label={soundEnabled ? "كتم الصوت" : "تشغيل الصوت"}
            title={soundEnabled ? "الصوت مفعّل" : "الصوت مكتوم"}
          >
            {soundEnabled ? <SoundOnIcon className="h-5 w-5" /> : <SoundOffIcon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onTeacher}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#E8E3ED] bg-white px-3 text-xs font-medium text-[#817B8D] transition-colors hover:bg-[#F0EDF6] hover:text-[#796A9E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E]"
          >
            <LockIcon className="h-4 w-4" />
            منطقة المعلم
          </button>
        </div>
      </header>

      <main className="relative mx-auto grid w-full max-w-6xl items-stretch gap-5 px-4 py-7 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-7 lg:py-12">
        <section className="order-2 hidden flex-col justify-between overflow-hidden rounded-[28px] border border-[#E8E3ED] bg-white/80 p-7 lg:order-1 lg:flex">
          <div className="flex items-center gap-2 text-[11px] font-medium tracking-wide text-[#796A9E]">
            <SparkleIcon className="h-4 w-4 text-[#D6B979]" />
            <span>اختبار تفاعلي مبني على محتوى الدرس</span>
          </div>
          <div className="mx-auto my-3 w-full max-w-md">
            <AtomHeroArt />
          </div>
          <div className="rounded-2xl bg-[#F0EDF6]/70 px-4 py-4 text-center">
            <p className="text-[11px] leading-6 text-[#605080]">الذرّة: أصغر جزء من المادة يحمل خصائص العنصر النقي.</p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[10px] text-[#817B8D]">
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#796A9E]" /> بروتون</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#D6B979]" /> نيوترون</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#91BEB5]" /> إلكترون</span>
            </div>
          </div>
        </section>

        <section className="order-1 flex flex-col justify-center rounded-[28px] border border-[#E8E3ED] bg-white p-5 shadow-[0_10px_40px_rgba(121,106,158,0.07)] sm:p-8 lg:order-2">
          <div className="mb-6 flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4E5EC] text-[#B0758F]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none" />
                <ellipse cx="12" cy="12" rx="9" ry="3.8" />
                <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
                <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
              </svg>
            </span>
            <div>
              <p className="text-xs text-[#817B8D]">المادة</p>
              <p className="text-base font-bold text-[#302D3A]">{LESSON_META.subject}</p>
            </div>
            <span className="mx-1 h-9 w-px bg-[#E8E3ED]" />
            <div>
              <p className="text-xs text-[#817B8D]">الصف</p>
              <p className="text-base font-bold text-[#302D3A]">{LESSON_META.grade}</p>
            </div>
          </div>

          <p className="text-[11px] font-medium tracking-wide text-[#A99BC8]">{LESSON_META.unit}</p>
          <h1 className="mt-1.5 text-4xl font-extrabold leading-tight text-[#302D3A] sm:text-[44px]">
            {LESSON_META.title}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-full bg-[#F0EDF6] px-3 py-1 font-medium text-[#796A9E]">{LESSON_META.lessonNumber}</span>
          </div>

          <div className="my-6 h-px bg-[#E8E3ED]" />

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!trimmed) {
                setError("اكتبي اسمكِ أولاً للبدء.");
                return;
              }
              setError("");
              onStart(trimmed);
            }}
          >
            <label htmlFor="student-name" className="mb-2 block text-sm font-semibold text-[#302D3A]">
              اسم الطالبة
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#A99BC8]">
                <UserIcon className="h-5 w-5" />
              </span>
              <input
                id="student-name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) setError("");
                }}
                placeholder="اكتبي اسمكِ هنا"
                autoComplete="name"
                className="min-h-12 w-full rounded-2xl border border-[#E8E3ED] bg-[#F8F7FC] py-3 pe-4 ps-11 text-sm text-[#302D3A] outline-none transition-colors placeholder:text-[#A9A3B5] focus:border-[#A99BC8] focus:bg-white focus:ring-4 focus:ring-[#F0EDF6]"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "name-error" : "name-hint"}
              />
            </div>
            <div className="mt-2 min-h-5">
              {error ? (
                <p id="name-error" className="text-xs font-medium text-[#9A6A82]">{error}</p>
              ) : (
                <p id="name-hint" className="text-[11px] text-[#817B8D]">يكفي إدخال الاسم للانتقال إلى الأسئلة.</p>
              )}
            </div>
            <button
              type="submit"
              disabled={!trimmed}
              className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#796A9E] px-5 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(121,106,158,0.22)] transition-all hover:bg-[#6B5C90] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#796A9E] disabled:cursor-not-allowed disabled:bg-[#C9C1D6] disabled:shadow-none"
            >
              ابدئي الاختبار
              <ArrowLeftIcon className="h-4 w-4" />
            </button>
            <p className="mt-3 text-center text-[10px] leading-5 text-[#817B8D]">
              تُحفظ إجاباتكِ تلقائياً على هذا الجهاز، وتظهر النتيجة بعد التسليم.
            </p>
          </form>
        </section>
      </main>

      <ContactBar compact />
    </div>
  );
}
