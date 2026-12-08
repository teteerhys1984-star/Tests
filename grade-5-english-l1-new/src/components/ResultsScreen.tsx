import { PAGE_TITLE } from "../config";
import { EXAM } from "../data/exam";
import { formatDuration, gradeLabel, type ExamResult } from "../lib/grading";
import { downloadReport, type ReportMeta } from "../lib/report";
import type { SendStatus } from "../lib/submit";
import {
  CheckSticker,
  CrossSticker,
  PencilDoodle,
  SoundIcon,
  SparkleDoodle,
  StarDoodle,
} from "./Doodles";

interface Props {
  result: ExamResult;
  sendStatus: SendStatus;
  meta: ReportMeta;
  soundOn: boolean;
  onToggleSound: () => void;
  onResend: () => void;
  onRestart: () => void;
}

function Stat({
  n,
  label,
  tone,
}: {
  n: number;
  label: string;
  tone: "mint" | "pink" | "line";
}) {
  const tones = {
    mint: "bg-mint/35 text-ink border-mint/70",
    pink: "bg-pink/20 text-ink border-pink/50",
    line: "bg-lilac text-ink border-line",
  } as const;
  return (
    <div className={`rounded-2xl border px-3 py-3 text-center ${tones[tone]}`}>
      <div className="font-display text-[26px] leading-none font-semibold">{n}</div>
      <div className="mt-1.5 text-[12.5px] font-bold text-ink-soft">{label}</div>
    </div>
  );
}

export function ResultsScreen({
  result,
  sendStatus,
  meta,
  soundOn,
  onToggleSound,
  onResend,
  onRestart,
}: Props) {
  const ringColor = result.percent >= 75 ? "#A8DCCB" : result.percent >= 50 ? "#F6D98B" : "#E9A8C7";

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-4 pt-4 pb-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SparkleDoodle className="h-4 w-4 text-pink" />
          <span className="ltr font-display text-[14px] font-semibold text-ink sm:text-[15px]">
            {PAGE_TITLE}
          </span>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "إيقاف الصوت" : "تشغيل الصوت"}
          className="grid h-10 w-10 place-items-center rounded-2xl border border-line bg-card text-ink-soft transition no-print hover:text-purple-deep"
        >
          <SoundIcon on={soundOn} className="h-5 w-5" />
        </button>
      </div>

      {/* ── report card ── */}
      <section className="paper-card rise relative rounded-[28px] p-5 pt-7 sm:p-7 sm:pt-8">
        <span className="tape" aria-hidden="true" />
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div
            className="relative grid h-36 w-36 shrink-0 place-items-center rounded-full"
            style={{ background: `conic-gradient(${ringColor} ${result.percent * 3.6}deg, #F0E5F0 0deg)` }}
          >
            <div className="grid h-[116px] w-[116px] place-items-center rounded-full bg-card text-center">
              <div>
                <div className="ltr font-display text-[34px] leading-none font-semibold text-ink">
                  {result.percent}%
                </div>
                <div className="ltr mt-1 text-[13px] font-bold text-ink-soft">
                  {result.score} / {result.total}
                </div>
              </div>
            </div>
            <StarDoodle className="absolute -top-2 -right-1 h-8 w-8 text-butter" />
          </div>

          <div className="flex-1 text-center sm:text-start">
            <p className="text-[13px] font-bold tracking-[0.18em] text-purple-deep uppercase">
              نتيجة الاختبار
            </p>
            <h1 className="mt-1.5 font-display text-[27px] leading-tight font-semibold text-ink sm:text-[32px]">
              {result.name}
            </h1>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <Stat n={result.correct} label="إجابات صحيحة" tone="mint" />
              <Stat n={result.wrong} label="إجابات خاطئة" tone="pink" />
              <Stat n={result.unanswered} label="بلا إجابة" tone="line" />
            </div>
            <p className="mt-3.5 text-[14px] leading-6 font-semibold text-ink-soft">
              العلامة النهائية:{" "}
              <span className="ltr inline-block font-display text-[17px] font-semibold text-pink-deep">
                {result.score} / {result.total}
              </span>{" "}
              — النسبة {result.percent}% · التقدير {gradeLabel(result.percent)}
            </p>
            {meta.elapsedSec !== undefined && (
              <p className="mt-1 ltr text-[13px] font-bold text-ink-soft" dir="ltr">
                ⏱ {formatDuration(meta.elapsedSec)}
              </p>
            )}
          </div>
        </div>

        {/* ── Google Sheets sync status ── */}
        <div
          className={[
            "mt-5 flex flex-wrap items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-[13.5px] font-bold",
            sendStatus === "success"
              ? "border-mint-deep/60 bg-mint/25 text-ink"
              : sendStatus === "failed"
                ? "border-pink-deep/50 bg-pink/15 text-ink"
                : "border-line bg-paper text-ink-soft",
          ].join(" ")}
        >
          <span
            aria-hidden="true"
            className={[
              "h-2.5 w-2.5 shrink-0 rounded-full",
              sendStatus === "sending"
                ? "bg-butter"
                : sendStatus === "success"
                  ? "bg-mint-deep"
                  : sendStatus === "failed"
                    ? "bg-pink-deep"
                    : "bg-purple",
            ].join(" ")}
          />
          <span className="flex-1">
            {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
            {sendStatus === "success" && "تم تأكيد استلام النتيجة لدى المعلّم."}
            {sendStatus === "failed" &&
              "لم يتأكد وصول النتيجة إلى المعلّم. حُفظت على هذا الجهاز، ويمكنك إعادة الإرسال."}
            {sendStatus === "idle" && "النتيجة محفوظة على هذا الجهاز — الإرسال إلى المعلّم اختياري."}
          </span>
          {(sendStatus === "failed" || sendStatus === "idle") && (
            <button
              type="button"
              onClick={onResend}
              className="h-9 rounded-xl border border-line bg-card px-3 text-[13px] font-bold text-purple-deep transition no-print hover:border-purple hover:bg-lilac"
            >
              إعادة الإرسال
            </button>
          )}
          {meta.attemptId && (
            <span className="ltr hidden text-[11px] font-bold text-ink-soft sm:block" dir="ltr">
              #{meta.attemptId.slice(0, 8)}
            </span>
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row no-print">
          <button
            type="button"
            onClick={() => downloadReport(result, meta)}
            className="h-14 flex-1 rounded-2xl bg-purple font-display text-[17px] font-semibold text-white transition hover:bg-purple-deep"
          >
            تنزيل التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="h-14 flex-1 rounded-2xl border-2 border-line bg-card font-display text-[17px] font-semibold text-ink transition hover:border-purple hover:bg-lilac"
          >
            طباعة
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="h-14 flex-1 rounded-2xl border-2 border-line bg-card font-display text-[17px] font-semibold text-ink-soft transition hover:border-pink hover:bg-pink/15"
          >
            اختبار جديد
          </button>
        </div>
      </section>

      {/* ── per question ── */}
      <div className="mt-6 space-y-4">
        <h2 className="flex items-center gap-2 font-display text-[19px] font-semibold text-ink">
          <PencilDoodle className="h-4 w-12" />
          تفاصيل الإجابات
        </h2>

        {result.questions.map((q) => {
          const source = EXAM[q.position - 1];
          const allRight = q.branches.every((b) => b.correct);
          const anyWrong = q.branches.some((b) => !b.correct);
          return (
            <article key={q.id} className="paper-card rounded-3xl p-4 sm:p-5">
              <header className="mb-3 flex items-center justify-between gap-3">
                <span className="text-[14px] font-bold text-ink-soft">
                  السؤال {q.position} من {result.questions.length}
                </span>
                <span
                  className={[
                    "ltr rounded-full px-3 py-1 font-display text-[13px] font-semibold",
                    allRight
                      ? "bg-mint/50 text-ink"
                      : anyWrong
                        ? "bg-pink/25 text-ink"
                        : "bg-lilac text-ink",
                  ].join(" ")}
                >
                  {q.score} / {q.total}
                </span>
              </header>

              {q.kind === "reading" && source.passage && (
                <details className="mb-3 rounded-2xl border border-mint/70 bg-mint/20 p-3">
                  <summary className="cursor-pointer text-[13.5px] font-bold text-mint-deep">
                    عرض النص
                  </summary>
                  <div className="ltr mt-2 space-y-2" dir="ltr">
                    {source.passage.map((p, i) => (
                      <p key={i} className="text-[15.5px] leading-7 text-ink">
                        {p}
                      </p>
                    ))}
                  </div>
                </details>
              )}

              <div className="space-y-3">
                {q.branches.map((b) => (
                  <div
                    key={b.key}
                    className={[
                      "rounded-2xl border p-3",
                      b.correct
                        ? "border-mint/70 bg-mint/15"
                        : b.answered
                          ? "border-pink/45 bg-pink/10"
                          : "border-line bg-paper",
                    ].join(" ")}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={[
                          "mt-0.5 grid h-6 w-6 shrink-0 place-items-center",
                          b.correct ? "text-mint-deep" : "text-pink-deep",
                        ].join(" ")}
                      >
                        {b.correct ? (
                          <CheckSticker className="h-5 w-5" />
                        ) : (
                          <CrossSticker className="h-5 w-5" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        {b.prompt && (
                          <p className="ltr text-[15.5px] leading-7 font-semibold text-ink" dir="ltr">
                            {b.prompt}
                          </p>
                        )}
                        {!b.prompt && (
                          <p className="font-arabic text-[19px] font-bold text-ink" dir="rtl">
                            {b.label}
                          </p>
                        )}

                        <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                          <div className="rounded-xl bg-card px-3 py-2">
                            <span className="block text-[12px] font-bold text-ink-soft">
                              إجابة الطالبة
                            </span>
                            <span
                              dir="ltr"
                              className="ltr block truncate text-[15px] font-semibold text-ink"
                            >
                              {b.answered ? b.student || "—" : "لم تُجب"}
                            </span>
                          </div>
                          <div className="rounded-xl bg-card px-3 py-2">
                            <span className="block text-[12px] font-bold text-ink-soft">
                              الإجابة الصحيحة
                            </span>
                            <span
                              dir="ltr"
                              className="ltr block truncate text-[15px] font-semibold text-purple-deep"
                            >
                              {b.model}
                            </span>
                          </div>
                        </div>

                        <p className="mt-2 text-[14px] leading-6 text-ink-soft">
                          <span className="font-bold text-ink">التفسير: </span>
                          {b.explain}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 rounded-3xl border border-line bg-lilac/70 p-4 text-center">
        <p className="text-[14px] leading-7 font-semibold text-ink-soft">
          {result.name} — {result.score} من {result.total} · {result.correct} صحيحة ·{" "}
          {result.wrong} خاطئة · {result.unanswered} بلا إجابة
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="mt-3 h-13 min-h-[52px] rounded-2xl bg-pink px-6 font-display text-[17px] font-semibold text-white transition no-print hover:bg-pink-deep"
        >
          اختبار جديد
        </button>
      </div>
    </div>
  );
}
