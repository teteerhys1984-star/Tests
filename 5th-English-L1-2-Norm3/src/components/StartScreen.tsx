import { useState } from "react";
import { TEST_META } from "../data/testC";
import ContactBar from "./ContactBar";
import { IconBook, IconCheck, IconHeart, IconPencil, IconSparkle, IconStar, IconVolume, IconVolumeOff } from "./Icons";

type Props = {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
  onTeacher: () => void;
};

const RULES = [
  "اكتبي اسمك ثم اضغطي زر البدء — لن تحتاجي أي معلومة أخرى.",
  "الاختبار 10 أسئلة وعلامته الكاملة 100 علامة.",
  "تُحفظ إجاباتك تلقائياً، ويمكنك العودة للصفحة دون أن تخسري شيئاً.",
  "لا يوجد وقت محدد — خذي راحتك واقرئي كل سؤال جيداً.",
  "عند الانتهاء اضغطي زر «تسليم الاختبار» وستظهر نتيجتك مباشرة.",
];

export default function StartScreen({ initialName, muted, onToggleMute, onStart, onTeacher }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("رجاءً اكتبي اسمك أولاً حتى نتمكن من حفظ نتيجتك.");
      return;
    }
    onStart(trimmed);
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="no-print mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-white shadow-[0_8px_18px_-8px_rgba(115,86,156,0.7)]">
            <IconBook size={22} />
          </span>
          <div>
            <div className="font-display text-lg font-extrabold leading-tight text-ink">اختبار اللغة الإنجليزية</div>
            <div className="text-xs font-bold text-inksoft">{TEST_META.gradeAr} · النموذج {TEST_META.model}</div>
          </div>
        </div>
        <button
          onClick={onToggleMute}
          aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-inksoft transition-all hover:border-lilac hover:text-primary"
        >
          {muted ? <IconVolumeOff size={19} /> : <IconVolume size={19} />}
        </button>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-4 pt-8 sm:pt-12">
        <div className="card anim-rise relative overflow-hidden">
          <div className="grid md:grid-cols-[1.15fr_0.85fr]">
            {/* ── Form side ── */}
            <div className="p-6 sm:p-9">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blush-soft px-4 py-1.5 text-sm font-extrabold text-[#a4567c]">
                <IconSparkle size={16} />
                نموذج الاختبار C
              </div>
              <h1 className="font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
                أهلاً بكِ في اختبار
                <span className="mx-2 inline-block text-primary">اللغة الإنجليزية</span>
              </h1>
              <p className="mt-3 max-w-md text-base font-semibold leading-relaxed text-inksoft">
                اختبار ممتع ومتنوّع من دروسك: أسئلة مفردات وقراءة وقواعد ونطق.
                اقرئي كل سؤال بهدوء، وأجيبي بثقة!
              </p>

              <div className="mt-6">
                <label htmlFor="student-name" className="mb-2 block text-sm font-extrabold text-ink">
                  اسم الطالبة <span className="text-bad">*</span>
                </label>
                <input
                  id="student-name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="مثال: سارة أحمد"
                  dir="rtl"
                  maxLength={48}
                  className="w-full max-w-sm rounded-xl border-[1.5px] border-line bg-surface px-4 py-2.5 text-right font-body text-[15px] font-bold text-ink outline-none transition-all placeholder:text-inksoft/50 focus:border-primary focus:ring-4 focus:ring-primary/15"
                />
                {error && (
                  <p className="anim-pop mt-2 text-sm font-bold text-bad">{error}</p>
                )}
              </div>

              <button
                onClick={submit}
                className="group mt-6 inline-flex items-center gap-3 rounded-2xl bg-primary px-8 py-3.5 text-lg font-extrabold text-white shadow-[0_14px_28px_-12px_rgba(115,86,156,0.65)] transition-all hover:-translate-y-0.5 hover:bg-primary-deep active:translate-y-0"
              >
                <IconPencil size={21} className="transition-transform group-hover:-rotate-12" />
                بدء الاختبار
              </button>

              <ul className="mt-8 space-y-2.5 border-t border-dashed border-line pt-6">
                {RULES.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm font-semibold leading-relaxed text-inksoft">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-soft text-teal-deep">
                      <IconCheck size={12} />
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Decorative side ── */}
            <div className="relative hidden flex-col items-center justify-center gap-5 bg-canvas2 p-8 md:flex">
              <span className="anim-floaty absolute right-8 top-8 text-blush" style={{ "--tilt": "-8deg" } as React.CSSProperties}>
                <IconHeart size={26} />
              </span>
              <span className="anim-floaty absolute left-10 top-16 text-sun-deep" style={{ "--tilt": "10deg", animationDelay: "0.7s" } as React.CSSProperties}>
                <IconStar size={30} />
              </span>
              <span className="anim-floaty absolute bottom-10 right-12 text-teal" style={{ "--tilt": "6deg", animationDelay: "1.3s" } as React.CSSProperties}>
                <IconPencil size={26} />
              </span>

              <div className="anim-floaty card w-56 rotate-[-3deg] p-5" style={{ "--tilt": "-3deg" } as React.CSSProperties}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-primary">بطاقة الاختبار</span>
                  <IconBook size={18} className="text-lilac" />
                </div>
                <div className="space-y-2 text-[13px] font-bold text-inksoft">
                  <div className="flex justify-between rounded-lg bg-lilac-soft px-3 py-2 text-ink">
                    <span>عدد الأسئلة</span>
                    <span className="font-en-display" dir="ltr">10</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-blush-soft px-3 py-2 text-ink">
                    <span>العلامة الكاملة</span>
                    <span className="font-en-display" dir="ltr">100</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-teal-soft px-3 py-2 text-ink">
                    <span>حفظ تلقائي</span>
                    <IconCheck size={16} className="text-teal-deep" />
                  </div>
                  <div className="flex justify-between rounded-lg bg-sun-soft px-3 py-2 text-ink">
                    <span>مؤقّت زمني</span>
                    <span>لا يوجد</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={onTeacher}
            className="text-xs font-bold text-inksoft underline decoration-line underline-offset-4 transition-colors hover:text-primary"
          >
            دخول المعلّم · Teacher Area
          </button>
        </div>
      </main>

      <ContactBar />
    </div>
  );
}
