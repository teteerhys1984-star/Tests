import { useState } from "react";
import { IconBook, IconPencil, IconStar, SchoolDoodle } from "./Icons";

interface Props {
  onStart: (name: string) => void;
}

export function Welcome({ onStart }: Props) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const invalid = name.trim().length === 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (invalid) return;
    onStart(name.trim());
  };

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-8">
      <section className="pop relative overflow-hidden rounded-[2rem] border-2 border-white bg-white/90 p-6 shadow-xl shadow-indigo-100 sm:p-8">
        <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-amber-100/70" />
        <div className="pointer-events-none absolute -bottom-12 -right-8 h-40 w-40 rounded-full bg-sky-100/80" />

        <div className="relative text-center">
          <SchoolDoodle className="floaty mx-auto h-28 w-40" />
          <p className="mt-2 text-sm font-bold text-violet-600">الصف الخامس الأساسي</p>
          <h1 className="mt-1 text-3xl font-extrabold leading-snug text-indigo-950 sm:text-4xl">
            اختبار قواعد اللغة العربية
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-slate-600">
            خمسة عشر سؤالاً، ولكل سؤال ثلاثة فروع. اقرئي بهدوء وتنقّلي بين الأسئلة كما تشائين، وتُحفظ إجاباتك تلقائياً.
          </p>

          <ul className="mx-auto mt-4 flex max-w-sm flex-wrap justify-center gap-2 text-sm font-bold">
            <li className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-indigo-700">
              <IconBook width={16} height={16} /> 15 سؤالاً
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-amber-700">
              <IconPencil width={16} height={16} /> 45 فرعاً
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-3 py-1 text-pink-700">
              <IconStar width={16} height={16} /> 45 علامة
            </li>
          </ul>
        </div>

        <form onSubmit={submit} className="relative mt-6 space-y-3" noValidate>
          <label htmlFor="student-name" className="block text-sm font-bold text-indigo-900">
            اسم الطالبة <span className="text-pink-600">*</span>
          </label>
          <input
            id="student-name"
            type="text"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder="اكتبي اسمك هنا"
            aria-required="true"
            aria-invalid={touched && invalid}
            className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 text-lg text-indigo-950 placeholder:text-slate-400 focus:border-violet-500"
          />
          {touched && invalid && (
            <p role="alert" className="text-sm font-bold text-pink-700">
              يرجى كتابة اسم الطالبة للمتابعة.
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-2xl bg-gradient-to-l from-violet-600 to-indigo-600 px-6 py-3.5 text-lg font-extrabold text-white shadow-lg shadow-indigo-200 transition active:scale-[0.98] hover:brightness-110"
          >
            ابدئي الاختبار
          </button>
        </form>
      </section>
      <p className="mt-4 text-center text-xs text-slate-400">
        <a href="#/teacher" className="underline-offset-4 hover:underline">
          منطقة المعلم
        </a>
      </p>
    </main>
  );
}
