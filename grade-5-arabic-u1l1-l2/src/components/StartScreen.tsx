import { useRef, useState } from "react";
import heroImg from "../assets/hero-fish.jpg";
import { FishMark, FlowerMark, StarMark, SparkMark, KeyIcon } from "./art";

interface Props {
  name: string;
  onName: (v: string) => void;
  onStart: () => void;
  onResume: (() => void) | null;
  muted: boolean;
  onToggleMute: () => void;
  onOpenTeacher: () => void;
}

export default function StartScreen({
  name,
  onName,
  onStart,
  onResume,
  muted,
  onToggleMute,
  onOpenTeacher,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [touched, setTouched] = useState(false);
  const canStart = name.trim().length > 0;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-2">
      {/* شريط علوي: عنوان الاختبار + الصوت + مدخل المعلم */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-edge bg-white px-4 py-2 text-[13px] font-medium text-ink2">
          <SparkMark className="h-3.5 w-3.5 text-butter" />
          قواعد اللغة · الإملاء · الإعراب
        </span>
        <div className="flex items-center gap-2">
          <SoundButton muted={muted} onClick={onToggleMute} />
          <button
            type="button"
            onClick={onOpenTeacher}
            className="inline-flex items-center gap-1.5 rounded-full border border-edge bg-white px-3.5 py-2 text-[13px] font-medium text-ink2 transition hover:border-violet hover:text-ink"
          >
            <KeyIcon className="h-4 w-4" />
            منطقة المعلم
          </button>
        </div>
      </div>

      {/* غلاف الكرّاسة */}
      <div className="sheet overflow-hidden rounded-[26px] border border-edge bg-white">
        <div
          className="h-2.5 w-full"
          style={{
            backgroundImage:
              "linear-gradient(to left, #E9A8C7 0%, #B9A6E8 50%, #A8DCCB 100%)",
          }}
        />

        <div className="grid gap-0 md:grid-cols-[1.05fr_1fr]">
          {/* العمود النصّي */}
          <div className="relative px-6 py-8 sm:px-9 sm:py-10">
            <FlowerMark className="absolute -top-1 left-4 h-10 w-9 opacity-70" />
            <StarMark className="absolute top-6 left-16 h-5 w-5 opacity-80" />

            <p className="mb-2 text-[13px] font-semibold tracking-wide text-ink2">
              اختبار تفاعلي
            </p>
            <h1 className="font-display text-[30px] leading-[1.35] font-extrabold text-ink sm:text-[40px]">
              اختبار اللغة العربية
              <span className="mt-1 block text-violetdeep">الصف الخامس</span>
            </h1>

            <p className="mt-3 max-w-md text-[15px] leading-8 text-ink2">
              ثمانية أسئلة متنوّعة في قواعد اللغة والإملاء والإعراب. اختاري
              إجابتكِ في كل سؤال، وستجدين زرّ التسليم في آخر السؤال أو في أي
              وقتٍ تحته. لا يوجد وقتٌ محدد، خذي وقتكِ براحتكِ.
            </p>

            {/* إدخال الاسم — الاسم فقط */}
            <form
              className="mt-7"
              onSubmit={(e) => {
                e.preventDefault();
                setTouched(true);
                if (canStart) onStart();
              }}
            >
              <label
                htmlFor="student-name"
                className="mb-2 block text-[14px] font-semibold text-ink"
              >
                اسم الطالبة
              </label>
              <div className="relative">
                <input
                  id="student-name"
                  ref={inputRef}
                  value={name}
                  onChange={(e) => onName(e.target.value)}
                  onBlur={() => setTouched(true)}
                  placeholder="اكتبي اسمكِ هنا…"
                  autoComplete="off"
                  maxLength={60}
                  className="write-line w-full rounded-lg bg-transparent px-2 pt-1 pb-2 font-display text-[20px] font-semibold text-ink placeholder:font-body placeholder:text-[16px] placeholder:font-normal placeholder:text-ink2/60"
                />
              </div>
              {touched && !canStart && (
                <p className="mt-2 text-[13.5px] font-medium text-rosedeep">
                  لا يبدأ الاختبار قبل كتابة الاسم.
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={!canStart}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-rose px-7 py-3.5 font-display text-[17px] font-bold text-white transition enabled:hover:bg-rosedeep disabled:cursor-not-allowed disabled:bg-edge disabled:text-ink2"
                >
                  ابدئي الاختبار
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <path
                      d="M14.5 5.5L8 12l6.5 6.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {onResume && (
                  <button
                    type="button"
                    onClick={onResume}
                    className="rounded-full border border-violet bg-lilac px-6 py-3.5 text-[15px] font-semibold text-ink transition hover:border-violetdeep"
                  >
                    متابعة المحاولة المحفوظة
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* العمود المرسوم */}
          <div className="relative min-h-[240px] overflow-hidden bg-lilac md:min-h-full">
            <div className="paper-grid absolute inset-0 opacity-70" />
            <img
              src={heroImg}
              alt="سمكة ذهبية تقفز نحو كتاب مفتوح فوق الماء"
              className="absolute inset-0 h-full w-full object-cover"
              loading="eager"
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(to top, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0) 55%, rgba(255,255,255,0.35) 100%)",
              }}
            />
            <div className="anim-float absolute bottom-4 right-4 flex items-center gap-2 rounded-2xl border border-edge bg-white/95 px-3.5 py-2">
              <FishMark className="h-7 w-9" />
              <span className="font-display text-[13.5px] font-semibold text-ink">
                الوحدة الأولى: الطموح والأسماء
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-[13px] text-ink2">
        لا يُطلب منكِ سوى اسمكِ، ولا نطلب أي معلومات أخرى.
      </p>
    </main>
  );
}

export function SoundButton({
  muted,
  onClick,
  className = "",
}: {
  muted: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={muted}
      title={muted ? "تشغيل الصوت" : "كتم الصوت"}
      className={
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-medium transition " +
        (muted
          ? "border-edge bg-white text-ink2 hover:border-violet"
          : "border-violet bg-lilac text-ink hover:border-violetdeep") +
        " " +
        className
      }
    >
      {muted ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path
            d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4v-5Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 9.5l5 5M20.5 9.5l-5 5"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path
            d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4v-5Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span>{muted ? "تشغيل الصوت" : "كتم الصوت"}</span>
    </button>
  );
}
