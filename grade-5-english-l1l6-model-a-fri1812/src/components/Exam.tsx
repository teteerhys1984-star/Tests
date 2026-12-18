import { useEffect, useRef, useState } from "react";
import { EXAM_TITLE, QUESTIONS, TOTAL_MARKS } from "../data/exam";
import { countAnswered, mainAnsweredCount, type Answers } from "../lib/grading";
import { getMuted, setMuted } from "../lib/sound";
import { SubInput } from "./Inputs";
import { SpeakerIcon, Star, Sparkle } from "./Decor";

type Props = {
  name: string;
  answers: Answers;
  current: number;
  onAnswer: (id: string, value: string) => void;
  onGo: (index: number) => void;
  onSubmit: () => void;
};

export default function Exam({ name, answers, current, onAnswer, onGo, onSubmit }: Props) {
  const [muted, setMutedState] = useState(getMuted());
  const topRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const q = QUESTIONS[current];
  const answered = countAnswered(answers);
  const pct = Math.round((answered / TOTAL_MARKS) * 100);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [current]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  return (
    <div className="relative z-10 mx-auto w-full max-w-3xl px-3 pb-4 pt-3 sm:px-4 sm:pt-5">
      <div ref={topRef} className="scroll-mt-2" />
      {/* Header */}
      <header className="rounded-[1.75rem] border-4 border-white bg-white/90 p-3 shadow-[0_12px_40px_rgba(167,139,250,0.3)] backdrop-blur sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-extrabold leading-tight text-violet-700 sm:text-2xl">{EXAM_TITLE}</h1>
            <p className="truncate text-sm font-bold text-pink-600" data-testid="student-name-label">
              Student: {name}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            data-testid="mute-button"
            className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-violet-100 px-4 font-extrabold text-violet-700 transition hover:bg-violet-200 active:scale-95"
          >
            <SpeakerIcon muted={muted} />
            <span className="hidden text-sm sm:inline">{muted ? "Sound off" : "Sound on"}</span>
          </button>
        </div>

        {/* Progress */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-sm font-extrabold text-violet-800">
            <span data-testid="answered-count">
              {answered} of {TOTAL_MARKS} answered
            </span>
            <span className="text-pink-600">
              Question {current + 1} of {QUESTIONS.length}
            </span>
          </div>
          <div
            className="h-5 overflow-hidden rounded-full bg-violet-100"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={TOTAL_MARKS}
            aria-valuenow={answered}
            aria-label="Answered parts"
          >
            <div
              className="relative h-full rounded-full bg-gradient-to-r from-pink-400 via-fuchsia-400 to-violet-500 transition-all duration-500"
              style={{ width: `${pct}%` }}
            >
              {pct > 8 && <Star className="absolute -right-1 -top-1 h-7 w-7" />}
            </div>
          </div>
        </div>

        {/* Navigator */}
        <nav aria-label="Question navigator" className="mt-3">
          <ol className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-15">
            {QUESTIONS.map((m, i) => {
              const n = mainAnsweredCount(m, answers);
              const isCur = i === current;
              const state = n === 3 ? "All 3 parts answered" : n > 0 ? `${n} of 3 parts answered` : "Not answered yet";
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onGo(i)}
                    aria-current={isCur ? "step" : undefined}
                    aria-label={`Go to question ${i + 1}. ${state}`}
                    data-testid={`nav-${i + 1}`}
                    data-state={n === 3 ? "full" : n > 0 ? "partial" : "empty"}
                    className={`relative flex h-11 w-full items-center justify-center rounded-xl border-[3px] font-display text-lg font-extrabold transition active:scale-95 ${
                      isCur ? "scale-105 ring-4 ring-amber-300 " : ""
                    }${
                      n === 3
                        ? "border-violet-600 bg-violet-600 text-white"
                        : n > 0
                          ? "border-pink-400 bg-pink-200 text-pink-800"
                          : "border-violet-200 bg-white text-violet-500 hover:bg-violet-50"
                    }`}
                  >
                    {i + 1}
                  </button>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-violet-700/80">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-violet-600" /> All parts answered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-pink-200 ring-2 ring-pink-400" /> Some parts answered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded bg-white ring-2 ring-violet-200" /> Not answered
            </span>
          </p>
        </nav>
      </header>

      {/* Question card */}
      <main key={q.id} className="mt-4 animate-rise rounded-[1.75rem] border-4 border-white bg-white/95 p-4 shadow-[0_16px_50px_rgba(167,139,250,0.3)] sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-400 to-violet-500 font-display text-3xl font-extrabold text-white shadow-md">
            {current + 1}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-xl font-extrabold leading-tight text-violet-800 sm:text-2xl">Question {current + 1}</h2>
            <p className="mt-0.5 text-base font-bold text-violet-900/80">{q.instruction}</p>
          </div>
        </div>

        {q.passage && (
          <section
            aria-label="Reading text"
            data-testid="passage"
            className="relative mt-4 overflow-hidden rounded-3xl border-4 border-amber-200 bg-amber-50 p-4 sm:p-5"
          >
            <Sparkle className="absolute -right-2 -top-2 h-10 w-10 opacity-70" color="#fcd34d" />
            <h3 className="font-display text-lg font-extrabold text-amber-800">{q.passage.title}</h3>
            {q.passage.paragraphs.map((p, i) => (
              <p key={i} className="mt-2 text-base font-semibold leading-relaxed text-amber-950 sm:text-lg">
                {p}
              </p>
            ))}
          </section>
        )}

        {q.sharedOptions && (
          <ul className="mt-4 grid grid-cols-2 gap-2 rounded-3xl bg-sky-50 p-3 sm:grid-cols-4" aria-label="Clock times">
            {q.sharedOptions.map((o) => (
              <li key={o.letter} className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 font-extrabold text-sky-900 shadow-sm">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-200 font-display text-base">{o.letter}</span>
                <span className="text-lg">{o.text}</span>
              </li>
            ))}
          </ul>
        )}

        <ol className="mt-5 space-y-4">
          {q.items.map((s, i) => {
            const letter = String.fromCharCode(97 + i);
            const val = answers[s.id] ?? "";
            const has = val.trim() !== "";
            return (
              <li
                key={s.id}
                data-testid={`sub-${s.id}`}
                className={`rounded-3xl border-4 p-3.5 sm:p-4 ${has ? "border-violet-200 bg-violet-50/60" : "border-pink-100 bg-pink-50/40"}`}
              >
                <div className="mb-3 flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-300 font-display text-lg font-extrabold text-amber-900">
                    {letter}
                  </span>
                  {s.promptLang === "ar" ? (
                    <p
                      dir="rtl"
                      lang="ar"
                      className="flex-1 text-right text-3xl font-bold leading-snug text-violet-900 sm:text-4xl"
                      data-testid={`${s.id}-prompt`}
                    >
                      {s.prompt}
                    </p>
                  ) : (
                    <p className="flex-1 whitespace-pre-line pt-0.5 text-lg font-bold leading-snug text-violet-900 sm:text-xl" data-testid={`${s.id}-prompt`}>
                      {s.prompt}
                    </p>
                  )}
                </div>
                <SubInput
                  sub={s}
                  value={val}
                  onChange={(v) => onAnswer(s.id, v)}
                  lettersOnly={!!q.sharedOptions}
                  label={`Question ${current + 1}, part ${letter}`}
                />
              </li>
            );
          })}
        </ol>
      </main>

      {/* Navigation */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onGo(current - 1)}
          disabled={current === 0}
          data-testid="prev-button"
          className="rounded-full border-4 border-white bg-violet-500 px-4 py-3.5 font-display text-lg font-extrabold text-white shadow-[0_6px_0_#6d28d9] transition active:translate-y-1 active:shadow-[0_2px_0_#6d28d9] disabled:cursor-not-allowed disabled:bg-violet-200 disabled:shadow-[0_6px_0_#ddd6fe]"
        >
          ← Previous
        </button>
        <button
          type="button"
          onClick={() => onGo(current + 1)}
          disabled={current === QUESTIONS.length - 1}
          data-testid="next-button"
          className="rounded-full border-4 border-white bg-pink-500 px-4 py-3.5 font-display text-lg font-extrabold text-white shadow-[0_6px_0_#be185d] transition active:translate-y-1 active:shadow-[0_2px_0_#be185d] disabled:cursor-not-allowed disabled:bg-pink-200 disabled:shadow-[0_6px_0_#fbcfe8]"
        >
          Next →
        </button>
      </div>
      <button
        type="button"
        onClick={onSubmit}
        data-testid="submit-button"
        className="mt-4 w-full rounded-full border-4 border-white bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 px-6 py-4 font-display text-xl font-extrabold text-white shadow-[0_8px_0_#c2410c] transition active:translate-y-1 active:shadow-[0_3px_0_#c2410c] hover:brightness-105"
      >
        Submit Exam
      </button>
    </div>
  );
}
