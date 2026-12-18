import type { GradedMain, GradedSub, Status } from "../lib/grading";
import { lessonLabel } from "../data/exam";

const STATUS: Record<Status, { label: string; badge: string; box: string; icon: string }> = {
  correct: { label: "Correct", badge: "bg-emerald-500 text-white", box: "border-emerald-300 bg-emerald-50", icon: "✓" },
  incorrect: { label: "Incorrect", badge: "bg-rose-500 text-white", box: "border-rose-300 bg-rose-50", icon: "✗" },
  unanswered: { label: "Unanswered", badge: "bg-amber-400 text-amber-950", box: "border-amber-300 bg-amber-50", icon: "–" },
};

export function StatusBadge({ status }: { status: Status }) {
  const s = STATUS[status];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-extrabold ${s.badge}`}>
      <span aria-hidden="true">{s.icon}</span> {s.label}
    </span>
  );
}

function SubReview({ g, label, shared, showSource }: { g: GradedSub; label: string; shared: boolean; showSource: boolean }) {
  const s = STATUS[g.status];
  const arabic = g.sub.promptLang === "ar";
  return (
    <li
      className={`print-avoid-break rounded-2xl border-4 p-3 sm:p-4 ${s.box}`}
      data-testid={`review-${g.sub.id}`}
      data-status={g.status}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white font-display text-base font-extrabold text-violet-700 shadow-sm">
            {label}
          </span>
          {arabic ? (
            <p dir="rtl" lang="ar" className="flex-1 text-right text-2xl font-bold text-violet-900">
              {g.sub.prompt}
            </p>
          ) : (
            <p className="flex-1 whitespace-pre-line pt-0.5 font-bold text-violet-900">{g.sub.prompt}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={g.status} />
          <span className="rounded-full bg-white px-2.5 py-1 text-sm font-extrabold text-violet-700">{g.marks} / 1</span>
        </div>
      </div>

      {g.sub.options && !shared && (
        <ul className="mt-2 grid gap-1 text-sm font-semibold text-violet-800/90 sm:grid-cols-2">
          {g.sub.options.map((o) => (
            <li key={o.letter}>
              <span className="font-extrabold">{o.letter}.</span> {o.text}
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-3 grid gap-2 text-sm sm:text-base">
        <div className="rounded-xl bg-white/80 px-3 py-2">
          <dt className="text-xs font-extrabold uppercase tracking-wide text-violet-500">Student's answer</dt>
          <dd className="font-bold text-violet-900" data-testid={`student-${g.sub.id}`}>
            {g.studentText}
          </dd>
        </div>
        <div className="rounded-xl bg-white/80 px-3 py-2">
          <dt className="text-xs font-extrabold uppercase tracking-wide text-emerald-600">Correct answer</dt>
          <dd className="font-bold text-emerald-800" data-testid={`correct-${g.sub.id}`}>
            {g.correctText}
          </dd>
        </div>
        <div className="rounded-xl bg-white/80 px-3 py-2">
          <dt className="text-xs font-extrabold uppercase tracking-wide text-pink-500">Explanation</dt>
          <dd className="font-semibold text-violet-900/90">{g.sub.explanation}</dd>
        </div>
        {showSource && (
          <div className="rounded-xl bg-white/80 px-3 py-2">
            <dt className="text-xs font-extrabold uppercase tracking-wide text-sky-600">Source</dt>
            <dd className="font-semibold text-violet-900/90">
              {lessonLabel(g.sub.source.lesson)} — {g.sub.source.location}
            </dd>
          </div>
        )}
      </dl>
    </li>
  );
}

export default function Review({ mains, showSource = false }: { mains: GradedMain[]; showSource?: boolean }) {
  return (
    <div className="space-y-5">
      {mains.map((m) => (
        <section
          key={m.main.id}
          className="print-avoid-break rounded-3xl border-4 border-white bg-white/95 p-4 shadow-lg sm:p-5"
          data-testid={`review-main-${m.number}`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-extrabold text-violet-800">Question {m.number}</h3>
            <span className="rounded-full bg-violet-100 px-3 py-1 text-sm font-extrabold text-violet-700">
              {m.marks} / {m.maxMarks}
            </span>
          </div>
          <p className="mt-0.5 text-sm font-bold text-violet-900/70">{m.main.instruction}</p>
          {m.main.passage && (
            <details className="mt-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-950">
              <summary className="cursor-pointer font-extrabold text-amber-800">Reading text: {m.main.passage.title}</summary>
              {m.main.passage.paragraphs.map((p, i) => (
                <p key={i} className="mt-2 font-semibold leading-relaxed">
                  {p}
                </p>
              ))}
            </details>
          )}
          {m.main.sharedOptions && (
            <p className="mt-2 rounded-xl bg-sky-50 px-3 py-2 text-sm font-bold text-sky-900">
              {m.main.sharedOptions.map((o) => `${o.letter}. ${o.text}`).join("   ·   ")}
            </p>
          )}
          <ul className="mt-3 space-y-3">
            {m.subs.map((g, i) => (
              <SubReview
                key={g.sub.id}
                g={g}
                label={`${m.number}.${String.fromCharCode(97 + i)}`}
                shared={!!m.main.sharedOptions}
                showSource={showSource}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
