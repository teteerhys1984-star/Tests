import { useState } from "react";
import hero from "@/assets/hero-lab.jpg";
import { ContactBar } from "./ContactBar";

interface Props {
  onStart: (name: string) => void;
  onResume?: (name: string) => void;
  savedName?: string;
  soundOn: boolean;
  onToggleSound: () => void;
}

export function StartScreen({ onStart, onResume, savedName, soundOn, onToggleSound }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (v.length < 2) {
      setError("يرجى إدخال اسم الطالب قبل بدء الاختبار.");
      return;
    }
    setError("");
    onStart(v);
  };

  return (
    <div className="flex min-h-screen flex-col">
      {/* شريط علوي رفيع بأسلوب لوحة جهاز */}
      <div className="no-print border-b border-line bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="micro text-muted">Grade 8 · Chemistry</span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] text-muted transition-colors hover:border-azure hover:text-ink"
          >
            <SoundIcon on={soundOn} />
            <span>{soundOn ? "الصوت مفعّل" : "الصوت مكتوم"}</span>
          </button>
        </div>
      </div>

      <main className="flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-16">
          {/* العمود الطباعي */}
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-azure" />
              <span className="micro text-ink">Interactive Examination</span>
            </div>

            <h1
              className="font-mono text-[clamp(1.9rem,5vw,3.1rem)] font-600 leading-[1.15] tracking-tight text-ink"
              dir="ltr"
              style={{ direction: "ltr", unicodeBidi: "isolate" }}
            >
              Grade 8 – Chemistry
              <br />
              Examination
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-8 text-muted">
              اختبار تفاعلي في الكيمياء للصف الثامن يغطي موضوعات البناء الكيميائي: الذرّة والعنصر، وتشكل الروابط
              الكيميائية، وكتابة صيغ المركّبات وتحقّق تعادلها. عشرة أسئلة رئيسية بفروع متدرّجة تقيس الفهم والتطبيق والاستنتاج.
            </p>

            <dl className="mt-8 grid max-w-lg grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
              {[
                { k: "أسئلة رئيسية", v: "10" },
                { k: "فروع", v: "30" },
                { k: "العلامة", v: "100" },
              ].map((s) => (
                <div key={s.k} className="bg-card px-3 py-4 text-center">
                  <dd className="tnum font-mono text-2xl font-600 text-ink">{s.v}</dd>
                  <dt className="mt-1 text-[12px] text-muted">{s.k}</dt>
                </div>
              ))}
            </dl>

            <form onSubmit={submit} className="mt-9 max-w-lg">
              <label htmlFor="student-name" className="micro mb-2 block text-muted">
                Student Name — اسم الطالب
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="student-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="اكتب اسمك هنا"
                  autoComplete="off"
                  className="field flex-1"
                  aria-invalid={!!error}
                  aria-describedby={error ? "name-error" : undefined}
                />
                <button
                  type="submit"
                  className="rounded-[10px] bg-ink px-6 py-2.5 text-[15px] font-600 text-white transition-colors hover:bg-inkdeep"
                >
                  بدء الاختبار
                </button>
              </div>
              {error && (
                <p id="name-error" role="alert" className="mt-2 text-[13px] text-[#B4462F]">
                  {error}
                </p>
              )}
              <p className="mt-3 text-[12.5px] leading-6 text-muted">
                يُحفظ تقدّمك تلقائياً في هذا الجهاز، فيمكنك متابعة الاختبار بعد إعادة فتح الصفحة.
              </p>
              {savedName && onResume && (
                <button
                  type="button"
                  onClick={() => onResume(savedName)}
                  className="mt-4 w-full rounded-[10px] border border-azure/50 bg-azure/8 px-6 py-2.5 text-[14px] font-600 text-ink transition-colors hover:bg-azure/15"
                >
                  متابعة المحاولة المحفوظة — {savedName}
                </button>
              )}
            </form>
          </div>

          {/* الصورة: سطح مختبر مغمور بطبقة لونية */}
          <div className="relative overflow-hidden rounded-2xl border border-line">
            <img
              src={hero}
              alt="أدوات زجاجية على طاولة مختبر كيمياء"
              className="h-[300px] w-full object-cover object-center sm:h-[420px] lg:h-[520px]"
              loading="eager"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(200deg, rgba(36,71,106,0.72) 0%, rgba(27,52,80,0.34) 45%, rgba(36,71,106,0.66) 100%)",
              }}
            />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <p className="micro mb-2 text-white/70">Atomic Structure · Bonding · Formulas</p>
              <p className="max-w-sm text-[14px] leading-7 text-white">
                من النواة والإلكترونات، إلى نوع الرابطة، وصولاً إلى بناء الصيغة الكيميائية وتحقّق تعادلها.
              </p>
            </div>
          </div>
        </div>
      </main>

      <ContactBar />
    </div>
  );
}

export function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424" />
      {on ? (
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 8.25v7.5M10.5 6v12M14.25 9.75v4.5" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
      )}
    </svg>
  );
}
