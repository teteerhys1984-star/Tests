import type { ExamResult, ItemResult, QuestionResult } from "../data/exam";
import { fmt, gradeLabel } from "../lib/report";
import { lessonTotals } from "../data/lessons";
import { IconCheck, IconX } from "./icons";

const STATUS = {
  correct: { text: "Correct", cls: "bg-teal/40 text-ink", dot: "bg-teal" },
  partial: { text: "Partly correct", cls: "bg-yellow/50 text-ink", dot: "bg-yellow" },
  wrong: { text: "Wrong", cls: "bg-pink/50 text-ink", dot: "bg-pink" },
  blank: { text: "Not answered", cls: "bg-bg2 text-muted", dot: "bg-lilac" },
} as const;

function shown(kind: string, r: string): string {
  if (!r || !r.trim()) return "—";
  return kind === "multi" ? r.split("|").filter(Boolean).join(", ") : r.trim();
}

function Ring({ percent }: { percent: number }) {
  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <svg width="132" height="132" viewBox="0 0 132 132" role="img" aria-label={`${percent} percent`}>
      <circle cx="66" cy="66" r={R} fill="none" stroke="#F4ECF8" strokeWidth="12" />
      <circle
        cx="66"
        cy="66"
        r={R}
        fill="none"
        stroke="#9274B8"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={C - (C * percent) / 100}
        transform="rotate(-90 66 66)"
      />
      <text x="66" y="64" textAnchor="middle" fontSize="28" fontWeight="800" fill="#393248">
        {percent}%
      </text>
      <text x="66" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill="#81798E">
        score
      </text>
    </svg>
  );
}

function Stat({ label, ar, value, dot }: { label: string; ar: string; value: number; dot: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-3 text-center">
      <div className="flex items-center justify-center gap-2">
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        <span className="text-2xl font-extrabold tabular-nums">{value}</span>
      </div>
      <p className="en text-sm font-bold">{label}</p>
      <p dir="rtl" className="ar text-center text-xs text-muted">{ar}</p>
    </div>
  );
}

function ItemRow({ ir, qr }: { ir: ItemResult; qr: QuestionResult }) {
  const it = ir.item;
  const st = STATUS[ir.status];
  const isVocab = qr.q.id === "q-vocab";
  const isDlg = !!qr.q.dialogue;
  return (
    <li className="rounded-2xl border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="en text-[0.98rem] font-bold leading-snug">
            <span className="mr-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-bg2 px-1.5 text-xs font-extrabold text-primary-dark">{it.label}</span>
            {isVocab ? (
              <span dir="rtl" lang="ar" className="ar inline-block align-middle">{it.prompt}</span>
            ) : isDlg ? (
              <span className="text-muted">Gap {it.label}</span>
            ) : (
              it.prompt
            )}
          </p>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${st.cls}`}>
          {ir.status === "correct" ? <IconCheck size={14} /> : ir.status === "wrong" ? <IconX size={14} /> : null}
          {st.text} · {fmt(ir.earned)}/{it.marks}
        </span>
      </div>
      <dl className="en mt-3 grid gap-2 text-[0.95rem] sm:grid-cols-2">
        <div className="rounded-xl bg-bg px-3 py-2">
          <dt className="text-xs font-bold uppercase tracking-wide text-muted">Your answer</dt>
          <dd className="font-semibold break-words">{shown(it.kind, ir.response)}</dd>
        </div>
        <div className="rounded-xl bg-bg px-3 py-2">
          <dt className="text-xs font-bold uppercase tracking-wide text-muted">Model answer</dt>
          <dd className="font-semibold break-words text-primary-dark">{it.answer}</dd>
        </div>
      </dl>
      <p className="en mt-2 text-[0.92rem] text-muted">
        <span className="font-bold text-ink">Why: </span>
        {it.explanation}
      </p>
    </li>
  );
}

export default function ResultsView({ name, result }: { name: string; result: ExamResult }) {
  return (
    <div className="space-y-6">
      <section className="card p-5 sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <Ring percent={result.percent} />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="en text-sm font-bold uppercase tracking-wide text-muted">Student</p>
            <p className="text-2xl font-extrabold break-words" dir="auto">{name}</p>
            <p className="en mt-1 text-3xl font-extrabold text-primary-dark tabular-nums">
              {fmt(result.score)} <span className="text-xl text-muted">/ {result.total}</span>
            </p>
            <p className="en text-muted">{result.percent}% of the marks</p>
            <p className="en mt-1 text-lg font-extrabold text-primary-dark">{gradeLabel(result.percent)}</p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Correct" ar="صحيح" value={result.correct} dot="bg-teal" />
          <Stat label="Partly correct" ar="صحيح جزئياً" value={result.partial} dot="bg-yellow" />
          <Stat label="Wrong" ar="خاطئ" value={result.wrong} dot="bg-pink" />
          <Stat label="Not answered" ar="غير مجاب" value={result.blank} dot="bg-lilac" />
        </div>
        <p className="en mt-3 text-center text-sm text-muted">Counted over {result.branches} parts of the test.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3" aria-label="Lesson marks">
          {lessonTotals(result).map((lesson) => (
            <div key={lesson.title} className="rounded-xl border border-line bg-bg p-3 text-center">
              <p className="en text-sm font-bold text-muted">{lesson.title}</p>
              <p className="en text-lg font-extrabold tabular-nums">{fmt(lesson.awarded)} / {lesson.max}</p>
            </div>
          ))}
        </div>
      </section>

      {result.questions.map((qr) => (
        <section key={qr.q.id} className="card p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-extrabold text-white">{qr.index + 1}</span>
              <h3 className="en truncate text-xl font-extrabold">{qr.q.title}</h3>
            </div>
            <span className="en shrink-0 rounded-full bg-bg2 px-3 py-1 text-sm font-extrabold text-primary-dark tabular-nums">
              {fmt(qr.earned)} / {qr.max}
            </span>
          </div>
          {(qr.q.passage || qr.q.dialogue) && (
            <details className="en mb-4 rounded-2xl border border-line bg-bg2/60 p-3 text-[0.95rem]">
              <summary className="cursor-pointer font-bold text-primary-dark">Show the text again</summary>
              <div className="mt-2 space-y-2">
                {qr.q.passage?.map((p, i) => <p key={i}>{p}</p>)}
                {qr.q.dialogue?.map((d, i) => (
                  <p key={i}>
                    <b>{d.who}:</b> {d.text.replace(/\{(\d)\}/g, "[$1]")}
                  </p>
                ))}
              </div>
            </details>
          )}
          <ul className="space-y-3">
            {qr.items.map((ir) => (
              <ItemRow key={ir.item.id} ir={ir} qr={qr} />
            ))}
          </ul>
          <p className="en mt-4 rounded-xl bg-bg px-4 py-3 text-[0.92rem] text-muted">
            <span className="font-bold text-ink">Remember: </span>
            {qr.q.note}
          </p>
        </section>
      ))}
    </div>
  );
}
