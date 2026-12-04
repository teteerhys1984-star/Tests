import { useState } from "react";
import { EXAM_META, LESSONS, TOTAL_MARKS, QUESTIONS } from "./data";
import { Icon } from "./icons";
import { ContactStrip, MuteButton } from "./ui";

const FLOATERS = [
  { icon: "tv", cls: "left-[4%] top-[6%] text-sky-400", delay: "0s" },
  { icon: "flask", cls: "right-[6%] top-[12%] text-teal-300", delay: "0.8s" },
  { icon: "book", cls: "left-[10%] bottom-[18%] text-brand-400", delay: "1.6s" },
  { icon: "eye", cls: "right-[12%] bottom-[8%] text-rose-300", delay: "2.4s" },
  { icon: "ball", cls: "left-[42%] top-[2%] text-teal-300", delay: "3.2s" },
  { icon: "music", cls: "right-[38%] bottom-[2%] text-sky-400", delay: "4s" },
];

export function Welcome({
  muted, onToggleMute, onStart, onTeacher,
}: {
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
  onTeacher: () => void;
}) {
  const [name, setName] = useState("");
  const ready = name.trim().length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      {/* top bar */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-night-700/60 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-mute">
          <Icon name="award" size={14} className="text-brand-400" />
          {EXAM_META.grade} · {EXAM_META.unit} · {EXAM_META.scope}
        </span>
        <MuteButton muted={muted} onToggle={onToggleMute} />
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        {/* left: exam cover */}
        <div>
          <p className="font-display text-sm font-semibold uppercase tracking-[0.3em] text-teal-300">
            Interactive examination
          </p>
          <h1 className="mt-2 font-display text-5xl font-extrabold leading-[1.05] text-paper sm:text-6xl">
            English <span className="text-brand-400">Exam</span>
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mute">
            Ten questions covering the whole unit — school life, the five senses,
            daily routines and TV programmes. Read carefully and do your best!
          </p>

          {/* lesson chips */}
          <div className="mt-5 flex flex-wrap gap-2">
            {Object.entries(LESSONS).map(([n, title]) => (
              <span key={n} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-night-700/50 px-3 py-1 text-xs font-semibold text-mute">
                <span className="grid h-4.5 w-4.5 place-items-center rounded-full bg-brand-400/15 font-display text-[10px] font-bold text-brand-300">{n}</span>
                {title}
              </span>
            ))}
          </div>

          {/* meta chips */}
          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { icon: "grid", label: `${QUESTIONS.length} Questions` },
              { icon: "star", label: `${TOTAL_MARKS} Marks` },
              { icon: "clock", label: `${EXAM_META.durationSec / 60} Minutes` },
              { icon: "refresh", label: "Auto-save" },
            ].map((c) => (
              <div key={c.label} className="flex items-center gap-2.5 rounded-xl border border-line bg-night-700/50 px-3 py-2.5">
                <span className="text-teal-300"><Icon name={c.icon} size={17} /></span>
                <span className="text-[13px] font-bold text-paper">{c.label}</span>
              </div>
            ))}
          </div>

          {/* instructions */}
          <div className="mt-6 rounded-2xl border border-line bg-night-800/70 p-5">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-paper">
              <Icon name="list" size={17} className="text-brand-400" /> Before you start
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-mute">
              {[
                "The timer starts when you press Start Exam. You have 40 minutes.",
                "Answer every part of each question. Use the numbered buttons to move between questions.",
                "Your answers save automatically on this device — you can safely refresh the page.",
                "Press Submit Exam when you finish. Your results appear immediately.",
              ].map((t, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-400/15 font-display text-[11px] font-bold text-teal-300">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* name + start */}
          <form
            className="mt-6"
            onSubmit={(e) => { e.preventDefault(); if (ready) onStart(name.trim()); }}
          >
            <label htmlFor="student-name" className="mb-1.5 block text-sm font-bold text-paper">
              Student name
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute">
                  <Icon name="user" size={17} />
                </span>
                <input
                  id="student-name" type="text" value={name} maxLength={60}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Type your name…"
                  autoComplete="off"
                  className="w-full rounded-xl border border-line bg-night-700/70 py-3 pl-10 pr-4 text-[15px] font-semibold text-paper placeholder:text-mute/60 outline-none transition focus:border-brand-400/70 focus:ring-2 focus:ring-brand-400/20"
                />
              </div>
              <button
                type="submit" disabled={!ready}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-400 px-7 py-3 font-display text-base font-bold text-[#221604] shadow-lg shadow-brand-400/20 transition hover:bg-brand-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
              >
                <Icon name="play" size={16} filled />
                Start Exam
              </button>
            </div>
            <p className="mt-2 text-xs text-mute">
              Your name is the only information you need to enter.
            </p>
          </form>

          <button
            type="button" onClick={onTeacher}
            className="mt-5 inline-flex items-center gap-2 rounded-xl border border-line bg-night-700/50 px-4 py-2 text-sm font-semibold text-mute transition hover:border-teal-400/50 hover:text-teal-300"
          >
            <Icon name="lock" size={15} />
            Teacher Area
          </button>
        </div>

        {/* right: decorative exam paper */}
        <div className="relative hidden min-h-[460px] lg:block" aria-hidden="true">
          {FLOATERS.map((f) => (
            <span key={f.icon} className={`floater absolute ${f.cls}`} style={{ animationDelay: f.delay }}>
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-line bg-night-700/80 shadow-lg shadow-black/30">
                <Icon name={f.icon} size={22} />
              </span>
            </span>
          ))}
          <div className="paper-tilt absolute left-1/2 top-1/2 w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-gradient-to-b from-night-600 to-night-800 p-5 shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-400 font-display text-sm font-extrabold text-[#221604]">Q1</span>
              <span className="rounded-full border border-teal-400/40 bg-teal-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-300">Unit 1</span>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-2.5 w-11/12 rounded-full bg-line/80" />
              <div className="h-2.5 w-3/4 rounded-full bg-line/60" />
            </div>
            <div className="mt-5 space-y-2.5">
              {["A", "B", "C", "D"].map((k, i) => (
                <div key={k} className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 ${i === 1 ? "border-brand-400/70 bg-brand-400/10" : "border-line bg-night-700/60"}`}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full font-display text-[11px] font-bold ${i === 1 ? "bg-brand-400 text-[#221604]" : "bg-night-600 text-mute"}`}>{k}</span>
                  <div className={`h-2 flex-1 rounded-full ${i === 1 ? "bg-brand-400/40" : "bg-line/70"}`} />
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-3.5">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-mute"><Icon name="clock" size={13} className="text-sky-400" /> 40:00</span>
              <span className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <span key={i} className={`h-2 w-2 rounded-full ${i < 3 ? "bg-brand-400" : "bg-line"}`} />
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>

      <ContactStrip />
    </div>
  );
}
