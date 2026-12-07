import { useState } from "react";
import desk from "@/assets/desk.jpg";

export function StartScreen({
  name,
  setName,
  onStart,
}: {
  name: string;
  setName: (v: string) => void;
  onStart: () => void;
}) {
  const [touched, setTouched] = useState(false);
  const valid = name.trim().length > 0;

  return (
    <div>
      {/* شريط الصورة */}
      <div className="relative h-44 w-full overflow-hidden md:h-64">
        <img
          src={desk}
          alt=""
          className="h-full w-full object-cover object-center"
          style={{ filter: "saturate(0.82) contrast(1.02)" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(247,248,252,0.06) 0%, rgba(247,248,252,0.72) 46%, #F7F8FC 78%, #F7F8FC 100%)",
          }}
        />
      </div>

      <div className="relative mx-auto -mt-16 max-w-6xl px-4 sm:px-6 md:-mt-24">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-12">
          <div className="max-w-2xl">
            <span className="smallcaps text-ink2">Grade 8 Algebra U1 & U2</span>
            <h1 className="mt-3 text-[30px] font-bold leading-[1.35] text-txt sm:text-[40px]">
              اختبار الجبر التفاعلي
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-[2] text-muted">
              عشرة أسئلة اختيار من متعدد تغطّي الوحدتين الأولى والثانية: الكسور والمقادير الحرفية والقسمة، وقوى
              العدد 10 والصيغة المعيارية والجذور التربيعية. تُصحَّح إجاباتك بعد التسليم مع الحل الكامل
              والتعليل لكل فرع.
            </p>
          </div>

          <div className="hidden lg:block" aria-hidden="true" />

        {/* بطاقة البدء */}
        <form
          className="max-w-xl rounded-xl border border-hair bg-sheet p-6 shadow-[0_1px_2px_rgba(32,40,58,0.04)] sm:p-7"
          onSubmit={(e) => {
            e.preventDefault();
            setTouched(true);
            if (valid) onStart();
          }}
        >
          <h2 className="text-[17px] font-semibold text-txt">بيانات الطالب</h2>
          <p className="mt-1 text-[13.5px] text-muted">أدخل اسمك للبدء في الاختبار.</p>

          <label htmlFor="student-name" className="mt-6 block text-[13.5px] font-medium text-ink">
            اسم الطالب
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder="اكتب الاسم الثلاثي"
            className={`mt-2 w-full rounded-lg border bg-paper px-4 py-3 text-[16px] text-txt outline-none transition-colors placeholder:text-muted/70 focus:border-ink focus:bg-sheet ${
              touched && !valid ? "border-stamp" : "border-hair"
            }`}
          />
          {touched && !valid ? (
            <p className="mt-2 text-[13px] text-stamp">لا يبدأ الاختبار قبل إدخال اسم الطالب.</p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="rounded-lg bg-ink px-7 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2c4e83] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
            >
              بدء الاختبار
            </button>
            <span className="text-[13px] text-muted">يُحفظ تقدّمك تلقائياً على جهازك.</span>
          </div>
        </form>

          <aside className="lg:pt-7">
            <ul className="divide-y divide-hair border-y border-hair">
              {[
                ["01", "عشرة أسئلة رئيسية"],
                ["02", "أربعة خيارات مرقّمة 1–4 لكل فرع"],
                ["03", "إجابة صحيحة واحدة لكل سؤال"],
                ["04", "بدون مؤقت — وقتك لك"],
              ].map(([n, t]) => (
                <li key={n} className="flex items-baseline gap-4 py-3">
                  <span className="num text-[12px] font-semibold text-stamp">{n}</span>
                  <span className="text-[14px] text-txt">{t}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
