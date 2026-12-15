import { QUESTIONS, EXAM_TITLE } from "../data/exam";
import {
  buildReport,
  gradeLabel,
  reportFileName,
  type ExamReport,
  type QuestionResult,
} from "../lib/grading";
import { ContactBar, SpeakerIcon } from "./ContactBar";
import { MathBlock, MathInline, Rich } from "./Math";
import bandImg from "../assets/stamp-band.jpg";

const STATUS: Record<
  QuestionResult["status"],
  { label: string; cls: string }
> = {
  correct: { label: "إجابة صحيحة", cls: "bg-green-wash text-green" },
  partial: { label: "إجابة جزئية", cls: "bg-[#f7efdc] text-[#8a6a1a]" },
  wrong: { label: "إجابة خاطئة", cls: "bg-red-wash text-red" },
  unanswered: { label: "لم تُجب", cls: "bg-paper text-ink-soft" },
};

function Stat({
  n,
  label,
  cls,
}: {
  n: number;
  label: string;
  cls: string;
}) {
  return (
    <div className={`rounded-xl px-3 py-2 text-center ${cls}`}>
      <div className="font-display text-2xl leading-none font-bold">{n}</div>
      <div className="mt-1 text-[12.5px] font-medium">{label}</div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[15px]">
      <span className="shrink-0 text-[13px] font-bold text-ink-soft">
        {label}
      </span>
      <span className="min-w-0">{children}</span>
    </div>
  );
}

function QuestionCard({ r }: { r: QuestionResult }) {
  const q = QUESTIONS.find((x) => x.no === r.no)!;
  const st = STATUS[r.status];
  const answered = r.status !== "unanswered";

  return (
    <article className="sheet sheet-margin">
      <span className="q-number" aria-hidden="true">
        {r.no}
      </span>
      <div className="sheet-body px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <span className={`rounded-full px-3 py-1 text-[12.5px] font-bold ${st.cls}`}>
            {st.label}
          </span>
          <span className="font-display text-lg font-bold text-blue-dark">
            {r.awarded} <span className="text-sm font-normal text-ink-soft">من {r.max}</span>
          </span>
        </div>

        {q.kind === "problem" && (
          <p className="mb-1 font-display text-lg font-bold text-blue">
            {q.label}
          </p>
        )}

        <div className="text-[16px] leading-[2] text-ink">
          {q.kind === "problem" ? (
            q.stem && (
              <p className="mb-2">
                <Rich text={q.stem} />
              </p>
            )
          ) : (
            <p>
              <Rich text={q.prompt} />
              {q.kind === "fill" && q.block && (
                <span className="mt-2 block rounded-lg bg-paper/70 px-3">
                  <MathBlock tex={q.block} />
                </span>
              )}
            </p>
          )}
        </div>

        {q.kind === "mcq" && (
          <div className="mt-3 space-y-2">
            <Row label="إجابة الطالب:">
              {answered ? (
                <span className="inline-flex items-center gap-2">
                  <b className="font-display text-lg text-blue">
                    {r.studentLabel.slice(0, 1)}
                  </b>
                  <MathInline
                    tex={
                      q.options.find(
                        (o) => o.letter === r.studentLabel.slice(0, 1),
                      )!.tex
                    }
                  />
                </span>
              ) : (
                <span className="text-ink-soft">لم تُجب</span>
              )}
            </Row>
            <Row label="الإجابة الصحيحة:">
              <span className="inline-flex items-center gap-2">
                <b className="font-display text-lg text-green">{q.answer}</b>
                <MathInline
                  tex={q.options.find((o) => o.letter === q.answer)!.tex}
                />
              </span>
            </Row>
          </div>
        )}

        {q.kind === "fill" && r.blanks && (
          <div className="mt-3 space-y-2">
            {r.blanks.map((b, i) => (
              <div
                key={i}
                className="rounded-lg border border-hair bg-white/70 px-3 py-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-bold text-ink-soft">
                    الفراغ {i + 1}
                  </span>
                  <span
                    className={`text-[13px] font-bold ${b.correct ? "text-green" : "text-red"}`}
                  >
                    {b.awarded} من {b.max}
                  </span>
                </div>
                <div className="mt-1 space-y-1 text-[15px]">
                  <Row label="إجابة الطالب:">
                    <span dir="ltr" className="inline-block font-medium">
                      {b.answered ? b.student : "—"}
                    </span>
                  </Row>
                  <Row label="الإجابة الصحيحة:">
                    <MathInline tex={b.answerTex} />
                  </Row>
                </div>
              </div>
            ))}
          </div>
        )}

        {q.kind === "problem" && r.parts && (
          <div className="mt-3 space-y-3">
            {r.parts.map((p, i) => (
              <div
                key={i}
                className="rounded-xl border border-hair bg-white/70 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[15.5px] leading-[1.95]">
                    <span className="ml-1 font-bold text-blue">
                      {r.parts!.length > 1 ? `الفرع ${i + 1}:` : "المسألة:"}
                    </span>{" "}
                    <Rich text={p.prompt} />
                  </p>
                  <span className="shrink-0 rounded-md bg-paper px-2 py-0.5 text-[12px] font-bold text-ink-soft">
                    {p.awarded} / {p.max}
                  </span>
                </div>

                <ul className="mt-2 space-y-1.5 border-t border-dashed border-hair pt-2">
                  {p.steps.map((s, k) => (
                    <li key={k} className="flex items-start gap-2 text-[14.5px]">
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          s.matched ? "bg-green-wash text-green" : "bg-red-wash text-red"
                        }`}
                        aria-hidden="true"
                      >
                        {s.matched ? "✓" : "✕"}
                      </span>
                      <span className="min-w-0 flex-1 leading-[1.9]">
                        <Rich text={s.text} />
                        <span className="mr-2 text-[13px] font-bold text-ink-soft">
                          {s.awarded} من {s.max}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-2 space-y-1 border-t border-hair pt-2 text-[15px]">
                  <Row label="الإجابة النهائية للطالب:">
                    <span dir="ltr" className="inline-block font-medium">
                      {p.answered ? p.studentFinal : "—"}
                    </span>
                    <span
                      className={`mr-2 text-[13px] font-bold ${p.finalCorrect ? "text-green" : "text-red"}`}
                    >
                      {p.finalAwarded} من {p.finalMax}
                    </span>
                  </Row>
                  <Row label="الإجابة الصحيحة:">
                    <MathInline tex={p.answerTex} />
                  </Row>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 rounded-xl bg-blue-wash/70 px-3.5 py-3">
          <h3 className="font-display text-[17px] font-bold text-blue-dark">
            خطوات الحل النموذجية
          </h3>
          <ol className="mt-1.5 space-y-1.5 text-[15px] leading-[1.95] text-ink">
            {r.solution.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-blue">{i + 1}.</span>
                <span className="min-w-0 flex-1">
                  <Rich text={s} />
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </article>
  );
}

export function Results({
  report,
  onRestart,
  onToggleMute,
  muted,
  sendStatus,
  onResend,
}: {
  report: ExamReport;
  onRestart: () => void;
  onToggleMute: () => void;
  muted: boolean;
  sendStatus: "idle" | "sending" | "success" | "failed";
  onResend: () => void;
}) {
  const download = () => {
    const txt = buildReport(report);
    const blob = new Blob(["\uFEFF" + txt], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = reportFileName(report.name);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="min-h-screen pb-28">
      <div
        className="relative h-28 overflow-hidden sm:h-40"
        style={{
          background: "linear-gradient(135deg, #e7eef4 0%, #f7f4ec 60%, #f6e7e4 100%)",
        }}
      >
        <img
          src={bandImg}
          alt=""
          className="h-full w-full object-cover"
          style={{ objectPosition: "50% 60%" }}
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(247,244,236,0.35), rgba(247,244,236,0.97))",
          }}
        />
      </div>

      <main className="mx-auto -mt-16 max-w-4xl px-4 relative">
        <section className="sheet p-5 sm:p-7">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold tracking-wide text-red">
                {EXAM_TITLE}
              </p>
              <h1 className="mt-1 font-display text-3xl leading-tight font-bold text-blue-dark sm:text-4xl">
                {report.name || "—"}
              </h1>
              <div className="mt-3 h-px w-20 bg-red/60" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Stat n={report.correct} label="صحيحة" cls="bg-green-wash text-green" />
                <Stat
                  n={report.partial}
                  label="جزئية"
                  cls="bg-[#f7efdc] text-[#8a6a1a]"
                />
                <Stat n={report.wrong} label="خاطئة" cls="bg-red-wash text-red" />
                <Stat
                  n={report.unanswered}
                  label="غير مُجابة"
                  cls="bg-paper text-ink-soft"
                />
              </div>
              <p className="mt-3 text-[15px] text-ink-soft">
                عدد الأسئلة الصحيحة والخاطئة وغير المُجابة أعلاه من أصل{" "}
                {report.results.length} سؤالاً، والأسئلة الجزئية هي التي حصلت
                على علامات خطوات دون النتيجة النهائية أو العكس.
              </p>
            </div>

            <div className="relative shrink-0">
              <svg
                viewBox="0 0 200 200"
                className="h-40 w-40 animate-stamp text-red sm:h-44 sm:w-44"
                aria-hidden="true"
              >
                <circle
                  cx="100"
                  cy="100"
                  r="86"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  opacity="0.85"
                />
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="4 7"
                  opacity="0.7"
                />
              </svg>
              <div className="absolute inset-0 flex -rotate-[8deg] flex-col items-center justify-center text-red">
                <div className="font-display text-[3.4rem] leading-none font-bold">
                  {report.total}
                </div>
                <div className="text-[15px] font-bold">من {report.max}</div>
                <div className="mt-1 rounded-full border border-red/60 px-2.5 py-0.5 text-[13px] font-bold">
                  {report.percent}%
                </div>
                <div className="mt-1 text-[12px] font-bold">{gradeLabel(report.percent)}</div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-hair pt-4 no-print">
            <button className="btn btn-primary" onClick={download}>
              تنزيل تقرير كامل (TXT)
            </button>
            <button className="btn btn-ghost" onClick={() => window.print()}>
              طباعة التقرير
            </button>
            <button className="btn btn-ghost" onClick={onResend} disabled={sendStatus === "sending"}>
              {sendStatus === "sending" ? "جارٍ الإرسال…" : "إعادة إرسال النتيجة"}
            </button>
            <button
              className="btn btn-ghost"
              onClick={onToggleMute}
              aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            >
              <SpeakerIcon muted={muted} />
              {muted ? "تشغيل الصوت" : "كتم الصوت"}
            </button>
            <span className="w-full text-sm text-ink-soft" role="status">
              {sendStatus === "sending" ? "جارٍ إرسال النتيجة إلى Google Sheets…" : sendStatus === "success" ? "أكد الخادم استلام النتيجة." : sendStatus === "failed" ? "تعذّر تأكيد الإرسال؛ حُفظت المحاولة لإعادة الإرسال." : "لم يتم التحقق من حالة الإرسال بعد."} نجاح الإرسال لا يُعرض إلا بعد تأكيد الخادم.
            </span>
            <button className="btn btn-ghost mr-auto" onClick={onRestart}>
              اختبار جديد
            </button>
          </div>
        </section>

        <h2 className="mt-8 mb-3 font-display text-2xl font-bold text-blue-dark">
          تفصيل الأسئلة والتصحيح
        </h2>
        <div className="space-y-4">
          {report.results.map((r) => (
            <QuestionCard key={r.no} r={r} />
          ))}
        </div>
      </main>

      <ContactBar />
    </div>
  );
}
