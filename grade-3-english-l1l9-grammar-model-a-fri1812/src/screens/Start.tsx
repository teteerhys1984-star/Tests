import { useState } from "react";
import { Book, Bunny, Butterfly, Flower, Pencil, Scatter, SoundOff, SoundOn, Star } from "../components/Deco";
import Footer from "../components/Footer";
import { TITLE } from "../data/exam";

interface Props {
  name: string;
  muted: boolean;
  onToggleMute: () => void;
  onStart: (name: string) => void;
}

export default function Start({ name, muted, onToggleMute, onStart }: Props) {
  const [value, setValue] = useState(name);
  const [error, setError] = useState("");

  const go = () => {
    const clean = value.trim().replace(/\s+/g, " ");
    if (!clean) {
      setError("Please write your name to start the exam.");
      return;
    }
    onStart(clean);
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <Scatter />
      <div className="relative z-10 mx-auto flex w-full max-w-5xl justify-end px-4 pt-4">
        <button
          type="button"
          onClick={onToggleMute}
          aria-pressed={muted}
          className="flex min-h-11 items-center gap-2 rounded-full border-2 border-lilac bg-white px-4 py-2 text-base font-bold text-violet-deep shadow-sm hover:bg-lilac"
        >
          {muted ? <SoundOff className="h-6 w-6" /> : <SoundOn className="h-6 w-6" />}
          {muted ? "Sound off" : "Sound on"}
        </button>
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-4">
        <div className="relative mt-2 text-center">
          <Star className="twinkle absolute -left-8 top-2 h-8 w-8" />
          <Star className="twinkle absolute -right-6 top-8 h-6 w-6" style={{ animationDelay: "1s" }} />
          <Bunny className="floaty mx-auto h-40 w-36 sm:h-48 sm:w-44" />
        </div>

        <h1 className="mt-2 text-center text-4xl font-black leading-tight text-ink sm:text-6xl">{TITLE}</h1>
        <p className="mt-3 max-w-xl text-center text-lg font-semibold text-ink-soft sm:text-xl">
          Welcome! Read each question and show how much English you know. Take your time and do your best.
        </p>

        <div className="mt-6 grid w-full max-w-4xl gap-5 md:grid-cols-5">
          <section className="card pop p-6 md:col-span-3">
            <label htmlFor="student-name" className="block text-xl font-extrabold text-ink">
              Student Name
            </label>
            <input
              id="student-name"
              type="text"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && go()}
              maxLength={60}
              autoComplete="off"
              placeholder="Your name"
              aria-invalid={!!error}
              aria-describedby={error ? "name-error" : undefined}
              className="mt-3 h-16 w-full rounded-2xl border-[3px] border-lilac bg-white px-4 text-xl font-bold text-ink sm:text-2xl placeholder:text-ink-soft/50 focus:border-violet focus:outline-none"
            />
            {error && (
              <p id="name-error" role="alert" className="mt-2 rounded-xl bg-butter px-3 py-2 text-base font-bold text-tangerine">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={go}
              className="mt-5 flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-rose px-6 text-2xl font-black text-white shadow-lg shadow-rose/30 transition hover:bg-rose-deep active:scale-[0.98]"
            >
              <Star className="h-7 w-7" />
              Start Exam
            </button>
          </section>

          <section className="card p-6 md:col-span-2" aria-label="How the exam works">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-ink">
              <Book className="h-8 w-9" /> How it works
            </h2>
            <ul className="mt-3 space-y-2 text-base font-semibold text-ink-soft">
              <li className="flex gap-2">
                <Flower className="mt-0.5 h-5 w-5 shrink-0" color="#ffb3d1" />
                <span>There are 20 questions. Each one has 3 parts: (a), (b) and (c).</span>
              </li>
              <li className="flex gap-2">
                <Flower className="mt-0.5 h-5 w-5 shrink-0" color="#c4b5fd" />
                <span>
                  Use <b>Next</b> and <b>Previous</b> to move around.
                </span>
              </li>
              <li className="flex gap-2">
                <Flower className="mt-0.5 h-5 w-5 shrink-0" color="#7fdcd3" />
                <span>Your answers are saved for you.</span>
              </li>
              <li className="flex gap-2">
                <Flower className="mt-0.5 h-5 w-5 shrink-0" color="#ffc29a" />
                <span>
                  At the end, press <b>Submit Exam</b>, check your answers, then confirm.
                </span>
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-6 flex items-end justify-center gap-6 opacity-90" aria-hidden="true">
          <Pencil className="h-14 w-6 -rotate-12" />
          <Butterfly className="floaty h-12 w-14" />
          <Book className="h-12 w-14" />
          <Butterfly className="floaty h-10 w-12" style={{ animationDelay: "1.2s" }} />
          <Pencil className="h-14 w-6 rotate-12" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
