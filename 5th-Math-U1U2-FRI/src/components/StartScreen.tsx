import { useState } from "react";
import { TOTAL_MARKS, TOTAL_PARTS } from "../data/questions";
import { Rich } from "../lib/rich";
import { ContactBar } from "./ContactBar";

/** زخرفة الغلاف: شبكة إحداثيات + معيّن + مخطط خطوط — مبنية بـ SVG حتمي. */
function CoverMotif() {
  return (
    <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
      <defs>
        <pattern id="gp" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e4e0d6" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="320" height="220" fill="url(#gp)" />
      {/* محورا إحداثيات */}
      <line x1="40" y1="180" x2="290" y2="180" stroke="#41536a" strokeWidth="2" />
      <line x1="40" y1="180" x2="40" y2="30" stroke="#41536a" strokeWidth="2" />
      {/* مخطط خطي */}
      <polyline
        points="60,150 110,110 160,130 210,70 260,90"
        fill="none"
        stroke="#c79a45"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {[
        [60, 150],
        [110, 110],
        [160, 130],
        [210, 70],
        [260, 90],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" fill="#fff" stroke="#26354a" strokeWidth="2.5" />
      ))}
      {/* معيّن */}
      <polygon
        points="245,150 275,165 245,180 215,165"
        fill="#f2e5c5"
        stroke="#26354a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="245" y1="150" x2="245" y2="180" stroke="#727a84" strokeWidth="1.4" strokeDasharray="4 3" />
      <line x1="215" y1="165" x2="275" y2="165" stroke="#727a84" strokeWidth="1.4" strokeDasharray="4 3" />
      {/* كسر */}
      <g transform="translate(66,52)">
        <rect x="0" y="0" width="56" height="14" rx="3" fill="none" stroke="#26354a" strokeWidth="2" />
        <rect x="0" y="0" width="42" height="14" rx="3" fill="#c79a45" fillOpacity="0.55" />
        <line x1="14" y1="0" x2="14" y2="14" stroke="#26354a" strokeWidth="1.4" />
        <line x1="28" y1="0" x2="28" y2="14" stroke="#26354a" strokeWidth="1.4" />
        <line x1="42" y1="0" x2="42" y2="14" stroke="#26354a" strokeWidth="1.4" />
      </g>
      <text x="132" y="66" fontSize="15" fontWeight="700" fill="#26354a" fontFamily="Alexandria, sans-serif">
        ¾
      </text>
    </svg>
  );
}

export function StartScreen({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleStart = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("رجاءً اكتب اسمك الكامل قبل بدء الاختبار.");
      return;
    }
    onStart(trimmed);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-12">
        <div className="anim-rise grid gap-6 md:grid-cols-[1.15fr_1fr]">
          {/* الهوية والتعريف بالاختبار */}
          <section className="rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-goldlight px-3 py-1 text-xs font-bold text-navy">
                اختبار إلكتروني تفاعلي
              </span>
              <span className="rounded-full bg-cream2 px-3 py-1 text-xs font-bold text-navy2">
                الصف الخامس الأساسي
              </span>
            </div>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
              اختبار الرياضيات الشامل
            </h1>
            <p className="mt-2 text-base leading-relaxed text-ink2">
              يغطي الاختبار دروس <Rich text="`1`" /> إلى <Rich text="`8`" /> من الوحدة الأولى، والدروس{" "}
              <Rich text="`1`" /> إلى <Rich text="`8`" /> من الوحدة الثانية، بأسئلة متنوعة: حساب، وهندسة،
              وقراءة رسوم بيانية وإحداثيات، واكتشاف أخطاء.
            </p>

            <ul className="mt-5 grid grid-cols-2 gap-3">
              <li className="rounded-xl bg-cream2 p-3 text-center">
                <p className="font-display text-2xl font-extrabold text-navy">15</p>
                <p className="text-xs font-bold text-ink2">سؤالاً رئيسياً بفروع متعددة</p>
              </li>
              <li className="rounded-xl bg-cream2 p-3 text-center">
                <p className="font-display text-2xl font-extrabold text-navy">{TOTAL_PARTS}</p>
                <p className="text-xs font-bold text-ink2">فرعاً متنوع الأنماط</p>
              </li>
              <li className="rounded-xl bg-cream2 p-3 text-center">
                <p className="font-display text-2xl font-extrabold text-gold">{TOTAL_MARKS}</p>
                <p className="text-xs font-bold text-ink2">العلامة النهائية</p>
              </li>
              <li className="rounded-xl bg-cream2 p-3 text-center">
                <p className="font-display text-2xl font-extrabold text-sage">∞</p>
                <p className="text-xs font-bold text-ink2">بلا مؤقت — خذ وقتك</p>
              </li>
            </ul>

            <div className="mt-5 rounded-xl border border-line bg-cream p-4 text-sm leading-relaxed text-ink">
              <p className="font-bold text-navy">قبل أن تبدأ:</p>
              <ul className="mt-2 list-disc space-y-1 pr-5 text-ink2">
                <li>أجوبتك تُحفظ تلقائياً، ويمكنك متابعة الاختبار بعد إغلاق الصفحة.</li>
                <li>تنقّل بين الأسئلة بحرية، ولاحظ لون كل سؤال في شريط الأرقام (مجاب / غير مجاب).</li>
                <li>لا تظهر النتائج والحلول إلا بعد ضغط زر «تسليم الاختبار».</li>
              </ul>
            </div>
          </section>

          {/* بطاقة بيانات الطالب */}
          <section className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-2xl border border-line shadow-sm">
              <div className="h-36 bg-cream2 sm:h-44">
                <CoverMotif />
              </div>
              <div className="bg-card p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-navy">بيانات الطالب</h2>
                <p className="mt-1 text-sm text-ink2">حقل واحد فقط مطلوب لبدء الاختبار.</p>

                <label htmlFor="student-name" className="mt-5 block text-sm font-bold text-ink">
                  اسم الطالب <span className="text-wrong">*</span>
                </label>
                <input
                  id="student-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleStart()}
                  placeholder="اكتب اسمك الكامل هنا"
                  className="mt-2 w-full rounded-xl border border-line bg-cream px-4 py-3 text-base text-ink outline-none transition-colors placeholder:text-ink2/60 focus:border-gold focus:bg-card"
                />
                {error && <p className="mt-2 text-sm font-bold text-wrong">{error}</p>}

                <button
                  onClick={handleStart}
                  className="mt-5 w-full rounded-xl bg-navy px-6 py-3.5 font-display text-lg font-bold text-cream shadow-sm transition-all hover:-translate-y-0.5 hover:bg-navy2 hover:shadow-md active:translate-y-0"
                >
                  ابدأ الاختبار
                </button>
                <p className="mt-3 text-center text-xs text-ink2">
                  سيُصدر التطبيق صوتاً لطيفاً عند البدء وعند التسليم — يمكنك كتمه من الأعلى.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}
