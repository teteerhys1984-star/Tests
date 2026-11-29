import { useState } from "react";
import { EXAM_TITLE } from "../config";
import { LESSONS, LESSON_TITLES, QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "../exam/bank";
import { formatCorrect } from "../exam/grading";
import { checkTeacherPassword } from "../exam/teacher";
import type { LessonNumber, Part } from "../exam/types";
import { AppIcon, Mascot } from "./Art";
import { Footer } from "./Footer";

const TYPE_NAMES: Record<Part["kind"], string> = {
  choice: "Multiple choice",
  text: "Typed answer",
  order: "Word ordering",
  multi: "Tap all that apply",
};

function formatType(p: Part) {
  if (p.kind === "choice" && p.style === "match") return "Matching tiles";
  if (p.kind === "choice" && p.prompt.includes("___")) return "Fill in the blank";
  return TYPE_NAMES[p.kind];
}

function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="mx-auto max-w-md px-3 pt-8 sm:px-4">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (checkTeacherPassword(pw)) onUnlock();
          else setError("That password is not correct. Please try again.");
        }}
        className="rounded-3xl bg-white p-5 text-center card-shadow"
      >
        <Mascot size={80} mood="think" className="mx-auto" />
        <h1 className="mt-2 text-2xl font-extrabold">Teacher Area</h1>
        <p className="mt-1 text-base font-semibold">Enter the teacher password to see the answer key.</p>
        <label htmlFor="teacher-pw" className="mt-4 block text-left text-lg font-extrabold">
          Password
        </label>
        <input
          id="teacher-pw"
          type="password"
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            setError("");
          }}
          autoComplete="off"
          className="mt-1 min-h-14 w-full rounded-2xl border-2 border-sky-300 px-4 text-xl font-bold focus:border-sky-600"
        />
        {error && (
          <p role="alert" className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-base font-bold text-rose-800 ring-2 ring-rose-200">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="mt-4 min-h-14 w-full rounded-2xl bg-orange-400 text-xl font-extrabold text-white shadow-[0_4px_0_#c2410c] active:translate-y-0.5 active:shadow-none"
        >
          Open Answer Key
        </button>
        <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-900 ring-2 ring-amber-200">
          Note: this password only hides the page in the browser. It is client-side protection, not real security or encryption.
        </p>
        <a href="#" className="mt-3 inline-flex min-h-12 items-center text-base font-extrabold text-sky-800 underline underline-offset-4">
          ‹ Back to the exam
        </a>
      </form>
    </div>
  );
}

function lessonMarks(): Record<LessonNumber, number> {
  const out = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 18: 0 } as Record<LessonNumber, number>;
  QUESTIONS.forEach((q) => q.parts.forEach((p) => (out[p.lesson] += p.marks)));
  return out;
}

export function Teacher() {
  const [open, setOpen] = useState(false);
  if (!open) return <Gate onUnlock={() => setOpen(true)} />;
  const lm = lessonMarks();

  return (
    <div className="mx-auto max-w-3xl px-3 pb-6 pt-4 sm:px-4">
      <header className="rounded-3xl bg-gradient-to-r from-sky-500 to-teal-400 p-4 text-white card-shadow">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Teacher Answer Key</h1>
        <p className="mt-1 text-base font-bold text-sky-50">
          {EXAM_TITLE} · {QUESTIONS.length} questions · {TOTAL_PARTS} branches · {TOTAL_MARKS} marks
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href="#" className="inline-flex min-h-12 items-center rounded-2xl bg-white px-4 text-base font-extrabold text-sky-900">
            ‹ Back to the exam
          </a>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="min-h-12 rounded-2xl border-2 border-white px-4 text-base font-extrabold"
          >
            Lock
          </button>
        </div>
      </header>

      <section className="mt-4 rounded-3xl bg-white p-4 card-shadow">
        <h2 className="text-xl font-extrabold">General marking rules</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-base font-semibold">
          <li>Every branch (a, b, c ...) is marked on its own.</li>
          <li>Typed answers ignore capital letters, extra spaces and punctuation marks.</li>
          <li>In Question 5, short forms such as “isn't”, “aren't” and “they're not” are accepted.</li>
          <li>Spelling must be exactly right in typed answers.</li>
          <li>Only the “tap all” branches (6a and 8a) give partial credit. Everything else is all-or-nothing.</li>
          <li>Unanswered branches receive 0 marks and are labelled Unanswered in the results and report.</li>
          <li>Do / Does is not used anywhere in this exam, because Lesson 3 teaches that Verb to Be does not use Do / Does.</li>
        </ul>
      </section>

      <section className="mt-4 rounded-3xl bg-white p-4 card-shadow">
        <h2 className="text-xl font-extrabold">Marks by lesson</h2>
        <ul className="mt-2 grid grid-cols-1 gap-2 min-[520px]:grid-cols-2">
          {LESSONS.map((n) => (
            <li key={n} className="flex items-center justify-between gap-2 rounded-2xl bg-sky-50 px-3 py-2 ring-2 ring-sky-100">
              <span className="min-w-0 text-base font-bold leading-tight">
                Lesson {n}: {LESSON_TITLES[n]}
              </span>
              <span className="shrink-0 rounded-full bg-white px-3 py-1 text-base font-extrabold tabular-nums ring-2 ring-sky-200">{lm[n]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-base font-extrabold">Total: {Object.values(lm).reduce((a, b) => a + b, 0)} marks</p>
      </section>

      <section className="mt-4 rounded-3xl bg-white p-4 card-shadow">
        <h2 className="text-xl font-extrabold">Marks by question</h2>
        <ul className="mt-2 grid grid-cols-1 gap-2 min-[520px]:grid-cols-2">
          {QUESTIONS.map((q) => (
            <li key={q.id} className="flex items-center justify-between gap-2 rounded-2xl bg-sky-50 px-3 py-2 ring-2 ring-sky-100">
              <span className="min-w-0 text-base font-bold leading-tight">
                Q{q.id}. {q.title} ({q.parts.length} parts)
              </span>
              <span className="shrink-0 rounded-full bg-white px-3 py-1 text-base font-extrabold tabular-nums ring-2 ring-sky-200">
                {q.marks}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-5 space-y-5">
        {QUESTIONS.map((q) => (
          <section key={q.id} className="overflow-hidden rounded-3xl bg-white card-shadow" aria-labelledby={`tq${q.id}`}>
            <div className="bg-sky-100 px-4 py-3">
              <h2 id={`tq${q.id}`} className="text-xl font-extrabold">
                <AppIcon name={q.icon} size={22} className="mr-1.5 inline-block align-text-bottom text-sky-600" />
                Question {q.id}: {q.title} <span className="whitespace-nowrap text-sky-700">({q.marks} marks)</span>
              </h2>
              <p className="mt-1 text-sm font-bold text-slate-700">
                {q.lessons.map((n) => `Lesson ${n} (${LESSON_TITLES[n]})`).join("; ")}
              </p>
              <p className="text-sm font-bold text-slate-700">Skills: {q.skills}</p>
              <p className="mt-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold ring-2 ring-sky-200">
                <b>Marking criteria:</b> {q.criteria}
                <br />
                <b>Partial credit:</b> {q.partial}
              </p>
            </div>
            <ul className="space-y-3 p-3">
              {q.parts.map((p) => (
                <li key={p.id} className="rounded-2xl border-l-8 border-emerald-400 bg-white p-3 ring-2 ring-sky-100">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-extrabold">
                      {q.id}
                      {p.label}
                    </span>
                    <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-extrabold">
                      {p.marks} {p.marks === 1 ? "mark" : "marks"} · {formatType(p)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-600">
                    Lesson {p.lesson} · {p.skill}
                  </p>
                  <p className="mt-2 break-words text-base font-bold">
                    {p.sentence ? <span className="mr-2 rounded-lg bg-amber-50 px-2 py-0.5">{p.sentence}</span> : null}
                    {p.prompt}
                  </p>
                  {(p.kind === "choice" || p.kind === "multi") && (
                    <p className="mt-1 break-words text-sm font-semibold text-slate-600">Choices: {p.options.join(" / ")}</p>
                  )}
                  {p.kind === "order" && <p className="mt-1 break-words text-sm font-semibold text-slate-600">Scrambled words: {p.words.join(" / ")}</p>}
                  <p className="mt-2 break-words text-base font-extrabold text-emerald-900">Correct answer: {formatCorrect(p)}</p>
                  {p.kind === "text" && p.accepted.length > 1 && (
                    <p className="break-words text-sm font-semibold text-slate-700">Also accepted: {p.accepted.join(" | ")}</p>
                  )}
                  <p className="mt-2 rounded-xl bg-sky-50 px-3 py-2 text-base font-semibold leading-snug">
                    <b>Explanation: </b>
                    {p.explanation}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Footer />
    </div>
  );
}
