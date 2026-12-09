import { REPORT_IMG } from "../assets/report.img";
import { describeAnswer, gradeTest, type Answers } from "../lib/grading";
import { downloadReport } from "../lib/report";
import { Rich } from "../components/Math";
import { FigureFrame, ForceVectorFigure, LiftFigure, ResultantFigure, StGraphFigure } from "../components/Figures";
import { PageHeader, SoundToggle } from "../components/Shell";
import { EXAM_ID, EXAM_TITLE } from "../config";
import type { SendStatus } from "../lib/submit";

const SEND_TEXT: Record<SendStatus, string> = {
  idle: "",
  sending: "جارٍ إرسال النتيجة إلى سجل المعلم…",
  success: "تم تأكيد استلام النتيجة في سجل المعلم.",
  failed: "تعذّر تأكيد إرسال النتيجة — حُفظت محلياً وستُرسَل تلقائياً عند إعادة فتح الصفحة.",
};

const FIGURES = {
  forceVector: ForceVectorFigure,
  stGraph: StGraphFigure,
  resultant: ResultantFigure,
  lift: LiftFigure,
} as const;

interface Props {
  name: string;
  answers: Answers;
  onRestart: () => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}

export default function ResultsScreen({ name, answers, onRestart, sendStatus = "idle", onResend }: Props) {
  const r = gradeTest(answers);

  return (
    <div>
      <PageHeader name={name} meta="ورقة النتائج" right={<SoundToggle />} />

      <div className="mx-auto max-w-6xl px-4 pt-6">
        {/* ── ترويسة التقرير ── */}
        <section className="relative overflow-hidden rounded-[26px] border border-line bg-white shadow-[0_2px_4px_rgba(48,45,64,.03),0_26px_54px_-34px_rgba(118,100,168,.45)]">
          <img
            src={REPORT_IMG}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-l from-white via-white/92 to-white/60" />

          <div className="relative grid gap-6 p-6 sm:p-9 lg:grid-cols-[1.1fr_.9fr]">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet/25 bg-white/85 px-3.5 py-1.5 text-[12px] text-violet">
                <span className="h-1.5 w-1.5 rounded-full bg-mint" />
                تم تسليم الاختبار
              </div>
              <h1 className="font-display text-[24px] font-bold leading-tight text-ink sm:text-[30px]">
                {name}
              </h1>
              <p className="mt-1 text-[13.5px] text-ink-soft">
                ورقة تصحيح مفصّلة: إجابتكِ، والإجابة الصحيحة، والحل العلمي لكل فقرة.
              </p>

              <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2">
                <div className="flex items-end gap-2">
                  <span className="tnum font-display text-[54px] font-bold leading-none text-violet sm:text-[66px]">
                    {r.total}
                  </span>
                  <span className="tnum mb-2 text-[20px] font-medium text-ink-soft">/ {r.max}</span>
                </div>
                <div className="mb-2">
                  <div className="tnum font-display text-[22px] font-semibold text-ink">
                    {r.percent.toFixed(1)}%
                  </div>
                  <div className="text-[12.5px] text-ink-soft">{r.grade}</div>
                </div>
              </div>

              <div className="mt-4 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-violet transition-[width] duration-700"
                  style={{ width: `${Math.max(2, r.percent)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 self-center">
              {[
                { n: r.correctBranches, t: "صحيحة", c: "bg-mint/30", k: "text-ink" },
                { n: r.wrongBranches, t: "خاطئة", c: "bg-rose/35", k: "text-ink" },
                { n: r.unansweredBranches, t: "لم تُجب", c: "bg-paper-2", k: "text-ink-soft" },
              ].map((s) => (
                <div key={s.t} className={`rounded-2xl border border-line ${s.c} px-3 py-4 text-center`}>
                  <div className={`tnum font-display text-[26px] font-bold ${s.k}`}>{s.n}</div>
                  <div className="text-[12px] text-ink-soft">{s.t}</div>
                </div>
              ))}
            </div>
          </div>

          {/* أزرار التقرير */}
          <div className="relative flex flex-wrap items-center gap-2.5 border-t border-line bg-white/85 px-6 py-4 backdrop-blur sm:px-9">
            <button
              type="button"
              onClick={() => downloadReport(name, answers)}
              className="flex items-center gap-2 rounded-xl bg-violet px-5 py-2.5 font-display text-[14px] font-semibold text-white transition hover:bg-violet-deep"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9">
                <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              تنزيل التقرير (TXT)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-xl border border-line bg-white px-5 py-2.5 text-[14px] font-medium text-ink transition hover:border-violet-soft hover:text-violet"
            >
              طباعة ورقة التصحيح
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="rounded-xl border border-line bg-white px-5 py-2.5 text-[14px] font-medium text-ink transition hover:border-rose hover:text-rose"
            >
              إعادة الاختبار
            </button>
          </div>

          {/* حالة إرسال النتيجة */}
          <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper-2/60 px-6 py-3.5 sm:px-9">
            <div className="flex items-center gap-2 text-[12.5px] text-ink-soft">
              <span
                className={`h-2 w-2 rounded-full ${
                  sendStatus === "success"
                    ? "bg-mint"
                    : sendStatus === "failed"
                      ? "bg-rose"
                      : sendStatus === "sending"
                        ? "bg-gold"
                        : "bg-line"
                }`}
                aria-hidden="true"
              />
              <span>{sendStatus === "idle" ? `الاختبار: ${EXAM_TITLE}` : SEND_TEXT[sendStatus]}</span>
            </div>
            {sendStatus === "failed" && onResend && (
              <button
                type="button"
                onClick={onResend}
                className="rounded-lg border border-line bg-white px-3.5 py-1.5 text-[12.5px] text-ink transition hover:border-violet-soft hover:text-violet"
              >
                إعادة إرسال النتيجة
              </button>
            )}
            <span className="ltr tnum text-[11px] text-ink-soft/70">{EXAM_ID}</span>
          </div>
        </section>

        {/* ── التصحيح تفصيلياً ── */}
        <div className="mt-7 space-y-5">
          {r.questions.map((qr, qi) => {
            const Fig = qr.question.figure ? FIGURES[qr.question.figure] : null;
            const full = qr.earned === qr.max;
            return (
              <article key={qr.question.id} className="print-sheet overflow-hidden rounded-[24px] border border-line bg-white">
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-paper-2/70 px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="tnum flex h-9 w-9 items-center justify-center rounded-lg border border-violet/30 bg-white font-display text-[15px] font-bold text-violet">
                      {qi + 1}
                    </span>
                    <span className="text-[13px] text-ink-soft">
                      {qr.branches.length} فقرات
                    </span>
                  </div>
                  <span
                    className={`tnum rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${
                      full ? "bg-mint/30 text-ink" : qr.earned > 0 ? "bg-gold/25 text-ink" : "bg-rose/30 text-ink"
                    }`}
                  >
                    {qr.earned} / {qr.max}
                  </span>
                </header>

                <div className="graph-paper px-5 py-5 sm:px-7">
                  <p className="text-[15.5px] leading-8 text-ink">
                    <Rich text={qr.question.prompt} />
                  </p>

                  {Fig && (
                    <FigureFrame note={qr.question.figureNote}>
                      <Fig />
                    </FigureFrame>
                  )}

                  <div className="mt-5 space-y-4">
                    {qr.branches.map((br, bi) => {
                      const b = br.branch;
                      return (
                        <section key={b.id} className="rounded-2xl border border-line bg-white p-4">
                          <div className="mb-3 flex items-start justify-between gap-3">
                            <p className="flex-1 text-[14.5px] leading-7 text-ink">
                              <span className="tnum ms-2 inline-flex h-5 min-w-5 items-center justify-center rounded bg-violet/10 px-1 text-[11px] font-semibold text-violet">
                                {bi + 1}
                              </span>
                              <Rich text={b.prompt} />
                            </p>
                            <span
                              className={`tnum shrink-0 rounded-md px-2 py-1 text-[12px] font-semibold ${
                                br.correct ? "bg-mint/30 text-ink" : br.answered ? "bg-rose/30 text-ink" : "bg-paper-2 text-ink-soft"
                              }`}
                            >
                              {br.earned} / {br.max}
                            </span>
                          </div>

                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <div className="rounded-xl border border-line bg-paper/70 px-3.5 py-3">
                              <div className="mb-1 text-[11.5px] text-ink-soft">إجابة الطالبة</div>
                              <div className="text-[14px] leading-7 text-ink">
                                <Rich text={describeAnswer(b, answers[b.id])} />
                              </div>
                            </div>
                            <div className="rounded-xl border border-mint/50 bg-mint/15 px-3.5 py-3">
                              <div className="mb-1 text-[11.5px] text-ink-soft">الإجابة الصحيحة</div>
                              <div className="text-[14px] leading-7 text-ink">
                                <Rich text={b.answerLabel} />
                              </div>
                            </div>
                          </div>

                          {b.law && (
                            <div className="mt-2.5 rounded-xl border border-line bg-white px-3.5 py-3">
                              <div className="mb-1 text-[11.5px] text-ink-soft">القانون المستخدم</div>
                              <div className="text-[14px] leading-7 text-ink">
                                <Rich text={b.law} />
                              </div>
                            </div>
                          )}

                          <div className="mt-2.5 rounded-xl border border-line bg-white px-3.5 py-3">
                            <div className="mb-1.5 text-[11.5px] text-ink-soft">الحل والتعويض</div>
                            <ol className="space-y-1.5">
                              {b.solution.map((step, si) => (
                                <li key={si} className="flex gap-2.5 text-[14px] leading-7 text-ink">
                                  <span className="tnum mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-soft" />
                                  <span>
                                    <Rich text={step} />
                                  </span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </section>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <p className="mt-6 mb-2 text-center text-[12.5px] text-ink-soft">
          انتهت ورقة التصحيح — يمكنكِ تنزيل التقرير بصيغة TXT أو طباعتها.
        </p>
      </div>
    </div>
  );
}
