import { QUESTIONS, TOTAL_QUESTIONS, TOTAL_BRANCHES, MAX_SCORE } from "@/data/questions";
import { EXAM_TITLE } from "@/config";
import { lessonTotals } from "@/data/lessons";
import { RichText } from "@/components/Math";
import {
  downloadReport,
  formatPoints,
  gradeLabel,
  type Answers,
  type GradeResult,
  type ReportMeta,
  type SendStatus,
} from "@/lib/grade";

export function ResultsScreen({
  name,
  result,
  answers,
  meta,
  sendStatus,
  pendingSaved,
  onRetrySend,
  onRestart,
}: {
  name: string;
  result: GradeResult;
  answers: Answers;
  meta: ReportMeta;
  sendStatus: SendStatus;
  pendingSaved: boolean;
  onRetrySend: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      {/* ورقة النتائج */}
      <section className="print-sheet relative overflow-hidden rounded-xl border border-hair bg-sheet p-6 shadow-[0_1px_2px_rgba(32,40,58,0.04)] sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0">
            <span className="smallcaps text-muted">Result sheet · {EXAM_TITLE}</span>
            <h1 className="mt-2 text-[24px] font-bold leading-[1.5] text-txt sm:text-[30px]">
              نتائج الاختبار
            </h1>
            <p className="mt-1 text-[14px] text-muted">التقدير: <span className="font-semibold text-ink">{gradeLabel(result.percent)}</span></p>
            <p className="mt-2 text-[15px] text-muted">
              الطالب: <span className="font-semibold text-txt">{name}</span>
            </p>
          </div>

          {/* ختم النتيجة */}
          <div className="shrink-0" style={{ transform: "rotate(-7deg)" }} aria-hidden="true">
            <svg viewBox="0 0 160 160" width="132" height="132" role="img">
              <g fill="none" stroke="#E5A85B" strokeOpacity="0.9">
                <circle cx="80" cy="80" r="70" strokeWidth="3" />
                <circle cx="80" cy="80" r="61" strokeWidth="1.5" strokeDasharray="3 6" />
              </g>
              <text x="80" y="62" textAnchor="middle" fill="#E5A85B" fontSize="12" fontFamily="inherit">
                العلامة
              </text>
              <text
                x="80"
                y="106"
                textAnchor="middle"
                fill="#E5A85B"
                fontSize="44"
                fontWeight="700"
                fontFamily="inherit"
                style={{ direction: "ltr", unicodeBidi: "isolate" }}
              >
                {result.score}
              </text>
              <text x="80" y="128" textAnchor="middle" fill="#E5A85B" fontSize="13" fontFamily="inherit">
                من {MAX_SCORE}
              </text>
            </svg>
          </div>
        </div>

        <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-hair bg-hair sm:grid-cols-5">
          <Stat label="العلامة" value={`${result.score} / ${MAX_SCORE}`} tone="ink" />
          <Stat label="النسبة" value={`${result.percent}%`} tone="ink" />
          <Stat label="فرع صحيح" value={`${result.correct} / ${result.total}`} tone="mint" />
          <Stat label="فرع خاطئ" value={`${result.wrong} / ${result.total}`} tone="stamp" />
          <Stat label="لم يُجب" value={`${result.skipped} / ${result.total}`} tone="muted" />
        </dl>
        <p className="mt-3 text-[13.5px] leading-[1.9] text-muted">
          وزن كل فرع <span className="num">100 ÷ 30 = 3⅓</span> نقطة. العلامة النهائية تُقرّب لأقرب عدد صحيح حسب المصدر؛ النقاط قبل التقريب: <span className="num font-semibold text-txt">{formatPoints(result.rawScore)} / {MAX_SCORE}</span>.
        </p>

        <div className="mt-7 flex flex-wrap gap-3 no-print">
          <button
            type="button"
            onClick={() => downloadReport(name, result, answers, meta)}
            className="rounded-lg bg-ink px-6 py-3 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#2c4e83] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
          >
            تنزيل التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-hair bg-sheet px-6 py-3 text-[14.5px] font-medium text-txt transition-colors hover:border-ink2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
          >
            طباعة ورقة النتائج
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="rounded-lg border border-hair bg-sheet px-6 py-3 text-[14.5px] font-medium text-muted transition-colors hover:border-ink2 hover:text-txt focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/30"
          >
            اختبار جديد
          </button>
        </div>
      </section>

      <SendStatusCard status={sendStatus} pendingSaved={pendingSaved} onRetry={onRetrySend} />

      <section className="mt-6 rounded-xl border border-hair bg-sheet p-5 sm:p-6">
        <h2 className="text-[17px] font-semibold text-ink">توزيع العلامات حسب الدروس</h2>
        <p className="mt-1 text-[13.5px] leading-[1.9] text-muted">
          الأسئلة المشتركة تظهر في كل مرجع درسي، لكن لا تُجمع علاماتها أكثر من مرة في المجموع النهائي.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {lessonTotals(answers).map((lesson) => (
            <div key={lesson.id} className="rounded-lg border border-hair bg-paper px-3.5 py-3">
              <p className="text-[13px] leading-[1.8] text-txt">{lesson.title}</p>
              <p className="mt-1 text-[13px] font-semibold text-ink">
                <span className="num">{formatPoints(lesson.awarded)} / {formatPoints(lesson.max)}</span>
              </p>
            </div>
          ))}
        </div>
        <p className="mt-4 border-t border-hair pt-3 text-[13.5px] font-medium text-txt">
          المجموع النهائي دون تكرار الفروع المشتركة: <span className="num">{result.score} / {MAX_SCORE}</span>
        </p>
      </section>

      {/* مراجعة الأسئلة بعد التسليم فقط */}
      <h2 className="mt-12 text-[18px] font-semibold text-txt">مراجعة الأسئلة والحلول</h2>
      <p className="mt-1 text-[14px] text-muted">
        إجابةك والإجابة الصحيحة والحل الكامل لكل فرع من فروع الأسئلة العشرة.
      </p>

      <div className="mt-6 space-y-5">
        {QUESTIONS.map((q, qi) => {
          const qr = result.perQuestion[qi];
          const tone =
            qr.correctBranches === q.branches.length
              ? "full"
              : qr.correctBranches === 0
                ? "none"
                : "partial";
          return (
            <article
              key={q.id}
              className="print-sheet rounded-xl border border-hair bg-sheet p-5 shadow-[0_1px_2px_rgba(32,40,58,0.04)] sm:p-7"
            >
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-hair pb-4">
                <div className="flex items-baseline gap-3">
                  <span className="smallcaps text-muted">Question {String(q.id).padStart(2, "0")}</span>
                  <h3 className="text-[15px] font-semibold text-ink">
                    السؤال <span className="num">{q.id}</span>
                  </h3>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-[12.5px] font-medium ${
                    tone === "full"
                      ? "bg-[#EAF5F3] text-[#3F7C76]"
                      : tone === "partial"
                        ? "bg-[#FBF1E3] text-[#9A6B2A]"
                        : "bg-paper text-muted"
                  }`}
                >
                  <span className="num">{qr.correctBranches}</span> من{" "}
                  <span className="num">{q.branches.length}</span> فروع صحيحة
                  <span className="mx-2">·</span>
                  <span className="num">{formatPoints(qr.awarded)} / {formatPoints(qr.max)}</span>
                </span>
              </header>

              <div className="mt-5 text-[16.5px] leading-[2.1] text-txt">
                <RichText text={q.stem} />
              </div>

              <div className="mt-5 space-y-6">
                {q.branches.map((b, bi) => {
                  const p = qr.branches[bi];
                  return (
                    <section key={b.key} className="rounded-lg border-2 border-[#CBD5E8] bg-sheet p-4 sm:p-5">
                      {/* شريط تعريف الفرع — فاصل واضح بين الفروع */}
                      <div className="mb-3 flex items-center gap-3 border-b border-dashed border-[#C3CEE3] pb-3">
                        <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-ink text-[13px] font-semibold text-white">
                          {b.key}
                        </span>
                        <span className="text-[13.5px] font-semibold text-ink">الفرع {b.key}</span>
                        <span className="h-px flex-1 bg-hair" />
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1 text-[16px] leading-[2.1] text-txt">
                          <RichText text={b.prompt} />
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium ${
                            p.isCorrect
                              ? "bg-[#EAF5F3] text-[#3F7C76]"
                              : p.isSkipped
                                ? "bg-paper text-muted"
                                : "bg-[#FBF1E3] text-[#9A6B2A]"
                          }`}
                        >
                          {p.isCorrect ? "صحيحة" : p.isSkipped ? "لم تُجب" : "خاطئة"}
                          <span className="mx-1">·</span>
                          <span className="num">{formatPoints(p.awarded)} / {formatPoints(p.max)}</span>
                        </span>
                      </div>

                      <ul className="mt-4 space-y-2.5">
                        {b.choices.map((c) => {
                          const isAnswer = c.key === b.answer;
                          const isGiven = c.key === p.given;
                          return (
                            <li
                              key={c.key}
                              className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 ${
                                isAnswer
                                  ? "border-mint bg-[#F3F9F8]"
                                  : isGiven
                                    ? "border-stamp bg-[#FDF8F1]"
                                    : "border-hair bg-sheet"
                              }`}
                            >
                              <span
                                className={`num mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-[13px] font-semibold ${
                                  isAnswer
                                    ? "border-mint bg-mint text-white"
                                    : isGiven
                                      ? "border-stamp bg-stamp text-white"
                                      : "border-hair bg-paper text-muted"
                                }`}
                              >
                                {c.key}
                              </span>
                              <span className="flex-1 pt-0.5 text-[15.5px] leading-[1.95] text-txt">
                                <RichText text={c.text} />
                              </span>
                              {isAnswer ? (
                                <span className="shrink-0 pt-1 text-[12.5px] font-medium text-[#3F7C76]">
                                  الصحيحة
                                </span>
                              ) : isGiven ? (
                                <span className="shrink-0 pt-1 text-[12.5px] font-medium text-[#9A6B2A]">
                                  إجابتك
                                </span>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>

                      <div className="mt-4 rounded-lg border border-hair bg-paper p-4">
                        <span className="smallcaps text-muted">Solution</span>
                        <ol className="mt-3 space-y-2.5">
                          {b.steps.map((s, idx) => (
                            <li key={idx} className="flex gap-3 text-[15px] leading-[2.05] text-txt">
                              <span className="num mt-1.5 h-5 w-5 shrink-0 rounded-full border border-hair bg-sheet text-center text-[11.5px] leading-[18px] text-ink2">
                                {idx + 1}
                              </span>
                              <span className="min-w-0 flex-1">
                                <RichText text={s} />
                              </span>
                            </li>
                          ))}
                        </ol>
                        <p className="mt-4 border-t border-hair pt-3 text-[14.5px] leading-[2] text-muted">
                          <span className="font-medium text-ink">التعليل: </span>
                          <RichText text={b.rationale} />
                        </p>
                      </div>
                    </section>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-8 text-[13.5px] text-muted">
        عدد الأسئلة: <span className="num">{TOTAL_QUESTIONS}</span> أسئلة متفرّعة · عدد الأفرع:{" "}
        <span className="num">{TOTAL_BRANCHES}</span> · العلامة من{" "}
        <span className="num">{MAX_SCORE}</span>.
      </p>
    </div>
  );
}

function SendStatusCard({
  status,
  pendingSaved,
  onRetry,
}: {
  status: SendStatus;
  pendingSaved: boolean;
  onRetry: () => void;
}) {
  const tone = status === "success" ? "success" : status === "failed" ? "failed" : "pending";
  const message =
    status === "success"
      ? "تلقّينا تأكيد استلام النتيجة من الخادم."
      : status === "sending"
        ? "جارٍ إرسال نتيجتك إلى المعلّم. لا تُعرض حالة النجاح إلا بعد تأكيد الخادم."
        : status === "failed" && pendingSaved
          ? "لم يصل تأكيد من الخادم بعد. حُفظت محاولة الإرسال على هذا الجهاز لإعادة المحاولة بالمعرّف نفسه."
          : status === "failed"
            ? "لم يصل تأكيد من الخادم، وتعذّر حفظ المحاولة محلياً. أعد الإرسال أو نزّل التقرير للاحتفاظ بنسخة."
            : "لم تُسجَّل حالة إرسال لهذه المحاولة.";
  const color =
    tone === "success"
      ? "border-[#B9D7D2] bg-[#F1F8F7] text-[#3F7C76]"
      : tone === "failed"
        ? "border-[#E6C48F] bg-[#FBF6EE] text-[#815B28]"
        : "border-hair bg-sheet text-ink";

  return (
    <section
      className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-5 py-4 ${color}`}
      role="status"
      aria-live="polite"
      data-send-status={status}
    >
      <p className="text-[14px] leading-[1.9]">{message}</p>
      {status === "failed" ? (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-current bg-white/70 px-4 py-2 text-[13.5px] font-semibold transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-current/30"
        >
          إعادة إرسال النتيجة
        </button>
      ) : null}
    </section>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "ink" | "mint" | "stamp" | "muted";
}) {
  const color =
    tone === "mint"
      ? "text-[#3F7C76]"
      : tone === "stamp"
        ? "text-[#9A6B2A]"
        : tone === "muted"
          ? "text-muted"
          : "text-ink";
  return (
    <div className="bg-sheet px-4 py-4">
      <dt className="text-[12.5px] text-muted">{label}</dt>
      <dd className={`num mt-1 text-[20px] font-semibold ${color}`}>{value}</dd>
    </div>
  );
}
