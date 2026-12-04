import { useEffect, useMemo, useState } from "react";
import { bandFor, LESSONS } from "./data";
import {
  type AttemptRecord, gradeAttempt, studentAnswerText, correctAnswerText,
  fmtClock, fmtDate, buildTxtReport, downloadTxt,
} from "./engine";
import { type SendStatus } from "../lib/submit";
import { Icon } from "./icons";
import { ContactStrip } from "./ui";

/* ---------- delivery status banner ---------- */

function SendBanner({ status, onResend }: { status: SendStatus; onResend: () => void }) {
  if (status === "idle") return null;

  const meta = {
    sending: {
      text: "Sending your result to your teacher…",
      cls: "border-brand-400/40 bg-brand-400/10 text-brand-300",
      icon: "clock",
    },
    success: {
      text: "Your result was sent to your teacher ✓",
      cls: "border-teal-400/40 bg-teal-400/10 text-teal-300",
      icon: "check",
    },
    failed: {
      text: "Could not send automatically. Download the TXT report or click Resend Result.",
      cls: "border-rose-400/40 bg-rose-400/10 text-rose-300",
      icon: "alert",
    },
  }[status];

  return (
    <div
      role="status"
      aria-live="polite"
      data-send-status={status}
      className={`no-print mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-semibold ${meta.cls}`}
    >
      <span className="inline-flex items-center gap-2">
        <Icon name={meta.icon} size={15} className="shrink-0" />
        <span>{meta.text}</span>
      </span>
      {status === "failed" && (
        <button
          type="button"
          onClick={onResend}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-300/50 bg-night-800/80 px-3 py-1.5 text-xs font-bold text-paper transition hover:border-brand-400/60 hover:text-brand-300"
        >
          <Icon name="refresh" size={13} /> Resend Result
        </button>
      )}
    </div>
  );
}

/* ---------- per-question breakdown (also used by the Teacher Area) ---------- */

export function Breakdown({ rec, compact = false }: { rec: AttemptRecord; compact?: boolean }) {
  const g = useMemo(() => gradeAttempt(rec.answers), [rec]);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const allOpen = open.size === g.questions.length;

  const toggle = (n: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n); else next.add(n);
      return next;
    });

  return (
    <div className={compact ? "" : "mt-8"}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-paper">
          <Icon name="list" size={18} className="text-brand-400" />
          Question by question
        </h2>
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(g.questions.map((q) => q.q.n)))}
          className="no-print rounded-lg border border-line bg-night-700/60 px-3 py-1.5 text-xs font-bold text-mute transition hover:text-brand-300"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="space-y-3">
        {g.questions.map((qr) => {
          const isOpen = open.has(qr.q.n);
          const ratio = qr.score / qr.max;
          const chipCls = ratio === 1 ? "bg-teal-400/15 text-teal-300 border-teal-400/40"
            : ratio === 0 ? "bg-rose-400/10 text-rose-300 border-rose-400/40"
            : "bg-brand-400/10 text-brand-300 border-brand-400/40";
          return (
            <div key={qr.q.n} className="breakdown-card overflow-hidden rounded-xl border border-line bg-night-800/80">
              <button
                type="button" onClick={() => toggle(qr.q.n)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-night-700/40"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-night-600 font-display text-sm font-bold text-paper">{qr.q.n}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-[15px] font-bold text-paper">{qr.q.title}</span>
                  <span className="block text-[11px] text-mute">{qr.q.type} · {qr.answered}/{qr.max} answered</span>
                </span>
                <span className={`shrink-0 rounded-full border px-2.5 py-1 font-display text-xs font-bold tabular-nums ${chipCls}`}>
                  {qr.score}/{qr.max}
                </span>
                <Icon name="chevronR" size={15} className={`shrink-0 text-mute transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </button>

              {isOpen && (
                <div className="border-t border-line/70 px-4 py-3">
                  <div className="mb-2 text-[11px] text-mute">
                    Lessons: {qr.q.lessons.map((n) => `${n} ${LESSONS[n]}`).join(" · ")}
                  </div>
                  <div className="space-y-2.5">
                    {qr.subs.map((sr, i) => {
                      const icon = sr.status === "correct" ? "check" : sr.status === "incorrect" ? "x" : "minus";
                      const iconCls = sr.status === "correct" ? "bg-teal-400/15 text-teal-300"
                        : sr.status === "incorrect" ? "bg-rose-400/15 text-rose-300"
                        : "bg-night-600 text-mute";
                      const partLabel = sr.sub.kind === "vocab" ? `${i + 1}.` : `${String.fromCharCode(97 + i)})`;
                      return (
                        <div key={sr.sub.id} className="rounded-lg border border-line/60 bg-night-700/40 p-3">
                          <div className="flex items-start gap-2.5">
                            <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${iconCls}`}>
                              <Icon name={icon} size={13} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold leading-snug text-paper">
                                <span className="mr-1.5 text-mute">{partLabel}</span>
                                {sr.sub.kind === "vocab" ? (
                                  <><span dir="rtl" lang="ar" className="font-ar text-base font-bold">{sr.sub.ar}</span><span className="text-mute"> → English</span></>
                                ) : sr.sub.prompt}
                              </p>
                              <div className="mt-1.5 grid gap-x-5 gap-y-1 text-[13px] sm:grid-cols-2">
                                <p className="text-mute">Your answer: <span className={`font-bold ${sr.status === "correct" ? "text-teal-300" : sr.status === "incorrect" ? "text-rose-300" : "text-mute"}`}>{studentAnswerText(sr.sub, sr.student)}</span></p>
                                <p className="text-mute">Correct answer: <span className="font-bold text-teal-300">{correctAnswerText(sr.sub)}</span></p>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-mute">{sr.sub.explain}</p>
                            </div>
                            <span className="shrink-0 rounded-md bg-night-600 px-2 py-0.5 font-display text-[11px] font-bold tabular-nums text-paper">{sr.mark}/1</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- score ring ---------- */

function ScoreRing({ percent }: { percent: number }) {
  const [p, setP] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setP(percent), 150);
    return () => clearTimeout(t);
  }, [percent]);
  const R = 54, C = 2 * Math.PI * R;
  const color = percent >= 75 ? "#2dd4bf" : percent >= 50 ? "#ffb648" : "#fb7185";
  return (
    <div className="relative h-[136px] w-[136px] shrink-0">
      <svg viewBox="0 0 136 136" className="h-full w-full -rotate-90">
        <circle cx="68" cy="68" r={R} fill="none" stroke="#1d2b4d" strokeWidth="11" />
        <circle cx="68" cy="68" r={R} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - p / 100)}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="font-display text-3xl font-extrabold tabular-nums text-paper">{percent}%</div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-mute">score</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- results page ---------- */

export function Results({
  rec, sendStatus, onResend, onNewAttempt, onTeacher, onToast,
}: {
  rec: AttemptRecord;
  sendStatus: SendStatus;
  onResend: () => void;
  onNewAttempt: () => void;
  onTeacher: () => void;
  onToast: (m: string) => void;
}) {
  const g = useMemo(() => gradeAttempt(rec.answers), [rec]);
  const band = bandFor(g.percent);

  const download = () => {
    const safe = rec.name.replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 40) || "student";
    downloadTxt(`English_Exam_Report_${safe}.txt`, buildTxtReport(rec));
    onToast("Report downloaded.");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
      <div className="fade-up rounded-2xl border border-line bg-night-800/80 p-5 shadow-xl shadow-black/25 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-mute">
          <Icon name="award" size={14} className="text-brand-400" />
          Results · Grade 3 · Unit 1 · Lessons 1–7
        </div>
        <div className="mt-4 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <ScoreRing percent={g.percent} />
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-3xl font-extrabold leading-tight text-paper sm:text-4xl">
              {rec.name}
            </h1>
            <p className="mt-1 text-sm text-mute">
              Submitted {fmtDate(rec.submittedAt)}{rec.autoSubmitted ? " · time expired, auto-submitted" : ""}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span className="rounded-xl border border-brand-400/40 bg-brand-400/10 px-4 py-2 font-display text-xl font-extrabold tabular-nums text-brand-300">
                {g.score} / {g.max}
              </span>
              <span className="rounded-full border border-teal-400/40 bg-teal-400/10 px-3.5 py-1.5 text-sm font-bold text-teal-300">{band}</span>
            </div>
          </div>
        </div>

        <SendBanner status={sendStatus} onResend={onResend} />

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            { icon: "check", label: "Correct", value: g.correct, cls: "text-teal-300" },
            { icon: "x", label: "Incorrect", value: g.incorrect, cls: "text-rose-300" },
            { icon: "minus", label: "Unanswered", value: g.unanswered, cls: "text-mute" },
            { icon: "clock", label: "Time taken", value: fmtClock(rec.durationSec), cls: "text-sky-300" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-line bg-night-700/50 px-3.5 py-3">
              <div className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-mute`}>
                <Icon name={s.icon} size={13} className={s.cls} /> {s.label}
              </div>
              <div className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${s.cls}`}>{s.value}</div>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-xs text-mute">Counts are out of {g.max} answer parts across the 10 questions.</p>

        {/* Lesson distribution */}
        <div className="mt-5 rounded-xl border border-line bg-night-700/40 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-mute">
            <Icon name="book" size={14} className="text-teal-300" />
            Lesson distribution (Lessons 1–7)
          </div>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {g.lessons.map((lt) => {
              const ratio = lt.max > 0 ? lt.awarded / lt.max : 0;
              const chip =
                ratio >= 0.85
                  ? "border-teal-400/40 bg-teal-400/10 text-teal-300"
                  : ratio >= 0.5
                    ? "border-brand-400/40 bg-brand-400/10 text-brand-300"
                    : "border-rose-400/40 bg-rose-400/10 text-rose-300";
              return (
                <div
                  key={lt.lesson}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line/70 bg-night-800/70 px-3 py-2 text-xs"
                >
                  <span className="truncate font-semibold text-paper">{lt.title}</span>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-display font-bold tabular-nums ${chip}`}>
                    {lt.awarded}/{lt.max}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-mute">
            Integrated questions covering multiple lessons count toward each covered lesson.
          </p>
        </div>

        <div className="no-print mt-5 flex flex-wrap gap-3">
          <button
            type="button" onClick={download}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-400 px-5 py-2.5 font-display text-sm font-bold text-[#221604] shadow-lg shadow-brand-400/20 transition hover:bg-brand-300 active:scale-[0.97]"
          >
            <Icon name="download" size={16} /> Download TXT Report
          </button>
          <button
            type="button" onClick={onNewAttempt}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-night-700/70 px-5 py-2.5 text-sm font-bold text-paper transition hover:border-teal-400/50 hover:text-teal-300 active:scale-[0.97]"
          >
            <Icon name="refresh" size={15} /> New Attempt
          </button>
          <button
            type="button" onClick={onTeacher}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-night-700/70 px-5 py-2.5 text-sm font-bold text-mute transition hover:border-teal-400/50 hover:text-teal-300 active:scale-[0.97]"
          >
            <Icon name="lock" size={15} /> Teacher Area
          </button>
        </div>
      </div>

      <Breakdown rec={rec} />
      <ContactStrip />
    </div>
  );
}
