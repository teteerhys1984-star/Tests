import { useState } from "react";
import { BookIcon, PencilIcon, SpeakerIcon, StarIcon } from "./Icons";

interface Props {
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
}

export default function Welcome({ muted, onToggleMute, onStart }: Props) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const valid = name.trim().length > 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (valid) onStart(name.trim());
  };

  return (
    <div className="mx-auto w-full max-w-xl px-4 pt-8 sm:pt-14">
      <div className="relative overflow-hidden rounded-[2rem] border-2 border-amber-200 bg-white p-6 shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -left-6 -top-6 h-28 w-28 rounded-full bg-sky-100" />
        <div className="pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-rose-100" />
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
          aria-pressed={muted}
          className="absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
        >
          <SpeakerIcon muted={muted} className="h-5 w-5" />
        </button>

        <div className="relative text-center">
          <div className="mx-auto flex items-end justify-center gap-2">
            <BookIcon className="h-16 w-16" />
            <PencilIcon className="h-16 w-16" />
            <StarIcon className="h-8 w-8 text-amber-400" />
          </div>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-800 sm:text-4xl">اختبار الإملاء</h1>
          <p className="mt-1 text-xl font-bold text-indigo-600">الصف الخامس الأساسي</p>
          <p className="mt-2 text-sm text-slate-500">الفصل الأول — الوحدات الأولى والثانية والثالثة</p>

          <form onSubmit={submit} className="mt-6 text-right" noValidate>
            <label htmlFor="student-name" className="mb-2 block text-lg font-bold text-slate-700">
              اسم الطالبة
            </label>
            <input
              id="student-name"
              type="text"
              autoComplete="off"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="اكتبي اسمك هنا"
              className="w-full rounded-2xl border-2 border-slate-300 bg-yellow-50 px-4 py-3 text-xl text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              aria-invalid={touched && !valid}
              aria-describedby="name-error"
            />
            <p id="name-error" className="mt-1 min-h-6 text-sm font-semibold text-rose-600">
              {touched && !valid ? "اسم الطالبة مطلوب للبدء." : ""}
            </p>
            <button
              type="submit"
              className="mt-2 w-full rounded-2xl bg-gradient-to-l from-indigo-600 to-violet-500 px-6 py-4 text-xl font-extrabold text-white shadow-md transition hover:from-indigo-700 hover:to-violet-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
            >
              ابدئي الاختبار
            </button>
          </form>
        </div>
      </div>

      <ul className="mx-auto mt-5 max-w-md space-y-1.5 px-2 text-sm leading-7 text-slate-600">
        <li>• يتكوّن الاختبار من ١٥ سؤالاً، في كل سؤال ٣ فروع.</li>
        <li>• تُحفظ إجاباتك تلقائياً ويمكنك العودة إليها لاحقاً.</li>
        <li>• تظهر النتيجة والتصحيح بعد ضغط «تسليم الاختبار».</li>
      </ul>
      <p className="mt-6 text-center print:hidden">
        <a href="#/teacher" className="text-xs text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline">
          دخول المعلم
        </a>
      </p>
    </div>
  );
}
