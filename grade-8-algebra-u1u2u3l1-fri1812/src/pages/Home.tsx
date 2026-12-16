import { useState } from "react";
import { EXAM_TITLE, QUESTIONS, ALL_BRANCHES, TOTAL_MARKS } from "../data/questions";
import { IconArrowLeft, IconFlask, IconInfo, IconLock, IconSigma, IconSqrt, IconUser } from "../components/Icons";
import { BrandHeader, MuteButton } from "../components/Chrome";
import ContactBar from "../components/ContactBar";

export default function Home({
  name,
  setName,
  onStart,
}: {
  name: string;
  setName: (n: string) => void;
  onStart: () => void;
}) {
  const [touched, setTouched] = useState(false);
  const invalid = touched && !name.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (name.trim()) onStart();
  };

  return (
    <div className="flex min-h-screen flex-col">
      <BrandHeader right={<MuteButton />} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-3 py-6 sm:px-4 sm:py-10">
        <section className="card fade-in overflow-hidden">
          <div className="bg-ink-900 px-5 py-6 text-white sm:px-8 sm:py-8">
            <div className="mb-3 flex items-center gap-2 text-mint-500">
              <IconFlask />
              <span className="text-sm font-semibold">مختبر الاكتشاف الرياضي</span>
            </div>
            <h2 className="text-xl font-bold leading-snug sm:text-2xl">{EXAM_TITLE}</h2>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center sm:gap-3">
              {[
                { n: QUESTIONS.length, t: "سؤالاً", Icon: IconSigma },
                { n: ALL_BRANCHES.length, t: "فرعاً", Icon: IconSqrt },
                { n: TOTAL_MARKS, t: "علامة", Icon: IconFlask },
              ].map(({ n, t, Icon }) => (
                <div key={t} className="rounded-xl bg-white/10 px-2 py-3">
                  <Icon className="mx-auto mb-1 text-sun-500" width={20} height={20} />
                  <div className="text-xl font-bold leading-none sm:text-2xl">{n}</div>
                  <div className="mt-1 text-xs text-ink-200 sm:text-sm">{t}</div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={submit} className="space-y-5 px-5 py-6 sm:px-8" noValidate>
            <div>
              <label htmlFor="student-name" className="mb-1.5 flex items-center gap-2 font-bold text-ink-900">
                <IconUser width={20} height={20} />
                اسم الطالب <span className="text-coral-500" aria-hidden="true">*</span>
              </label>
              <input
                id="student-name"
                className="w-full rounded-xl border-[1.5px] border-ink-200 bg-white px-4 py-3 text-lg text-ink-900 focus:border-ink-700 focus:outline-none focus:ring-4 focus:ring-ink-700/15"
                type="text"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={invalid}
                aria-describedby={invalid ? "name-err" : undefined}
                placeholder="اكتب اسمك الكامل"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => setTouched(true)}
                maxLength={80}
              />
              {invalid && (
                <p id="name-err" role="alert" className="mt-1.5 text-sm font-semibold text-coral-500">
                  يرجى كتابة اسم الطالب للبدء.
                </p>
              )}
            </div>

            <button type="submit" className="btn btn-accent w-full !min-h-14 text-lg">
              بدء الاختبار
              <IconArrowLeft />
            </button>

            <div className="rounded-xl bg-ink-50 p-4 text-sm leading-7 text-ink-800">
              <div className="mb-1 flex items-center gap-2 font-bold">
                <IconInfo width={18} height={18} />
                قبل أن تبدأ
              </div>
              <ul className="list-disc space-y-1 pr-5">
                <li>الاختبار من {QUESTIONS.length} سؤالاً، ولكل سؤال ثلاثة فروع، ومجموع العلامات {TOTAL_MARKS}.</li>
                <li>يمكنك التنقل بين الأسئلة والفروع والعودة إلى أي إجابة وتعديلها قبل التسليم.</li>
                <li>تُحفظ إجاباتك تلقائياً على هذا الجهاز، وتُستعاد إذا أعدت فتح الصفحة.</li>
                <li>
                  كتابة الإجابات: الكسر <span dir="ltr" className="ltr-field inline-block font-mono">3/4</span>، الأس <span dir="ltr" className="ltr-field inline-block font-mono">10^-3</span>، الجذر{" "}
                  <span dir="ltr" className="ltr-field inline-block font-mono">√(8)</span> أو <span dir="ltr" className="ltr-field inline-block font-mono">sqrt(8)</span>؛ ولوحة الرموز تحت كل خانة تساعدك.
                </li>
                <li>قبل التسليم تُعرض لك شاشة مراجعة للإجابات، ثم تظهر النتيجة والحلول بعد تأكيد التسليم.</li>
              </ul>
            </div>
          </form>
        </section>

        <p className="no-print mt-5 text-center text-xs text-ink-700">
          <a href="#/teacher" className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
            <IconLock width={14} height={14} /> منطقة المعلم
          </a>
        </p>
      </main>
      <ContactBar />
    </div>
  );
}
