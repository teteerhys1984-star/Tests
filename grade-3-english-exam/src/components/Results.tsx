import { useMemo, type ReactNode } from "react";
import { Check, Download, Minus, Printer, X } from "lucide-react";
import { QUESTIONS } from "../data/exam";
import { fmtMarks, markExam, type Answers, type Row } from "../lib/marking";
import { downloadReport } from "../lib/store";
import { C, Sparkle } from "./art";

function Ring({ percent }: { percent: number }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36" role="img" aria-label={`${percent} percent`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke={C.lavSoft} strokeWidth="12" />
      <circle cx="60" cy="60" r={r} fill="none" stroke={C.teal} strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} transform="rotate(-90 60 60)" style={{ transition: "stroke-dashoffset 1s ease" }} />
      <text x="60" y="66" textAnchor="middle" fontSize="24" fontWeight="800" fill={C.ink}>{percent}%</text>
    </svg>
  );
}

function RowView({ row, n }: { row: Row; n: number }) {
  const tone = row.status === "correct" ? "bg-aqua-100 text-aqua-700" : row.status === "partial" ? "bg-sun-100 text-ink" : row.status === "wrong" ? "bg-blush-100 text-blush-600" : "bg-lav-100 text-lav-700";
  const Icon = row.status === "correct" ? Check : row.status === "partial" || row.status === "blank" ? Minus : X;
  const label = row.status === "correct" ? "Correct" : row.status === "partial" ? "Partly correct" : row.status === "wrong" ? "Not correct" : "Unanswered";
  return (
    <li className="rounded-2xl bg-white p-3 ring-1 ring-lav-100 break-inside-avoid sm:p-4">
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${tone}`} aria-label={label}><Icon size={18} strokeWidth={3} /></span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold">{n}. {row.prompt}</p>
            <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${tone}`}>{label} · {fmtMarks(row.earned)}/{row.max}</span>
          </div>
          <dl className="mt-1.5 grid gap-x-3 gap-y-1 text-[0.95rem] sm:grid-cols-[8.5rem_1fr]">
            <dt className="font-semibold text-ink-soft">Your answer</dt>
            <dd className={row.status === "blank" ? "italic text-ink-soft" : ""}>{row.student}</dd>
            <dt className="font-semibold text-ink-soft">Correct answer</dt>
            <dd className="font-semibold text-aqua-700">{row.correct}</dd>
            <dt className="font-semibold text-ink-soft">Explanation</dt>
            <dd>{row.explain}</dd>
          </dl>
        </div>
      </div>
    </li>
  );
}

function Stat({ label, value, tone, note }: { label: string; value: number; tone: string; note?: string }) {
  return (
    <div className={`rounded-2xl p-3 text-center ${tone}`}>
      <p className="text-3xl font-black">{value}</p>
      <p className="text-sm font-semibold">{label}</p>
      {note && <p className="text-xs opacity-80">{note}</p>}
    </div>
  );
}

export function Results({
  name,
  answers,
  actions,
  teacher,
  submitStatus,
  onResend,
}: {
  name: string;
  answers: Answers;
  actions?: ReactNode;
  teacher?: boolean;
  submitStatus?: "idle" | "sending" | "sent" | "failed";
  onResend?: () => void;
}) {
  const r = useMemo(() => markExam(answers), [answers]);
  const message = r.percent >= 90 ? "Wonderful work!" : r.percent >= 70 ? "Great job!" : r.percent >= 50 ? "Good effort!" : "Keep practising!";
  return (
    <div className="mx-auto w-full max-w-4xl">
      <section className="relative overflow-hidden rounded-[2rem] bg-white p-5 shadow-[0_8px_30px_-12px_rgba(85,70,163,.25)] ring-1 ring-lav-100 sm:p-8">
        <Sparkle className="absolute right-6 top-5 h-6 w-6 animate-float" />
        <Sparkle className="absolute right-20 top-14 h-3.5 w-3.5" color={C.pink} />
        <p className="text-sm font-bold uppercase tracking-widest text-lav-600">English Exam · Grade 3 · Results</p>
        <div className="mt-3 flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
          <Ring percent={r.percent} />
          <div className="text-center sm:text-left">
            <h1 className="font-serif text-3xl font-bold sm:text-4xl">{teacher ? name : `${message} ${name}`}</h1>
            <p className="mt-1 text-lg"><span className="text-4xl font-black text-lav-600">{fmtMarks(r.score)}</span><span className="text-xl font-bold text-ink-soft"> / {r.total}</span></p>
            <p className="text-ink-soft">Student name: <b className="text-ink">{name}</b> · Percentage: <b className="text-ink">{r.percent}%</b></p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <Stat label="Correct" value={r.correct} tone="bg-aqua-100 text-aqua-700" />
          <Stat label="Incorrect" value={r.incorrect} tone="bg-blush-100 text-blush-600" note={r.partly ? `${r.partly} partly correct` : undefined} />
          <Stat label="Unanswered" value={r.unanswered} tone="bg-lav-100 text-lav-700" />
        </div>
        <p className="mt-2 text-center text-xs text-ink-soft">Counted over the 14 subparts. “Correct” means full marks.</p>
        <div className="no-print mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadReport(name, r)} className="inline-flex items-center gap-2 rounded-full bg-lav-500 px-5 py-2.5 font-bold text-white shadow transition hover:bg-lav-600 active:scale-95">
            <Download size={18} /> Download TXT report
          </button>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-bold text-lav-700 ring-2 ring-lav-200 transition hover:bg-lav-50 active:scale-95">
            <Printer size={18} /> Print results
          </button>
          {actions}
        </div>
        {!teacher && submitStatus && submitStatus !== "idle" && (
          <div className="no-print mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-lav-50 px-4 py-2.5 text-sm font-semibold text-ink ring-1 ring-lav-100" role="status">
            <span>
              {submitStatus === "sending" && "Sending your results to the teacher…"}
              {submitStatus === "sent" && "Results sent to the teacher."}
              {submitStatus === "failed" && "Could not send results right now. They are saved on this device and will retry automatically."}
            </span>
            {submitStatus === "failed" && onResend && (
              <button type="button" onClick={onResend} className="rounded-full bg-lav-500 px-3.5 py-1 text-xs font-bold text-white hover:bg-lav-600">
                Resend now
              </button>
            )}
          </div>
        )}
      </section>

      <div className="mt-6 space-y-6">
        {QUESTIONS.map((q) => {
          const subs = r.subs.filter((s) => s.sub.q === q.n);
          const e = subs.reduce((t, s) => t + s.earned, 0);
          const m = subs.reduce((t, s) => t + s.max, 0);
          return (
            <section key={q.n} className="rounded-[2rem] bg-lav-50/80 p-4 ring-1 ring-lav-100 sm:p-6">
              <header className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-bold">Question {q.n}</h2>
                <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-lav-700 ring-1 ring-lav-200">{fmtMarks(e)} / {m}</span>
              </header>
              <div className="space-y-5">
                {subs.map((s) => (
                  <div key={s.sub.id}>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-bold">Part {s.sub.part}</h3>
                      <span className="text-sm font-bold text-ink-soft">{fmtMarks(s.earned)} / {s.max} marks · {s.state === "correct" ? "Correct" : s.state === "unanswered" ? "Unanswered" : s.partly ? "Partly correct" : "Incorrect"}</span>
                    </div>
                    <p className="mb-2 text-sm text-ink-soft">{s.sub.instruction}</p>
                    <ul className="space-y-2">
                      {s.rows.map((row, i) => <RowView key={i} row={row} n={i + 1} />)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
