import { useState, type FormEvent } from "react";
import heroBoy from "@/assets/hero-boy.jpg";
import {
  ArrowRight,
  BookOpen,
  Check,
  ListChecks,
  Lock,
  Pencil,
  Sparkle,
  Star,
  Trophy,
} from "@/components/Icons";

type HomeViewProps = {
  name: string;
  onNameChange: (value: string) => void;
  onStart: (name: string) => void;
  onTeacherClick: () => void;
};

/** Landing page: one required field (Student Name) and a clear start button. */
export function HomeView({
  name,
  onNameChange,
  onStart,
  onTeacherClick,
}: HomeViewProps) {
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please type your name first so we know whose exam this is.");
      return;
    }
    setError("");
    onStart(trimmed);
  };

  return (
    <main>
      <section className="hero relative overflow-hidden">
        <div className="deco decor-a" aria-hidden="true" />
        <div className="deco decor-b" aria-hidden="true" />
        <div className="deco decor-c" aria-hidden="true" />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-9 px-4 pb-8 pt-8 sm:px-6 sm:pb-12 sm:pt-12 lg:grid-cols-[1.04fr_.96fr] lg:gap-10">
          <div>
            <p className="eyebrow">
              <Sparkle className="h-4 w-4 text-coral" />
              English Exam · Grade 4
            </p>
            <h1 className="mt-3 font-display text-[2.8rem] font-extrabold leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-[4.15rem]">
              English{" "}
              <span className="relative inline-block text-coral-dark">
                Exam
                <svg
                  className="absolute -bottom-2 left-0 h-3 w-full text-sun"
                  viewBox="0 0 220 14"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9c35-7 70 4 106-1s68-5 108 1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="mt-3 block">
                <span className="grade-pill">Grade 4</span>
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-lg font-semibold leading-relaxed text-ink-soft sm:text-xl">
              Hello, superstar! Your English exam is ready. There are 20
              questions, and each one has three quick parts. Read carefully,
              think, and do your best.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="fact-chip">
                <ListChecks className="h-4 w-4" /> 20 questions
              </span>
              <span className="fact-chip">
                <Star className="h-4 w-4" /> 3 parts in every question
              </span>
              <span className="fact-chip">
                <BookOpen className="h-4 w-4" /> Words, reading and sentences
              </span>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="card start-card mt-7"
            >
              <label htmlFor="student-name" className="field-label">
                Student Name
              </label>
              <p className="mt-1 text-sm font-semibold text-ink-soft">
                Type your name to begin your exam.
              </p>
              <input
                id="student-name"
                name="studentName"
                type="text"
                className="text-input mt-3"
                placeholder="Your name"
                value={name}
                onChange={(event) => {
                  onNameChange(event.target.value);
                  if (error) setError("");
                }}
                maxLength={40}
                autoComplete="name"
                aria-required="true"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "student-name-error" : undefined}
              />
              {error ? (
                <p
                  id="student-name-error"
                  role="alert"
                  className="form-error mt-3"
                >
                  {error}
                </p>
              ) : null}
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button type="submit" className="btn btn-primary">
                  Start Exam <ArrowRight className="h-5 w-5" />
                </button>
                <p className="flex items-start gap-2 text-sm font-semibold leading-snug text-ink-soft">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal-dark" />
                  <span>
                    Your answers save automatically on this device, so you can
                    carry on after a refresh.
                  </span>
                </p>
              </div>
            </form>
          </div>

          <div className="hero-art relative mx-auto w-full max-w-xl">
            <div className="hero-art-frame">
              <img
                src={heroBoy}
                alt="A smiling pupil writes in an exercise book at his desk, surrounded by books, a globe, a football and a toy rocket."
                className="h-auto w-full"
                width={1152}
                height={864}
              />
            </div>
            <span className="float-badge badge-one">
              <ListChecks className="h-4 w-4" /> 20 questions
            </span>
            <span className="float-badge badge-two">
              <Star className="h-4 w-4" /> 3 parts each
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-12 pt-2 sm:px-6">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
          Three simple steps
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <article className="how-card">
            <span className="step-num step-sun">
              <Pencil className="h-5 w-5" />
            </span>
            <h3 className="mt-3 font-display text-xl font-extrabold">
              1. Type your name
            </h3>
            <p className="mt-1 font-semibold leading-relaxed text-ink-soft">
              There is only one thing to fill in before you begin: your name.
            </p>
          </article>
          <article className="how-card">
            <span className="step-num step-lavender">
              <ListChecks className="h-5 w-5" />
            </span>
            <h3 className="mt-3 font-display text-xl font-extrabold">
              2. Answer 20 questions
            </h3>
            <p className="mt-1 font-semibold leading-relaxed text-ink-soft">
              Every question has three parts. Use the question map to move
              around, and change an answer whenever you like.
            </p>
          </article>
          <article className="how-card">
            <span className="step-num step-teal">
              <Trophy className="h-5 w-5" />
            </span>
            <h3 className="mt-3 font-display text-xl font-extrabold">
              3. See your results
            </h3>
            <p className="mt-1 font-semibold leading-relaxed text-ink-soft">
              Select Submit Exam and your score appears straight away, with a
              full review of every answer.
            </p>
          </article>
        </div>

        <div className="mt-8 flex flex-col items-center gap-1.5 text-center">
          <button
            type="button"
            onClick={onTeacherClick}
            className="link-btn inline-flex items-center gap-2"
          >
            <Lock className="h-4 w-4" /> Teacher Area
          </button>
          <p className="text-xs font-semibold text-ink-soft">
            For the teacher: exam key, marking rules, sources and student
            results.
          </p>
        </div>
      </section>
    </main>
  );
}
