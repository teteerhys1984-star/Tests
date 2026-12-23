import { useRef, useState } from "react";
import { AtomModel } from "../components/AtomicModel";
import { ContactBar } from "../components/ContactBar";
import { IconLock, IconSound } from "../components/Icons";
import { questions, allBranches, TOTAL_MARKS } from "../data/questions";
import labImg from "../assets/lab.jpg";

interface Props {
  name: string;
  setName: (n: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  onStart: () => void;
  onTeacher: () => void;
}

export function Welcome({ name, setName, muted, onToggleMute, onStart, onTeacher }: Props) {
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(true);
      inputRef.current?.focus();
      return;
    }
    setError(false);
    onStart();
  };

  return (
    <div className="flex min-h-[100svh] flex-col">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4">
        {/* شريط علوي */}
        <div className="flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2.5">
            <AtomMark className="h-8 w-8 text-ink" />
            <span className="text-[14px] font-semibold tracking-wide text-ink">
              الكيمياء · الصف السابع
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 bg-white/70 text-ink transition-colors hover:border-copper"
            >
              <IconSound on={!muted} size={17} />
            </button>
            <button
              type="button"
              onClick={onTeacher}
              className="flex h-9 items-center gap-1.5 rounded-full border border-ink/20 bg-white/70 px-3 text-[12.5px] text-mute transition-colors hover:border-copper hover:text-ink"
            >
              <IconLock size={14} />
              منطقة المعلم
            </button>
          </div>
        </div>

        {/* اللوحة الرئيسية */}
        <div className="grid flex-1 items-center gap-10 pb-6 lg:grid-cols-[1.02fr_1fr] lg:gap-14">
          {/* العمود النصي */}
          <div>
            <p className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] font-semibold tracking-[0.18em] text-copper">
              الوحدة الرابعة · المادة والطاقة
              <span className="h-px w-16 bg-copper/50" aria-hidden="true" />
              الدرس الأول
            </p>
            <h1
              className="font-display leading-[0.86] text-ink"
              style={{ fontSize: "clamp(4.2rem, 17vw, 8.5rem)" }}
            >
              الذَّرَّة
            </h1>
            <div className="mt-4 flex items-center gap-3">
              <span className="h-[3px] w-24 bg-copper" aria-hidden="true" />
              <span className="text-[15px] text-ink-2">الصفحات 123 – 130</span>
            </div>

            <p className="mt-5 max-w-lg text-[16.5px] leading-8 text-mute">
              اختبار تفاعلي في مكوّنات الذرّة وأبعادها، والعدد الذري والعدد الكلي،
              والتمثيل الرمزي للذرّة — بأسئلة متنوّعة وتصحيح فوري بعد التسليم.
            </p>

            {/* شريط الأرقام */}
            <dl className="mt-6 grid max-w-lg grid-cols-3 border-y border-ink/15">
              {[
                { k: "سؤالاً", v: String(questions.length) },
                { k: "فرعاً", v: String(allBranches.length) },
                { k: "درجة", v: String(TOTAL_MARKS) },
              ].map((s, i) => (
                <div
                  key={s.k}
                  className={"px-3 py-3 text-center " + (i < 2 ? "border-e border-ink/15" : "")}
                >
                  <dt className="text-[11.5px] tracking-wide text-mute">{s.k}</dt>
                  <dd dir="ltr" className="tnum text-[26px] font-semibold text-ink">
                    {s.v}
                  </dd>
                </div>
              ))}
            </dl>

            {/* اسم الطالب */}
            <form onSubmit={submit} className="mt-6 max-w-lg">
              <label htmlFor="student-name" className="mb-1.5 block text-[13.5px] font-semibold text-ink">
                اسم الطالب
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="student-name"
                  ref={inputRef}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(false);
                  }}
                  placeholder="اكتب اسمك كاملاً"
                  aria-invalid={error}
                  className={
                    "h-12 sm:flex-1 rounded-md border bg-white/90 px-4 text-[16px] text-ink outline-none transition-colors placeholder:text-mute-2 " +
                    (error ? "border-bad" : "border-ink/25 focus:border-copper")
                  }
                />
                <button
                  type="submit"
                  className="h-12 rounded-md bg-ink px-7 text-[15.5px] font-semibold text-paper transition-colors hover:bg-ink-2"
                >
                  ابدأ الاختبار
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-2 text-[13px] text-bad">
                  الرجاء كتابة اسم الطالب قبل بدء الاختبار.
                </p>
              )}
              <p className="mt-3 text-[12.5px] leading-6 text-mute">
                لا تُعرض الشروحات ولا العلامات قبل الضغط على «تسليم الاختبار».
              </p>
            </form>
          </div>

          {/* العمود المصوّر — اللحظة الأولى */}
          <div className="relative pb-12 lg:pb-16">
            <div className="relative overflow-hidden rounded-sm border border-ink/20">
              <img
                src={labImg}
                alt="طاولة مختبر كيمياء مدرسية عليها دفتر وأدوات"
                className="h-60 w-full object-cover sm:h-80 lg:h-[26rem]"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(18,48,74,0.06) 0%, rgba(247,244,238,0.05) 45%, rgba(247,244,238,0.72) 100%)",
                }}
                aria-hidden="true"
              />
            </div>

            <div className="absolute -bottom-2 start-2 w-40 rounded-md border border-ink/20 bg-paper/95 p-2 backdrop-blur-sm sm:w-52 lg:-bottom-4 lg:start-6">
              <AtomModel
                protons={6}
                neutrons={6}
                electrons={6}
                size={220}
                legend={false}
                labels={false}
                spin
                className="mx-auto"
              />
              <p className="mt-1 text-center text-[10.5px] leading-4 text-mute">
                نموذج توضيحي غير مقياسي
              </p>
            </div>
          </div>
        </div>
      </div>

      <ContactBar />
    </div>
  );
}

/** علامة الاختبار: نواة ومداران */
export function AtomMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="4.2" fill="#D4622A" />
      <ellipse cx="20" cy="20" rx="17" ry="7.5" stroke="currentColor" strokeWidth="1.6" />
      <ellipse cx="20" cy="20" rx="17" ry="7.5" stroke="currentColor" strokeWidth="1.6" transform="rotate(60 20 20)" />
      <ellipse cx="20" cy="20" rx="17" ry="7.5" stroke="currentColor" strokeWidth="1.6" transform="rotate(120 20 20)" />
      <circle cx="37" cy="20" r="2.1" fill="#3E8FB8" />
    </svg>
  );
}
