import { useState, type FormEvent } from "react";
import { BookPencil, Rocket, SoundIcon, Star } from "./Illustrations";

type Props = {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
};

export default function Intro({ initialName, muted, onToggleMute, onStart }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim().replace(/\s+/g, " ");
    if (!n) {
      setError("Please enter your name to start the exam.");
      return;
    }
    setError("");
    onStart(n);
  };

  return (
    <div className="relative min-h-[calc(100vh-76px)] overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700">
      {/* decorations */}
      <Star className="absolute left-[8%] top-16 h-6 w-6 animate-float-slow text-yellow-300" />
      <Star className="absolute right-[12%] top-28 h-8 w-8 animate-float text-cyan-300" />
      <Star className="absolute bottom-24 left-[18%] h-5 w-5 animate-float text-pink-300" />
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-violet-500/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-cyan-400/30 blur-3xl" />

      <div className="absolute right-4 top-4 z-10">
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={muted}
          aria-label={muted ? "Unmute sounds" : "Mute sounds"}
          className="btn-press inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-extrabold text-white ring-1 ring-white/30 hover:bg-white/25"
        >
          <SoundIcon muted={muted} className="h-4 w-4" />
          <span>{muted ? "Sound off" : "Sound on"}</span>
        </button>
      </div>

      <div className="relative mx-auto grid max-w-5xl items-center gap-8 px-4 pb-12 pt-20 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div className="text-center text-white md:text-left">
          <div className="mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-extrabold ring-1 ring-white/25 md:mx-0">
            <Star className="h-4 w-4 text-yellow-300" /> Ready, steady, go!
          </div>
          <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            English Exam
            <span className="block text-yellow-300">Grade 8</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-lg font-semibold text-indigo-100 md:mx-0">
            15 questions. 3 parts in each one. Take your time, read carefully and do your best.
          </p>
          <ul className="mx-auto mt-5 flex max-w-md flex-wrap justify-center gap-2 text-sm font-bold md:mx-0 md:justify-start">
            <li className="rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20">Answers save automatically</li>
            <li className="rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20">Move between questions freely</li>
          </ul>
          <div className="mt-6 hidden items-end gap-4 md:flex">
            <Rocket className="h-36 w-36 animate-float" />
            <BookPencil className="h-28 w-36 animate-wiggle" />
          </div>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="animate-pop rounded-[2rem] border-2 border-white/60 bg-white p-6 shadow-[0_10px_0_0_rgba(30,27,75,0.35)] sm:p-8"
        >
          <div className="mb-4 flex items-center justify-center gap-4 md:hidden">
            <Rocket className="h-24 w-24 animate-float" />
            <BookPencil className="h-20 w-24 animate-wiggle" />
          </div>
          <label htmlFor="student-name" className="mb-2 block text-lg font-extrabold text-indigo-950">
            Student Name
          </label>
          <input
            id="student-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            autoComplete="off"
            required
            aria-required="true"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "name-error" : undefined}
            placeholder="Type your full name"
            className={`w-full rounded-2xl border-2 bg-indigo-50/60 px-4 py-3.5 text-lg font-bold text-indigo-950 placeholder:font-normal placeholder:text-indigo-300 focus:bg-white ${
              error ? "border-rose-400" : "border-indigo-100 focus:border-indigo-500"
            }`}
          />
          <p id="name-error" role="alert" className="mt-2 min-h-6 text-sm font-bold text-rose-600">
            {error}
          </p>
          <button
            type="submit"
            className="btn-press mt-3 w-full rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-6 py-4 text-xl font-extrabold text-indigo-950 shadow-[0_6px_0_0_rgba(154,52,18,0.55)] hover:brightness-105"
          >
            Start Exam
          </button>
        </form>
      </div>
    </div>
  );
}
