import { useState } from "react";
import bench from "../assets/bench.jpg";
import { UNITS } from "../data/exam";
import { ContactStrip } from "./ContactStrip";
import { SoundIcon } from "./icons";

interface Props {
  name: string;
  muted: boolean;
  onName: (v: string) => void;
  onStart: () => void;
  onToggleMute: () => void;
  onOpenTeacher: () => void;
}

const SPEC: [string, string][] = [
  ["عدد الأسئلة", "10"],
  ["الدرجة لكل سؤال", "10"],
  ["الدرجة الكلية", "100"],
  ["الوحدتان المقررتان", "الأولى والثانية"],
];

export function StartScreen({
  name,
  muted,
  onName,
  onStart,
  onToggleMute,
  onOpenTeacher,
}: Props) {
  const [touched, setTouched] = useState(false);
  const valid = name.trim().length > 0;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (valid) onStart();
  };

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <img
        src={bench}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,42,31,.86) 0%, rgba(10,42,31,.78) 45%, rgba(10,42,31,.97) 100%)",
        }}
      />

      <div className="relative mx-auto flex min-h-dvh max-w-6xl flex-col px-4 sm:px-6">
        <header className="flex items-center justify-between gap-3 py-5">
          <span className="micro text-mint">UNIT 01 · UNIT 02</span>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
            className="flex h-11 items-center gap-2 rounded-full border border-line bg-raise/80 px-4 text-sm text-muted transition-colors hover:border-mint/50 hover:text-ink"
          >
            <SoundIcon muted={muted} className="h-4 w-4" />
            {muted ? "الأصوات مكتومة" : "الأصوات مفعّلة"}
          </button>
        </header>

        <main className="grid flex-1 items-center gap-8 py-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <section className="plate-in">
            <p className="text-[13px] font-semibold tracking-wide text-mintdim">
              الرياضيات · الصف الثامن
            </p>
            <h1 className="mt-3 text-[clamp(2.1rem,8.5vw,4.2rem)] font-extralight leading-[1.08] text-ink">
              اختبار الجبر
              <span className="mt-1 block font-semibold text-mint">– الصف الثامن</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-8 text-muted">
              اختبار شامل تفاعلي يغطي وحدتي الأعداد العادية والعمليات عليها، وقوى الأعداد
              العادية — بأربعة عشر نوعًا من الأسئلة: حساب، اختيار من متعدد، إكمال، مطابقة،
              ترتيب، كشف خطأ وتطبيقات واقعية.
            </p>

            <form onSubmit={submit} className="mt-7 max-w-xl">
              <label
                htmlFor="student-name"
                className="block text-[13px] font-semibold text-mint"
              >
                اسم الطالب (إلزامي)
              </label>
              <input
                id="student-name"
                value={name}
                onChange={(e) => onName(e.target.value)}
                onBlur={() => setTouched(true)}
                autoComplete="name"
                placeholder="اكتب اسمك الكامل هنا"
                aria-invalid={touched && !valid}
                className={`mt-2 h-14 w-full rounded-lg border-2 bg-bench/70 px-4 text-lg text-ink placeholder:text-muted/60 outline-none transition-colors ${
                  touched && !valid
                    ? "border-brass"
                    : "border-line focus:border-mint"
                }`}
              />
              {touched && !valid && (
                <p className="mt-2 text-[13px] text-brass">
                  اسم الطالب إلزامي قبل بدء الاختبار.
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={!valid}
                  className="h-14 flex-1 min-w-[200px] rounded-lg bg-mint px-6 text-base font-bold text-bench transition-all active:scale-[.99] disabled:cursor-not-allowed disabled:bg-raise disabled:text-muted sm:flex-none sm:px-10"
                >
                  ابدأ الاختبار
                </button>
                <p className="text-[13px] leading-6 text-muted">
                  لن يبدأ المؤقت إلا بعد ضغطك على الزر.
                  <br />
                  تُحفظ إجاباتك تلقائيًا ويمكنك المتابعة بعد إعادة التحميل.
                </p>
              </div>
            </form>
          </section>

          <aside className="paper plate-in relative overflow-hidden rounded-xl border border-black/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,.9)]">
            <div className="border-b border-paperink/15 px-5 py-4">
              <span className="micro text-papermuted">SPECIMEN · GRADE 8</span>
              <p className="mt-1 text-[15px] font-semibold text-paperink">
                بطاقة الاختبار
              </p>
            </div>

            <dl className="px-5 py-3">
              {SPEC.map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-baseline justify-between gap-3 border-b border-paperink/10 py-2.5 last:border-b-0"
                >
                  <dt className="text-[13.5px] text-papermuted">{k}</dt>
                  <dd className="font-mono text-[15px] font-medium tabular text-paperink">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="border-t border-paperink/15 px-5 py-4">
              {UNITS.map((u) => (
                <div key={u.title} className="mb-4 last:mb-0">
                  <p className="text-[13px] font-bold leading-6 text-paperink">
                    {u.title}
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {u.lessons.map((l) => (
                      <li
                        key={l}
                        className="flex gap-2 text-[12.5px] leading-6 text-papermuted"
                      >
                        <span aria-hidden="true" className="text-[#1f7a5a]">
                          ·
                        </span>
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        </main>

        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 text-[12.5px] text-muted">
          <span>
            لا يحتوي الاختبار على أي مادة من الوحدتين الثالثة أو الرابعة.
          </span>
          <button
            type="button"
            onClick={onOpenTeacher}
            className="underline decoration-line underline-offset-4 transition-colors hover:text-mint"
          >
            لوحة المعلم
          </button>
        </div>

        <ContactStrip />
      </div>
    </div>
  );
}
