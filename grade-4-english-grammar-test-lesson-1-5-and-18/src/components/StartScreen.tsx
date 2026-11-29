import { useState } from "react";
import { EXAM_TITLE } from "../config";
import { QUESTIONS, TOTAL_MARKS } from "../exam/bank";
import { validateName } from "../exam/storage";
import { AppIcon, Cloud, Mascot, SpeakerIcon, Star } from "./Art";
import { Footer } from "./Footer";

interface Props {
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
}

const TOPICS: { icon: string; text: string }[] = [
  { icon: "blocks", text: "Subject, Verb and Object" },
  { icon: "hand", text: "Pronouns" },
  { icon: "key", text: "Am, Is and Are" },
  { icon: "help", text: "Negatives and questions" },
  { icon: "tag", text: "Nouns and articles" },
  { icon: "palette", text: "Adjectives" },
  { icon: "library", text: "Singular and plural" },
];

export function StartScreen({ muted, onToggleMute, onStart }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = validateName(name);
    if (!v.ok) {
      setError(v.error);
      return;
    }
    setError("");
    onStart(v.name);
  };

  return (
    <div className="mx-auto max-w-3xl px-3 pb-6 pt-4 sm:px-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={muted}
          className="flex min-h-12 items-center gap-2 rounded-2xl border-2 border-sky-200 bg-white px-4 text-sm font-extrabold text-sky-900 active:scale-95"
        >
          <SpeakerIcon muted={muted} />
          {muted ? "Sound: Off" : "Sound: On"}
        </button>
      </div>

      <section className="relative mt-3 overflow-hidden rounded-[2rem] bg-gradient-to-br from-sky-500 via-cyan-500 to-teal-400 px-4 pb-6 pt-6 text-white card-shadow sm:px-8">
        <Cloud className="absolute -left-4 top-3 w-28 opacity-40" />
        <Cloud className="absolute -right-6 bottom-10 w-32 opacity-30" />
        <Star className="twinkle absolute right-6 top-5" size={30} />
        <Star className="twinkle absolute left-8 bottom-8" size={20} color="#fde68a" />
        <div className="relative flex flex-col items-center text-center">
          <Mascot size={120} mood="cheer" className="bob" />
          <h1 className="mt-2 text-3xl font-extrabold leading-tight drop-shadow-sm sm:text-4xl">{EXAM_TITLE}</h1>
          <p className="mt-2 max-w-md text-lg font-bold text-sky-50">Show what you know. Read carefully and do your best!</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm font-extrabold">
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-sky-900">{QUESTIONS.length} questions</span>
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-sky-900">{TOTAL_MARKS} marks</span>
            <span className="rounded-full bg-amber-300 px-3 py-1.5 text-amber-950">Beginner level</span>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-3xl bg-white p-4 card-shadow sm:p-6" aria-labelledby="start-title">
        <h2 id="start-title" className="text-2xl font-extrabold">
          Before you start
        </h2>
        <ul className="mt-3 space-y-2 text-lg font-semibold">
          <li className="flex gap-3">
            <AppIcon name="timer" size={24} className="mt-0.5 shrink-0 text-teal-600" />
            <span>
              The timer starts when you press <b>Start Exam</b>.
            </span>
          </li>
          <li className="flex gap-3">
            <AppIcon name="save" size={24} className="mt-0.5 shrink-0 text-teal-600" />
            <span>Your answers are saved on this device. If you refresh, you can keep going.</span>
          </li>
          <li className="flex gap-3">
            <AppIcon name="eye" size={24} className="mt-0.5 shrink-0 text-teal-600" />
            <span>
              You will see your marks and the correct answers after you press <b>Submit Exam</b>.
            </span>
          </li>
          <li className="flex gap-3">
            <AppIcon name="check" size={24} className="mt-0.5 shrink-0 text-teal-600" />
            <span>
              Review all questions and parts before finishing, then press <b>Submit Exam</b>.
            </span>
          </li>
        </ul>

        <div className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
          {TOPICS.map((t) => (
            <div key={t.text} className="flex items-center gap-3 rounded-2xl bg-sky-50 px-3 py-2 text-base font-bold ring-2 ring-sky-100">
              <AppIcon name={t.icon} size={26} className="shrink-0 text-sky-600" />
              {t.text}
            </div>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6" noValidate>
          <label htmlFor="student-name" className="block text-lg font-extrabold">
            Your name
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            placeholder="Write your name here"
            autoComplete="off"
            autoCorrect="off"
            maxLength={60}
            aria-invalid={!!error}
            aria-describedby={error ? "name-error" : undefined}
            className="mt-2 min-h-14 w-full rounded-2xl border-2 border-sky-300 bg-white px-4 text-xl font-bold placeholder:font-semibold placeholder:text-slate-400 focus:border-sky-600"
          />
          {error && (
            <p id="name-error" role="alert" className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-base font-bold text-rose-800 ring-2 ring-rose-200">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="mt-4 min-h-16 w-full rounded-2xl bg-orange-400 text-2xl font-extrabold text-white shadow-[0_5px_0_#c2410c] active:translate-y-1 active:shadow-none"
          >
            Start Exam
          </button>
        </form>
      </section>

      <Footer showTeacherLink />
    </div>
  );
}
