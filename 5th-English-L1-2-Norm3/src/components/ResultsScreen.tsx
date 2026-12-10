import { useEffect, useMemo, useState } from "react";
import { QUESTIONS, TEST_META } from "../data/testC";
import { gradeTest } from "../lib/grading";
import { downloadReport } from "../lib/report";
import type { Answers, SubStatus } from "../lib/types";
import ContactBar from "./ContactBar";
import {
  IconArrowLeft, IconCheck, IconDownload, IconPrinter, IconRefresh,
  IconSparkle, IconStar,
} from "./Icons";

type Props = {
  name: string;
  answers: Answers;
  onNewTest: () => void;
  onTeacher: () => void;
};

const STATUS_META: Record<SubStatus, { ar: string; cls: string; chip: string }> = {
  full: { ar: "صحيحة", cls: "text-ok", chip: "bg-teal-soft text-teal-deep" },
  partial: { ar: "جزئية", cls: "text-warn", chip: "bg-sun-soft text-sun-deep" },
  wrong: { ar: "خاطئة", cls: "text-bad", chip: "bg-blush-soft text-[#a4567c]" },
  empty: { ar: "غير مجابة", cls: "text-inksoft", chip: "bg-canvas2 text-inksoft" },
};

function gradeWord(p: number): { word: string; tone: string } {
  if (p >= 90) return { word: "ممتازة! أداء رائع", tone: "text-teal-deep" };
  if (p >= 75) return { word: "جيدة جداً! أكملي هكذا", tone: "text-primary" };
  if (p >= 60) return { word: "جيدة، مع القليل من المراجعة", tone: "text-sun-deep" };
  if (p >= 50) return { word: "مقبولة — تحتاج مراجعة الدرسين", tone: "text-warn" };
  return { word: "لا بأس، راجعي الدرسين وحاولي من جديد", tone: "text-bad" };
}

function ScoreRing({ value, max }: { value: number; max: number }) {
  const [offset, setOffset] = useState(2 * Math.PI * 52);
  const frac = Math.max(0, Math.min(1, value / max));
  useEffect(() => {
    const t = setTimeout(() => setOffset(2 * Math.PI * 52 * (1 - frac)), 120);
    return () => clearTimeout(t);
  }, [frac]);
  const color = frac >= 0.75 ? "var(--color-teal)" : frac >= 0.5 ? "var(--color-sun)" : "var(--color-blush)";
  return (
    <div className="relative h-40 w-40 shrink-0" dir="ltr">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-line)" strokeWidth="10" />
        <circle
          cx="60" cy="60" r="52" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 52} strokeDashoffset={offset} className="ring-anim"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-en-display text-[40px] font-extrabold leading-none text-ink">{value}</span>
        <span className="mt-1 text-xs font-extrabold text-inksoft">من {max}</span>
      </div>
    </div>
  );
}

export default function ResultsScreen({ name, answers, onNewTest, onTeacher }: Props) {
  const result = useMemo(() => gradeTest(answers), [answers]);
  const [open, setOpen] = useState<string | null>(result.questions[0]?.id ?? null);
  const gw = gradeWord(result.percent);

  const answeredSubs = result.counts.full + result.counts.partial + result.counts.wrong;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="no-print mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal text-white">
            <IconStar size={22} />
          </span>
          <div>
            <div className="font-display text-lg font-extrabold leading-tight text-ink">نتيجة الاختبار</div>
            <div className="text-xs font-bold text-inksoft">{TEST_META.gradeAr} · النموذج {TEST_META.model}</div>
          </div>
        </div>
        <button
          onClick={onNewTest}
          className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-xs font-extrabold text-ink transition-all hover:border-lilac hover:text-primary"
        >
          <IconRefresh size={15} />
          اختبار جديد
        </button>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-4 pt-6">
        {/* ── Summary card ── */}
        <section className="card anim-rise overflow-hidden">
          <div className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:p-8">
            <ScoreRing value={result.total} max={TEST_META.totalPoints} />
            <div className="flex-1 text-center sm:text-right">
              <div className="mb-1 text-sm font-extrabold text-inksoft">نتيجة الطالبة</div>
              <h1 className="font-display text-3xl font-extrabold text-ink">{name}</h1>
              <p className={`mt-2 inline-flex items-center gap-2 rounded-full bg-canvas2 px-4 py-1.5 text-sm font-extrabold ${gw.tone}`}>
                <IconSparkle size={16} />
                {gw.word}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start" dir="ltr">
                <span className="rounded-xl bg-lilac-soft px-4 py-2 font-en-display text-lg font-extrabold text-primary-deep">
                  {result.percent}%
                </span>
                <span className="rounded-xl bg-teal-soft px-3.5 py-2 text-sm font-extrabold text-teal-deep" dir="rtl">
                  صحيحة: {result.counts.full}
                </span>
                <span className="rounded-xl bg-sun-soft px-3.5 py-2 text-sm font-extrabold text-sun-deep" dir="rtl">
                  جزئية: {result.counts.partial}
                </span>
                <span className="rounded-xl bg-blush-soft px-3.5 py-2 text-sm font-extrabold text-[#a4567c]" dir="rtl">
                  خاطئة: {result.counts.wrong}
                </span>
                <span className="rounded-xl bg-canvas2 px-3.5 py-2 text-sm font-extrabold text-inksoft" dir="rtl">
                  غير مجابة: {result.counts.empty}
                </span>
              </div>
              <p className="mt-3 text-xs font-bold text-inksoft" dir="rtl">
                عدد الفروع: {answeredSubs + result.counts.empty} — أجبتِ على {answeredSubs} منها.
              </p>
            </div>
          </div>
          <div className="no-print flex flex-wrap items-center gap-3 border-t border-line bg-canvas2/60 px-6 py-4">
            <button
              onClick={() => downloadReport(name, answers)}
              className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 hover:bg-primary-deep"
            >
              <IconDownload size={17} />
              تنزيل التقرير (TXT)
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-surface px-5 py-2.5 text-sm font-extrabold text-ink transition-all hover:border-lilac hover:text-primary"
            >
              <IconPrinter size={17} />
              طباعة النتيجة
            </button>
            <button
              onClick={onTeacher}
              className="mr-auto text-xs font-bold text-inksoft underline decoration-line underline-offset-4 hover:text-primary"
            >
              منطقة المعلم
            </button>
          </div>
        </section>

        {/* print-only header */}
        <div className="print-show mb-4">
          <h1 className="font-display text-xl font-extrabold">
            {TEST_META.titleAr} — {TEST_META.gradeAr} — النموذج {TEST_META.model} · نتيجة: {result.total}/100 ({result.percent}%)
          </h1>
          <p className="text-sm font-bold text-inksoft">الطالبة: {name}</p>
        </div>

        {/* ── Per-question detail ── */}
        <div className="mt-6 space-y-4">
          {result.questions.map((qr) => {
            const src = QUESTIONS.find((x) => x.id === qr.id);
            const isOpen = open === qr.id;
            const full = qr.awarded >= qr.points;
            return (
              <section key={qr.id} className="card overflow-hidden">
                <button
                  onClick={() => setOpen(isOpen ? null : qr.id)}
                  className="no-print flex w-full flex-wrap items-center gap-3 px-5 py-4 text-right transition-colors hover:bg-canvas2/60 sm:px-6"
                >
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-xl font-en-display text-base font-extrabold text-white ${
                      full ? "bg-teal" : qr.awarded > 0 ? "bg-sun" : "bg-blush"
                    }`}
                  >
                    {qr.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[16px] font-extrabold text-ink">{qr.titleAr}</span>
                    <span className="block text-xs font-bold text-inksoft">{qr.titleEn} · {src?.subs.length} فروع</span>
                  </span>
                  <span className="rounded-full bg-canvas2 px-3.5 py-1.5 text-[13px] font-extrabold text-ink" dir="ltr">
                    {qr.awarded} / {qr.points}
                  </span>
                  <IconArrowLeft
                    size={17}
                    className={`text-inksoft transition-transform duration-200 ${isOpen ? "-rotate-90" : "rotate-90"}`}
                  />
                </button>

                {/* print header for this question */}
                <div className="print-show px-6 pt-4">
                  <div className="font-display text-base font-extrabold">
                    السؤال {qr.number}: {qr.titleAr} — {qr.awarded}/{qr.points}
                  </div>
                </div>

                <div className={`${isOpen ? "block" : "hidden"} print-expand border-t border-line`}>
                  <div className="space-y-4 px-5 py-5 sm:px-6">
                    {qr.subs.map((s, i) => {
                      const meta = STATUS_META[s.status];
                      return (
                        <div key={s.id} className="rounded-xl border border-line bg-canvas2/40 p-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="grid h-6.5 w-6.5 place-items-center rounded-md bg-surface font-en-display text-[12.5px] font-extrabold text-primary" dir="ltr">
                              {String.fromCharCode(97 + i)}
                            </span>
                            <span className="flex-1 text-sm font-extrabold text-ink">{s.label}</span>
                            <span className={`rounded-full px-3 py-1 text-[11.5px] font-extrabold ${meta.chip}`}>
                              {meta.ar} · {s.awarded}/{s.points}
                            </span>
                          </div>
                          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5">
                              <div className="mb-1 text-[11px] font-extrabold text-inksoft">إجابة الطالبة</div>
                              <div dir="ltr" className="text-left font-en text-[14px] font-bold text-ink">{s.given}</div>
                            </div>
                            <div className="rounded-lg border border-line bg-surface px-3.5 py-2.5">
                              <div className="mb-1 text-[11px] font-extrabold text-inksoft">الإجابة الصحيحة</div>
                              <div dir="ltr" className="text-left font-en text-[14px] font-bold text-teal-deep">{s.model}</div>
                            </div>
                          </div>
                          <p className="mt-2.5 flex items-start gap-1.5 text-[13px] font-bold leading-relaxed text-inksoft">
                            <span className="mt-0.5 shrink-0 text-primary"><IconCheck size={14} /></span>
                            <span>
                              {s.explanation}
                              {s.note && <span className="block text-warn">ملاحظة التصحيح: {s.note}</span>}
                            </span>
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-teal bg-teal-soft/50 p-5 text-center">
          <p className="text-sm font-extrabold leading-relaxed text-teal-deep">
            أحسنتِ يا {name.split(" ")[0]}! تذكّري: الحلول والشرح يظهران هنا فقط بعد التسليم.
            راجعي الأسئلة التي خسرتِ فيها علامات ثم جرّبي نموذجاً آخر.
          </p>
        </div>
      </main>

      <ContactBar />
    </div>
  );
}
