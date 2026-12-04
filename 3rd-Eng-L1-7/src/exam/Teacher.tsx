import { useMemo, useState } from "react";
import { EXAM_META, LESSONS, MARKING_CRITERIA, QUESTIONS, TOTAL_MARKS } from "./data";
import {
  type AttemptRecord, correctAnswerText, fmtClock, fmtDate,
  buildTxtReport, downloadTxt, storage,
} from "./engine";
import { Icon } from "./icons";
import { Breakdown } from "./Results";

/* ---------- password gate ---------- */

function LockScreen({ onUnlock, onExit }: { onUnlock: () => void; onExit: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(false);

  const tryUnlock = () => {
    if (pw === EXAM_META.teacherPassword) {
      storage.setTeacherUnlocked(true);
      onUnlock();
    } else {
      setErr(true);
      setPw("");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 pt-16">
      <div className={`fade-up rounded-2xl border border-line bg-night-800/80 p-6 shadow-xl shadow-black/25 ${err ? "shake" : ""}`}>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-teal-400/15 text-teal-300">
          <Icon name="lock" size={22} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-paper">Teacher Area</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-mute">
          Enter the teacher password to open the answer key, marking criteria and student attempts.
        </p>
        <form onSubmit={(e) => { e.preventDefault(); tryUnlock(); }} className="mt-5">
          <label htmlFor="teacher-pw" className="mb-1.5 block text-sm font-bold text-paper">Password</label>
          <input
            id="teacher-pw" type="password" value={pw} autoComplete="off"
            onChange={(e) => { setPw(e.target.value); setErr(false); }}
            placeholder="Teacher password"
            className="w-full rounded-xl border border-line bg-night-700/70 px-4 py-3 text-[15px] font-semibold text-paper placeholder:text-mute/50 outline-none transition focus:border-teal-400/70 focus:ring-2 focus:ring-teal-400/20"
          />
          {err && (
            <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-rose-300">
              <Icon name="alert" size={14} /> Wrong password. Try again.
            </p>
          )}
          <div className="mt-4 flex gap-3">
            <button type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 font-display text-sm font-bold text-[#04211c] transition hover:bg-teal-300 active:scale-[0.98]">
              <Icon name="unlock" size={15} /> Unlock
            </button>
            <button type="button" onClick={onExit}
              className="rounded-xl border border-line bg-night-700/70 px-4 py-2.5 text-sm font-bold text-mute transition hover:text-paper">
              Back
            </button>
          </div>
        </form>
        <p className="mt-4 border-t border-line/70 pt-3 text-[11px] leading-relaxed text-mute">
          This file works offline. The password is an interface lock only — it is not server-side security.
        </p>
      </div>
    </div>
  );
}

/* ---------- answer key ---------- */

function AnswerKey() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-line bg-night-800/80 p-5">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-paper">
          <Icon name="key" size={18} className="text-brand-400" /> Exam overview & marking criteria
        </h2>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold">
          {[`${QUESTIONS.length} main questions`, `${TOTAL_MARKS} subparts · ${TOTAL_MARKS} marks`, "40:00 minutes", "1 mark per subpart"].map((c) => (
            <span key={c} className="rounded-full border border-line bg-night-700/60 px-3 py-1.5 text-mute">{c}</span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(LESSONS).map(([n, t]) => (
            <span key={n} className="rounded-full bg-teal-400/10 px-2.5 py-1 text-[11px] font-semibold text-teal-300">L{n} {t}</span>
          ))}
        </div>
        <ul className="mt-4 space-y-1.5 text-[13px] leading-relaxed text-mute">
          {MARKING_CRITERIA.map((m, i) => (
            <li key={i} className="flex gap-2">
              <Icon name="check" size={13} className="mt-1 shrink-0 text-teal-300" />
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </div>

      {QUESTIONS.map((q) => (
        <div key={q.n} className="key-card rounded-2xl border border-line bg-night-800/80 p-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-400 font-display text-sm font-extrabold text-[#221604]">{q.n}</span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-lg font-bold leading-tight text-paper">{q.title}</h3>
              <p className="text-xs text-mute">{q.type} · {q.subs.length} × 1 mark = {q.subs.length} marks</p>
            </div>
            <span className="flex flex-wrap gap-1">
              {q.lessons.map((n) => (
                <span key={n} className="rounded-full bg-teal-400/10 px-2 py-0.5 text-[10px] font-bold text-teal-300">L{n}</span>
              ))}
            </span>
          </div>
          <p className="mt-2 text-[11px] italic leading-relaxed text-mute">Source: {q.ref}</p>

          <div className="mt-3 space-y-2">
            {q.subs.map((s, i) => (
              <div key={s.id} className="rounded-xl border border-line/60 bg-night-700/40 p-3">
                <div className="flex items-start gap-2.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-night-600 font-display text-[11px] font-bold text-mute">
                    {s.kind === "vocab" ? i + 1 : String.fromCharCode(97 + i)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-paper">
                      {s.kind === "vocab" ? (
                        <>
                          <span dir="rtl" lang="ar" className="font-ar text-base font-bold">{s.ar}</span>
                          <span className="text-mute"> → English</span>
                          <span className="ml-2 rounded bg-night-600 px-1.5 py-0.5 text-[10px] font-bold text-mute">Lesson {s.lesson}</span>
                        </>
                      ) : s.prompt}
                    </p>
                    {s.kind === "mcq" && (
                      <p className="mt-1 text-xs leading-relaxed text-mute">
                        {s.options?.map((o) => (
                          <span key={o.key} className={`mr-2.5 inline-block ${o.key === s.answer ? "font-bold text-teal-300" : ""}`}>
                            {o.key}) {o.text}{o.key === s.answer ? " ✓" : ""}
                          </span>
                        ))}
                      </p>
                    )}
                    <p className="mt-1 text-[13px]">
                      <span className="text-mute">Correct: </span>
                      <span className="font-bold text-teal-300">{correctAnswerText(s)}</span>
                      {s.kind === "vocab" && s.accepted && s.accepted.length > 1 && (
                        <span className="text-mute"> (accepted: {s.accepted.join(", ")})</span>
                      )}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-mute">{s.explain}</p>
                  </div>
                  <span className="shrink-0 rounded-md bg-night-600 px-2 py-0.5 font-display text-[11px] font-bold text-paper">1 mark</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- attempts ---------- */

function AttemptsTable({
  history, onView, onDelete, onClearAll,
}: {
  history: AttemptRecord[];
  onView: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);

  if (history.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-night-800/80 p-10 text-center">
        <Icon name="file" size={32} className="mx-auto text-mute" />
        <p className="mt-3 font-display text-lg font-bold text-paper">No attempts yet</p>
        <p className="mt-1 text-sm text-mute">Submitted exams from this device will appear here.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-night-800/80 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold text-paper">{history.length} attempt{history.length === 1 ? "" : "s"}</h2>
        <button
          type="button"
          onClick={() => { if (confirmAll) { onClearAll(); setConfirmAll(false); } else { setConfirmAll(true); setTimeout(() => setConfirmAll(false), 3000); } }}
          className={`no-print rounded-lg border px-3 py-1.5 text-xs font-bold transition ${confirmAll ? "border-rose-400/60 bg-rose-400/10 text-rose-300" : "border-line bg-night-700/60 text-mute hover:text-rose-300"}`}
        >
          {confirmAll ? "Click again to clear all" : "Clear all"}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[11px] uppercase tracking-wider text-mute">
              <th className="py-2 pr-3 font-bold">Student</th>
              <th className="py-2 pr-3 font-bold">Submitted</th>
              <th className="py-2 pr-3 font-bold">Score</th>
              <th className="py-2 pr-3 font-bold">%</th>
              <th className="py-2 pr-3 font-bold">C / I / U</th>
              <th className="py-2 pr-3 font-bold">Time</th>
              <th className="no-print py-2 font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id} className="border-b border-line/50">
                <td className="py-2.5 pr-3 font-bold text-paper">{h.name}</td>
                <td className="py-2.5 pr-3 text-xs text-mute">{fmtDate(h.submittedAt)}</td>
                <td className="py-2.5 pr-3 font-display font-bold tabular-nums text-brand-300">{h.score}/{TOTAL_MARKS}</td>
                <td className="py-2.5 pr-3 tabular-nums text-mute">{h.percent}%</td>
                <td className="py-2.5 pr-3 text-xs tabular-nums text-mute">{h.correct} / {h.incorrect} / {h.unanswered}</td>
                <td className="py-2.5 pr-3 tabular-nums text-mute">{fmtClock(h.durationSec)}</td>
                <td className="no-print py-2.5">
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => onView(h.id)}
                      className="rounded-lg border border-line bg-night-700/60 px-2.5 py-1 text-xs font-bold text-teal-300 transition hover:border-teal-400/50">
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => { if (confirmId === h.id) { onDelete(h.id); setConfirmId(null); } else { setConfirmId(h.id); setTimeout(() => setConfirmId(null), 3000); } }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${confirmId === h.id ? "border-rose-400/60 bg-rose-400/10 text-rose-300" : "border-line bg-night-700/60 text-mute hover:text-rose-300"}`}
                    >
                      {confirmId === h.id ? "Sure?" : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- teacher area ---------- */

export function Teacher({
  history, onHistoryChange, onExit, onToast,
}: {
  history: AttemptRecord[];
  onHistoryChange: (h: AttemptRecord[]) => void;
  onExit: () => void;
  onToast: (m: string) => void;
}) {
  const [unlocked, setUnlocked] = useState(storage.teacherUnlocked());
  const [tab, setTab] = useState<"key" | "attempts">("key");
  const [viewId, setViewId] = useState<string | null>(null);

  const viewing = useMemo(() => history.find((h) => h.id === viewId) ?? null, [history, viewId]);

  if (!unlocked) return <LockScreen onUnlock={() => setUnlocked(true)} onExit={onExit} />;

  const doPrint = () => { try { window.print(); } catch { onToast("Printing is not available here."); } };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
      <header className="no-print flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-400/15 text-teal-300">
          <Icon name="unlock" size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-extrabold leading-tight text-paper">Teacher Area</h1>
          <p className="text-xs text-mute">Answer key · marking criteria · student attempts</p>
        </div>
        <button type="button" onClick={doPrint}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 font-display text-sm font-bold text-[#04211c] transition hover:bg-teal-300 active:scale-[0.97]">
          <Icon name="printer" size={15} /> Print
        </button>
        <button type="button" onClick={() => { storage.setTeacherUnlocked(false); setUnlocked(false); }}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-night-700/70 px-4 py-2.5 text-sm font-bold text-mute transition hover:text-paper">
          <Icon name="lock" size={14} /> Lock
        </button>
        <button type="button" onClick={onExit}
          className="inline-flex items-center gap-2 rounded-xl border border-line bg-night-700/70 px-4 py-2.5 text-sm font-bold text-mute transition hover:text-paper">
          <Icon name="logout" size={15} /> Exit
        </button>
      </header>

      <div className="no-print mt-5 flex gap-2">
        {([["key", "Answer key", "key"], ["attempts", `Attempts (${history.length})`, "file"]] as const).map(([id, label, icon]) => (
          <button
            key={id} type="button"
            onClick={() => { setTab(id); setViewId(null); }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab === id && !viewing ? "bg-brand-400 text-[#221604]" : "border border-line bg-night-700/60 text-mute hover:text-paper"}`}
          >
            <Icon name={icon} size={15} /> {label}
          </button>
        ))}
      </div>

      <main className="print-area mt-5 pb-12">
        <div className="print-only mb-4 hidden">
          <h1 className="font-display text-xl font-extrabold">English Exam — Grade 3 · Unit 1 · Lessons 1–7</h1>
          <p className="text-sm">Teacher report · {fmtDate(Date.now())} · {EXAM_META.engineer.name}</p>
        </div>

        {viewing ? (
          <div>
            <div className="no-print mb-4 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setViewId(null)}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-night-700/70 px-4 py-2 text-sm font-bold text-paper transition hover:text-teal-300">
                <Icon name="arrowL" size={15} /> All attempts
              </button>
              <button
                type="button"
                onClick={() => {
                  const safe = viewing.name.replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 40) || "student";
                  downloadTxt(`English_Exam_Report_${safe}.txt`, buildTxtReport(viewing));
                  onToast("Report downloaded.");
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-night-700/70 px-4 py-2 text-sm font-bold text-paper transition hover:text-brand-300">
                <Icon name="download" size={15} /> TXT report
              </button>
            </div>
            <div className="rounded-2xl border border-line bg-night-800/80 p-5">
              <h2 className="font-display text-2xl font-extrabold text-paper">{viewing.name}</h2>
              <p className="mt-1 text-sm text-mute">
                {fmtDate(viewing.submittedAt)} · score {viewing.score}/{TOTAL_MARKS} ({viewing.percent}%) ·
                correct {viewing.correct} · incorrect {viewing.incorrect} · unanswered {viewing.unanswered} ·
                time {fmtClock(viewing.durationSec)}{viewing.autoSubmitted ? " · auto-submitted" : ""}
              </p>
            </div>
            <Breakdown rec={viewing} compact />
          </div>
        ) : tab === "key" ? (
          <AnswerKey />
        ) : (
          <AttemptsTable
            history={history}
            onView={(id) => setViewId(id)}
            onDelete={(id) => { onHistoryChange(history.filter((h) => h.id !== id)); onToast("Attempt deleted."); }}
            onClearAll={() => { onHistoryChange([]); onToast("All attempts cleared."); }}
          />
        )}
      </main>
    </div>
  );
}
