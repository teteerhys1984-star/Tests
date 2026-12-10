import { useMemo, useState } from "react";
import { QUESTIONS, TOTAL_MARKS } from "../data/questions";
import type { Part } from "../data/types";
import { gradeAll, richToPlain, type PartStatus } from "../lib/grading";
import type { Answers } from "../lib/store";
import { Rich } from "../lib/rich";
import { ContactBar } from "./ContactBar";
import { EXAM_TITLE } from "../config";
import { gradeLabel } from "../lib/submission";

const STATUS_META: Record<PartStatus, { text: string; cls: string; icon: string }> = {
  correct: { text: "إجابة صحيحة", cls: "bg-sage/15 text-sage border-sage/40", icon: "✓" },
  partial: { text: "علامة جزئية", cls: "bg-goldlight text-navy border-gold/50", icon: "◐" },
  wrong: { text: "إجابة خاطئة", cls: "bg-wrong/10 text-wrong border-wrong/40", icon: "✗" },
  blank: { text: "غير مجاب", cls: "bg-cream2 text-ink2 border-line", icon: "—" },
};

function ScoreRing({ score }: { score: number }) {
  const R = 54;
  const C = 2 * Math.PI * R;
  const filled = (score / 100) * C;
  const color = score >= 95 ? "#6e9a82" : score >= 85 ? "#6e9a82" : score >= 75 ? "#c79a45" : score >= 65 ? "#c79a45" : score >= 50 ? "#a65b5b" : "#a65b5b";
  return (
    <div className="relative h-40 w-40">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={R} fill="none" stroke="#e4e0d6" strokeWidth="11" />
        <circle
          cx="64"
          cy="64"
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${C}`}
          className="anim-ring"
          style={{ ["--ring-from" as string]: `${C}` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="num-input font-display text-4xl font-extrabold leading-none text-navy">{score}</p>
          <p className="mt-1 text-xs font-bold text-ink2">من {TOTAL_MARKS}</p>
        </div>
      </div>
    </div>
  );
}

function givenNode(part: Part, answers: Answers) {
  const v = answers[part.id];
  if (part.kind === "mcq") {
    if (!v?.choice) return <span className="text-ink2">— لم يُختر أي خيار</span>;
    const opt = part.options?.find((o) => o.key === v.choice);
    return (
      <span>
        <span dir="ltr" className="num-input font-bold text-navy">{v.choice}</span>
        {opt && (
          <>
            {" — "}
            <Rich text={opt.text} />
          </>
        )}
      </span>
    );
  }
  const filled = (part.fields ?? [])
    .map((f) => ({ f, raw: (v?.fields?.[f.key] ?? "").trim() }))
    .filter((x) => x.raw !== "");
  if (filled.length === 0) return <span className="text-ink2">— تُرك فارغاً</span>;
  return (
    <span className="num-input font-bold text-navy">
      {filled.map(({ f, raw }) => (f.label ? `${f.label}: ${raw}` : raw)).join(" ، ")}
    </span>
  );
}

export function buildTxtReport(studentName: string, answers: Answers): string {
  const s = gradeAll(QUESTIONS, answers);
  const percentage = Math.round(s.total / TOTAL_MARKS * 1000) / 10;
  const lessons = new Map<string, { unit: number; title: string; awarded: number; max: number }>();
  for (const q of QUESTIONS) for (const part of q.parts) {
    const title = `الوحدة ${part.coverage.unit} — الدرس ${part.coverage.lesson}: ${part.coverage.lessonTitle}`;
    const row = lessons.get(title) ?? { unit: part.coverage.unit, title, awarded: 0, max: 0 };
    row.awarded += s.perPart[part.id].earned; row.max += part.marks; lessons.set(title, row);
  }
  const unitTotals = [1, 2].map((unit) => [...lessons.values()].filter((l) => l.unit === unit).reduce((a, x) => ({ awarded: a.awarded + x.awarded, max: a.max + x.max }), { awarded: 0, max: 0 }));
  const lines: string[] = ["=".repeat(68), EXAM_TITLE, "الرياضيات — الصف الخامس الأساسي", "=".repeat(68),
    `اسم الطالب: ${studentName}`, `العلامة النهائية: ${s.total} من ${TOTAL_MARKS} (${percentage}%)`, `التقدير: ${gradeLabel(percentage)}`,
    `الأسئلة: ${QUESTIONS.length} — الفروع: ${QUESTIONS.reduce((a, q) => a + q.parts.length, 0)} — الصحيحة: ${s.counts.correct} — الجزئية: ${s.counts.partial} — الخاطئة: ${s.counts.wrong} — غير المجابة: ${s.counts.blank}`, "",
    `توزيع الوحدات: الوحدة 1 = ${unitTotals[0].awarded}/${unitTotals[0].max}، الوحدة 2 = ${unitTotals[1].awarded}/${unitTotals[1].max}. لا توجد أسئلة أو فروع مشتركة، والمجموع يُحتسب مرة واحدة فقط.`,
    "توزيع العلامات على الدروس:"];
  for (const x of lessons.values()) lines.push(`  ${x.title}: ${x.awarded}/${x.max}`);
  lines.push("", "التصحيح التفصيلي:");
  for (const q of QUESTIONS) {
    const row = s.perQuestion.find((r) => r.q === q.id)!;
    lines.push("-".repeat(68), `السؤال ${q.ordinal} (${q.parts.reduce((a, p) => a + p.marks, 0)} علامات) — ${row.earned}/${row.marks}`);
    if (q.intro) lines.push(`المعطيات: ${richToPlain(q.intro)}`);
    for (const part of q.parts) {
      const r = s.perPart[part.id], given = row.parts.find((p) => p.id === part.id)?.given || "—";
      lines.push(`  الفرع ${part.label} — ${STATUS_META[r.status].text} — ${r.earned}/${part.marks} علامة — الوحدة ${part.coverage.unit}، الدرس ${part.coverage.lesson}`,
        `    المطلوب: ${richToPlain(part.prompt)}`, `    إجابة الطالب: ${given}`, `    الإجابة الصحيحة: ${richToPlain(part.answerText)}`);
      if (r.partialNote) lines.push(`    معيار العلامة الجزئية: ${r.partialNote}`);
      lines.push(`    خطوات الحل بعد التسليم: ${part.solution.map((st, i) => `${i + 1}) ${richToPlain(st)}`).join(" ")}`, `    القاعدة: ${richToPlain(part.rule)}`, `    التحقق: ${richToPlain(part.verify)}`);
    }
  }
  lines.push("=".repeat(68));
  return lines.join("\n");
}

/** تفاصيل التصحيح لسؤال واحد — تُعرض داخل الأكورديون بعد التسليم. */
export function QuestionDetails({
  q,
  summary,
  answers,
}: {
  q: (typeof QUESTIONS)[number];
  summary: ReturnType<typeof gradeAll>;
  answers: Answers;
}) {
  return (
    <div className="space-y-4 border-t border-line bg-cream2/30 p-5">
      {q.parts.map((part) => {
        const r = summary.perPart[part.id];
        const meta = STATUS_META[r.status];
        return (
          <article key={part.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-navy font-display text-xs font-bold text-cream">
                {part.label}
              </span>
              <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.cls}`}>
                {meta.icon} {meta.text}
              </span>
              <span className="ms-auto num-input text-xs font-bold text-ink2">
                {r.earned} / {part.marks}
              </span>
            </div>
            <p className="mt-2.5 text-[15px] font-medium leading-relaxed">
              <Rich text={part.prompt} />
            </p>
            <div className="mt-3 grid gap-2 rounded-lg bg-cream p-3 text-sm leading-relaxed sm:grid-cols-2">
              <p>
                <span className="font-bold text-ink2">إجابتك: </span>
                {givenNode(part, answers)}
              </p>
              <p>
                <span className="font-bold text-ink2">الإجابة الصحيحة: </span>
                <Rich text={part.answerText} className="font-medium text-navy" />
              </p>
            </div>
            {r.partialNote && (
              <p className="mt-2 rounded-lg border border-gold/50 bg-goldlight/60 p-3 text-sm leading-relaxed text-navy">
                <b>العلامة الجزئية:</b> {r.partialNote}
              </p>
            )}
            <div className="mt-3 space-y-2 text-sm leading-relaxed">
              <div>
                <p className="font-bold text-navy">خطوات الحل:</p>
                <ol className="mt-1 list-decimal space-y-1 pr-5 text-ink">
                  {part.solution.map((st, i) => (
                    <li key={i}>
                      <Rich text={st} />
                    </li>
                  ))}
                </ol>
              </div>
              <p className="rounded-lg bg-sage/10 p-2.5 text-ink">
                <b className="text-sage">القاعدة: </b>
                <Rich text={part.rule} />
              </p>
              <p className="text-ink2">
                <b className="text-navy">التحقق: </b>
                <Rich text={part.verify} />
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}

interface ResultsScreenProps {
  studentName: string;
  answers: Answers;
  onRetry: () => void;
  onHome: () => void;
  sendState: "idle" | "sending" | "sent" | "failed";
  onResend: () => void;
}

export function ResultsScreen({ studentName, answers, onRetry, onHome, sendState, onResend }: ResultsScreenProps) {
  const summary = useMemo(() => gradeAll(QUESTIONS, answers), [answers]);
  const pct = Math.round(summary.total / TOTAL_MARKS * 1000) / 10;
  const label = gradeLabel(pct);
  const [openQ, setOpenQ] = useState<number | null>(null);

  const downloadReport = () => {
    const text = buildTxtReport(studentName, answers);
    const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `نتيجة-اختبار-الرياضيات-${studentName.replace(/\s+/g, "-")}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {/* بطاقة النتيجة */}
        <section className="anim-rise rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <ScoreRing score={summary.total} />
            <div className="text-center sm:text-right">
              <p className="text-sm font-bold text-ink2">نتيجة الطالب</p>
              <h1 className="font-display text-2xl font-extrabold text-navy sm:text-3xl">{studentName}</h1>
              <p className="mt-2 text-base leading-relaxed text-ink">
                حصلت على <b className="text-navy">{summary.total}</b> من{" "}
                <b className="text-navy">{TOTAL_MARKS}</b>{" "}
                <span className="num-input font-bold text-gold">({pct}%)</span>
              </p>
              <span className="mt-2 inline-flex rounded-full bg-goldlight px-3 py-1 text-sm font-extrabold text-navy">{label}</span>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <span className="rounded-lg border border-sage/40 bg-sage/15 px-3 py-1.5 text-xs font-bold text-sage">
                  صحيحة: {summary.counts.correct}
                </span>
                <span className="rounded-lg border border-gold/50 bg-goldlight px-3 py-1.5 text-xs font-bold text-navy">
                  علامة جزئية: {summary.counts.partial}
                </span>
                <span className="rounded-lg border border-wrong/40 bg-wrong/10 px-3 py-1.5 text-xs font-bold text-wrong">
                  خاطئة: {summary.counts.wrong}
                </span>
                <span className="rounded-lg border border-line bg-cream2 px-3 py-1.5 text-xs font-bold text-ink2">
                  غير مجابة: {summary.counts.blank}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:ms-auto">
              <button
                onClick={downloadReport}
                className="rounded-xl bg-navy px-5 py-2.5 font-display text-sm font-bold text-cream transition-all hover:-translate-y-px hover:bg-navy2"
              >
                تنزيل التقرير (TXT)
              </button>
              <button
                onClick={onRetry}
                className="rounded-xl border border-gold bg-goldlight px-5 py-2.5 font-display text-sm font-bold text-navy transition-colors hover:bg-gold"
              >
                محاولة جديدة
              </button>
              <button
                onClick={onHome}
                className="rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-bold text-ink2 transition-colors hover:border-navy2 hover:text-navy"
              >
                العودة إلى البداية
              </button>
            </div>
          </div>
        </section>
        <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card p-4 text-sm">
          <p aria-live="polite" className={sendState === "sent" ? "font-bold text-sage" : sendState === "failed" ? "font-bold text-wrong" : "text-ink2"}>
            {sendState === "sending" ? "جارٍ إرسال النتيجة…" : sendState === "sent" ? "أكد الخادم استلام النتيجة." : sendState === "failed" ? "تعذّر تأكيد الإرسال؛ حُفظت المحاولة لإعادة الإرسال." : "يمكن إعادة إرسال النتيجة عند الحاجة."}
          </p>
          <button disabled={sendState === "sending"} onClick={onResend} className="rounded-lg border border-gold bg-goldlight px-4 py-2 font-bold text-navy disabled:opacity-50">إعادة إرسال النتيجة</button>
        </section>

        {/* تفاصيل الأسئلة */}
        <section className="mt-6 space-y-3">
          <h2 className="font-display text-xl font-extrabold text-navy">التصحيح التفصيلي والحلول</h2>
          {QUESTIONS.map((q, qi) => {
            const row = summary.perQuestion[qi];
            const open = openQ === q.id;
            const full = row.earned === row.marks;
            return (
              <div key={q.id} className="anim-rise overflow-hidden rounded-2xl border border-line bg-card" style={{ animationDelay: `${qi * 40}ms` }}>
                <button
                  onClick={() => setOpenQ(open ? null : q.id)}
                  className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-right transition-colors hover:bg-cream"
                  aria-expanded={open}
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy font-display text-sm font-bold text-cream num-input">
                    {q.id}
                  </span>
                  <span className="font-display text-base font-bold text-navy sm:text-lg">السؤال {q.ordinal}</span>
                  <span className="ms-auto num-input text-sm font-bold text-ink2">
                    {row.earned} / {row.marks}
                  </span>
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${full ? "bg-sage" : row.earned > 0 ? "bg-gold" : "bg-wrong"}`}
                  />
                  <svg viewBox="0 0 24 24" className={`h-4 w-4 text-ink2 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {open && <QuestionDetails q={q} summary={summary} answers={answers} />}
              </div>
            );
          })}
        </section>
      </main>
      <ContactBar />
    </div>
  );
}
