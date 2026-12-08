import { useState } from "react";
import heroImg from "../assets/start-bg.jpg";
import { ContactStrip, IconArrow, IconLock, IconSound } from "./common";
import { EXAM_TITLE } from "../data/exam";

interface Props {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
  onTeacher: () => void;
}

const FACTS = [
  { k: "15", label: "main questions" },
  { k: "100", label: "total marks" },
  { k: "59", label: "answer items" },
  { k: "0", label: "time limit" },
];

export default function Start({ initialName, muted, onToggleMute, onStart, onTeacher }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) {
      setError("Enter your name to begin the examination.");
      return;
    }
    if (clean.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    setError("");
    onStart(clean);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-navy-950">
      {/* technical surface */}
      <div className="grid-surface pointer-events-none absolute inset-0 opacity-[0.35]" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[52%] lg:block"
        style={{
          backgroundImage: `url(${heroImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center right",
          maskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 34%, #000 72%)",
          WebkitMaskImage: "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.55) 34%, #000 72%)",
          opacity: 0.5,
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/95 lg:bg-gradient-to-r lg:from-navy-950 lg:via-navy-950/85 lg:to-transparent" />

      {/* top bar */}
      <header className="relative z-10 flex items-center justify-between border-b border-line/60 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="live-dot h-2 w-2 rounded-full bg-grass" aria-hidden="true" />
          <span className="font-display text-[11px] font-semibold tracking-[0.22em] text-dim uppercase">
            Examination platform
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Unmute sounds" : "Mute sounds"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-navy-800/80 text-dim transition-colors hover:border-sky/50 hover:text-sky"
          >
            <IconSound on={!muted} />
          </button>
          <button
            type="button"
            onClick={onTeacher}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-line bg-navy-800/80 px-3 text-[12px] font-medium text-dim transition-colors hover:border-amber/50 hover:text-amber"
          >
            <IconLock className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Teacher Area</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl gap-10 px-4 pt-10 pb-4 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pt-16">
        <section>
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-sky/50 px-3 py-1 font-display text-[11px] font-semibold tracking-[0.18em] text-sky uppercase">
              English
            </span>
            <span className="rounded-full border border-line px-3 py-1 font-display text-[11px] font-semibold tracking-[0.18em] text-dim uppercase">
              Grade 8
            </span>
            <span className="rounded-full border border-line px-3 py-1 font-display text-[11px] font-semibold tracking-[0.18em] text-dim uppercase">
              Written paper
            </span>
          </div>

          <h1 className="font-display text-[42px] leading-[0.98] font-bold tracking-[-0.02em] text-fg sm:text-[64px] lg:text-[76px]">
            Grade 8
            <span className="block text-sky">English Examination</span>
          </h1>

          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-dim sm:text-base">
            One integrated paper: vocabulary, reading, grammar and sentence work drawn from your course.
            Answer in English, move freely between questions, and submit whenever you are ready —
            <span className="text-fg"> there is no clock on this examination.</span>
          </p>

          <dl className="mt-8 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.label} className="bg-navy-900 px-4 py-3">
                <dt className="tnum font-display text-2xl font-bold text-fg">{f.k}</dt>
                <dd className="mt-0.5 text-[11px] tracking-wide text-dim uppercase">{f.label}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-7 max-w-xl space-y-2 text-[13.5px] text-dim">
            {[
              "Your answers are saved automatically and restored if you refresh the page.",
              "You can move backwards and forwards between all 15 questions.",
              "Correct answers and explanations are revealed only after you submit.",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-sky" aria-hidden="true" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* name card */}
        <section className="lg:pt-4">
          <form
            onSubmit={submit}
            noValidate
            className="rise rounded-xl border border-line bg-navy-800/95 p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-sm sm:p-7"
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-sm font-semibold tracking-[0.16em] text-fg uppercase">Candidate</h2>
              <span className="font-mono text-[11px] text-dim">01 / 01</span>
            </div>

            <label htmlFor="student-name" className="mt-5 block text-[12px] font-medium tracking-wide text-dim uppercase">
              Student name
            </label>
            <input
              id="student-name"
              type="text"
              value={name}
              autoComplete="name"
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Ahmad Al-Hassan"
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "name-error" : undefined}
              className={`mt-2 w-full rounded-md border bg-navy-900 px-4 py-3.5 font-display text-[16px] text-fg placeholder:text-dim/55 focus:outline-none ${
                error ? "border-amber" : "border-line focus:border-sky"
              }`}
            />
            <div className="mt-2 min-h-[18px]" aria-live="polite">
              {error ? (
                <p id="name-error" className="text-[12.5px] text-amber">
                  {error}
                </p>
              ) : (
                <p className="text-[12px] text-dim/70">This is the only information required.</p>
              )}
            </div>

            <button
              type="submit"
              className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-sky px-5 py-3.5 font-display text-[15px] font-semibold text-navy-950 transition-all hover:bg-[#67d1fa] active:translate-y-px"
            >
              Start examination
              <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-[11.5px] tracking-wide text-dim/80 uppercase">
              <IconLock className="h-3.5 w-3.5" />
              {EXAM_TITLE}
            </div>
          </form>
        </section>
      </main>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-0 sm:px-4">
        <ContactStrip />
      </div>
    </div>
  );
}
