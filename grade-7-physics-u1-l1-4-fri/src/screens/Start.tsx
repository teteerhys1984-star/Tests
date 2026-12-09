import { useState } from "react";
import { HERO_IMG } from "../assets/hero.img";
import { SoundToggle } from "../components/Shell";
import { Rich } from "../components/Math";

export default function StartScreen({ onStart, savedName }: { onStart: (name: string) => void; savedName?: string }) {
  const [name, setName] = useState(savedName ?? "");
  const [error, setError] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(true);
      return;
    }
    onStart(name.trim());
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-4 pt-6">
      {/* ── الغلاف ── */}
      <div className="relative overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_2px_4px_rgba(48,45,64,.03),0_28px_60px_-34px_rgba(118,100,168,.45)]">
        <div className="absolute inset-0 bg-paper-2" />
        <img
          src={HERO_IMG}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-95"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-paper via-paper/85 to-paper/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/75 via-white/50 to-white/70 sm:via-transparent sm:to-white/35 sm:from-white/55" />

        <div className="relative px-5 py-10 sm:px-10 sm:py-14 lg:py-20">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet/25 bg-white/80 px-3.5 py-1.5 text-[12px] text-violet backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-rose" />
              اختبار تفاعلي · الدروس 1–4
            </div>

            <h1 className="font-display text-[34px] font-bold leading-[1.15] text-ink sm:text-[46px] lg:text-[54px]">
              اختبار الفيزياء
              <span className="mt-1 block text-violet">الصف السابع</span>
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-8 text-ink-soft">
              عشرة أسئلة رئيسية متفرّعة إلى تسع وعشرين فقرة متنوّعة: اختيار من متعدد، تحليل موقف، قراءة رسم ومخطط، ترتيب
              خطوات الحل، ومسائل حسابية. الدروس الأربعة الأولى من الوحدة الأولى. أجيبي بهدوء، وستُحفظ إجاباتك تلقائياً في
              أي لحظة.
            </p>

            <div className="mt-7 grid max-w-md grid-cols-3 gap-2.5">
              {[
                { k: "الأسئلة", v: "10" },
                { k: "الفروع", v: "29" },
                { k: "المجموع", v: "50" },
              ].map((s) => (
                <div key={s.k} className="rounded-2xl border border-line bg-white/85 px-3 py-3 text-center backdrop-blur">
                  <div className="tnum font-display text-[22px] font-semibold text-violet">{s.v}</div>
                  <div className="text-[11.5px] text-ink-soft">{s.k}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── ورقة تسجيل الاسم ── */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <form onSubmit={submit} className="relative overflow-hidden rounded-[24px] border border-line bg-white">
          <span className="absolute inset-y-0 start-0 z-10 w-1.5 bg-rose" aria-hidden="true" />
          <div className="graph-paper rounded-s-[24px] p-6 sm:p-8">
            <div className="mb-1 flex items-center gap-3">
              <span className="tnum flex h-9 w-9 items-center justify-center rounded-lg border border-violet/30 bg-white font-display text-[15px] font-semibold text-violet">
                1
              </span>
              <h2 className="font-display text-[19px] font-semibold text-ink">قبل البدء</h2>
            </div>
            <p className="mb-5 ps-12 text-[13.5px] leading-7 text-ink-soft">
              اكتبي اسمكِ كما تريدين أن يظهر في ورقة النتائج، ثم ابدئي الاختبار. لا يوجد مؤقت: خذي وقتكِ بكل راحة.
            </p>

            <label htmlFor="student-name" className="mb-2 block text-[13.5px] font-medium text-ink">
              اسم الطالبة <span className="text-rose">*</span>
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="student-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="اكتبي اسمكِ هنا"
                autoComplete="name"
                aria-invalid={error}
                className={`flex-1 rounded-xl border bg-white px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-ink-soft/60 ${
                  error ? "border-rose ring-2 ring-rose/30" : "border-line focus:border-violet"
                }`}
              />
              <button
                type="submit"
                className="rounded-xl bg-violet px-7 py-3 font-display text-[15px] font-semibold text-white shadow-[0_10px_24px_-12px_rgba(118,100,168,.9)] transition hover:bg-violet-deep active:translate-y-px"
              >
                بدء الاختبار
              </button>
            </div>
            <div className="mt-3 min-h-5 text-[12.5px] text-rose">
              {error && "يرجى إدخال اسم الطالبة قبل بدء الاختبار."}
            </div>

            <ul className="mt-4 grid gap-2 border-t border-line pt-4 text-[12.5px] leading-6 text-ink-soft sm:grid-cols-2">
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mint" />
                حفظ تلقائي للإجابات واستعادتها عند إعادة الفتح
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                لا تُعرض العلامة أو الحلول قبل التسليم
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-soft" />
                التنقل بين الأسئلة مفتوح في أي ترتيب
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose" />
                تقرير مفصّل بالحلول قابل للتنزيل بعد التسليم
              </li>
            </ul>
          </div>
        </form>

        <aside className="rounded-[24px] border border-line bg-paper-2 p-6 sm:p-7">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-[15.5px] font-semibold text-ink">بنية الاختبار</h3>
            <SoundToggle />
          </div>
          <ol className="space-y-3">
            {[
              ["قراءة رسم ومخطط", "أسهم ومحاور مدرّجة تُقرأ بدقّة"],
              ["تحليل موقف حياتي", "حكم على الحركة من مرجعٍ محدَّد"],
              ["مسائل حسابية", "وحدات صحيحة وتعويض مكتوب"],
              ["استنتاج وتفسير", "اختر التفسير العلمي الصحيح"],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3 rounded-xl border border-line bg-white px-3.5 py-3">
                <span className="tnum flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet/10 text-[12px] font-semibold text-violet">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[13.5px] font-medium text-ink">{t}</span>
                  <span className="block text-[12px] text-ink-soft">{d}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line pt-4 text-[12px] leading-6 text-ink-soft">
            الرموز والعلاقات العلمية معروضة بمعادلات واضحة، والوحدات بالاختصارات القياسية مثل{" "}
            <Rich text="\\( \\mathrm{m \\cdot s^{-1}} \\)" /> و <Rich text="\\( \\mathrm{N} \\)" /> و <Rich text="\\( \\mathrm{J} \\)" />.
          </p>
        </aside>
      </div>
    </div>
  );
}
