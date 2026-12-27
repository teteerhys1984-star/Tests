import { useState } from "react";
import { ArrowRight, BookOpenCheck, CloudCheck, Compass, PenLine } from "lucide-react";
import { HeroArt, Sparkle, C } from "./art";

export function Welcome({ initialName, onStart }: { initialName: string; onStart: (name: string) => void }) {
  const [name, setName] = useState(initialName);
  const [err, setErr] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim().replace(/\s+/g, " ");
    if (!n) {
      setErr("Please type your name to start the exam.");
      return;
    }
    onStart(n.slice(0, 40));
  };
  const tips = [
    { icon: <BookOpenCheck size={20} />, text: "There are 7 questions. Each question has two parts: A and B." },
    { icon: <PenLine size={20} />, text: "Read each task carefully, then tap, type or match your answers." },
    { icon: <CloudCheck size={20} />, text: "Your answers are saved automatically, so you can come back later." },
    { icon: <Compass size={20} />, text: "You can move between questions at any time. When you finish, press Submit Exam." },
  ];
  return (
    <div className="mx-auto grid w-full max-w-5xl animate-rise gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-stretch">
      <section className="relative flex flex-col justify-center overflow-hidden rounded-[2rem] bg-white p-6 shadow-[0_8px_30px_-12px_rgba(85,70,163,.25)] ring-1 ring-lav-100 sm:p-9">
        <Sparkle className="absolute right-8 top-6 h-5 w-5 animate-float" />
        <Sparkle className="absolute right-16 top-16 h-3 w-3" color={C.pink} />
        <p className="inline-flex items-center gap-2 rounded-full bg-aqua-100 px-3 py-1 text-sm font-bold text-aqua-700">English · Grade 3</p>
        <h1 className="mt-3 font-serif text-4xl font-bold leading-tight sm:text-5xl">English Exam</h1>
        <p className="mt-1 text-lg text-ink-soft">Grade 3</p>
        <HeroArt className="mx-auto mt-4 w-full max-w-sm lg:hidden" />
        <form onSubmit={submit} noValidate className="mt-6">
          <label htmlFor="student-name" className="mb-1.5 block text-base font-bold">Student Name</label>
          <input
            id="student-name"
            value={name}
            onChange={(e) => { setName(e.target.value); setErr(""); }}
            maxLength={40}
            autoComplete="off"
            placeholder="Type your name here"
            aria-invalid={!!err}
            aria-describedby={err ? "name-err" : undefined}
            className={`w-full rounded-2xl border-2 bg-white px-4 py-3 text-xl outline-none transition placeholder:text-lav-300 focus:ring-4 focus:ring-aqua-100 ${err ? "border-blush-500" : "border-lav-200 focus:border-aqua-500"}`}
          />
          {err && <p id="name-err" role="alert" className="mt-2 rounded-xl bg-blush-100 px-3 py-2 text-sm font-semibold text-blush-600">{err}</p>}
          <button type="submit" className="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-lav-500 px-6 py-3.5 text-lg font-bold text-white shadow-[0_6px_16px_-6px_rgba(108,91,194,.7)] transition hover:-translate-y-0.5 hover:bg-lav-600 active:scale-95 sm:w-auto">
            Start Exam <ArrowRight size={20} className="transition group-hover:translate-x-1" />
          </button>
        </form>
      </section>
      <section className="flex flex-col gap-4">
        <HeroArt className="hidden w-full max-w-md self-center lg:block" />
        <div className="rounded-[2rem] bg-lav-50 p-5 ring-1 ring-lav-100 sm:p-6">
          <h2 className="mb-3 font-serif text-xl font-bold">Before you begin</h2>
          <ul className="space-y-3">
            {tips.map((t, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-lav-600 ring-1 ring-lav-200">{t.icon}</span>
                <span className="pt-1">{t.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
