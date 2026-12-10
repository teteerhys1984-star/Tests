import { useState } from "react";
import { QUIZ_META } from "../data/questions";
import { IconBackpack, IconBook, IconMuted, IconPencil, IconSpeaker, IconStar } from "./icons";

interface Props {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
}

export function StartScreen({ initialName, muted, onToggleMute, onStart }: Props) {
  const [name, setName] = useState(initialName);
  const [touched, setTouched] = useState(false);
  const valid = name.trim().length >= 2;

  const submit = () => {
    setTouched(true);
    if (valid) onStart(name.trim());
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pt-8 sm:pt-14">
      {/* ترويسة الاختبار */}
      <div className="anim-fade-up text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-card shadow-soft ring-1 ring-line">
          <IconBackpack className="h-8 w-8 text-primary" />
        </div>
        <p className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-lilac/60 bg-lilac/25 px-3.5 py-1 text-xs font-bold text-deep">
          <IconStar className="h-3.5 w-3.5 text-primary" />
          {QUIZ_META.model} · اختبار إلكتروني تفاعلي
        </p>
        <h1 className="mt-3 text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
          {QUIZ_META.name}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-soft sm:text-base">
          اختبار تفاعلي مكوّن من عشرة أسئلة متنوعة في مفردات وقواعد ومهارات القراءة.
          تُحفظ إجاباتك تلقائياً أثناء الحل.
        </p>
      </div>

      {/* بطاقات معلومات سريعة */}
      <div className="anim-fade-up mt-6 grid grid-cols-3 gap-2.5 sm:gap-3" style={{ animationDelay: "90ms" }}>
        {[
          { icon: <IconPencil className="h-5 w-5" />, label: "10 أسئلة", sub: "36 فرعاً" },
          { icon: <IconStar className="h-5 w-5" />, label: "100 علامة", sub: "تصحيح فوري بعد التسليم" },
          { icon: <IconBook className="h-5 w-5" />, label: "حفظ تلقائي", sub: "الإجابات تبقى محفوظة" },
        ].map((c, i) => (
          <div
            key={i}
            className="rounded-2xl border border-line bg-card px-2 py-3.5 text-center shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span
              className="mx-auto mb-1.5 grid h-9 w-9 place-items-center rounded-xl"
              style={{
                backgroundColor: ["#9274B81A", "#E9B8CD40", "#91CFC533"][i],
                color: ["#5F4B80", "#8d4a6b", "#2c6f66"][i],
              }}
            >
              {c.icon}
            </span>
            <p className="text-sm font-extrabold text-ink">{c.label}</p>
            <p className="mt-0.5 text-[11px] leading-tight text-soft">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* بطاقة الدخول */}
      <div className="anim-fade-up mt-6 rounded-3xl border border-line bg-card p-6 shadow-soft sm:p-8" style={{ animationDelay: "170ms" }}>
        <h2 className="text-lg font-extrabold text-ink">أهلاً بكِ! ما اسمك؟</h2>
        <p className="mt-1 text-sm text-soft">اكتبي اسمك ثم ابدئي الاختبار. هذا الحقل إلزامي.</p>

        <label htmlFor="student-name" className="mt-5 block text-sm font-bold text-ink">
          اسم الطالبة
        </label>
        <input
          id="student-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched(true)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="مثال: سارة أحمد"
          autoComplete="off"
          className={`mt-2 w-full rounded-2xl border bg-bg px-4 py-3.5 text-base font-bold text-ink outline-none transition placeholder:font-medium placeholder:text-soft/60 focus:ring-4 ${
            touched && !valid
              ? "border-blush focus:border-blush focus:ring-blush/30"
              : "border-line focus:border-primary focus:ring-primary/20"
          }`}
        />
        {touched && !valid && (
          <p className="mt-2 text-xs font-bold text-[#c2607f]">فضلاً اكتبي اسمك قبل البدء (حرفان على الأقل).</p>
        )}

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            onClick={submit}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-base font-extrabold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-deep hover:shadow-lift active:translate-y-0"
          >
            <IconPencil className="h-5 w-5" />
            ابدئي الاختبار
          </button>
          <button
            onClick={onToggleMute}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-line bg-bg px-5 py-3.5 text-sm font-bold text-soft transition hover:border-lilac hover:text-deep"
            title={muted ? "تفعيل الصوت" : "كتم الصوت"}
          >
            {muted ? <IconMuted className="h-5 w-5" /> : <IconSpeaker className="h-5 w-5" />}
            {muted ? "الصوت مكتوم" : "الصوت مفعّل"}
          </button>
        </div>
      </div>

      <p className="anim-fade-up mt-5 text-center text-xs leading-relaxed text-soft" style={{ animationDelay: "240ms" }}>
        لا يوجد مؤقت زمني · لا توجد رسائل تأكيد عند التسليم · الإجابات تُحفظ على هذا الجهاز
      </p>
    </div>
  );
}
