import React, { useState } from "react";
import { BookOpen, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { WelcomeIllustration } from "./Illustrations";

interface WelcomeScreenProps {
  initialName: string;
  onStart: (name: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialName,
  onStart,
}) => {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your full name before starting the exam.");
      return;
    }
    setError("");
    onStart(trimmed);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
      <div className="overflow-hidden rounded-3xl border-2 border-rose-100 bg-white shadow-lg shadow-rose-100/60">
        {/* Decorative top banner */}
        <div className="bg-gradient-to-r from-rose-400 via-pink-400 to-violet-500 px-6 py-6 text-white sm:px-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Lessons 1 – 6</span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                English Exam – Grade 5
              </h1>
              <p className="mt-1 text-sm font-medium text-rose-50 sm:text-base">
                Read carefully, take your time, and do your best!
              </p>
            </div>
            <div className="shrink-0 rounded-2xl bg-white/95 p-2 shadow-md">
              <WelcomeIllustration className="h-32 w-40 sm:h-36 sm:w-44" />
            </div>
          </div>
        </div>

        {/* Instructions + Student Name Form */}
        <div className="p-6 sm:p-8">
          <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-[#4c1d95]">
              <BookOpen className="h-5 w-5 text-violet-600" />
              <span>Before You Begin</span>
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#43335a] sm:text-base">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pink-500" />
                <span>
                  This exam has <strong>15 questions</strong>, and each question
                  has <strong>3 items</strong> (45 items in total).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pink-500" />
                <span>
                  Your answers are saved automatically as you work, so you can
                  move freely between questions.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-pink-500" />
                <span>
                  When you finish, click <strong>Submit Exam</strong>, review
                  your answers, then confirm to see your score and every
                  answer.
                </span>
              </li>
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label
                htmlFor="student-name-input"
                className="block font-display text-base font-semibold text-[#2d2438]"
              >
                Student Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="student-name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Type your name here"
                autoComplete="name"
                required
                className="mt-2 w-full rounded-2xl border-2 border-violet-200 bg-white px-4 py-3.5 text-base font-semibold text-[#2d2438] placeholder:font-normal placeholder:text-slate-400 focus:border-pink-400 focus:outline-none focus:ring-4 focus:ring-pink-100"
              />
              {error && (
                <p
                  role="alert"
                  className="mt-2 text-sm font-semibold text-rose-600"
                >
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-violet-600 px-6 py-4 font-display text-lg font-semibold text-white shadow-md shadow-pink-200 transition hover:brightness-105 active:scale-[0.99]"
            >
              <span>Start Exam</span>
              <ArrowRight className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
