import glassCaustics from "../assets/images/glass-caustics.jpg?inline";
import { TOTAL_MARKS } from "../data/exam";
import type { ExamResult, PartResult } from "../lib/core";
import { Tex } from "../lib/tex";
import { ContactBar } from "./ContactBar";
import { IconDownload, IconPrint, IconSound } from "./graphics";

function StatusBadge({ pr }: { pr: PartResult }) {
  if (!pr.answered)
    return (
      <span className="rounded-full border border-line bg-paper2 px-3 py-1 text-[11px] font-semibold text-muted">
        غير مجاب
      </span>
    );
  if (pr.correct)
    return (
      <span className="rounded-full border border-teal/40 bg-teal/15 px-3 py-1 text-[11px] font-semibold text-teal">
        إجابة صحيحة
      </span>
    );
  return (
    <span className="rounded-full border border-gold/50 bg-gold/15 px-3 py-1 text-[11px] font-semibold text-[#9a6b1f]">
      تحتاج مراجعة
    </span>
  );
}

function PartBlock({ pr, partIndex }: { pr: PartResult; partIndex: number }) {
  const part = pr.part;
  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="numeral flex h-8 w-8 items-center justify-center rounded-lg bg-paper2 text-[13px] font-semibold text-navy">
            {partIndex + 1}
          </span>
          <p className="max-w-[60ch] text-[15px] leading-[2.1] text-ink">
            <Tex>{part.prompt}</Tex>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge pr={pr} />
          <span
            className={`tnum rounded-full px-3 py-1 text-[12px] font-semibold ${
              pr.earned >= pr.max
                ? "bg-teal/15 text-teal"
                : pr.earned > 0
                  ? "bg-gold/20 text-[#8c6220]"
                  : "bg-paper2 text-muted"
            }`}
          >
            {pr.earned} / {pr.max}
          </span>
        </div>
      </div>

      {part.kind === "tf" && part.statement && (
        <div className="mt-4 rounded-xl border-r-4 border-blue bg-paper2 p-4">
          <p className="text-[15px] leading-[2.1] text-ink">
            <Tex>{part.statement}</Tex>
          </p>
        </div>
      )}

      {part.kind === "mcq" && (
        <ul className="mt-4 grid gap-2">
          {part.choices!.map((c) => {
            const isRight = c.key === part.answer;
            const chosen =
              pr.studentText.startsWith(`${c.key})`) &&
              pr.studentText !== "—";
            return (
              <li
                key={c.key}
                className={`flex items-start gap-3 rounded-lg border p-3 ${
                  isRight
                    ? "border-teal/50 bg-teal/[0.07]"
                    : chosen
                      ? "border-gold/50 bg-gold/[0.09]"
                      : "border-line bg-white"
                }`}
              >
                <span
                  className="numeral flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-paper2 text-[13px] font-semibold text-navy"
                  dir="ltr"
                >
                  {c.key}
                </span>
                <span className="flex-1 text-[14px] leading-[2] text-ink">
                  <Tex>{c.text}</Tex>
                  {c.diagram && (
                    <span className="mt-2 block rounded-lg border border-line bg-paper p-2">
                      <span className="block text-[11px] text-muted">
                        {c.note}
                      </span>
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-paper p-4">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            إجابة الطالب
          </div>
          <p className="text-[14px] leading-[2] text-ink">{pr.studentText}</p>
        </div>
        <div className="rounded-xl border border-teal/35 bg-teal/[0.08] p-4">
          <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-teal">
            الإجابة النموذجية
          </div>
          <p className="text-[14px] leading-[2] text-ink">{pr.correctText}</p>
        </div>
      </div>

      {part.working && part.working.length > 0 && (
        <div className="mt-3 rounded-xl border border-line bg-paper2 p-4">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            خطوات الحل
          </div>
          <ol className="grid gap-1.5">
            {part.working.map((w, i) => (
              <li key={i} className="flex items-baseline gap-2.5 text-[14px]">
                <span className="tnum text-muted">{i + 1}.</span>
                <span className="leading-[2] text-ink">
                  <Tex>{w}</Tex>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-3 rounded-xl border-r-4 border-navy bg-navy/[0.05] p-4">
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy">
          التفسير العلمي
        </div>
        <p className="text-[14px] leading-[2.15] text-ink">
          <Tex>{part.explain}</Tex>
        </p>
      </div>
    </section>
  );
}

/* ── حالة إرسال النتيجة إلى Google Sheets ───────────────────── */

function SendStatusBar({
  status,
  onResend,
  examId,
}: {
  status: "idle" | "sending" | "success" | "failed";
  onResend?: () => void;
  examId?: string;
}) {
  const tone =
    status === "success"
      ? "border-teal/45 bg-teal/[0.08] text-teal"
      : status === "failed"
        ? "border-gold/50 bg-gold/10 text-[#7d5a1f]"
        : "border-line bg-paper2 text-muted";
  const label =
    status === "success"
      ? "تم إرسال النتيجة إلى المعلم — تم استلام إيصال قبول من الخادم."
      : status === "sending"
        ? "جارٍ إرسال النتيجة إلى Google Sheets في الخلفية…"
        : status === "failed"
          ? "تعذّر إرسال النتيجة الآن؛ حُفظت المحاولة محلياً وسيُعاد إرسالها بالمحاولة نفسها."
          : "لم تُرسل النتيجة بعد على هذا الجهاز.";
  return (
    <div className={`mt-6 flex flex-wrap items-center gap-3 rounded-xl border p-4 ${tone}`}>
      <span className="text-[13px] leading-7">{label}</span>
      {onResend && status !== "sending" && (
        <button
          type="button"
          onClick={onResend}
          className="ms-auto rounded-xl border border-line bg-white px-4 py-2 text-[13px] font-medium text-navy transition-colors hover:border-teal hover:bg-teal/10"
        >
          {status === "failed" ? "إعادة الإرسال" : "إعادة الإرسال بنفس المعرّف"}
        </button>
      )}
      {examId && (
        <span className="tnum rounded-lg bg-white/70 px-2.5 py-1 text-[11px] text-muted">
          {examId}
        </span>
      )}
    </div>
  );
}

export function ResultsScreen({
  result,
  onDownload,
  onRestart,
  onOpenTeacher,
  muted,
  onToggleMute,
  sendStatus = "idle",
  onResend,
  examId,
}: {
  result: ExamResult;
  onDownload: () => void;
  onRestart: () => void;
  onOpenTeacher: () => void;
  muted: boolean;
  onToggleMute: () => void;
  sendStatus?: "idle" | "sending" | "success" | "failed";
  onResend?: () => void;
  examId?: string;
}) {
  return (
    <div className="min-h-screen">
      {/* ── summary band ─────────────────────────────────────── */}
      <header className="relative overflow-hidden bg-navy-deep text-white">
        <img
          src={glassCaustics}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(200deg, rgba(24,51,76,0.96) 20%, rgba(36,71,106,0.88) 100%)",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-5 py-12 lg:py-16">
          <div
            dir="ltr"
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal"
          >
            Examination Report · Grade 8 Chemistry
          </div>

          <div className="mt-6 grid gap-10 lg:grid-cols-[auto_1fr] lg:items-end">
            <div>
              <div className="text-[13px] text-white/70">اسم الطالب</div>
              <div className="font-display text-[26px] font-semibold text-white">
                {result.name}
              </div>

              <div className="mt-7 flex items-end gap-5">
                <div>
                  <div className="text-[12px] text-white/70">العلامة النهائية</div>
                  <div className="numeral flex items-baseline gap-2">
                    <span className="text-[clamp(3.2rem,11vw,5.6rem)] font-semibold leading-none text-gold">
                      {result.earned}
                    </span>
                    <span className="text-[22px] text-white/60">
                      / {result.max}
                    </span>
                  </div>
                </div>
                <div className="pb-1.5">
                  <div className="text-[12px] text-white/70">النسبة المئوية</div>
                  <div className="numeral text-[34px] font-semibold leading-none text-white">
                    {result.percent}%
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 lg:pb-2">
              {[
                ["أجزاء صحيحة", result.correctCount, "#43A6A0"],
                ["تحتاج مراجعة", result.wrongCount, "#E4A64A"],
                ["غير مجاب", result.blankCount, "#9BB4C9"],
              ].map(([label, v, color]) => (
                <div
                  key={label as string}
                  className="rounded-2xl border border-white/15 bg-white/[0.07] p-4"
                >
                  <div className="text-[12px] text-white/70">{label}</div>
                  <div
                    className="numeral mt-1 text-[30px] font-semibold leading-none"
                    style={{ color: color as string }}
                  >
                    {v as number}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="no-print mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onDownload}
              className="inline-flex items-center gap-2.5 rounded-xl bg-gold px-6 py-3 text-[15px] font-semibold text-navy-deep transition-transform hover:-translate-y-0.5"
            >
              <IconDownload className="h-5 w-5" />
              تحميل التقرير TXT
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-white/20"
            >
              <IconPrint className="h-5 w-5" />
              طباعة الصفحة
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-[14px] font-medium text-white transition-colors hover:bg-white/20"
            >
              <IconSound muted={muted} className="h-5 w-5" />
              {muted ? "الصوت مكتوم" : "الصوت مفعّل"}
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-white/20"
            >
              إعادة الاختبار
            </button>
            <button
              type="button"
              onClick={onOpenTeacher}
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-white/20"
            >
              منطقة المعلم
            </button>
          </div>
        </div>
      </header>

      <div className="no-print mx-auto max-w-6xl px-5">
        <SendStatusBar
          status={sendStatus}
          onResend={onResend}
          examId={examId}
        />
      </div>

      {/* ── per-question summary ─────────────────────────────── */}
      <main className="mx-auto max-w-6xl px-5 py-12">
        <section>
          <h2 className="font-display text-[20px] font-semibold text-navy">
            علامة كل سؤال رئيسي
          </h2>
          <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-surface">
            {result.questions.map((qr, i) => {
              const pct = qr.max === 0 ? 0 : (qr.earned / qr.max) * 100;
              return (
                <div
                  key={qr.question.id}
                  className="flex flex-wrap items-center gap-4 border-b border-line px-5 py-4 last:border-0"
                >
                  <span className="numeral flex h-9 w-9 items-center justify-center rounded-lg bg-paper2 text-[13px] font-semibold text-navy">
                    {i + 1}
                  </span>
                  <div className="min-w-[160px] flex-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-paper2">
                      <div
                        className="h-full rounded-full bg-teal"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="tnum text-[14px] font-semibold text-ink">
                    {qr.earned} / {qr.max}
                  </div>
                </div>
              );
            })}
            <div className="flex items-center justify-between bg-paper2 px-5 py-4">
              <span className="text-[14px] font-semibold text-navy">
                المجموع الكلي
              </span>
              <span className="tnum text-[16px] font-semibold text-navy">
                {result.earned} / {TOTAL_MARKS}
              </span>
            </div>
          </div>
        </section>

        {/* ── detailed breakdown ─────────────────────────────── */}
        <section className="mt-12">
          <h2 className="font-display text-[20px] font-semibold text-navy">
            تفاصيل الأسئلة والفروع والتفسير العلمي
          </h2>

          <div className="mt-6 grid gap-8">
            {result.questions.map((qr, qi) => (
              <article key={qr.question.id} className="rise">
                <div className="rounded-2xl border border-line bg-surface">
                  <div className="h-[3px] w-full bg-navy" />
                  <div className="p-6 sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-display text-[18px] font-semibold text-navy">
                        السؤال {qi + 1}
                      </h3>
                      <span className="tnum rounded-full bg-paper2 px-3.5 py-1.5 text-[13px] font-semibold text-navy">
                        {qr.earned} / {qr.max} علامة
                      </span>
                    </div>
                    <p className="mt-3 max-w-[68ch] text-[16px] leading-[2.15] text-ink">
                      <Tex>{qr.question.stem}</Tex>
                    </p>

                    <div className="mt-5 grid gap-4">
                      {qr.parts.map((pr, pi) => (
                        <PartBlock
                          key={pr.part.id}
                          pr={pr}
                          partIndex={pi}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <ContactBar />
    </div>
  );
}
