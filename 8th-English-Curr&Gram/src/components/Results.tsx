import { useEffect, useMemo, useRef, useState } from "react";
import type { ExamReport } from "../lib/core";
import { downloadReport } from "../lib/core";
import {
  ContactStrip,
  IconCheck,
  IconDownload,
  IconLock,
  IconPrinter,
  IconX,
} from "./common";

interface Props {
  name: string;
  report: ExamReport;
  onRestart: () => void;
  onTeacher: () => void;
}

function useCountUp(target: number, run: boolean) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setV(target);
      return;
    }
    let raf = 0;
    const dur = 900;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return v;
}

function Gauge({ percent }: { percent: number }) {
  const R = 92;
  const C = 2 * Math.PI * R;
  const filled = (C * percent) / 100;
  const ticks = Array.from({ length: 40 }, (_, i) => i);
  return (
    <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52" role="img" aria-label={`${percent} percent`}>
      <g transform="rotate(-90 110 110)">
        <circle cx="110" cy="110" r={R} fill="none" stroke="#243650" strokeWidth="12" />
        <circle
          cx="110"
          cy="110"
          r={R}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${C - filled}`}
          style={{ transition: "stroke-dasharray 1.1s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </g>
      {ticks.map((i) => {
        const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
        const on = i / 40 < percent / 100;
        const r1 = R + 16;
        const r2 = R + 23;
        return (
          <line
            key={i}
            x1={110 + Math.cos(a) * r1}
            y1={110 + Math.sin(a) * r1}
            x2={110 + Math.cos(a) * r2}
            y2={110 + Math.sin(a) * r2}
            stroke={on ? "#F5B942" : "#34465E"}
            strokeWidth={i % 5 === 0 ? 2.4 : 1.4}
          />
        );
      })}
    </svg>
  );
}

export default function Results({ name, report, onRestart, onTeacher }: Props) {
  const [open, setOpen] = useState<number[]>(() => report.results.map((_, i) => i));
  const totalShown = useCountUp(report.total, true);
  const pctRef = useRef<HTMLDivElement>(null);

  const grade = useMemo(() => {
    const p = report.percent;
    if (p >= 90) return { label: "Outstanding", tone: "text-grass" };
    if (p >= 75) return { label: "Strong pass", tone: "text-sky" };
    if (p >= 60) return { label: "Pass", tone: "text-sky" };
    if (p >= 50) return { label: "Borderline", tone: "text-amber" };
    return { label: "Needs revision", tone: "text-amber" };
  }, [report.percent]);

  function toggle(i: number) {
    setOpen((cur) => (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]));
  }

  return (
    <div className="min-h-screen bg-navy-950">
      <header className="border-b border-line bg-navy-950">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-grass" aria-hidden="true" />
            <span className="font-display text-[13px] font-semibold tracking-wide text-fg">
              Grade 8 – English Examination
            </span>
          </div>
          <span className="font-mono text-[11px] tracking-[0.16em] text-dim uppercase">Results</span>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
        <div className="print-sheet rounded-xl border border-line bg-navy-800">
          {/* ---------- score hero ---------- */}
          <div className="relative overflow-hidden border-b border-line px-5 py-7 sm:px-8">
            <div className="grid-surface pointer-events-none absolute inset-0 opacity-25" aria-hidden="true" />
            <div className="relative flex flex-col items-start gap-7 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <div className="font-display text-[11px] font-semibold tracking-[0.22em] text-sky uppercase">
                  Final result
                </div>
                <div className="mt-2 truncate font-display text-3xl font-bold text-fg sm:text-4xl">{name}</div>
                <div className="mt-5 flex flex-wrap items-baseline gap-3">
                  <span className="tnum font-display text-[68px] leading-none font-bold text-fg sm:text-[86px]">
                    {totalShown}
                  </span>
                  <span className="tnum font-display text-2xl font-semibold text-dim sm:text-3xl">
                    / {report.possible}
                  </span>
                  <span className="tnum rounded-full border border-sky/50 px-3 py-1 font-mono text-sm text-sky">
                    {report.percent}%
                  </span>
                </div>
                <div className={`mt-3 font-display text-sm font-semibold tracking-[0.16em] uppercase ${grade.tone}`}>
                  {grade.label}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <Gauge percent={report.percent} />
                <div ref={pctRef} className="space-y-3">
                  <Stat
                    icon={<IconCheck className="h-3.5 w-3.5" />}
                    tone="text-grass"
                    value={`${report.subCorrect}`}
                    label="correct items"
                  />
                  <Stat
                    icon={<IconX className="h-3.5 w-3.5" />}
                    tone="text-amber"
                    value={`${report.subIncorrect}`}
                    label="incorrect items"
                  />
                  <Stat icon={<span className="h-1.5 w-1.5 rounded-full bg-dim" />} tone="text-dim" value={`${report.subUnanswered}`} label="unanswered" />
                  <Stat
                    icon={<span className="h-1.5 w-1.5 rounded-full bg-sky" />}
                    tone="text-sky"
                    value={`${report.questionsCorrect}/15`}
                    label="questions fully correct"
                  />
                </div>
              </div>
            </div>

            <div className="relative mt-6 flex flex-wrap gap-3 print:hidden">
              <button
                type="button"
                onClick={() => downloadReport(name, report)}
                className="inline-flex items-center gap-2 rounded-md bg-sky px-4 py-2.5 font-display text-[14px] font-semibold text-navy-950 transition-colors hover:bg-[#67d1fa]"
              >
                <IconDownload className="h-4 w-4" />
                Download report (.txt)
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-md border border-line bg-navy-700 px-4 py-2.5 font-display text-[14px] font-medium text-fg transition-colors hover:border-sky/50 hover:text-sky"
              >
                <IconPrinter className="h-4 w-4" />
                Print
              </button>
              <button
                type="button"
                onClick={onTeacher}
                className="inline-flex items-center gap-2 rounded-md border border-line bg-navy-700 px-4 py-2.5 font-display text-[14px] font-medium text-dim transition-colors hover:border-amber/50 hover:text-amber"
              >
                <IconLock className="h-4 w-4" />
                Teacher Area
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-2 rounded-md border border-line bg-navy-700 px-4 py-2.5 font-display text-[14px] font-medium text-dim transition-colors hover:border-dim/60 hover:text-fg"
              >
                New attempt
              </button>
            </div>
          </div>

          {/* ---------- marking note ---------- */}
          <div className="border-b border-line bg-navy-900/60 px-5 py-3 text-[12.5px] text-dim sm:px-8">
            Every item is marked automatically against the fixed answer key — partial marks are awarded
            item by item, so <span className="text-fg">{report.total}</span> of {report.possible} marks are
            fully verified. No question requires manual review.
          </div>

          {/* ---------- per-question ---------- */}
          <div className="divide-y divide-line">
            {report.results.map((r, i) => {
              const isOpen = open.includes(i);
              const full = r.awarded === r.possible;
              return (
                <section key={r.question.id} className="print-sheet">
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-navy-700/40 sm:px-8"
                  >
                    <span
                      className={`tnum flex h-9 w-9 shrink-0 items-center justify-center rounded-md border font-mono text-[13px] font-semibold ${
                        full ? "border-grass/50 bg-grass/12 text-grass" : "border-amber/50 bg-amber/12 text-amber"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[14.5px] font-medium text-fg">
                        {r.question.passage
                          ? `Reading — ${r.question.passage.title}`
                          : r.question.kind === "vocab"
                            ? "Vocabulary translation"
                            : r.question.instruction}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] tracking-wide text-dim uppercase">
                        {r.question.difficulty} · {r.subs.length} items
                      </span>
                    </span>
                    <span className="tnum shrink-0 font-display text-lg font-bold text-fg">
                      {r.awarded}
                      <span className="text-dim">/{r.possible}</span>
                    </span>
                    <span
                      className={`hidden h-2.5 w-2.5 shrink-0 rounded-full sm:block ${full ? "bg-grass" : "bg-amber"}`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="space-y-3 px-5 pb-5 sm:px-8">
                      {r.question.passage && (
                        <div className="rounded-lg border border-line bg-navy-900 p-4">
                          <div className="mb-2 font-display text-[11px] font-semibold tracking-[0.18em] text-sky uppercase">
                            Passage used
                          </div>
                          <div className="space-y-2 text-[13.5px] leading-relaxed text-dim">
                            {r.question.passage.paragraphs.map((p, k) => (
                              <p key={k} className="ltr">
                                {p}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}

                      {r.subs.map((s, j) => (
                        <div
                          key={s.sub.id}
                          className={`rounded-lg border p-4 ${
                            s.correct
                              ? "border-grass/35 bg-grass/[0.06]"
                              : s.answered
                                ? "border-amber/35 bg-amber/[0.05]"
                                : "border-line bg-navy-900/50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex gap-2.5">
                                <span className="tnum font-mono text-[12px] text-dim">
                                  {String(j + 1).padStart(2, "0")}
                                </span>
                                <div className="min-w-0 flex-1">
                                  {s.sub.ar && (
                                    <div className="ar mb-1.5 inline-block rounded border border-line bg-navy-800 px-2 py-1 text-[16px] text-amber">
                                      {s.sub.ar}
                                    </div>
                                  )}
                                  <p className="ltr text-[14.5px] leading-relaxed text-fg">{s.sub.prompt}</p>
                                </div>
                              </div>
                            </div>
                            <span
                              className={`tnum shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                                s.correct
                                  ? "border-grass/50 text-grass"
                                  : "border-amber/50 text-amber"
                              }`}
                            >
                              {s.awarded}/{s.possible}
                            </span>
                          </div>

                          <dl className="mt-3 grid gap-2 text-[14px] sm:grid-cols-2">
                            <div className="rounded-md border border-line bg-navy-900 px-3 py-2">
                              <dt className="font-mono text-[10.5px] tracking-wider text-dim uppercase">
                                Your answer
                              </dt>
                              <dd
                                className={`ltr mt-1 font-mono break-words ${
                                  s.answered ? (s.correct ? "text-grass" : "text-amber") : "text-dim"
                                }`}
                              >
                                {s.display}
                              </dd>
                            </div>
                            <div className="rounded-md border border-line bg-navy-900 px-3 py-2">
                              <dt className="font-mono text-[10.5px] tracking-wider text-dim uppercase">
                                Correct answer
                              </dt>
                              <dd className="ltr mt-1 font-mono break-words text-sky">{s.correctDisplay}</dd>
                            </div>
                          </dl>

                          <div className="mt-2.5 rounded-md border border-line/70 bg-navy-800/70 px-3 py-2">
                            <div className="font-mono text-[10.5px] tracking-wider text-dim uppercase">
                              Explanation
                            </div>
                            <p className="ltr mt-1 text-[13.5px] leading-relaxed text-dim">{s.sub.explanation}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <div className="border-t border-line px-5 py-4 text-[12.5px] text-dim sm:px-8">
            Report generated for <span className="text-fg">{name}</span> · score {report.total}/
            {report.possible} ({report.percent}%).
          </div>
        </div>

        <div className="no-print">
          <ContactStrip />
        </div>
      </main>
    </div>
  );
}

function Stat({
  icon,
  value,
  label,
  tone,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
  tone: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={`flex h-6 w-6 items-center justify-center rounded border border-line bg-navy-900 ${tone}`}>
        {icon}
      </span>
      <span className="leading-tight">
        <span className={`tnum font-display text-lg font-bold ${tone}`}>{value}</span>
        <span className="ml-2 text-[12px] text-dim">{label}</span>
      </span>
    </div>
  );
}
