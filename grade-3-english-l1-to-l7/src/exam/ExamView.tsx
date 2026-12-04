import { useEffect, useRef, useState } from "react";
import { QUESTIONS, TOTAL_SUBS, type Question, type Sub } from "./data";
import { answeredSubs, buildReviewSummary, fmtClock } from "./engine";
import { Icon } from "./icons";
import { ContactStrip, MuteButton, Stimulus } from "./ui";

/* ---------- one subpart ---------- */

function SubPart({
  sub, index, value, onAnswer,
}: {
  sub: Sub; index: number; value: string; onAnswer: (id: string, v: string) => void;
}) {
  const label = sub.kind === "vocab" ? `${index + 1}.` : `${String.fromCharCode(97 + index)})`;

  if (sub.kind === "vocab") {
    return (
      <div className="rounded-xl border border-line bg-night-700/50 p-3.5 transition focus-within:border-brand-400/60">
        <div className="flex items-center gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-night-600 font-display text-xs font-bold text-mute">{index + 1}</span>
          <span dir="rtl" lang="ar" className="font-ar min-w-0 flex-1 text-xl font-bold leading-snug text-paper">{sub.ar}</span>
          <Icon name="chevronR" size={16} className="shrink-0 text-brand-400" />
        </div>
        <input
          type="text" dir="ltr" lang="en" value={value} maxLength={28}
          onChange={(e) => onAnswer(sub.id, e.target.value)}
          placeholder="English word"
          autoComplete="off" autoCapitalize="off" spellCheck={false}
          aria-label={`Translate word ${index + 1} into English`}
          className="mt-2.5 w-full rounded-lg border border-line bg-night-800/80 px-3 py-2.5 text-[15px] font-semibold text-paper placeholder:text-mute/50 outline-none transition focus:border-brand-400/70 focus:ring-2 focus:ring-brand-400/20"
        />
      </div>
    );
  }

  if (sub.kind === "select") {
    const [before, after] = sub.prompt.split("___");
    return (
      <div className="subpart">
        <span className="sub-label">{label}</span>
        <p className="flex-1 text-[15px] leading-loose text-paper">
          {before}
          <select
            value={value} onChange={(e) => onAnswer(sub.id, e.target.value)}
            aria-label={`Choose the word for part ${label}`}
            className={`select-inline mx-1 ${value ? "has-value" : ""}`}
          >
            <option value="">choose…</option>
            {sub.choices?.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          {after}
        </p>
      </div>
    );
  }

  if (sub.kind === "match") {
    return (
      <div className="subpart items-center">
        <span className="sub-label">{label}</span>
        <span className="flex-1 text-[15px] font-bold text-paper">{sub.prompt}</span>
        <Icon name="chevronR" size={15} className="hidden text-brand-400 sm:block" />
        <select
          value={value} onChange={(e) => onAnswer(sub.id, e.target.value)}
          aria-label={`Choose the sense for ${sub.prompt}`}
          className={`select-inline w-[130px] ${value ? "has-value" : ""}`}
        >
          <option value="">choose…</option>
          {sub.choices?.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
    );
  }

  /* MCQ (options always labelled A, B, C, D) */
  const short = (sub.options ?? []).every((o) => o.text.length <= 18);
  return (
    <div className="subpart">
      <span className="sub-label">{label}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-relaxed text-paper">{sub.prompt}</p>
        <div className={`mt-2.5 grid gap-2 ${short ? "sm:grid-cols-2" : ""}`} role="group" aria-label={`Options for part ${label}`}>
          {sub.options?.map((o) => {
            const selected = value === o.key;
            return (
              <button
                key={o.key} type="button"
                onClick={() => onAnswer(sub.id, o.key)}
                aria-pressed={selected}
                className={`option ${selected ? "option-selected" : ""}`}
              >
                <span className={`option-key ${selected ? "option-key-selected" : ""}`}>{o.key}</span>
                <span className="min-w-0 flex-1 text-left text-sm font-semibold leading-snug">{o.text}</span>
                {selected && <Icon name="check" size={15} className="shrink-0 text-brand-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- question card ---------- */

function QuestionCard({
  q, answers, onAnswer,
}: {
  q: Question; answers: Record<string, string>; onAnswer: (id: string, v: string) => void;
}) {
  return (
    <section key={q.n} className="fade-up rounded-2xl border border-line bg-night-800/80 p-4 shadow-xl shadow-black/25 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-400 font-display text-lg font-extrabold text-[#221604]">
          {q.n}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-bold leading-tight text-paper sm:text-2xl">{q.title}</h2>
          <p className="mt-0.5 text-[13px] text-mute">{q.instruction}</p>
        </div>
        <span className="rounded-full border border-teal-400/40 bg-teal-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-300">
          {q.type}
        </span>
      </div>

      {q.stimulus && <div className="mt-4"><Stimulus kind={q.stimulus} /></div>}

      <div className={`mt-5 ${q.subs[0]?.kind === "vocab" ? "grid gap-3 sm:grid-cols-2" : "space-y-4"}`}>
        {q.subs.map((sub, i) => (
          <SubPart key={sub.id} sub={sub} index={i} value={answers[sub.id] ?? ""} onAnswer={onAnswer} />
        ))}
      </div>
    </section>
  );
}

/* ---------- pre-submit review modal (never reveals answers/explanations) ---------- */

function ReviewModal({
  name,
  answers,
  onJump,
  onCancel,
  onConfirm,
}: {
  name: string;
  answers: Record<string, string>;
  onJump: (qIndex: number) => void;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const summary = buildReviewSummary(answers);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-night-900/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Review answers before submission"
    >
      <div className="fade-up max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-night-800 p-5 shadow-2xl shadow-black/60 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-400 font-display text-[#221604]">
            <Icon name="list" size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300">
              Review before submission
            </p>
            <h2 className="font-display text-xl font-extrabold text-paper sm:text-2xl">
              Check your answers, {name}
            </h2>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-mute">
          Check which parts are answered and jump back to any question if you want to review or finish. Once you confirm submission, your answers are locked.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl border border-teal-400/40 bg-teal-400/10 p-3">
            <div className="font-display text-2xl font-extrabold tabular-nums text-teal-300">
              {summary.answeredTotal}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-mute">Answered</div>
          </div>
          <div className="rounded-xl border border-brand-400/40 bg-brand-400/10 p-3">
            <div className="font-display text-2xl font-extrabold tabular-nums text-brand-300">
              {summary.unansweredTotal}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-mute">Unanswered</div>
          </div>
          <div className="rounded-xl border border-line bg-night-700/60 p-3">
            <div className="font-display text-2xl font-extrabold tabular-nums text-paper">
              {summary.totalSubs}
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-mute">Total parts</div>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {summary.questions.map((qr, idx) => (
            <div
              key={qr.n}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-night-700/50 px-3.5 py-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md font-display text-xs font-bold ${
                      qr.complete ? "bg-teal-400/20 text-teal-300" : "bg-brand-400/20 text-brand-300"
                    }`}
                  >
                    {qr.n}
                  </span>
                  <span className="truncate font-display text-sm font-bold text-paper">{qr.title}</span>
                  <span className="text-xs font-semibold tabular-nums text-mute">
                    ({qr.answered}/{qr.total})
                  </span>
                </div>
                {!qr.complete && (
                  <p className="mt-1 text-xs text-brand-300">
                    Unanswered: {qr.unansweredLabels.join(", ")}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onJump(idx)}
                className="rounded-lg border border-line bg-night-600 px-3 py-1.5 text-xs font-bold text-paper transition hover:border-brand-400/60 hover:text-brand-300"
              >
                {qr.complete ? "Review" : "Answer"}
              </button>
            </div>
          ))}
        </div>

        {summary.unansweredTotal > 0 && (
          <p className="mt-3 text-xs text-mute">
            Unanswered parts receive 0 marks and are listed as unanswered in your results.
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-night-700/70 px-5 py-2.5 text-sm font-bold text-paper transition hover:border-sky-400/50 hover:text-sky-300"
          >
            <Icon name="arrowL" size={15} /> Back to Questions
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid="confirm-submit-btn"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-400 px-6 py-2.5 font-display text-sm font-bold text-[#221604] shadow-lg shadow-brand-400/20 transition hover:bg-brand-300 active:scale-[0.98]"
          >
            <Icon name="check" size={15} /> Confirm & Submit Exam
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- exam view ---------- */

export function ExamView({
  name, answers, remaining, qIndex, onGo, onAnswer, onSubmit, muted, onToggleMute,
}: {
  name: string;
  answers: Record<string, string>;
  remaining: number;
  qIndex: number;
  onGo: (i: number) => void;
  onAnswer: (id: string, v: string) => void;
  onSubmit: () => void;
  muted: boolean;
  onToggleMute: () => void;
}) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const q = QUESTIONS[qIndex];
  const doneCounts = QUESTIONS.map((qq) => answeredSubs(qq, answers));
  const fullDone = doneCounts.filter((c, i) => c === QUESTIONS[i].subs.length).length;
  const totalAnswered = doneCounts.reduce((a, b) => a + b, 0);
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    topRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [qIndex]);

  const timerCls =
    remaining <= 60 ? "timer-danger" : remaining <= 300 ? "timer-warn" : "";

  return (
    <div className="mx-auto max-w-4xl px-3 pb-4 sm:px-6">
      {/* sticky header */}
      <header className="sticky top-0 z-40 -mx-3 border-b border-line/70 bg-night-900/90 px-3 py-2.5 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden min-w-0 md:block">
            <div className="font-display text-sm font-bold leading-tight text-paper">English Exam</div>
            <div className="truncate text-[11px] text-mute">{name}</div>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-xl border border-line bg-night-700/80 px-3 py-2 font-display text-base font-bold tabular-nums ${timerCls || "text-sky-300"}`} aria-label="Time remaining">
            <Icon name="clock" size={16} />
            {fmtClock(remaining)}
          </span>
          <span className="hidden items-center gap-1.5 rounded-xl border border-line bg-night-700/80 px-3 py-2 text-[13px] font-bold text-mute sm:inline-flex">
            <Icon name="grid" size={14} className="text-teal-300" />
            {fullDone}/10 answered
          </span>
          <div className="flex-1" />
          <MuteButton muted={muted} onToggle={onToggleMute} />
          <button
            type="button"
            onClick={() => setReviewOpen(true)}
            className="hidden items-center gap-1.5 rounded-xl border border-line bg-night-700/80 px-3.5 py-2.5 text-xs font-bold text-paper transition hover:border-teal-400/50 hover:text-teal-300 sm:inline-flex"
          >
            <Icon name="list" size={14} className="text-brand-400" />
            Review Answers
          </button>
          <button
            type="button" onClick={() => setReviewOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-400 px-4 py-2.5 font-display text-sm font-bold text-[#221604] shadow-lg shadow-brand-400/20 transition hover:bg-brand-300 active:scale-[0.97] sm:px-5"
          >
            <Icon name="check" size={15} />
            Submit Exam
          </button>
        </div>
        {/* progress bar */}
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-night-600">
          <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-brand-400 transition-all duration-500"
            style={{ width: `${(totalAnswered / TOTAL_SUBS) * 100}%` }} />
        </div>
      </header>

      <div ref={topRef} className="scroll-mt-24 pt-4" />

      {/* question pills */}
      <nav aria-label="Question navigation" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {QUESTIONS.map((qq, i) => {
          const done = doneCounts[i];
          const full = done === qq.subs.length;
          const partial = done > 0 && !full;
          return (
            <button
              key={qq.n} type="button" onClick={() => onGo(i)}
              aria-label={`Question ${qq.n}${full ? ", answered" : partial ? ", partly answered" : ", not answered"}`}
              aria-current={i === qIndex ? "step" : undefined}
              className={`pill ${full ? "pill-full" : partial ? "pill-partial" : ""} ${i === qIndex ? "pill-current" : ""}`}
            >
              {qq.n}
              {partial && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand-400" />}
            </button>
          );
        })}
        <span className="ml-auto hidden items-center gap-3 text-[11px] text-mute sm:flex">
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-brand-400" /> answered</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded border border-brand-400/60" /> partial</span>
          <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded border border-line" /> empty</span>
        </span>
      </nav>

      {/* current question */}
      <div className="mt-4">
        <QuestionCard q={q} answers={answers} onAnswer={onAnswer} />
      </div>

      {/* prev / next */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button" onClick={() => onGo(qIndex - 1)} disabled={qIndex === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-night-700/70 px-4 py-2.5 text-sm font-bold text-paper transition hover:border-sky-400/50 hover:text-sky-300 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Icon name="chevronL" size={15} /> Previous
        </button>
        <span className="text-xs font-bold text-mute">Question {q.n} of {QUESTIONS.length}</span>
        {qIndex < QUESTIONS.length - 1 ? (
          <button
            type="button" onClick={() => onGo(qIndex + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-night-700/70 px-4 py-2.5 text-sm font-bold text-paper transition hover:border-sky-400/50 hover:text-sky-300 active:scale-[0.97]"
          >
            Next <Icon name="chevronR" size={15} />
          </button>
        ) : (
          <button
            type="button" onClick={() => setReviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-400 px-4 py-2.5 font-display text-sm font-bold text-[#221604] transition hover:bg-brand-300 active:scale-[0.97]"
          >
            <Icon name="check" size={15} /> Submit Exam
          </button>
        )}
      </div>

      {reviewOpen && (
        <ReviewModal
          name={name}
          answers={answers}
          onJump={(idx) => {
            onGo(idx);
            setReviewOpen(false);
          }}
          onCancel={() => setReviewOpen(false)}
          onConfirm={() => {
            setReviewOpen(false);
            onSubmit();
          }}
        />
      )}

      <ContactStrip />
    </div>
  );
}
