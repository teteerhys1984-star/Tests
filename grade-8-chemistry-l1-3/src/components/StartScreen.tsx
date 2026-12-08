import { useState } from "react";
import heroBench from "../assets/images/hero-bench.jpg?inline";
import { QUESTIONS, TOTAL_MARKS } from "../data/exam";
import { PART_COUNT } from "../lib/core";
import { ContactBar } from "./ContactBar";
import {
  AtomMark,
  IconArrow,
  IconFlask,
  IconLock,
  IconSound,
} from "./graphics";

export function StartScreen({
  onStart,
  onOpenTeacher,
  onToggleMute,
  muted,
}: {
  onStart: (name: string) => void;
  onOpenTeacher: () => void;
  onToggleMute: () => void;
  muted: boolean;
}) {
  const [name, setName] = useState("");
  const ready = name.trim().length >= 2;

  return (
    <div className="min-h-screen">
      {/* ── hero band ─────────────────────────────────────────── */}
      <header className="relative overflow-hidden bg-navy-deep text-white">
        <img
          src={heroBench}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(255deg, rgba(24,51,76,0.97) 12%, rgba(24,51,76,0.86) 46%, rgba(36,71,106,0.55) 100%)",
          }}
        />

        <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-5 pb-16 pt-10 lg:flex-row lg:items-center lg:gap-16 lg:pb-24 lg:pt-14">
          <div className="flex-1">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/25 bg-white/10">
                <IconFlask className="h-5 w-5 text-teal" />
              </span>
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal"
                dir="ltr"
              >
                Interactive Assessment · Grade 8
              </span>
            </div>

            <h1
              dir="ltr"
              className="font-display text-[clamp(2rem,6.4vw,3.9rem)] font-semibold leading-[1.12] tracking-tight text-white"
              style={{ textAlign: "start" }}
            >
              Grade 8 – Chemistry
              <br />
              Examination
            </h1>

            <p className="mt-6 max-w-xl text-[17px] leading-[2] text-white/85">
              اختبار كيمياء تفاعلي متكامل للصف الثامن. عشرة أسئلة رئيسية متفرّعة
              تقيس الفهم والتطبيق والاستنتاج، مع تصحيح علمي مفصّل وتقرير قابل
              للتنزيل بعد التسليم.
            </p>

            <div className="mt-8 flex flex-wrap gap-2.5">
              {[
                `${QUESTIONS.length} أسئلة رئيسية`,
                `${PART_COUNT} فرعاً`,
                `${TOTAL_MARKS} علامة`,
                "بلا مؤقّت",
                "حفظ تلقائي",
              ].map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[13px] font-medium text-white/90"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="relative flex flex-1 items-center justify-center">
            <AtomMark className="w-[min(78vw,340px)] lg:w-[min(32vw,400px)]" />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-white/10" />
      </header>

      {/* ── start panel ───────────────────────────────────────── */}
      <main className="mx-auto max-w-6xl px-5">
        <section className="panel -mt-10 rise relative z-10 p-6 sm:p-9">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
            <div>
              <h2 className="font-display text-[22px] font-semibold text-navy">
                بيانات الطالب
              </h2>
              <p className="mt-2 text-[15px] leading-8 text-muted">
                أدخل اسمك للبدء. تُحفظ إجاباتك تلقائياً على هذا الجهاز، ويمكنك
                متابعة المحاولة بعد إغلاق الصفحة وفتحها من جديد.
              </p>

              <label
                htmlFor="student-name"
                className="mt-6 block text-[13px] font-semibold uppercase tracking-[0.12em] text-muted"
              >
                اسم الطالب
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                autoComplete="name"
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && ready) onStart(name.trim());
                }}
                placeholder="اكتب اسمك الثلاثي هنا"
                className="mt-2.5 w-full rounded-xl border border-line bg-paper px-4 py-3.5 text-[16px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-teal focus:bg-white"
              />

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => onStart(name.trim())}
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-navy px-7 py-3.5 text-[16px] font-semibold text-white transition-all hover:bg-navy-deep disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
                >
                  بدء الاختبار
                  <IconArrow
                    flip
                    className="h-5 w-5 transition-transform group-hover:-translate-x-1"
                  />
                </button>

                <button
                  type="button"
                  onClick={onToggleMute}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-[14px] font-medium text-navy transition-colors hover:border-teal hover:bg-teal/10"
                  aria-pressed={!muted}
                >
                  <IconSound muted={muted} className="h-5 w-5" />
                  {muted ? "الصوت مكتوم" : "الصوت مفعّل"}
                </button>

                <button
                  type="button"
                  onClick={onOpenTeacher}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-3 text-[14px] font-medium text-muted transition-colors hover:border-navy hover:text-navy"
                >
                  <IconLock className="h-4.5 w-4.5" />
                  منطقة المعلم
                </button>
              </div>

              {!ready && (
                <p className="mt-3 text-[13px] text-muted">
                  لا يمكن بدء الاختبار قبل إدخال الاسم.
                </p>
              )}
            </div>

            {/* side: exam at a glance */}
            <aside className="rounded-2xl border border-line bg-paper2 p-6">
              <h3 className="font-display text-[16px] font-semibold text-navy">
                لمحة عن الاختبار
              </h3>
              <dl className="mt-4 space-y-3.5">
                {[
                  ["عدد الأسئلة الرئيسية", `${QUESTIONS.length}`],
                  ["مجموع الفروع", `${PART_COUNT}`],
                  ["مجموع العلامات", `${TOTAL_MARKS}`],
                  ["الأسئلة", "اختيار من متعدد، صح/خطأ مع التصحيح، إكمال، مطابقة"],
                  ["التصحيح", "بعد التسليم مباشرة، مع تفسير علمي لكل فرع"],
                  ["الوقت", "لا يوجد أي مؤقّت في الاختبار"],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex items-baseline justify-between gap-4 border-b border-line/70 pb-2.5 last:border-0 last:pb-0"
                  >
                    <dt className="text-[13px] text-muted">{k}</dt>
                    <dd className="text-left text-[14px] font-medium text-ink">
                      {v}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>

        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            {
              t: "أسئلة متفرّعة",
              d: "كل سؤال رئيسي يحتوي على فروع مترابطة تقيس أكثر من مهارة، وتُدرَج العلامات الجزئية حيثما كان ذلك مناسباً.",
            },
            {
              t: "صياغة علمية دقيقة",
              d: "تُعرض جميع الرموز والصيغ والشحنات والأعداد السفلية بمحرّك المعادلات الرياضية مع عزل اتجاه الكتابة.",
            },
            {
              t: "نتائج وتقرير",
              d: "بعد التسليم تحصل على العلامة والنسبة وتفصيل كل فرع، مع تقرير نصي قابل للتنزيل باسمك.",
            },
          ].map((c) => (
            <div key={c.t} className="panel p-6">
              <h3 className="font-display text-[17px] font-semibold text-navy">
                {c.t}
              </h3>
              <p className="mt-2.5 text-[14px] leading-8 text-muted">{c.d}</p>
            </div>
          ))}
        </section>
      </main>

      <ContactBar />
    </div>
  );
}
