import { Book, Bunny, Star } from "./Deco";
import { TITLE } from "../data/exam";
import { lessonTotals } from "../lib/lessons";
import { fmt, type Status, type Summary } from "../lib/scoring";

export const statusStyle: Record<Status, { label: string; box: string; pill: string }> = {
  correct: { label: "Correct", box: "border-[#7ccf9c] bg-[#eafaf0]", pill: "bg-[#1f8a4c] text-white" },
  partial: { label: "Partly correct", box: "border-[#f0c05a] bg-[#fff6dc]", pill: "bg-[#b9780a] text-white" },
  incorrect: { label: "Incorrect", box: "border-[#f0a0a8] bg-[#fff0f1]", pill: "bg-[#c5283d] text-white" },
  unanswered: { label: "Not answered", box: "border-[#c9c3d6] bg-[#f4f2f8]", pill: "bg-[#6b6485] text-white" },
};

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className={`rounded-2xl border-2 px-3 py-3 text-center ${tone}`}>
      <div className="text-3xl font-black">{value}</div>
      <div className="text-sm font-extrabold">{label}</div>
    </div>
  );
}

function message(p: number): string {
  if (p >= 90) return "Wow! You are an English star!";
  if (p >= 75) return "Great job! You worked very well.";
  if (p >= 50) return "Good work! Keep practising and you will get even better.";
  return "Thank you for trying. Practice makes perfect!";
}

export default function ResultsView({ name, summary }: { name: string; summary: Summary }) {
  const s = summary;
  const ring = 2 * Math.PI * 52;
  return (
    <div className="space-y-6">
      <section className="card relative overflow-hidden p-5 sm:p-8" aria-label="Final result">
        <div className="flex flex-col items-center gap-5 md:flex-row md:items-center">
          <Bunny cheer className="floaty h-40 w-36 shrink-0" />
          <div className="min-w-0 flex-1 text-center md:text-left">
            <p className="text-sm font-extrabold uppercase tracking-wider text-ink-soft">{TITLE}</p>
            <h2 className="break-words text-3xl font-black text-ink sm:text-4xl">Well done, {name}!</h2>
            <p className="mt-1 text-lg font-bold text-violet-deep">{message(s.percentage)}</p>
            <p className="mt-2 text-base font-bold text-ink-soft">Student name: {name}</p>
          </div>
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center" role="img" aria-label={`${s.percentage} percent`}>
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
              <circle cx="60" cy="60" r="52" fill="#fff" stroke="#e9defc" strokeWidth="12" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#e0508f"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ring}
                strokeDashoffset={ring * (1 - s.percentage / 100)}
              />
            </svg>
            <div className="relative text-center">
              <div className="text-3xl font-black text-ink">{s.percentage}%</div>
              <div className="text-xs font-extrabold text-ink-soft">Percentage</div>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-3xl bg-lilac px-4 py-4 text-center">
          <div className="text-sm font-extrabold uppercase tracking-wide text-violet-deep">Final score</div>
          <div className="text-5xl font-black text-ink">
            {fmt(s.score)} <span className="text-3xl text-ink-soft">/ {fmt(s.max)}</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Correct" value={s.correct} tone="border-[#7ccf9c] bg-[#eafaf0] text-[#12643a]" />
          <Stat label="Partly correct" value={s.partial} tone="border-[#f0c05a] bg-[#fff6dc] text-[#7a4f00]" />
          <Stat label="Incorrect" value={s.incorrect} tone="border-[#f0a0a8] bg-[#fff0f1] text-[#9d1b2d]" />
          <Stat label="Not answered" value={s.unanswered} tone="border-[#c9c3d6] bg-[#f4f2f8] text-[#4d4768]" />
        </div>
        <p className="mt-3 text-center text-sm font-semibold text-ink-soft">
          Correct + Partly correct + Incorrect + Not answered = {s.correct + s.partial + s.incorrect + s.unanswered} items. A partly correct answer earns half of the marks.
        </p>
      </section>

      <section className="card p-4 sm:p-6" aria-label="Marks by lesson">
        <h3 className="text-lg font-extrabold text-ink sm:text-xl">Marks by lesson</h3>
        <p className="mt-1 text-sm font-semibold text-ink-soft">
          Every part counts once, under its own source lesson, so nothing is added twice.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {lessonTotals(s).map((l) => (
            <div key={l.title} className="rounded-2xl border-2 border-lilac bg-lilac/40 px-2 py-2 text-center">
              <div className="text-sm font-extrabold text-violet-deep">{l.title}</div>
              <div className="text-lg font-black text-ink">
                {fmt(l.awarded)} <span className="text-sm text-ink-soft">/ {fmt(l.max)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {s.mains.map((m) => (
        <article key={m.main.n} className="card p-4 sm:p-6" aria-label={`Result for question ${m.main.n}`}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet text-2xl font-black text-white">{m.main.n}</span>
            <h3 className="min-w-0 flex-1 text-lg font-extrabold leading-snug text-ink sm:text-xl">{m.main.instruction}</h3>
            <span className="rounded-full bg-butter px-4 py-1.5 text-base font-black text-ink">
              {fmt(m.awarded)} / {fmt(m.max)} marks
            </span>
          </div>

          {m.main.passage && (
            <div className="mt-3 rounded-2xl border-2 border-peach bg-butter p-4">
              <h4 className="flex items-center gap-2 text-lg font-black text-ink">
                <Book className="h-7 w-8" />
                {m.main.passage.title}
              </h4>
              {m.main.passage.paragraphs.map((p, i) => (
                <p key={i} className="mt-1 text-base font-semibold leading-relaxed text-ink">
                  {p}
                </p>
              ))}
            </div>
          )}

          <div className="mt-4 space-y-3">
            {m.subs.map((r) => {
              const st = statusStyle[r.status];
              return (
                <div key={r.sub.id} className={`rounded-2xl border-2 p-4 ${st.box}`}>
                  <div className="flex flex-wrap items-start gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-base font-extrabold text-white">{r.sub.label}</span>
                    <div className="min-w-0 flex-1 text-base font-bold text-ink sm:text-lg">
                      {r.sub.promptAr && (
                        <span className="arabic mr-3 inline-block rounded-xl bg-white px-3 py-1 text-2xl" lang="ar" dir="rtl">
                          {r.sub.promptAr}
                        </span>
                      )}
                      {r.sub.promptAr ? "Write the English word." : r.sub.prompt}
                      {r.sub.clock && <span className="ml-1 text-sm font-semibold text-ink-soft">(clock: {r.sub.clock.h}:{String(r.sub.clock.m).padStart(2, "0")})</span>}
                    </div>
                    <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${st.pill}`}>
                      {st.label} · {fmt(r.awarded)}/{fmt(r.sub.marks)}
                    </span>
                  </div>
                  <dl className="mt-3 grid gap-2 text-base sm:grid-cols-2">
                    <div className="rounded-xl bg-white/80 px-3 py-2">
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">Your answer</dt>
                      <dd className="font-bold text-ink">{r.shown}</dd>
                    </div>
                    <div className="rounded-xl bg-white/80 px-3 py-2">
                      <dt className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">Correct answer</dt>
                      <dd className="font-bold text-ink">
                        {r.sub.answer}
                        {r.sub.accepted && r.sub.accepted.length > 1 && (
                          <span className="block text-sm font-semibold text-ink-soft">Also accepted: {r.sub.accepted.slice(1).join(", ")}</span>
                        )}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2 flex gap-2 text-base font-semibold text-ink">
                    <Star className="mt-1 h-4 w-4 shrink-0" />
                    <span>{r.sub.explanation}</span>
                  </p>
                  {r.status === "partial" && (
                    <p className="mt-1 text-sm font-bold text-[#7a4f00]">
                      {r.sub.kind === "order"
                        ? "Partial credit: most of the words were in the right place, but the sentence was not completely right."
                        : "Partial credit: your spelling was very close to the correct word, but one letter was different."}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      ))}
    </div>
  );
}
