import { Book, Bunny, Scatter, Star } from "../components/Deco";
import Footer from "../components/Footer";
import { EXAM, TITLE } from "../data/exam";
import { answeredCount, isAnswered, readable, type Answers } from "../lib/scoring";

interface Props {
  name: string;
  answers: Answers;
  onBack: () => void;
  onGo: (index: number) => void;
  onConfirm: () => void;
}

/**
 * Answer review shown after "Submit Exam" and before the final submission.
 * It displays only the student's own answers — never the correct answers or
 * any hint — and lets the student jump back to any question to change them.
 */
export default function Review({ name, answers, onBack, onGo, onConfirm }: Props) {
  const total = EXAM.length * 3;
  const answered = answeredCount(answers);
  const unanswered = total - answered;
  const doneIn = (i: number) => EXAM[i].subs.filter((s) => isAnswered(s, answers[s.id])).length;

  return (
    <div className="relative flex min-h-screen flex-col">
      <Scatter />
      <header className="relative z-20 border-b-2 border-lilac bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Bunny className="h-12 w-11 shrink-0" />
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-black leading-tight text-ink sm:text-2xl">{TITLE}</h1>
            <p className="truncate text-sm font-bold text-ink-soft sm:text-base">
              Review your answers · Student: {name}
            </p>
          </div>
          <div className="text-sm font-extrabold text-ink sm:text-base">
            Answered: {answered} of {total}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 pt-5">
        <div className="card p-4 sm:p-5">
          <h2 className="flex items-center gap-2 text-xl font-black text-ink sm:text-2xl">
            <Star className="h-6 w-6" /> Check your answers before you submit
          </h2>
          <p className="mt-2 text-base font-semibold text-ink-soft sm:text-lg">
            Here is everything you wrote. Press <b>Edit</b> next to any part to change it, then come back
            and confirm.
          </p>
          {unanswered > 0 ? (
            <p
              role="alert"
              className="mt-3 rounded-2xl border-2 border-tangerine bg-butter px-4 py-3 text-base font-bold text-tangerine sm:text-lg"
            >
              {unanswered} part{unanswered > 1 ? "s are" : " is"} not answered yet. You can still go back
              and answer {unanswered > 1 ? "them" : "it"}.
            </p>
          ) : (
            <p className="mt-3 rounded-2xl border-2 border-teal bg-aqua px-4 py-3 text-base font-bold text-ink sm:text-lg">
              All {total} parts are answered. Well done!
            </p>
          )}
        </div>

        <div className="mt-5 space-y-4">
          {EXAM.map((main, i) => {
            const done = doneIn(i);
            return (
              <article key={main.n} className="card p-4 sm:p-5" aria-label={`Review of question ${main.n}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet text-2xl font-black text-white shadow-md">
                    {main.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-extrabold uppercase tracking-wide text-ink-soft">
                      Question {main.n} · {done} of 3 parts answered
                    </h3>
                    <p className="text-lg font-extrabold leading-snug text-ink sm:text-xl">{main.instruction}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onGo(i)}
                    className="min-h-11 rounded-full border-2 border-violet bg-lilac px-5 text-base font-extrabold text-violet-deep transition hover:bg-violet hover:text-white active:scale-95"
                  >
                    Edit
                  </button>
                </div>

                {main.passage && (
                  <div className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-peach bg-butter px-4 py-2 text-base font-bold text-ink">
                    <Book className="h-6 w-7 shrink-0" />
                    Reading text: {main.passage.title}
                  </div>
                )}

                <div className="mt-3 space-y-2">
                  {main.subs.map((sub) => {
                    const given = isAnswered(sub, answers[sub.id]);
                    return (
                      <div
                        key={sub.id}
                        className={`rounded-2xl border-2 px-3 py-2.5 ${given ? "border-lilac bg-white" : "border-tangerine bg-butter/60"}`}
                      >
                        <div className="flex flex-wrap items-start gap-2">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-base font-extrabold text-white">
                            {sub.label}
                          </span>
                          <div className="min-w-0 flex-1 text-base font-bold text-ink sm:text-lg">
                            {sub.promptAr && (
                              <span className="arabic mr-2 inline-block rounded-xl bg-butter px-3 py-1 text-xl" lang="ar" dir="rtl">
                                {sub.promptAr}
                              </span>
                            )}
                            {sub.promptAr ? "Write the English word." : sub.prompt}
                            <span
                              className={`mt-1 block font-extrabold ${given ? "text-teal" : "text-tangerine"}`}
                            >
                              Your answer: {given ? readable(sub, answers[sub.id]) : "not answered"}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        <div className="card mt-5 p-5 text-center">
          <p className="text-lg font-bold text-ink">
            {unanswered > 0
              ? `You answered ${answered} of ${total} parts. Submit anyway, or go back and answer the rest.`
              : "Everything is answered. Press the button below to finish and get your result."}
          </p>
          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={onBack}
              className="min-h-14 w-full rounded-full border-2 border-violet bg-white px-8 text-lg font-extrabold text-violet-deep transition hover:bg-lilac active:scale-[0.98] sm:w-auto"
            >
              ← Back to the exam
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex min-h-16 w-full items-center justify-center gap-3 rounded-full bg-teal px-10 text-2xl font-black text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] sm:w-auto"
            >
              <Star className="h-7 w-7" />
              Confirm &amp; Submit
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
