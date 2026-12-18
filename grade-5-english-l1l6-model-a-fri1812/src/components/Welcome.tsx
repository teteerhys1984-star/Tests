import { useState } from "react";
import { EXAM_SUBTITLE, EXAM_TITLE, QUESTIONS, TOTAL_MARKS } from "../data/exam";
import { Hero, Sparkle, Star } from "./Decor";

type Props = {
  initialName: string;
  onStart: (name: string) => void;
};

export default function Welcome({ initialName, onStart }: Props) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim().replace(/\s+/g, " ");
    if (!clean) {
      setError("Please type your name to start the exam.");
      return;
    }
    setError("");
    onStart(clean);
  };

  return (
    <main className="relative z-10 mx-auto w-full max-w-xl px-4 pb-6 pt-6 sm:pt-10">
      <div className="animate-rise rounded-[2rem] border-4 border-white bg-white/85 p-5 shadow-[0_20px_60px_rgba(167,139,250,0.35)] backdrop-blur sm:p-8">
        <Hero />
        <div className="mt-4 text-center">
          <h1 className="font-display text-balance text-3xl font-extrabold leading-tight text-violet-700 sm:text-4xl">{EXAM_TITLE}</h1>
          <p className="mt-1 inline-flex items-center gap-2 rounded-full bg-pink-100 px-4 py-1 text-sm font-extrabold text-pink-600">
            <Star className="h-4 w-4" /> {EXAM_SUBTITLE} <Sparkle className="h-4 w-4" />
          </p>
        </div>

        <form onSubmit={submit} noValidate className="mt-6">
          <label htmlFor="student-name" className="mb-2 block text-base font-extrabold text-violet-800">
            Student Name
          </label>
          <input
            id="student-name"
            name="studentName"
            type="text"
            value={name}
            maxLength={60}
            autoComplete="off"
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError("");
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "name-error" : undefined}
            placeholder="Type your name here"
            className="w-full rounded-2xl border-4 border-violet-200 bg-violet-50/60 px-4 py-3.5 text-lg font-bold text-violet-900 placeholder:text-violet-300 focus:border-pink-400 focus:bg-white focus:outline-none"
          />
          {error && (
            <p id="name-error" role="alert" className="mt-2 rounded-xl bg-amber-100 px-3 py-2 text-sm font-bold text-amber-800">
              {error}
            </p>
          )}

          <ul className="mt-5 space-y-2 text-sm font-semibold text-violet-900/80 sm:text-base">
            <li className="flex gap-2">
              <span className="mt-0.5 text-pink-500">★</span>
              <span>
                There are {QUESTIONS.length} questions with {TOTAL_MARKS} small parts in total.
              </span>
            </li>
            <li className="flex gap-2">
              <span className="mt-0.5 text-pink-500">★</span>
              <span>Your answers are saved automatically on this device.</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-0.5 text-pink-500">★</span>
              <span>You can go back to any question before you finish.</span>
            </li>
            <li className="flex gap-2">
              <span className="mt-0.5 text-pink-500">★</span>
              <span>Press Submit Exam when you are ready to see your results.</span>
            </li>
          </ul>

          <button
            type="submit"
            className="mt-6 w-full rounded-full bg-gradient-to-r from-pink-500 to-violet-500 px-6 py-4 font-display text-xl font-extrabold text-white shadow-[0_8px_0_#7c3aed] transition active:translate-y-1 active:shadow-[0_4px_0_#7c3aed] hover:brightness-105"
          >
            Start Exam
          </button>
        </form>
      </div>
    </main>
  );
}
