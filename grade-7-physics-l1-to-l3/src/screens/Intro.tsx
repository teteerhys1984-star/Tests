/** شاشة البداية: اسم الطالب إلزامي، والمؤقّت لا يبدأ إلا بزر «بدء الاختبار». */

import { useState } from "react";
import bench from "../assets/bench.jpg";
import { MuteButton } from "../components/Rail";
import { Rich } from "../components/Rich";
import { EXAM_TITLE, EXAM_UNIT, LESSONS, QUESTIONS } from "../data/exam";

const TOTAL_SUBS = QUESTIONS.reduce((s, q) => s + q.subs.length, 0);

export function Intro({
  initialName,
  muted,
  onToggleMute,
  onStart,
  onOpenTeacher,
}: {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
  onOpenTeacher: () => void;
}) {
  const [name, setName] = useState(initialName);
  const valid = name.trim().length >= 2;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <img
        src={bench}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-[#171024]/80 lg:hidden" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#171024] via-[#171024]/92 to-[#171024]/35" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-8 sm:px-8 lg:py-14">
        <header className="flex items-center justify-between gap-3">
          <div className="label-xs">{EXAM_UNIT}</div>
          <div className="flex items-center gap-2">
            <MuteButton muted={muted} onToggle={onToggleMute} compact />
          </div>
        </header>

        <main className="grid flex-1 items-center gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          {/* العمود النصي — جهة البداية */}
          <div className="max-w-xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[rgba(168,121,216,0.35)] bg-[#302044]/70 px-3 py-1 text-[0.72rem] font-semibold tracking-[0.14em] text-[#C9A7EA]">
              اختبار تفاعلي مصحَّح آليًا
            </div>

            <h1 className="text-[2.15rem] font-light leading-[1.25] text-[#F5EFFA] sm:text-[2.8rem] lg:text-[3.4rem]">
              {EXAM_TITLE}
            </h1>

            <p className="mt-4 max-w-lg text-[0.98rem] leading-8 text-[#C3B5D0]">
              عشرة أسئلة رئيسية تغطّي الدروس الثلاثة من الوحدة الأولى فقط، مع أجزاء متعدّدة
              ومسائل حسابية ورسوم علمية. لا تظهر الإجابات ولا الدرجات قبل التسليم.
            </p>

            <ul className="mt-6 grid gap-2 sm:grid-cols-3">
              {([1, 2, 3] as const).map((id) => (
                <li
                  key={id}
                  className="rounded-xl border border-[rgba(168,121,216,0.22)] bg-[#302044]/75 px-3 py-3"
                >
                  <div className="text-[0.8rem] font-semibold text-[#C9A7EA]">
                    {LESSONS[id].number}
                  </div>
                  <div className="mt-0.5 text-[0.9rem] leading-snug text-[#F5EFFA]">
                    {LESSONS[id].title}
                  </div>
                  <div className="tnum mt-1 text-[0.72rem] text-[#C3B5D0]">ص {LESSONS[id].pages}</div>
                </li>
              ))}
            </ul>

            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 border-y border-[rgba(168,121,216,0.2)] py-4">
              {[
                ["10", "أسئلة رئيسية"],
                ["100", "الدرجة الكلية"],
                [String(TOTAL_SUBS), "جزءًا مطلوبًا"],
                ["3", "دروس منهجية"],
              ].map(([v, k]) => (
                <div key={k}>
                  <dt className="tnum text-2xl font-light text-[#F5EFFA]">{v}</dt>
                  <dd className="text-[0.75rem] text-[#C3B5D0]">{k}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 space-y-2 text-[0.88rem] leading-7 text-[#C3B5D0]">
              <p>
                • يبدأ عدّاد الوقت لحظة الضغط على «بدء الاختبار»، ويستمر أثناء التنقل بين الأسئلة
                وبعد تحديث الصفحة.
              </p>
              <p>• لا توجد تلميحات أو تصحيح أو درجات أثناء الاختبار.</p>
              <p>
                • تُحفظ إجاباتك تلقائيًا في هذا الجهاز، وعند التسليم تُرسَل النتيجة إلى
                المعلّم عبر Google Sheets ويُنزَّل تقرير TXT من جهازك.
              </p>
              <p>• قبل التسليم تظهر شاشة مراجعة توضّح الأجزاء غير المُجابة.</p>
            </div>

            <form
              className="mt-7 rounded-2xl border border-[rgba(168,121,216,0.28)] bg-[#241735]/90 p-4 sm:p-5"
              onSubmit={(e) => {
                e.preventDefault();
                if (valid) onStart(name.trim());
              }}
            >
              <label htmlFor="student-name" className="label-xs block">
                اسم الطالب (إلزامي)
              </label>
              <input
                id="student-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="اكتب اسمك الكامل"
                className="text-field mt-2 min-h-12 text-[1.05rem]"
                required
              />
              <button
                type="submit"
                disabled={!valid}
                className={[
                  "mt-4 w-full rounded-xl px-5 py-3.5 text-base font-semibold transition-all",
                  valid
                    ? "bg-[#A879D8] text-[#171024] shadow-[0_14px_34px_-16px_rgba(168,121,216,0.95)] hover:bg-[#b98ee4]"
                    : "cursor-not-allowed border border-[rgba(168,121,216,0.25)] bg-[#302044] text-[#8d7ba6]",
                ].join(" ")}
              >
                بدء الاختبار
              </button>
              {!valid && (
                <p className="mt-2 text-center text-[0.78rem] text-[#C3B5D0]">
                  اكتب اسمك أولًا لبدء الاختبار.
                </p>
              )}
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-md text-[0.78rem] leading-6 text-[#9d8cb4]">
                <Rich text="المحتوى مقتصر على الوحدة الأولى: الحركة والسكون (ص 3–16)، القوة والحركة (ص 17–28)، القوى على حامل واحد (ص 29–38)." />
              </p>
              <button
                type="button"
                onClick={onOpenTeacher}
                className="rounded-lg border border-[rgba(168,121,216,0.25)] px-3 py-2 text-[0.78rem] text-[#a795bd] transition-colors hover:text-[#F5EFFA]"
              >
                منطقة المعلّم
              </button>
            </div>
          </div>

          {/* اللوحة الجانبية — إحصاء الاختبار */}
          <div className="hidden lg:block">
            <div className="sheet rounded-2xl p-6">
              <div className="label-xs">بنية الاختبار</div>
              <div className="mt-4 space-y-4">
                {QUESTIONS.map((q) => (
                  <div key={q.id} className="flex items-baseline gap-3 border-b border-[rgba(168,121,216,0.14)] pb-3 last:border-0 last:pb-0">
                    <span className="tnum w-6 shrink-0 text-lg font-light text-[#C9A7EA]">
                      {q.index}
                    </span>
                    <span className="flex-1 text-[0.9rem] leading-snug text-[#F5EFFA]">{q.title}</span>
                    <span className="tnum shrink-0 text-[0.78rem] text-[#C3B5D0]">
                      {q.marks} د
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>

        <footer className="text-center text-[0.72rem] text-[#8d7ba6] lg:text-start">
          جميع الأسئلة والرسوم مستندة إلى منهج الصف السابع — الوحدة الأولى فقط.
        </footer>
      </div>
    </div>
  );
}
