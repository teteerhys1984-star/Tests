import { useState } from "react";
import { LogoMark, IconSpeaker, IconSpeakerOff, IconLock, IconCheck, IconTarget, IconBook, IconClipboard } from "../components/icons";

const FLOATING = [
  { t: "x²", top: "12%", right: "6%", rot: "-8deg", delay: "0s", size: "text-6xl" },
  { t: "√a", top: "64%", right: "3%", rot: "6deg", delay: "1.2s", size: "text-5xl" },
  { t: "½", top: "24%", left: "5%", rot: "10deg", delay: "0.6s", size: "text-6xl" },
  { t: "10ⁿ", top: "70%", left: "8%", rot: "-6deg", delay: "1.8s", size: "text-5xl" },
  { t: "÷", top: "42%", left: "14%", rot: "0deg", delay: "2.4s", size: "text-4xl" },
  { t: "aᵐ·aⁿ", top: "8%", left: "38%", rot: "4deg", delay: "0.9s", size: "text-4xl" },
];

const SCOPE = [
  "الكسور العادية وعملياتها الأربع",
  "الخاصية التوزيعية والنشر",
  "قوى العدد 10 والصيغة المعيارية",
  "القوى الصحيحة لعدد نسبي",
  "الجذور التربيعية وتبسيطها",
];

export default function StartScreen({
  onStart,
  muted,
  onToggleMute,
  onTeacher,
  resumedName,
}: {
  onStart: (name: string) => void;
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  resumedName?: string;
}) {
  const [name, setName] = useState(resumedName ?? "");
  const [error, setError] = useState(false);

  const submit = () => {
    if (name.trim().length < 2) {
      setError(true);
      return;
    }
    onStart(name.trim());
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* خلفية محيطة برموز رياضية */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {FLOATING.map((f, i) => (
          <span
            key={i}
            className={`anim-floaty absolute font-display font-bold text-primary/[0.07] select-none ${f.size}`}
            style={{
              top: f.top,
              right: f.right,
              left: f.left,
              animationDelay: f.delay,
              ["--rot" as string]: f.rot,
            }}
          >
            {f.t}
          </span>
        ))}
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-canvas-2/80 to-transparent" />
      </div>

      {/* الشريط العلوي */}
      <header className="relative mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <LogoMark size={36} />
          <div className="leading-tight">
            <p className="font-display text-[15px] font-bold text-ink">اختبار الجبر التفاعلي</p>
            <p className="text-[11.5px] text-muted">الصف الثامن</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
            className="rounded-lg border border-line bg-card p-2 text-muted transition-colors hover:border-primary hover:text-primary"
          >
            {muted ? <IconSpeakerOff size={17} /> : <IconSpeaker size={17} />}
          </button>
          <button
            type="button"
            onClick={onTeacher}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-2 text-[12.5px] font-medium text-muted transition-colors hover:border-primary hover:text-primary"
          >
            <IconLock size={14} />
            <span>منطقة المعلم</span>
          </button>
        </div>
      </header>

      <main className="relative mx-auto grid max-w-5xl gap-8 px-4 pb-28 pt-6 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:pt-14">
        {/* التعريف بالاختبار */}
        <section className="anim-rise">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-[12.5px] font-semibold text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            مادة الجبر — الوحدتان الأولى والثانية
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.15] text-ink sm:text-5xl">
            اختبار الجبر
            <span className="text-primary"> التفاعلي</span>
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            عشرة أسئلة رئيسية متفرعة تغطي الأعداد العادية وعملياتها، وقوى الأعداد العادية
            والجذور التربيعية. تصحيح آلي فوري بعد التسليم مع حلول مفصلة خطوة بخطوة.
          </p>

          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {SCOPE.map((s) => (
              <li key={s} className="flex items-center gap-2 text-[13.5px] font-medium text-ink">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-teal-soft text-teal-deep">
                  <IconCheck size={12} />
                </span>
                {s}
              </li>
            ))}
          </ul>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: <IconClipboard size={18} />, v: "10", l: "أسئلة متفرعة" },
              { icon: <IconTarget size={18} />, v: "40", l: "العلامة الكلية" },
              { icon: <IconBook size={18} />, v: "∞", l: "دون مؤقت" },
              { icon: <IconCheck size={18} />, v: "حفظ", l: "تلقائي للتقدم" },
            ].map((c, i) => (
              <div
                key={i}
                className="rounded-xl border border-line bg-card px-3 py-3 text-center shadow-(--shadow-card) transition-transform duration-200 hover:-translate-y-0.5"
              >
                <span className="mx-auto mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  {c.icon}
                </span>
                <p className="font-display text-lg font-bold text-ink">{c.v}</p>
                <p className="text-[11.5px] text-muted">{c.l}</p>
              </div>
            ))}
          </div>
        </section>

        {/* بطاقة البدء */}
        <section className="anim-rise lg:pt-6" style={{ animationDelay: "0.12s" }}>
          <div className="rounded-2xl border border-line bg-card p-6 shadow-(--shadow-pop) sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent-deep">
                <IconClipboard size={20} />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-ink">ابدأ الاختبار</h2>
                <p className="text-[12px] text-muted">اكتب اسمك ثم اضغط زر البدء</p>
              </div>
            </div>

            <label htmlFor="student-name" className="mb-1.5 block text-[13px] font-semibold text-ink">
              اسم الطالب <span className="text-wrong">*</span>
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="مثال: أحمد محمد"
              className={`w-full rounded-xl border bg-canvas px-4 py-3 text-[15px] font-medium text-ink outline-none transition-colors ${
                error ? "anim-shake border-wrong bg-wrong-soft" : "border-line focus:border-primary focus:bg-primary-soft/40"
              }`}
            />
            {error && (
              <p className="mt-1.5 text-[12px] font-medium text-wrong">
                الرجاء كتابة الاسم قبل بدء الاختبار.
              </p>
            )}

            <button
              type="button"
              onClick={submit}
              className="mt-5 w-full rounded-xl bg-primary px-6 py-3.5 font-display text-[16px] font-bold text-white shadow-(--shadow-card) transition-all duration-150 hover:bg-primary-deep hover:shadow-(--shadow-pop) active:scale-[0.985]"
            >
              بدء الاختبار
            </button>

            <div className="mt-4 space-y-1.5 rounded-xl bg-canvas-2/70 p-3.5 text-[12px] leading-relaxed text-muted">
              <p>• لا يوجد مؤقت — خذ وقتك الكامل في الحل.</p>
              <p>• تُحفظ إجاباتك تلقائياً ويمكن استئناف الاختبار بعد إغلاق الصفحة.</p>
              <p>• {muted ? "الأصوات مكتومة حالياً." : "ستسمع صوتاً عند البدء وعند التسليم."}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
