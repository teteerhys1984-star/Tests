import { useMemo, useState, type ReactNode } from "react";
import clsx from "clsx";
import {
  QUESTIONS,
  TOTAL_BRANCHES,
  isAnswered,
  type Answers,
  type Branch,
} from "@/data/exam";
import { ArrowLeft, ArrowRight, Check, Info } from "@/components/Icons";

type ExamViewProps = {
  name: string;
  answers: Answers;
  onChange: (branchId: string, value: string) => void;
  onSubmit: () => void;
};

const LETTERS = ["a", "b", "c"] as const;

/* ------------------------------------------------------------------ */
/* Small answer controls                                              */
/* ------------------------------------------------------------------ */

function PromptWithBlanks({ text }: { text: string }) {
  const parts = text.split("___");
  return (
    <>
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index < parts.length - 1 ? (
            <span className="blank-line" aria-hidden="true">
              &nbsp;
            </span>
          ) : null}
        </span>
      ))}
    </>
  );
}

function ChoiceButton({
  label,
  selected,
  onClick,
  centre = false,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  centre?: boolean;
}) {
  return (
    <button
      type="button"
      className={clsx(
        "choice-btn",
        selected && "is-selected",
        centre && "justify-center",
      )}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className="choice-mark" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function BranchControl({
  branch,
  index,
  raw,
  onChange,
}: {
  branch: Branch;
  index: number;
  raw: string | undefined;
  onChange: (value: string) => void;
}) {
  const letter = LETTERS[index] ?? String(index + 1);
  const answered = isAnswered(branch, raw);
  const value = raw ?? "";
  const inputAria = `Answer for part ${letter} of question ${branch.id.slice(0, 3).replace("Q", "")}`;

  let body: ReactNode = null;

  switch (branch.format) {
    case "arabic-to-english":
      body = (
        <>
          <p className="branch-instruction">{branch.prompt}</p>
          <div className="arabic-box">
            <p className="arabic-word" lang="ar" dir="rtl">
              {branch.arabic}
            </p>
          </div>
          <input
            type="text"
            className="text-input mt-3"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Type the English word"
            aria-label={inputAria}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
          />
        </>
      );
      break;

    case "true-false":
      body = (
        <>
          <p className="cloze-text">{branch.prompt}</p>
          <div
            className="tf-row mt-3"
            role="group"
            aria-label={`True or False for part ${letter}`}
          >
            {["True", "False"].map((option) => (
              <ChoiceButton
                key={option}
                label={option}
                selected={value === option}
                onClick={() => onChange(option)}
                centre
              />
            ))}
          </div>
        </>
      );
      break;

    case "choice":
      body = (
        <>
          <p className="cloze-text whitespace-pre-line">
            <PromptWithBlanks text={branch.prompt ?? ""} />
          </p>
          <div
            className="options-grid mt-3"
            role="group"
            aria-label={`Choose the correct answer for part ${letter}`}
          >
            {(branch.options ?? []).map((option) => (
              <ChoiceButton
                key={option}
                label={option}
                selected={value === option}
                onClick={() => onChange(option)}
              />
            ))}
          </div>
        </>
      );
      break;

    case "type-in": {
      const parts = (branch.prompt ?? "").split("___");
      const before = parts[0] ?? "";
      const after = parts.slice(1).join("___");
      body = (
        <>
          {(branch.bank?.length ?? 0) > 0 ? (
            <p className="word-bank">
              <span>Word box:</span>
              {(branch.bank ?? []).map((word) => (
                <span key={word} className="word-chip">
                  {word}
                </span>
              ))}
            </p>
          ) : null}
          <p className="cloze-line">
            <span>{before}</span>
            <input
              type="text"
              className="cloze-input"
              style={{
                width: `${Math.max(5.5, Math.min(17, value.length + 3))}ch`,
              }}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              aria-label={inputAria}
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
            />
            <span>{after}</span>
          </p>
        </>
      );
      break;
    }

    case "order": {
      const picked = value
        ? value
            .split(",")
            .filter((part) => part !== "")
            .map(Number)
            .filter(
              (part) =>
                Number.isInteger(part) &&
                part >= 0 &&
                part < (branch.words ?? []).length,
            )
        : [];
      const remaining = (branch.words ?? [])
        .map((word, wordIndex) => ({ word, wordIndex }))
        .filter(({ wordIndex }) => !picked.includes(wordIndex));
      body = (
        <>
          <p className="branch-instruction">{branch.prompt}</p>
          <div
            className={clsx(
              "order-answer mt-3",
              picked.length === 0 && "is-empty",
            )}
            aria-live="polite"
          >
            {picked.length > 0
              ? picked
                  .map((wordIndex) => branch.words?.[wordIndex] ?? "")
                  .join(" ")
              : "Tap the words in order."}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {remaining.map(({ word, wordIndex }) => (
              <button
                key={`${branch.id}-${wordIndex}`}
                type="button"
                className="chip-btn"
                onClick={() =>
                  onChange([...picked, wordIndex].join(","))
                }
              >
                {word}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              className="mini-btn"
              onClick={() => onChange(picked.slice(0, -1).join(","))}
              disabled={picked.length === 0}
            >
              Undo
            </button>
            <button
              type="button"
              className="mini-btn"
              onClick={() => onChange("")}
              disabled={picked.length === 0}
            >
              Clear
            </button>
            {remaining.length === 0 ? (
              <span className="text-xs font-bold text-ink-soft">
                All words are in your sentence.
              </span>
            ) : null}
          </div>
        </>
      );
      break;
    }

    case "fix":
      body = (
        <>
          <p className="branch-instruction">{branch.prompt}</p>
          <div className="wrong-sentence mt-2">
            <span className="eyebrow">A student wrote</span>
            <p className="mt-1 text-base font-bold sm:text-lg">
              {branch.wrong}
            </p>
          </div>
          <input
            type="text"
            className="text-input mt-3"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Type the corrected sentence"
            aria-label={inputAria}
            autoCapitalize="sentences"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
          />
        </>
      );
      break;

    default:
      body = null;
  }

  return (
    <section
      className={clsx("branch-card", answered && "is-answered")}
      aria-label={`Part ${letter}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="part-badge" aria-hidden="true">
          {letter}
        </span>
        {answered ? (
          <span className="answered-chip">
            <Check className="h-3.5 w-3.5" /> Answered
          </span>
        ) : (
          <span className="todo-chip">Not yet answered</span>
        )}
      </div>
      <div className="mt-2">{body}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The exam screen                                                    */
/* ------------------------------------------------------------------ */

type QuestionProgress = {
  answered: number;
  total: number;
  state: "full" | "partial" | "empty";
};

export function ExamView({ name, answers, onChange, onSubmit }: ExamViewProps) {
  const [current, setCurrent] = useState<number>(() => {
    const firstIncomplete = QUESTIONS.findIndex((question) =>
      question.branches.some((branch) => !isAnswered(branch, answers[branch.id])),
    );
    return firstIncomplete === -1 ? 0 : firstIncomplete;
  });
  const [paletteOpen, setPaletteOpen] = useState(false);

  const progress = useMemo(() => {
    const perQuestion: QuestionProgress[] = QUESTIONS.map((question) => {
      const answered = question.branches.filter((branch) =>
        isAnswered(branch, answers[branch.id]),
      ).length;
      const total = question.branches.length;
      const state: QuestionProgress["state"] =
        answered === total ? "full" : answered > 0 ? "partial" : "empty";
      return { answered, total, state };
    });
    const answeredParts = perQuestion.reduce(
      (sum, item) => sum + item.answered,
      0,
    );
    const finishedQuestions = perQuestion.filter(
      (item) => item.state === "full",
    ).length;
    return { perQuestion, answeredParts, finishedQuestions };
  }, [answers]);

  const question = QUESTIONS[current];
  const questionProgress = progress.perQuestion[current];
  const progressPercent = Math.round(
    (progress.answeredParts / TOTAL_BRANCHES) * 100,
  );

  const goTo = (index: number) => {
    if (index < 0 || index >= QUESTIONS.length) return;
    setCurrent(index);
    setPaletteOpen(false);
    if (typeof window === "undefined") return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const stateLabel: Record<QuestionProgress["state"], string> = {
    full: "all three parts answered",
    partial: "partly answered",
    empty: "not yet answered",
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      <div className="grid items-start gap-5 lg:grid-cols-[292px_minmax(0,1fr)]">
        {/* Progress and question map */}
        <aside className="lg:sticky lg:top-24" aria-label="Exam progress and question map">
          <section className="card p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="eyebrow">Your progress</p>
              <span className="soft-chip">Auto-save on</span>
            </div>
            <p className="mt-2 font-display text-2xl font-extrabold leading-tight">
              {progress.answeredParts}{" "}
              <span className="text-base font-bold text-ink-soft">
                of {TOTAL_BRANCHES} parts answered
              </span>
            </p>
            <div
              className="progress-track mt-2"
              role="progressbar"
              aria-label="Answered parts"
              aria-valuemin={0}
              aria-valuemax={TOTAL_BRANCHES}
              aria-valuenow={progress.answeredParts}
            >
              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="mt-2 text-sm font-semibold text-ink-soft">
              Questions finished: {progress.finishedQuestions} of{" "}
              {QUESTIONS.length}
            </p>

            <div className="mt-4 flex items-center justify-between gap-2 lg:hidden">
              <p className="font-display text-lg font-extrabold">
                Question map
              </p>
              <button
                type="button"
                className="btn btn-ghost px-3 py-2 text-sm"
                aria-expanded={paletteOpen}
                aria-controls="question-map"
                onClick={() => setPaletteOpen((open) => !open)}
              >
                {paletteOpen ? "Hide map" : "Show map"}
              </button>
            </div>

            <div
              id="question-map"
              className={clsx(
                "mt-3",
                paletteOpen ? "block" : "hidden",
                "lg:block",
              )}
            >
              <p className="eyebrow hidden lg:flex">Question map</p>
              <div className="palette-grid mt-2" role="group" aria-label="Jump to a question">
                {QUESTIONS.map((item, index) => {
                  const state = progress.perQuestion[index].state;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={clsx(
                        "palette-btn",
                        `is-${state}`,
                        index === current && "is-current",
                      )}
                      aria-label={`Question ${item.number}: ${stateLabel[state]}`}
                      aria-current={index === current ? "step" : undefined}
                      onClick={() => goTo(index)}
                    >
                      {item.number}
                    </button>
                  );
                })}
              </div>
              <div className="legend">
                <span className="legend-item">
                  <span className="legend-swatch is-full" aria-hidden="true" />
                  Answered
                </span>
                <span className="legend-item">
                  <span
                    className="legend-swatch is-partial"
                    aria-hidden="true"
                  />
                  Partly answered
                </span>
                <span className="legend-item">
                  <span className="legend-swatch is-empty" aria-hidden="true" />
                  Not yet answered
                </span>
              </div>
            </div>

            <div className="mt-5 hidden lg:block">
              <button
                type="button"
                className="btn btn-primary w-full"
                onClick={onSubmit}
              >
                Submit Exam
              </button>
              <p className="mt-2 text-center text-xs font-semibold leading-snug text-ink-soft">
                You can change any answer before you submit.
              </p>
            </div>
          </section>
        </aside>

        {/* Current question */}
        <section aria-label="Current question">
          {current === 0 ? (
            <div className="info-banner mb-4 hidden sm:flex">
              <Info className="mt-0.5 h-5 w-5 shrink-0" />
              <p>
                There are 20 questions and every question has three parts.
                Answer each part, then move on when you are ready. You can go
                back and change any answer before you submit.
              </p>
            </div>
          ) : null}

          <article
            key={question.id}
            id={`question-${question.number}`}
            className="card question-card question-enter"
          >
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="q-number" aria-hidden="true">
                  {question.number}
                </span>
                <div>
                  <p className="eyebrow">
                    Question {question.number} of {QUESTIONS.length}
                  </p>
                  <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                    Question {question.number}
                  </h2>
                </div>
              </div>
              <span
                className={clsx(
                  questionProgress.state === "full"
                    ? "answered-chip"
                    : "todo-chip",
                )}
              >
                {questionProgress.state === "full" ? (
                  <Check className="h-3.5 w-3.5" />
                ) : null}
                {questionProgress.answered} of {questionProgress.total} parts
                answered
              </span>
            </header>

            {question.intro ? (
              <p className="question-intro">{question.intro}</p>
            ) : null}

            {question.passage ? (
              <div className="passage-card mt-4">
                {question.passage.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : null}

            <div className="mt-4 space-y-3.5">
              {question.branches.map((branch, index) => (
                <BranchControl
                  key={branch.id}
                  branch={branch}
                  index={index}
                  raw={answers[branch.id]}
                  onChange={(value) => onChange(branch.id, value)}
                />
              ))}
            </div>

            <div className="nav-row">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => goTo(current - 1)}
                disabled={current === 0}
              >
                <ArrowLeft className="h-5 w-5" /> Previous
              </button>
              <p className="hidden text-sm font-bold text-ink-soft sm:block">
                Question {current + 1} of {QUESTIONS.length}
              </p>
              <button
                type="button"
                className="btn btn-ink"
                onClick={() => goTo(current + 1)}
                disabled={current === QUESTIONS.length - 1}
              >
                Next <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </article>

          <div className="mt-4 lg:hidden">
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={onSubmit}
            >
              Submit Exam
            </button>
            <p className="mt-2 text-center text-xs font-semibold leading-snug text-ink-soft">
              Your results appear straight away when you select Submit Exam.
            </p>
          </div>

          <p className="mt-4 text-center text-xs font-semibold text-ink-soft">
            Well done so far, {name}. Keep going!
          </p>
        </section>
      </div>
    </main>
  );
}
