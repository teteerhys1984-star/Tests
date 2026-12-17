import { useState } from "react";
import { BookIllustration, BookIcon, CheckIcon, ContactBar, PencilIcon, SoundOffIcon, SoundOnIcon, StarIcon } from "./ui";
import { EXAM_TITLE } from "../lib/meta";

interface Props {
  name: string;
  hasProgress: boolean;
  muted: boolean;
  onMute: () => void;
  onStart: (name: string) => void;
}

export function Start({ name, hasProgress, muted, onMute, onStart }: Props) {
  const [val, setVal] = useState(name);
  const [err, setErr] = useState(false);

  const go = () => {
    if (!val.trim()) {
      setErr(true);
      return;
    }
    onStart(val.trim());
  };

  return (
    <div className="flex min-h-screen flex-col">
      <div className="relative flex-1 overflow-hidden px-4 pb-6 pt-6 sm:pt-10">
        <div className="pointer-events-none absolute inset-0 select-none opacity-[.07]" aria-hidden>
          <div className="absolute right-4 top-10 text-7xl font-black text-violet-700">أ</div>
          <div className="absolute left-6 top-28 text-6xl font-black text-pink-600">ب</div>
          <div className="absolute right-10 top-[26rem] text-6xl font-black text-teal-600">ض</div>
          <div className="absolute left-10 top-[34rem] text-7xl font-black text-violet-700">ق</div>
        </div>

        <button
          onClick={onMute}
          aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
          className="absolute left-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-violet-200 bg-white text-violet-700 shadow-sm transition hover:bg-violet-50"
        >
          {muted ? <SoundOffIcon /> : <SoundOnIcon />}
        </button>

        <main className="relative mx-auto max-w-2xl">
          <div className="rounded-[2rem] border border-violet-100 bg-white/90 p-5 text-center shadow-[0_20px_50px_-24px_rgba(107,79,192,.45)] backdrop-blur sm:p-8">
            <BookIllustration className="mx-auto h-40 w-auto sm:h-48" />
            <h1 className="mt-3 text-[1.35rem] font-black leading-[1.9] text-violet-900 sm:text-[1.7rem]">{EXAM_TITLE}</h1>

            <div className="mx-auto mt-5 flex max-w-md flex-wrap justify-center gap-2 text-sm font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-violet-700">
                <BookIcon width={16} height={16} /> ١٥ سؤالاً
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-3 py-1.5 text-pink-700">
                <PencilIcon width={16} height={16} /> ٤٥ فرعاً
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1.5 text-teal-700">
                <StarIcon width={16} height={16} /> ١٠٠ علامة
              </span>
            </div>

            <div className="mx-auto mt-6 max-w-md text-right">
              <label htmlFor="student-name" className="mb-2 block text-base font-extrabold text-violet-900">
                اسم الطالبة
              </label>
              <input
                id="student-name"
                value={val}
                onChange={(e) => {
                  setVal(e.target.value);
                  setErr(false);
                }}
                onKeyDown={(e) => e.key === "Enter" && go()}
                autoComplete="off"
                placeholder="اكتبي اسمك هنا"
                className={`w-full rounded-2xl border-2 bg-white px-4 py-3 text-lg text-violet-950 outline-none transition placeholder:text-slate-300 focus:border-violet-500 ${
                  err ? "border-rose-400" : "border-violet-200"
                }`}
              />
              {err && <p className="mt-2 text-sm font-bold text-rose-600">يرجى كتابة اسم الطالبة قبل البدء.</p>}

              <ul className="mt-4 space-y-1.5 text-sm leading-7 text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-1.5 shrink-0 text-teal-600" width={16} height={16} />
                  اختاري الإجابة من القوائم، واكتبي الكلمات الناقصة في الحقول المخصّصة.
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-1.5 shrink-0 text-teal-600" width={16} height={16} />
                  تُحفظ إجاباتك تلقائياً، ويمكنك التنقل بين الأسئلة والعودة إليها.
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon className="mt-1.5 shrink-0 text-teal-600" width={16} height={16} />
                  راجعي إجاباتك في صفحة المراجعة قبل التسليم النهائي.
                </li>
              </ul>

              <button
                onClick={go}
                className="mt-6 w-full rounded-2xl bg-gradient-to-l from-violet-600 to-fuchsia-500 px-6 py-4 text-lg font-extrabold text-white shadow-lg shadow-violet-300/50 transition hover:brightness-105 active:scale-[.99]"
              >
                {hasProgress ? "متابعة الاختبار" : "ابدئي الاختبار"}
              </button>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">
            <a href="#/teacher" className="underline decoration-dotted underline-offset-4 hover:text-violet-600">
              منطقة المعلم
            </a>
          </p>
        </main>
      </div>
      <ContactBar />
    </div>
  );
}
