import type { Question } from "../data/questions";
import { BRANCH_LETTER } from "../data/questions";
import type { TestResult } from "../lib/grade";
import { formatDuration, kindLabel } from "../lib/report";
import type { SendStatus } from "../lib/submit";
import certImg from "../assets/cert-flower.jpg";
import {
  CheckIcon,
  CrossIcon,
  DotIcon,
  DownloadIcon,
  KeyIcon,
  PrinterIcon,
  SealMark,
  SparkMark,
  StarMark,
} from "./art";
import { SoundButton } from "./StartScreen";

interface Props {
  name: string;
  questions: Question[];
  result: TestResult;
  attemptId: string;
  elapsedMs: number;
  sendStatus: SendStatus;
  sendPending: boolean;
  onResend: () => void;
  onDownload: () => void;
  onRestart: () => void;
  onTeacher: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

function praise(percent: number) {
  if (percent >= 90)
    return "ممتاز! قواعدكِ والإملاء عندكِ ثابتة، واستمرّي هكذا.";
  if (percent >= 75)
    return "أحسنتِ! نتيجة جميلة، وقليلٌ من المراجعة سيجعلها كاملة.";
  if (percent >= 60)
    return "نتيجة جيدة. راجعي الإعراب والهمزة مرة أخرى، وستتحسّن كثيراً.";
  return "لا بأس، المهم أنكِ أنهيتِ الاختبار. اقرئي التوضيحات أدناه خطوة بخطوة ثم حاولي مرّة أخرى.";
}

export default function ResultsScreen({
  name,
  questions,
  result,
  attemptId,
  elapsedMs,
  sendStatus,
  sendPending,
  onResend,
  onDownload,
  onRestart,
  onTeacher,
  muted,
  onToggleMute,
}: Props) {
  const p = Math.round(result.percent);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-4">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-edge bg-white px-4 py-2 text-[13px] font-medium text-ink2">
          <SparkMark className="h-3.5 w-3.5 text-butter" />
          نتائج الاختبار
        </span>
        <div className="flex items-center gap-2">
          <SoundButton muted={muted} onClick={onToggleMute} />
          <button
            type="button"
            onClick={onTeacher}
            className="inline-flex items-center gap-1.5 rounded-full border border-edge bg-white px-3.5 py-2 text-[13px] font-medium text-ink2 transition hover:border-violet hover:text-ink"
          >
            <KeyIcon className="h-4 w-4" />
            منطقة المعلم
          </button>
        </div>
      </div>

      {/* ============ شهادة النتيجة ============ */}
      <section className="sheet anim-unfold overflow-hidden rounded-[26px] border border-edge bg-white">
        <div
          className="h-2.5 w-full"
          style={{
            backgroundImage:
              "linear-gradient(to left, #E9A8C7 0%, #B9A6E8 50%, #A8DCCB 100%)",
          }}
        />
        <div className="grid gap-0 sm:grid-cols-[1fr_190px]">
          <div className="px-6 py-7 sm:px-8">
            <p className="text-[13px] font-semibold text-ink2">
              اختبار اللغة العربية – الصف الخامس
            </p>
            <h2 className="mt-1 font-display text-[26px] font-extrabold text-ink sm:text-[30px]">
              {name}
            </h2>

            <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-4">
              <div>
                <div className="text-[13px] font-bold text-ink2">
                  العلامة النهائية
                </div>
                <div className="ltr tnum font-display text-[44px] leading-none font-extrabold text-violetdeep">
                  {result.total}
                  <span className="text-[22px] text-ink2"> / {result.marks}</span>
                </div>
              </div>
              <div>
                <div className="text-[13px] font-bold text-ink2">
                  النسبة المئوية
                </div>
                <div className="ltr tnum font-display text-[44px] leading-none font-extrabold text-rosedeep">
                  {p}
                  <span className="text-[24px]">%</span>
                </div>
              </div>
              <div className="text-[14px] leading-7 text-ink2">
                <div>
                  عدد الإجابات الصحيحة:{" "}
                  <b className="text-mintdeep">
                    <span className="ltr tnum">{result.correctBranches}</span>
                  </b>{" "}
                  من <span className="ltr tnum">{result.totalBranches}</span>
                </div>
                <div>
                  عدد الإجابات الخاطئة:{" "}
                  <b className="text-rosedeep">
                    <span className="ltr tnum">{result.wrongBranches}</span>
                  </b>
                </div>
                <div>
                  عدد الفروع غير المجابة:{" "}
                  <b className="text-ink">
                    <span className="ltr tnum">{result.skippedBranches}</span>
                  </b>
                </div>
                <div>
                  عدد الأسئلة غير المجابة:{" "}
                  <b className="text-ink">
                    <span className="ltr tnum">{result.skippedQuestions}</span>
                  </b>{" "}
                  من <span className="ltr tnum">{questions.length}</span>
                </div>
              </div>
            </div>

            <p className="mt-5 rounded-2xl bg-lilac px-4 py-3 text-[15px] leading-8 font-medium text-ink">
              {praise(p)}
            </p>
          </div>

          <div className="relative hidden overflow-hidden bg-lilac sm:block">
            <img
              src={certImg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-white/25" />
            <SealMark className="anim-pop absolute bottom-4 left-4 h-20 w-20" />
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-3 border-t border-edge bg-paper/70 px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 rounded-full bg-mintdeep px-6 py-3 text-[15px] font-bold text-white transition hover:brightness-95"
          >
            <DownloadIcon className="h-4 w-4" />
            تنزيل التقرير (TXT)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-edge bg-white px-5 py-3 text-[15px] font-semibold text-ink transition hover:border-violet"
          >
            <PrinterIcon className="h-4 w-4" />
            طباعة النتيجة
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 rounded-full border border-violet bg-lilac px-5 py-3 text-[15px] font-semibold text-ink transition hover:border-violetdeep"
          >
            <StarMark className="h-4 w-4" />
            اختبار جديد
          </button>
        </div>
      </section>

      {/* ============ حالة الإرسال إلى Google Sheets (الحقيقة فقط) ============ */}
      <section
        id="send-card"
        className={
          "anim-unfold mb-6 flex flex-wrap items-center gap-3 rounded-[22px] border px-5 py-4 sm:px-6 " +
          (sendStatus === "success"
            ? "border-mint/70 bg-mint/25 text-mintdeep"
            : sendStatus === "failed"
              ? "border-rose/60 bg-rose/15 text-rosedeep"
              : "border-edge bg-lilac/60 text-ink")
        }
      >
        {sendStatus === "success" ? (
          <CheckIcon className="h-5 w-5 shrink-0" />
        ) : sendStatus === "failed" ? (
          <CrossIcon className="h-5 w-5 shrink-0" />
        ) : (
          <SparkMark className="h-5 w-5 shrink-0 text-butter" />
        )}
        <p className="min-w-0 flex-1 text-[14.5px] leading-7">
          {sendStatus === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
          {sendStatus === "success" && (
            <>
              <b>أكّد الخادم استلام النتيجة.</b> (ok)
            </>
          )}
          {sendStatus === "failed" && (
            <>
              <b>تعذّر تأكيد وصول النتيجة.</b> حُفظت محليًّا باسم المحاولة نفسه،
              وستُعاد تلقائيًّا عند فتح الاختبار، ويمكنك إعادتها الآن بالزر
              المجاور.
            </>
          )}
          {sendStatus === "idle" &&
            (sendPending
              ? "النتيجة محفوظة بانتظار إعادة الإرسال تلقائيًّا."
              : "النتيجة محفوظة على هذا الجهاز، وسيُحاوَل إرسالها إلى المعلّم.")}
        </p>
        {(sendStatus === "failed" || sendPending) && (
          <button
            type="button"
            onClick={onResend}
            disabled={sendStatus === "sending"}
            className="rounded-full border border-current/40 bg-white px-4 py-2 text-[13px] font-bold text-ink transition hover:bg-lilac disabled:opacity-50"
          >
            إعادة إرسال النتيجة
          </button>
        )}
        <span
          className="ltr tnum rounded-full border border-edge bg-white px-3 py-1.5 text-[12.5px] font-semibold text-ink2"
          dir="ltr"
          title={attemptId}
        >
          ID: {attemptId.slice(0, 8)}… · {formatDuration(elapsedMs)}
        </span>
      </section>

      {/* ============ تفصيل الأسئلة ============ */}
      <h3 className="no-print mt-9 mb-4 font-display text-[20px] font-extrabold text-ink">
        تفصيل الأسئلة: إجاباتكِ والحلول النموذجية لكل فرع
      </h3>

      <div className="space-y-5">
        {questions.map((q, i) => {
          const r = result.perQuestion[i];
          const full = r.earned >= r.marks;
          const part = r.earned > 0 && !full;
          return (
            <article
              key={q.id}
              className="sheet rounded-[22px] border border-edge bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start gap-3">
                <span
                  className={
                    "ltr tnum flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-[16px] font-bold " +
                    (full
                      ? "bg-mint text-ink"
                      : part
                        ? "bg-butter text-ink"
                        : "bg-rose text-white")
                  }
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-lilac px-2.5 py-1 text-[12px] font-bold text-violetdeep">
                      {kindLabel(q.kind)}
                    </span>
                    <span className="text-[13px] font-bold text-ink2">
                      <span className="ltr tnum">{r.earned}</span> /{" "}
                      <span className="ltr tnum">{r.marks}</span>
                    </span>
                  </div>
                  <p className="mt-1.5 text-[15px] leading-8 text-ink">
                    {q.instruction}
                  </p>
                </div>
              </div>

              {q.sentence && (
                <p className="mt-3 rounded-xl border-2 border-dashed border-rose/60 bg-lilac/60 px-3 py-2.5 text-center font-arabic text-[24px] font-bold text-ink">
                  {q.sentence}
                </p>
              )}

              {/* الفروع الثلاثة */}
              <div className="mt-4 space-y-3">
                {q.branches.map((b, bi) => {
                  const br = r.branches[bi];
                  const tone =
                    br.earned >= br.marks
                      ? "text-mintdeep"
                      : br.earned > 0
                        ? "text-butter"
                        : br.student === "لم يُجب"
                          ? "text-rose/70"
                          : "text-rosedeep";
                  const Icon =
                    br.earned >= br.marks
                      ? CheckIcon
                      : br.earned > 0
                        ? SparkMark
                        : br.student === "لم يُجب"
                          ? DotIcon
                          : CrossIcon;
                  return (
                    <div
                      key={b.key}
                      className="rounded-2xl border border-edge bg-paper/50 p-4"
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violetdeep font-display text-[14px] font-bold text-white">
                          {BRANCH_LETTER[b.key]}
                        </span>
                        <span className={"flex h-4 w-4 " + tone}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="font-arabic text-[20px] font-bold text-ink">
                          {br.label}
                        </span>
                        <span className="ltr tnum ms-auto rounded-full bg-white px-3 py-1 text-[13.5px] font-bold text-violetdeep">
                          {br.earned} / {br.marks}
                        </span>
                      </div>

                      <div className="mt-2 space-y-1 pr-9 text-[14.5px] leading-7 text-ink2">
                        <div>
                          إجابةكِ:{" "}
                          <span className="font-arabic text-[18px] text-ink">
                            {br.student}
                          </span>
                        </div>
                        <div>
                          {b.kind === "irab"
                            ? "الإعراب النموذجي:"
                            : "الإجابة النموذجية:"}{" "}
                          <span className="font-arabic text-[18px] font-bold text-mintdeep">
                            {br.model}
                          </span>
                        </div>
                      </div>

                      {/* علامة مستقلة لكل كلمة في الإعراب */}
                      {br.words && br.words.length > 0 && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-edge bg-white">
                          <div className="bg-lilac px-3.5 py-2 text-[13.5px] font-bold text-ink">
                            علامة مستقلة لكل كلمة
                          </div>
                          {br.words.map((w) => (
                            <div
                              key={w.word}
                              className={
                                "flex flex-wrap items-start gap-2 border-t border-edge px-3.5 py-2.5 text-[14px] "
                              }
                            >
                              <span className="font-arabic text-[19px] font-bold text-ink">
                                {w.word}
                              </span>
                              <span className="min-w-0 flex-1 text-ink2">
                                إجابةكِ:{" "}
                                <b className="font-arabic text-[17.5px] text-ink">
                                  {w.student}
                                </b>
                              </span>
                              <span className="text-ink2">
                                النموذج:{" "}
                                <b className="font-arabic text-[17.5px] text-mintdeep">
                                  {w.model}
                                </b>
                              </span>
                              <span className="ltr tnum rounded-full bg-lilac px-2.5 py-0.5 text-[13px] font-bold text-violetdeep">
                                {w.earned} / {w.marks}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* التوضيح */}
              <div className="mt-4 rounded-2xl bg-lilac px-4 py-3.5">
                <div className="mb-1.5 text-[14px] font-bold text-violetdeep">
                  التوضيح: لماذا هذه هي الإجابة الصحيحة؟
                </div>
                <p className="font-arabic text-[19px] leading-[2] text-ink">
                  {q.explanation}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="no-print mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center gap-2 rounded-full bg-mintdeep px-6 py-3.5 text-[15px] font-bold text-white transition hover:brightness-95"
        >
          <DownloadIcon className="h-4 w-4" />
          تنزيل التقرير (TXT)
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="rounded-full border border-violet bg-lilac px-6 py-3.5 text-[15px] font-bold text-ink transition hover:border-violetdeep"
        >
          اختبار جديد
        </button>
      </div>
    </main>
  );
}
