import { useEffect, useState } from "react";
import { ALL_ITEMS } from "../data/exam";
import { isAnswered, type Answers } from "../lib/grade";
import { countUnanswered, questionReadiness, type UnansweredPart } from "../lib/review";
import { ClockIcon } from "./icons";

interface Props {
  name: string;
  answers: Answers;
  startTs: number;
  onBack: () => void;
  onConfirm: () => void;
}

function clock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
}

/**
 * شاشة المراجعة قبل التسليم: تُظهر جاهزية التسليم وقائمة الأسئلة/الأجزاء غير
 * المجابة (دون أي إجابات أو تصحيحات)، ولا يُفعَّل تأكيد التسليم إلا بالإكمال.
 */
export function ReviewScreen({ name, answers, startTs, onBack, onConfirm }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const readiness = questionReadiness(answers);
  const unanswered: UnansweredPart[] = readiness.flatMap((r) => r.unanswered);
  const completeQuestions = readiness.filter((r) => r.complete).length;
  const answeredCount = ALL_ITEMS.filter((i) => isAnswered(i, answers)).length;
  const ready = unanswered.length === 0;

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-bench">
      <header className="sticky top-0 z-30 border-b border-line bg-panel/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 sm:px-5">
          <div className="min-w-0">
            <span className="micro text-mint">FINAL REVIEW</span>
            <h1 className="truncate text-[16px] font-semibold text-ink">
              المراجعة النهائية قبل التسليم
            </h1>
          </div>
          <div className="ms-auto flex items-center gap-2">
            <span className="hidden text-[13px] text-muted sm:inline">{name}</span>
            <div
              role="timer"
              aria-live="off"
              aria-label="الزمن المنقضي"
              className="flex h-11 items-center gap-2 rounded-lg border border-brass/40 bg-brass/10 px-3"
            >
              <ClockIcon className="h-4 w-4 text-brass/90" />
              <span dir="ltr" className="font-mono text-[17px] font-medium tabular text-brass">
                {clock(now - startTs)}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-3 py-6 sm:px-5">
        {/* بطاقة الجاهزية */}
        <section className="paper plate-in overflow-hidden rounded-xl border border-black/10 shadow-[0_30px_60px_-32px_rgba(0,0,0,.95)]">
          <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <span className="micro text-papermuted">READINESS · جاهزية التسليم</span>
              <p className="mt-2 text-[clamp(1.3rem,5vw,1.8rem)] font-light leading-tight text-paperink">
                راجع إجاباتك، ثم سلّم بثقة.
              </p>
              <dl className="mt-4 grid gap-x-8 gap-y-2 text-[13.5px] sm:grid-cols-2">
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">البنود المُجابة</dt>
                  <dd className="font-mono tabular text-paperink">
                    {answeredCount} / {ALL_ITEMS.length}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-paperink/10 pb-2">
                  <dt className="text-papermuted">الأسئلة المكتملة</dt>
                  <dd className="font-mono tabular text-paperink">
                    {completeQuestions} / {readiness.length}
                  </dd>
                </div>
              </dl>
              <p className="mt-4 text-[13px] leading-7 text-papermuted">
                لا تُعرض هنا أي إجابات صحيحة ولا أي تصحيح — يمكنك العودة إلى أي سؤال
                وتعديل إجابته.
              </p>
            </div>

            <div
              className={`flex flex-col items-center justify-center gap-1 rounded-xl border-2 p-6 lg:min-w-[220px] ${
                ready
                  ? "border-[#1f7a5a]/40 bg-[#1f7a5a]/10"
                  : "border-[#b4462f]/40 bg-[#b4462f]/10"
              }`}
              role="status"
            >
              <span
                dir="ltr"
                className={`font-mono text-[clamp(2.6rem,12vw,4rem)] font-light leading-none tabular ${
                  ready ? "text-[#1f7a5a]" : "text-[#b4462f]"
                }`}
              >
                {unanswered.length}
              </span>
              <span className="text-[13.5px] font-semibold text-paperink">
                {ready ? "جميع البنود مُجابة — التسليم جاهز" : "بنود لم تُجب عنها بعد"}
              </span>
            </div>
          </div>

          {/* شريط الأسئلة */}
          <div className="grid grid-cols-10 gap-1 border-t border-paperink/15 bg-paper2/70 px-5 py-3 sm:px-7">
            {readiness.map((r) => (
              <span
                key={r.questionId}
                className={`grid h-8 place-items-center rounded font-mono text-[12px] tabular ${
                  r.complete
                    ? "bg-[#1f7a5a] text-white"
                    : "border border-paperink/30 bg-white/60 text-papermuted"
                }`}
                title={`السؤال ${r.questionId} — ${r.tag}`}
              >
                {r.questionId}
              </span>
            ))}
          </div>
        </section>

        {/* قائمة غير المُجاب */}
        {!ready && (
          <section
            className="overflow-hidden rounded-xl border border-[#e7b45a]/30 bg-panel"
            aria-label="البنود غير المجابة"
          >
            <div className="border-b border-line px-4 py-3 sm:px-6">
              <h2 className="text-[15px] font-semibold text-brass">
                بنود تحتاج إجابة ({unanswered.length})
              </h2>
            </div>
            <ul className="max-h-72 space-y-1.5 overflow-y-auto px-4 py-3 sm:px-6">
              {unanswered.map((p) => (
                <li
                  key={p.itemId}
                  className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-raise/60 px-3 py-2 text-[13px] leading-6 text-muted"
                >
                  <span className="font-mono text-[12px] tabular text-brass">
                    Q{String(p.questionId).padStart(2, "0")}
                  </span>
                  <span className="font-semibold text-ink">
                    السؤال {p.questionId} ({p.questionTag}) — الفرع {p.letter}
                  </span>
                  <span className="w-full text-[12.5px] text-muted sm:w-auto">
                    {p.title}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="flex flex-wrap items-center gap-3 pb-4">
          <button
            type="button"
            onClick={onBack}
            className="h-13 flex-1 min-w-[180px] rounded-lg border border-line bg-raise px-6 text-[15px] font-semibold text-ink transition-colors hover:border-mint/50"
          >
            → العودة إلى الأسئلة
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!ready}
            aria-disabled={!ready}
            title={ready ? "تأكيد التسليم النهائي" : "أكمل جميع البنود لتفعيل التسليم"}
            className={`h-13 flex-1 min-w-[180px] rounded-lg px-6 text-[15px] font-bold transition-all ${
              ready
                ? "bg-mint text-bench active:scale-[.99]"
                : "cursor-not-allowed bg-raise text-muted"
            }`}
          >
            تأكيد التسليم النهائي
          </button>
        </div>

        <p className="pb-2 text-center text-[12.5px] leading-6 text-muted">
          التسليم فوري بعد التأكيد، ولا يمكن التعديل بعده.
          {countUnanswered(answers) > 0 && "أكمل البنود الناقصة لتفعيل زر التسليم."}
        </p>
      </main>
    </div>
  );
}
