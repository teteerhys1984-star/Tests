import { useEffect, useRef } from "react";
import { Book, Bunny, Scatter, SoundOff, SoundOn, Star } from "../components/Deco";
import Footer from "../components/Footer";
import SubQuestion from "../components/SubQuestion";
import { EXAM, TITLE } from "../data/exam";
import { answeredCount, isAnswered, type Answer, type Answers } from "../lib/scoring";

interface Props {
  name: string;
  answers: Answers;
  current: number;
  muted: boolean;
  onToggleMute: () => void;
  onGo: (index: number) => void;
  onAnswer: (id: string, v: Answer) => void;
  onSubmit: () => void;
}

export default function ExamScreen({ name, answers, current, muted, onToggleMute, onGo, onAnswer, onSubmit }: Props) {
  const main = EXAM[current];
  const answered = answeredCount(answers);
  const total = EXAM.length * 3;
  const navRef = useRef<HTMLDivElement>(null);

  const doneIn = (i: number) => EXAM[i].subs.filter((s) => isAnswered(s, answers[s.id])).length;
  const questionsDone = EXAM.filter((_, i) => doneIn(i) === 3).length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const btn = navRef.current?.querySelector<HTMLElement>('[aria-current="step"]');
    btn?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [current]);

  const navButton = (i: number) => {
    const d = doneIn(i);
    const isCur = i === current;
    const tone =
      d === 3
        ? "border-teal bg-aqua text-ink"
        : d > 0
          ? "border-tangerine bg-peach text-ink"
          : "border-lilac bg-white text-ink-soft";
    return (
      <button
        key={i}
        type="button"
        onClick={() => onGo(i)}
        aria-current={isCur ? "step" : undefined}
        aria-label={`Question ${i + 1}, ${d === 3 ? "all parts answered" : d === 0 ? "not answered yet" : `${d} of 3 parts answered`}`}
        className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[3px] text-base font-extrabold transition active:scale-95 ${tone} ${
          isCur ? "ring-4 ring-rose ring-offset-2" : ""
        }`}
      >
        {i + 1}
        {d === 3 && <Star className="absolute -right-1.5 -top-1.5 h-4 w-4" />}
      </button>
    );
  };

  const pct = Math.round((answered / total) * 100);
  const isLast = current === EXAM.length - 1;
  const unanswered = total - answered;

  return (
    <div className="relative flex min-h-screen flex-col">
      <Scatter />
      <header className="relative z-20 border-b-2 border-lilac bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Bunny className="h-12 w-11 shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-black leading-tight text-ink sm:text-2xl">{TITLE}</h1>
            <p className="truncate text-sm font-bold text-ink-soft sm:text-base">Student: {name}</p>
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border-2 border-lilac bg-white px-3 text-sm font-bold text-violet-deep hover:bg-lilac"
          >
            {muted ? <SoundOff className="h-6 w-6" /> : <SoundOn className="h-6 w-6" />}
            <span className="hidden sm:inline">{muted ? "Sound off" : "Sound on"}</span>
          </button>
          <div className="w-full">
            <div className="flex items-center justify-between text-sm font-extrabold text-ink sm:text-base">
              <span>
                Answered: {answered} of {total}
              </span>
              <span>Not answered: {unanswered}</span>
            </div>
            <div
              className="mt-1 h-4 overflow-hidden rounded-full bg-lilac"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={answered}
              aria-label="Answered parts"
            >
              <div className="h-full rounded-full bg-gradient-to-r from-rose via-violet to-teal transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto grid w-full max-w-5xl flex-1 grid-cols-[minmax(0,1fr)] content-start gap-5 px-4 pt-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* Question navigator */}
        <aside className="lg:sticky lg:top-4 lg:self-start" aria-label="Question navigator">
          <div className="card p-3 sm:p-4">
            <h2 className="mb-2 hidden text-lg font-extrabold text-ink lg:block">Questions</h2>
            <div ref={navRef} className="flex gap-2 overflow-x-auto px-2 py-2 lg:grid lg:grid-cols-4 lg:overflow-visible lg:p-2 lg:justify-items-center">
              {EXAM.map((_, i) => navButton(i))}
            </div>
            <ul className="mt-2 hidden flex-col gap-1.5 text-sm font-bold text-ink-soft lg:flex">
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-teal bg-aqua" /> All 3 parts answered
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-tangerine bg-peach" /> Some parts answered
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-lilac bg-white" /> Not answered yet
              </li>
              <li className="mt-1 text-ink">Finished questions: {questionsDone} of 20</li>
            </ul>
          </div>
        </aside>

        {/* Question */}
        <main key={main.n} className="pop min-w-0">
          <article className="card p-4 sm:p-6" aria-labelledby="qtitle">
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet text-3xl font-black text-white shadow-md">
                {main.n}
              </span>
              <div className="min-w-0">
                <h2 id="qtitle" className="text-sm font-extrabold uppercase tracking-wide text-ink-soft">
                  Question {main.n} of {EXAM.length}
                </h2>
                <p className="text-xl font-extrabold leading-snug text-ink sm:text-2xl">{main.instruction}</p>
              </div>
            </div>

            {main.passage && (
              <div className="mt-4 rounded-3xl border-2 border-peach bg-butter p-4 sm:p-5">
                <h3 className="flex items-center gap-2 text-xl font-black text-ink">
                  <Book className="h-8 w-9 shrink-0" />
                  {main.passage.title}
                </h3>
                <div className="mt-2 space-y-2 text-lg font-semibold leading-relaxed text-ink sm:text-xl">
                  {main.passage.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 space-y-4">
              {main.subs.map((s) => (
                <SubQuestion key={s.id} sub={s} value={answers[s.id]} onChange={(v) => onAnswer(s.id, v)} />
              ))}
            </div>
          </article>

          {isLast && (
            <div className="card mt-5 p-5 text-center">
              <p className="text-lg font-bold text-ink">
                You answered {answered} of {total} parts.
                {unanswered > 0 ? ` ${unanswered} not answered yet. You can go back and answer them.` : " Great work!"}
              </p>
              <button
                type="button"
                onClick={onSubmit}
                className="mt-3 inline-flex min-h-16 items-center justify-center gap-3 rounded-full bg-teal px-10 text-2xl font-black text-white shadow-lg transition hover:brightness-110 active:scale-[0.98]"
              >
                <Star className="h-7 w-7" />
                Submit Exam
              </button>
            </div>
          )}

          {/* Previous / Next */}
          <nav className="sticky bottom-3 z-20 mt-5 flex items-center justify-between gap-3 rounded-full border-2 border-lilac bg-white/95 p-2 shadow-lg backdrop-blur" aria-label="Previous and next">
            <button
              type="button"
              onClick={() => onGo(current - 1)}
              disabled={current === 0}
              className="min-h-14 shrink-0 whitespace-nowrap rounded-full bg-lilac px-4 text-base sm:min-w-32 sm:px-6 sm:text-lg font-extrabold text-violet-deep transition enabled:hover:bg-violet enabled:hover:text-white enabled:active:scale-95 disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="whitespace-nowrap text-sm font-extrabold text-ink sm:text-base">
              {main.n} / {EXAM.length}
            </span>
            <button
              type="button"
              onClick={() => onGo(current + 1)}
              disabled={isLast}
              className="min-h-14 shrink-0 whitespace-nowrap rounded-full bg-rose px-4 text-base sm:min-w-32 sm:px-6 sm:text-lg font-extrabold text-white transition enabled:hover:bg-rose-deep enabled:active:scale-95 disabled:opacity-40"
            >
              Next →
            </button>
          </nav>
        </main>
      </div>
      <Footer />
    </div>
  );
}
