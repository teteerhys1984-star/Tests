import { useState } from "react";
import type { CSSProperties } from "react";
import { EXAM_TITLE } from "../config";
import { QUESTIONS, SUB_COUNT, TEST_META } from "../data/testC";
import ContactBar from "./ContactBar";
import { IconBook, IconCheck, IconHeart, IconPencil, IconSparkle, IconStar, IconVolume, IconVolumeOff } from "./Icons";

type Props = {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
  onTeacher: () => void;
};

const RULES = [
  "Enter your name to begin; no other personal details are requested.",
  `${QUESTIONS.length} questions · ${SUB_COUNT} parts · ${TEST_META.totalPoints} marks in total.`,
  "Your answers are saved on this device so you can resume later.",
  "There is no countdown; elapsed time is recorded only for the result report.",
  "Review your answers before final submission. Explanations appear after submission.",
];

export default function StartScreen({ initialName, muted, onToggleMute, onStart, onTeacher }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Enter your name (at least two characters) to continue.");
      return;
    }
    onStart(trimmed);
  };

  return (
    <div className="min-h-dvh flex flex-col" dir="ltr">
      <header className="no-print mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-white shadow-[0_8px_18px_-8px_rgba(115,86,156,0.7)]">
            <IconBook size={22} />
          </span>
          <div>
            <div className="font-display text-lg font-extrabold leading-tight text-ink">{EXAM_TITLE}</div>
            <div className="text-xs font-bold text-inksoft">Grade 5 · Semester 1 · English</div>
          </div>
        </div>
        <button
          onClick={onToggleMute}
          aria-label={muted ? "Turn sound on" : "Mute sound"}
          className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-inksoft transition-all hover:border-lilac hover:text-primary"
        >
          {muted ? <IconVolumeOff size={19} /> : <IconVolume size={19} />}
        </button>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-4 pt-8 sm:pt-12">
        <div className="card anim-rise relative overflow-hidden">
          <div className="grid md:grid-cols-[1.15fr_0.85fr]">
            <div className="p-6 sm:p-9">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-blush-soft px-4 py-1.5 text-sm font-extrabold text-[#a4567c]">
                <IconSparkle size={16} />
                NORM3 · Semester 1
              </div>
              <h1 className="font-display text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
                Welcome to
                <span className="mx-2 inline-block text-primary">Grade 5 English</span>
              </h1>
              <p className="mt-3 max-w-md text-base font-semibold leading-relaxed text-inksoft">
                Unit 1 · At School and Unit 2 · Family. Answer vocabulary, reading, grammar and pronunciation questions.
              </p>

              <div className="mt-6">
                <label htmlFor="student-name" className="mb-2 block text-sm font-extrabold text-ink">
                  Student name <span className="text-bad">*</span>
                </label>
                <input
                  id="student-name"
                  value={name}
                  onChange={(event) => { setName(event.target.value); if (error) setError(""); }}
                  onKeyDown={(event) => event.key === "Enter" && submit()}
                  placeholder="Enter your name"
                  dir="auto"
                  maxLength={48}
                  autoComplete="name"
                  className="w-full max-w-sm rounded-xl border-[1.5px] border-line bg-surface px-4 py-2.5 text-left font-body text-[15px] font-bold text-ink outline-none transition-all placeholder:text-inksoft/50 focus:border-primary focus:ring-4 focus:ring-primary/15"
                />
                {error && <p className="anim-pop mt-2 text-sm font-bold text-bad" role="alert">{error}</p>}
              </div>

              <button
                onClick={submit}
                className="group mt-6 inline-flex items-center gap-3 rounded-2xl bg-primary px-8 py-3.5 text-lg font-extrabold text-white shadow-[0_14px_28px_-12px_rgba(115,86,156,0.65)] transition-all hover:-translate-y-0.5 hover:bg-primary-deep active:translate-y-0"
              >
                <IconPencil size={21} className="transition-transform group-hover:-rotate-12" />
                Start exam
              </button>

              <ul className="mt-8 space-y-2.5 border-t border-dashed border-line pt-6">
                {RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5 text-sm font-semibold leading-relaxed text-inksoft">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-teal-soft text-teal-deep">
                      <IconCheck size={12} />
                    </span>
                    {rule}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative hidden flex-col items-center justify-center gap-5 bg-canvas2 p-8 md:flex">
              <span className="anim-floaty absolute right-8 top-8 text-blush" style={{ "--tilt": "-8deg" } as CSSProperties}>
                <IconHeart size={26} />
              </span>
              <span className="anim-floaty absolute left-10 top-16 text-sun-deep" style={{ "--tilt": "10deg", animationDelay: "0.7s" } as CSSProperties}>
                <IconStar size={30} />
              </span>
              <span className="anim-floaty absolute bottom-10 right-12 text-teal" style={{ "--tilt": "6deg", animationDelay: "1.3s" } as CSSProperties}>
                <IconPencil size={26} />
              </span>

              <div className="anim-floaty card w-56 rotate-[-3deg] p-5" style={{ "--tilt": "-3deg" } as CSSProperties}>
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-display text-sm font-extrabold text-primary">Exam overview</span>
                  <IconBook size={18} className="text-lilac" />
                </div>
                <div className="space-y-2 text-[13px] font-bold text-inksoft">
                  <div className="flex justify-between rounded-lg bg-lilac-soft px-3 py-2 text-ink">
                    <span>Questions</span><span className="font-en-display" dir="ltr">{QUESTIONS.length}</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-blush-soft px-3 py-2 text-ink">
                    <span>Total marks</span><span className="font-en-display" dir="ltr">{TEST_META.totalPoints}</span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-teal-soft px-3 py-2 text-ink">
                    <span>Progress saved</span><IconCheck size={16} className="text-teal-deep" />
                  </div>
                  <div className="flex justify-between rounded-lg bg-sun-soft px-3 py-2 text-ink">
                    <span>Countdown</span><span>None</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button onClick={onTeacher} className="text-xs font-bold text-inksoft underline decoration-line underline-offset-4 transition-colors hover:text-primary">
            Teacher area
          </button>
        </div>
      </main>

      <ContactBar />
    </div>
  );
}
