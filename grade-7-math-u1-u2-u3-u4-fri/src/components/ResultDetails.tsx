import type { AnswerMap, ExamResult, Part, PartResult } from "../types";
import { MathText, M } from "./MathText";
import { Figure } from "./figures";
import { Icons } from "./Icons";
import { normalizeDigits, parseNumeric } from "../lib/math";
import { QUESTION_ORDER, getOrderedQuestions } from "../data/questions";
import type { SendStatus } from "../lib/submit";

function rawToTex(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const fraction = value.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (fraction) return `\\frac{${fraction[1]}}{${fraction[2]}}`;
  if (/^[a-zA-Z]\s*=\s*[+-]?\d/.test(value)) {
    const cleaned = value.replace(/\s+/g, "");
    if (/^[a-zA-Z]=[+-]?\d+(?:\.\d+)?$/.test(cleaned)) return cleaned;
  }
  if (parseNumeric(value) !== null && /^[+-]?\d*(?:\.\d+)?$/.test(value.replace(/[\s,،]/g, ""))) {
    return value.replace(/,/g, "");
  }
  return null;
}

function coordToTex(raw: string): string | null {
  const cleaned = normalizeDigits(raw.trim()).replace(/[−–—]/g, "-").replace(/٫/g, ".").replace(/\s+/g, "");
  if (!cleaned || parseNumeric(cleaned) === null) return null;
  const frac = cleaned.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (frac) return `\\frac{${frac[1]}}{${frac[2]}}`;
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(cleaned) ? cleaned : null;
}

/** عرض إجابة الطالبة فقط؛ يُستعمل في النتائج وفي مراجعة ما قبل التسليم دون كشف المفتاح. */
export function StudentAnswer({ part, answer }: { part: Part; answer: AnswerMap[string] | undefined }) {
  if (!answer) return <span className="text-[#777286]">لم تتم الإجابة</span>;
  if (part.kind === "mcq") {
    if (answer.kind !== "mcq" || answer.value === null) return <span className="text-[#777286]">لم تتم الإجابة</span>;
    return <MathText text={part.options[answer.value] ?? ""} />;
  }
  if (part.kind === "numeric") {
    if (answer.kind !== "numeric" || !answer.value.trim()) return <span className="text-[#777286]">لم تتم الإجابة</span>;
    const tex = rawToTex(normalizeDigits(answer.value.trim()).replace(/٫/g, "."));
    return tex ? <M tex={tex} /> : <span dir="ltr" className="text-[#302D40]">{answer.value}</span>;
  }
  if (part.kind === "point") {
    if (answer.kind !== "point" || (!answer.x.trim() && !answer.y.trim())) return <span className="text-[#777286]">لم تتم الإجابة</span>;
    const xt = coordToTex(answer.x);
    const yt = coordToTex(answer.y);
    if ((answer.x.trim() && !xt) || (answer.y.trim() && !yt)) {
      return <span dir="ltr" className="text-[#302D40]">({answer.x || "?"}, {answer.y || "?"})</span>;
    }
    return <M tex={`\\left(${xt ?? "?"},\\ ${yt ?? "?"}\\right)`} />;
  }
  if (answer.kind !== "order" || answer.value.length === 0) return <span className="text-[#777286]">لم تتم الإجابة</span>;
  const byId = Object.fromEntries(part.items.map((i) => [i.id, i]));
  return (
    <span dir="ltr" className="inline-flex flex-wrap items-center gap-1">
      {answer.value.map((id, i) => (
        <span key={`${id}-${i}`} className="inline-flex items-center gap-1">
          <M tex={byId[id]?.tex ?? id} />
          {i < answer.value.length - 1 && <span className="text-[#B6A8D8]">{part.direction === "desc" ? ">" : "<"}</span>}
        </span>
      ))}
    </span>
  );
}

function StatusBadge({ status }: { status: PartResult["status"] }) {
  const map = {
    correct: { text: "صحيحة", cls: "bg-[#EAF5F3] text-[#28756D]" },
    partial: { text: "جزئية", cls: "bg-[#FBF4E5] text-[#94712B]" },
    wrong: { text: "خاطئة", cls: "bg-[#FCECEF] text-[#B0566C]" },
    unanswered: { text: "غير مجابة", cls: "bg-[#F0EEF3] text-[#777286]" },
  } as const;
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${map[status].cls}`}>{map[status].text}</span>;
}

export function ResultDetails({
  result,
  answers,
  order = QUESTION_ORDER,
  showFigures = true,
  compact = false,
}: {
  result: ExamResult;
  answers: AnswerMap;
  order?: string[];
  showFigures?: boolean;
  compact?: boolean;
}) {
  const questions = getOrderedQuestions(order);
  return (
    <div className="space-y-6">
      {questions.map((q, qi) => {
        const qr = result.questions.find((r) => r.questionId === q.id);
        return (
          <section key={q.id} className="overflow-hidden rounded-3xl border border-[#E5E0EE] bg-white shadow-sm">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0EE] bg-[#F8F7FC] px-5 py-4">
              <h3 className="font-bold text-[#302D40]">السؤال <M tex={String(qi + 1)} /></h3>
              <span className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-[#7664A8]">
                <M tex={String(qr?.earned ?? 0)} /> / <M tex={String(qr?.max ?? 0)} />
              </span>
            </header>
            <div className="space-y-5 p-5">
              {q.intro && <p className="text-sm leading-7 text-[#302D40]"><MathText text={q.intro} /></p>}
              {showFigures && q.figure && <Figure id={q.figure} />}
              {q.parts.map((part, pi) => {
                const pr = qr?.parts.find((r) => r.partId === part.id);
                return (
                  <article key={part.id} className="rounded-2xl border border-[#E5E0EE] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#7664A8]">الفرع <M tex={`${qi + 1}.${pi + 1}`} /></span>
                      <div className="flex items-center gap-2">
                        {pr && <StatusBadge status={pr.status} />}
                        <span className="text-xs text-[#777286]"><M tex={String(pr?.earned ?? 0)} /> / <M tex={String(part.marks)} /></span>
                      </div>
                    </div>
                    <p className="text-sm leading-8 text-[#302D40]"><MathText text={part.prompt} /></p>
                    {showFigures && part.figure && part.figure !== q.figure && <Figure id={part.figure} className="mt-3" />}
                    <div className={`mt-4 grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
                      <div className="rounded-xl bg-[#F8F7FC] p-3">
                        <p className="mb-1 text-xs font-semibold text-[#777286]">إجابة الطالبة</p>
                        <div className="text-sm leading-7"><StudentAnswer part={part} answer={answers[part.id]} /></div>
                      </div>
                      <div className="rounded-xl bg-[#EAF5F3] p-3">
                        <p className="mb-1 text-xs font-semibold text-[#28756D]">الإجابة الصحيحة</p>
                        <div className="text-sm leading-7"><MathText text={part.answerTex} /></div>
                      </div>
                    </div>
                    {pr?.partialReason && (
                      <p className="mt-3 rounded-xl bg-[#FBF4E5] p-3 text-xs leading-6 text-[#94712B]">
                        علامة جزئية: <MathText text={pr.partialReason} />
                      </p>
                    )}
                    <div className="mt-4 rounded-xl border border-[#E5E0EE] p-4">
                      <p className="mb-2 text-sm font-bold text-[#302D40]">خطوات الحل</p>
                      <ol className="space-y-2">
                        {part.steps.map((step, si) => (
                          <li key={si} className="flex gap-2 text-sm leading-7 text-[#5D5770]">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F0ECF8] text-[11px] font-bold text-[#7664A8]">
                              <M tex={String(si + 1)} />
                            </span>
                            <span><MathText text={step} /></span>
                          </li>
                        ))}
                      </ol>
                      <p className="mt-3 border-t border-[#E5E0EE] pt-3 text-sm leading-7 text-[#5D5770]">
                        <span className="font-semibold text-[#7664A8]">القاعدة: </span>
                        <MathText text={part.explanation} />
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  if (status === "idle") return null;
  const map = {
    sending: {
      text: "جارٍ إرسال النتيجة إلى المعلم بانتظار تأكيد الخادم…",
      cls: "border-[#D8B66F]/40 bg-[#FBF7EE] text-[#7A5F25]",
    },
    success: {
      text: "أكّد الخادم استلام النتيجة (Google Sheets).",
      cls: "border-[#8FC8C1] bg-[#EAF5F3] text-[#28756D]",
    },
    failed: {
      text: "لم يصل تأكيد استلام النتيجة بعد؛ حُفظت محليًا لإعادة الإرسال تلقائيًا، ويمكنك تنزيل تقرير TXT أو إعادة المحاولة بالمعرّف نفسه.",
      cls: "border-[#E5B4C9] bg-[#FCECEF] text-[#B0566C]",
    },
  }[status];
  return (
    <div
      role="status"
      aria-live="polite"
      data-send-status={status}
      className={`no-print mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 text-xs leading-6 ${map.cls}`}
    >
      <span>{map.text}</span>
      {status === "failed" && (
        <button
          type="button"
          onClick={onResend}
          className="shrink-0 rounded-xl border border-current bg-white px-3.5 py-1.5 font-semibold transition hover:opacity-80"
        >
          إعادة إرسال النتيجة
        </button>
      )}
    </div>
  );
}

export function ResultSummary({
  name,
  result,
  onDownload,
  onPrint,
  onHome,
  sendStatus = "idle",
  onResend,
}: {
  name: string;
  result: ExamResult;
  onDownload: () => void;
  onPrint: () => void;
  onHome: () => void;
  sendStatus?: SendStatus;
  onResend?: () => void;
}) {
  const circumference = 2 * Math.PI * 48;
  const offset = circumference * (1 - result.percentage / 100);
  return (
    <section className="rounded-3xl border border-[#E5E0EE] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
        <div className="flex items-center gap-5">
          <div className="relative h-28 w-28 shrink-0" dir="ltr">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle cx="60" cy="60" r="48" fill="none" stroke="#F0ECF8" strokeWidth="10" />
              <circle
                cx="60" cy="60" r="48" fill="none" stroke="#7664A8" strokeWidth="10"
                strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-xl font-bold text-[#7664A8]">
              <M tex={`${result.percentage}\\%`} />
            </div>
          </div>
          <div>
            <p className="text-sm text-[#777286]">نتيجة الطالبة</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#302D40]">{name}</h2>
            <p className="mt-2 text-lg font-bold text-[#7664A8]">
              <M tex={`${result.total} / ${result.maxTotal}`} />
            </p>
          </div>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4 md:w-auto">
          {[
            { label: "صحيحة", value: result.correctCount, cls: "bg-[#EAF5F3] text-[#28756D]" },
            { label: "جزئية", value: result.partialCount, cls: "bg-[#FBF4E5] text-[#94712B]" },
            { label: "خاطئة", value: result.wrongCount, cls: "bg-[#FCECEF] text-[#B0566C]" },
            { label: "غير مجابة", value: result.unansweredCount, cls: "bg-[#F0EEF3] text-[#777286]" },
          ].map((item) => (
            <div key={item.label} className={`rounded-2xl px-4 py-3 text-center ${item.cls}`}>
              <div className="text-xl font-bold"><M tex={String(item.value)} /></div>
              <div className="text-xs">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
      {onResend && <SendBanner status={sendStatus} onResend={onResend} />}
      <div className="no-print mt-6 flex flex-wrap gap-2 border-t border-[#E5E0EE] pt-5">
        <button type="button" onClick={onDownload} className="inline-flex items-center gap-2 rounded-xl bg-[#7664A8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#675595]">
          <Icons.download size={16} /> تنزيل تقرير TXT
        </button>
        <button type="button" onClick={onPrint} className="inline-flex items-center gap-2 rounded-xl border border-[#E5E0EE] px-4 py-2.5 text-sm text-[#777286] hover:border-[#B6A8D8]">
          <Icons.print size={16} /> طباعة النتيجة
        </button>
        <button type="button" onClick={onHome} className="inline-flex items-center gap-2 rounded-xl border border-[#E5E0EE] px-4 py-2.5 text-sm text-[#777286] hover:border-[#B6A8D8]">
          <Icons.undo size={16} /> العودة إلى البداية
        </button>
      </div>
    </section>
  );
}