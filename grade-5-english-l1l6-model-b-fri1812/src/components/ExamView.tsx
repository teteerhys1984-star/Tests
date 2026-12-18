import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Send,
  BookText,
  ClipboardList,
  AlertTriangle,
} from "lucide-react";
import { EXAM_QUESTIONS } from "../data/examQuestions";
import type { MainQuestion, StudentAnswers, SubQuestion } from "../types/exam";
import { getDisplaySubmittedAnswer } from "../utils/grading";

interface ExamViewProps {
  studentName: string;
  currentIndex: number;
  answers: StudentAnswers;
  onSelectQuestion: (index: number) => void;
  onAnswerChange: (subQuestionId: string, value: string) => void;
  onSubmitExam: () => void;
}

function isAnswered(val: string | undefined): boolean {
  return Boolean(val && val.trim().length > 0);
}

export const ExamView: React.FC<ExamViewProps> = ({
  studentName,
  currentIndex,
  answers,
  onSelectQuestion,
  onAnswerChange,
  onSubmitExam,
}) => {
  const currentQuestion: MainQuestion = EXAM_QUESTIONS[currentIndex];
  const [isReviewing, setIsReviewing] = React.useState(false);

  const totalAnswered = EXAM_QUESTIONS.reduce(
    (acc, q) =>
      acc + q.subQuestions.filter((sq) => isAnswered(answers[sq.id])).length,
    0
  );
  const progressPercent = Math.round((totalAnswered / 45) * 100);

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:py-7">
      {/* Progress & Question Navigator */}
      <div className="rounded-3xl border-2 border-violet-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold text-[#4b3869]">
            Student: <span className="text-pink-600">{studentName}</span>
          </div>
          <div className="rounded-full bg-violet-50 px-3.5 py-1 text-xs font-bold text-violet-700 sm:text-sm">
            {totalAnswered} of 45 answered
          </div>
        </div>

        {/* Neutral progress bar */}
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-violet-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-400 via-violet-500 to-indigo-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* 1..15 Question Navigator */}
        <div
          className="mt-4 grid grid-cols-5 gap-1.5 sm:grid-cols-15 sm:gap-2"
          role="navigation"
          aria-label="Question navigator"
        >
          {EXAM_QUESTIONS.map((q, idx) => {
            const count = q.subQuestions.filter((sq) =>
              isAnswered(answers[sq.id])
            ).length;
            const isCurrent = idx === currentIndex;
            const allDone = count === 3;
            const partial = count > 0 && count < 3;

            let btnStyle =
              "border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300";
            if (allDone) {
              btnStyle =
                "border-violet-300 bg-violet-100 text-violet-800 hover:bg-violet-200";
            } else if (partial) {
              btnStyle =
                "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100";
            }
            if (isCurrent) {
              btnStyle =
                "border-pink-500 bg-gradient-to-br from-rose-500 to-violet-600 text-white shadow-md shadow-pink-200 ring-2 ring-pink-200";
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectQuestion(idx)}
                aria-label={`Question ${q.number} (${count} of 3 answered)`}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex h-10 flex-col items-center justify-center rounded-xl border-2 text-xs font-extrabold transition sm:h-11 sm:text-sm ${btnStyle}`}
              >
                <span>{q.number}</span>
                <span className="text-[9px] font-bold opacity-80 leading-none">
                  {count}/3
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {isReviewing ? (
        <ReviewPanel
          studentName={studentName}
          answers={answers}
          totalAnswered={totalAnswered}
          onBack={() => setIsReviewing(false)}
          onJump={(idx) => {
            setIsReviewing(false);
            onSelectQuestion(idx);
          }}
          onConfirm={onSubmitExam}
        />
      ) : (
        <>
      {/* Active Question Card */}
      <div className="mt-5 rounded-3xl border-2 border-rose-100 bg-white p-5 shadow-md shadow-rose-100/50 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 to-violet-500 font-display text-lg font-bold text-white shadow-sm">
              {currentQuestion.number}
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-[#2d2438] sm:text-2xl">
                Question {currentQuestion.number}
              </h2>
              <p className="text-sm font-medium text-[#5c4d73] sm:text-base">
                {currentQuestion.instruction}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
            Question {currentQuestion.number} of 15
          </span>
        </div>

        {/* Reading Passage (if present) */}
        {currentQuestion.passage && (
          <div className="mt-5 rounded-2xl border-2 border-amber-200/80 bg-amber-50/40 p-4 sm:p-6">
            <div className="flex items-center gap-2 font-display text-lg font-bold text-[#4a3520]">
              <BookText className="h-5 w-5 text-amber-600" />
              <span>{currentQuestion.passage.title}</span>
            </div>
            <div className="mt-3 space-y-3 text-base leading-relaxed text-[#2d2438] sm:text-[17px]">
              {currentQuestion.passage.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        )}

        {/* Word Box (if matching or word-bank) */}
        {currentQuestion.wordBank && (
          <div className="mt-5 rounded-2xl border-2 border-violet-100 bg-violet-50/50 p-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
              Word Box
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {currentQuestion.wordBank.map((word) => (
                <span
                  key={word}
                  className="rounded-xl border border-violet-200 bg-white px-3.5 py-1.5 text-sm font-bold text-[#3b2d54] shadow-xs"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 3 Independent Sub-questions */}
        <div className="mt-6 space-y-5">
          {currentQuestion.subQuestions.map((sq) => (
            <SubQuestionItem
              key={sq.id}
              question={currentQuestion}
              subQuestion={sq}
              value={answers[sq.id] || ""}
              onChange={(val) => onAnswerChange(sq.id, val)}
            />
          ))}
        </div>

        {/* Navigation & Immediate Submit Bar */}
        <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-rose-100 pt-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => onSelectQuestion(currentIndex - 1)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-initial"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={currentIndex === EXAM_QUESTIONS.length - 1}
              onClick={() => onSelectQuestion(currentIndex + 1)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-initial"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsReviewing(true)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-violet-600 px-7 py-3.5 font-display text-base font-bold text-white shadow-md shadow-pink-200 transition hover:brightness-105 active:scale-[0.99]"
          >
            <Send className="h-4 w-4" />
            <span>Submit Exam</span>
          </button>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

interface SubQuestionItemProps {
  question: MainQuestion;
  subQuestion: SubQuestion;
  value: string;
  onChange: (value: string) => void;
}

const SubQuestionItem: React.FC<SubQuestionItemProps> = ({
  question,
  subQuestion,
  value,
  onChange,
}) => {
  const answered = isAnswered(value);

  return (
    <div
      className={`rounded-2xl border-2 p-4 transition sm:p-5 ${
        answered
          ? "border-violet-200 bg-violet-50/35"
          : "border-slate-100 bg-slate-50/50"
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-pink-100 font-display text-sm font-bold text-pink-700">
          {subQuestion.label}
        </span>

        <div className="min-w-0 flex-1">
          {/* 1. VOCABULARY (Arabic -> English typing) */}
          {question.format === "vocabulary" && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-[#5c4d73]">
                  Arabic word:
                </span>
                <span
                  dir="rtl"
                  lang="ar"
                  className="inline-block rounded-2xl border-2 border-amber-200 bg-amber-50 px-5 py-2 text-xl font-bold text-[#3b2314]"
                >
                  {subQuestion.promptArabic}
                </span>
              </div>

              <div className="sm:w-64">
                <input
                  type="text"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  placeholder="Type English word"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-label={`English word for ${subQuestion.promptArabic}`}
                  className="w-full rounded-xl border-2 border-violet-200 bg-white px-4 py-2.5 text-base font-bold text-[#2d2438] placeholder:font-normal placeholder:text-slate-400 focus:border-pink-400 focus:outline-none focus:ring-3 focus:ring-pink-100"
                />
              </div>
            </div>
          )}

          {/* 2. READING TRUE / FALSE */}
          {question.format === "reading-tf" && (
            <div>
              <p className="text-base font-semibold text-[#2d2438] sm:text-[17px]">
                {subQuestion.prompt}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                {(["True", "False"] as const).map((choice) => {
                  const selected = value === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => onChange(choice)}
                      aria-pressed={selected}
                      className={`min-w-[120px] flex-1 rounded-xl border-2 px-5 py-2.5 text-sm font-bold transition sm:flex-initial sm:text-base ${
                        selected
                          ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                          : "border-violet-200 bg-white text-[#3b2d54] hover:border-violet-400 hover:bg-violet-50"
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. MCQ & DIALOGUE MCQ (A, B, C, D) */}
          {(question.format === "mcq" ||
            question.format === "dialogue-mcq") && (
            <div>
              <div className="whitespace-pre-line text-base font-semibold text-[#2d2438] sm:text-[17px]">
                {subQuestion.prompt}
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {subQuestion.options?.map((opt) => {
                  const selected = value === opt.letter;
                  return (
                    <button
                      key={opt.letter}
                      type="button"
                      onClick={() => onChange(opt.letter)}
                      aria-pressed={selected}
                      className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition sm:text-base ${
                        selected
                          ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                          : "border-violet-200 bg-white text-[#2d2438] hover:border-violet-400 hover:bg-violet-50"
                      }`}
                    >
                      <span
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                          selected
                            ? "bg-white text-violet-700"
                            : "bg-violet-100 text-violet-800"
                        }`}
                      >
                        {opt.letter}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. WORD ORDER (Interactive clickable word tiles) */}
          {question.format === "word-order" && (
            <WordOrderControl
              subQuestion={subQuestion}
              value={value}
              onChange={onChange}
            />
          )}

          {/* 5. MATCHING */}
          {question.format === "matching" && (
            <div>
              <p className="text-base font-semibold text-[#2d2438] sm:text-[17px]">
                {subQuestion.matchPrompt}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {question.wordBank?.map((choice) => {
                  const selected = value === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => onChange(choice)}
                      aria-pressed={selected}
                      className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition ${
                        selected
                          ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                          : "border-violet-200 bg-white text-[#3b2d54] hover:border-violet-400 hover:bg-violet-50"
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. WORD BANK SENTENCE COMPLETION */}
          {question.format === "word-bank" && (
            <div>
              <p className="text-base font-semibold text-[#2d2438] sm:text-[17px]">
                {subQuestion.prompt?.split("______").map((part, i, arr) => (
                  <React.Fragment key={i}>
                    {part}
                    {i < arr.length - 1 && (
                      <span
                        className={`mx-1 inline-block min-w-[84px] rounded-lg border-b-2 px-2.5 py-0.5 text-center font-bold ${
                          value
                            ? "border-violet-500 bg-violet-100 text-violet-900"
                            : "border-dashed border-slate-400 bg-white text-slate-400"
                        }`}
                      >
                        {value || "______"}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {question.wordBank?.map((choice) => {
                  const selected = value === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => onChange(choice)}
                      aria-pressed={selected}
                      className={`rounded-xl border-2 px-4 py-2 text-sm font-bold transition ${
                        selected
                          ? "border-violet-600 bg-violet-600 text-white shadow-sm"
                          : "border-violet-200 bg-white text-[#3b2d54] hover:border-violet-400 hover:bg-violet-50"
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface WordOrderControlProps {
  subQuestion: SubQuestion;
  value: string;
  onChange: (value: string) => void;
}

const WordOrderControl: React.FC<WordOrderControlProps> = ({
  subQuestion,
  value,
  onChange,
}) => {
  const allWords = subQuestion.shuffledWords || [];
  const placedWords = value ? value.split(" ").filter(Boolean) : [];
  const remainingWords = allWords.filter((w) => !placedWords.includes(w));

  const addWord = (word: string) => {
    const next = [...placedWords, word].join(" ");
    onChange(next);
  };

  const removeWordAt = (idx: number) => {
    const next = placedWords.filter((_, i) => i !== idx).join(" ");
    onChange(next);
  };

  const resetWords = () => {
    onChange("");
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-semibold text-[#2d2438]">
          {subQuestion.prompt}
        </p>
        {placedWords.length > 0 && (
          <button
            type="button"
            onClick={resetWords}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Sentence building tray */}
      <div className="mt-3 flex min-h-[54px] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-violet-300 bg-white p-3">
        {placedWords.length === 0 ? (
          <span className="text-sm font-medium text-slate-400">
            Tap the words below in the correct order...
          </span>
        ) : (
          placedWords.map((word, idx) => (
            <button
              key={`${word}-${idx}`}
              type="button"
              onClick={() => removeWordAt(idx)}
              title="Tap to remove"
              className="rounded-xl border-2 border-violet-500 bg-violet-600 px-3.5 py-1.5 text-sm font-bold text-white shadow-xs transition hover:bg-violet-700"
            >
              {word}
            </button>
          ))
        )}
      </div>

      {/* Available word tiles */}
      <div className="mt-3 flex flex-wrap gap-2">
        {remainingWords.map((word) => (
          <button
            key={word}
            type="button"
            onClick={() => addWord(word)}
            className="rounded-xl border-2 border-amber-200 bg-amber-50 px-3.5 py-1.5 text-sm font-bold text-[#3b2314] transition hover:border-amber-400 hover:bg-amber-100"
          >
            {word}
          </button>
        ))}
      </div>
    </div>
  );
};

/* =========================================================
   REVIEW BEFORE SUBMIT — the student checks every answer
   before the exam is finally submitted for grading.
   ========================================================= */

interface ReviewPanelProps {
  studentName: string;
  answers: StudentAnswers;
  totalAnswered: number;
  onBack: () => void;
  onJump: (index: number) => void;
  onConfirm: () => void;
}

function reviewPromptText(subQuestion: SubQuestion): string {
  return subQuestion.promptArabic
    ? `Arabic word: ${subQuestion.promptArabic}`
    : subQuestion.matchPrompt
      ? subQuestion.matchPrompt
      : (subQuestion.prompt || "").replace(/\n/g, " · ");
}

const ReviewPanel: React.FC<ReviewPanelProps> = ({
  studentName,
  answers,
  totalAnswered,
  onBack,
  onJump,
  onConfirm,
}) => {
  const unanswered = 45 - totalAnswered;

  return (
    <div className="mt-5 rounded-3xl border-2 border-violet-200 bg-white p-5 shadow-md shadow-violet-100/50 sm:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 pb-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 to-violet-500 text-white shadow-sm">
            <ClipboardList className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-[#2d2438] sm:text-2xl">
              Review Your Answers
            </h2>
            <p className="text-sm font-medium text-[#5c4d73] sm:text-base">
              Check your answers carefully before submitting, {studentName}.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-bold text-violet-700">
            {totalAnswered} of 45 answered
          </span>
          {unanswered > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" />
              {unanswered} not answered
            </span>
          )}
        </div>
      </div>

      {/* All 15 questions x 3 items */}
      <div className="mt-5 space-y-4">
        {EXAM_QUESTIONS.map((q) => (
          <div
            key={q.id}
            className="rounded-2xl border-2 border-violet-100 bg-violet-50/30 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-bold text-[#2d2438]">
                Question {q.number}
              </h3>
              <button
                type="button"
                onClick={() => onJump(q.number - 1)}
                className="rounded-xl border border-violet-200 bg-white px-3 py-1 text-xs font-bold text-violet-700 transition hover:bg-violet-50"
              >
                Go to Question {q.number}
              </button>
            </div>
            <div className="mt-2.5 space-y-2">
              {q.subQuestions.map((sq) => {
                const answered = isAnswered(answers[sq.id]);
                const display = getDisplaySubmittedAnswer(
                  sq,
                  answers[sq.id] || ""
                );
                return (
                  <div
                    key={sq.id}
                    className={`flex flex-wrap items-start justify-between gap-2 rounded-xl border-2 bg-white px-3.5 py-2.5 ${
                      answered
                        ? "border-violet-100"
                        : "border-amber-300 bg-amber-50/60"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-pink-100 font-display text-xs font-bold text-pink-700">
                        {sq.label}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#2d2438]">
                          {reviewPromptText(sq)}
                        </div>
                        <div className="mt-1 text-sm">
                          <span className="font-semibold text-slate-500">
                            Your answer:{" "}
                          </span>
                          <span
                            className={`font-bold ${
                              answered
                                ? "text-violet-800"
                                : "text-amber-700"
                            }`}
                          >
                            {display}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        answered
                          ? "bg-violet-100 text-violet-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {answered ? "Answered" : "Not answered"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="mt-7 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-violet-100 pt-5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border-2 border-violet-200 bg-white px-5 py-3 text-sm font-bold text-violet-800 transition hover:bg-violet-50"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back to Exam</span>
        </button>

        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-violet-600 px-7 py-3.5 font-display text-base font-bold text-white shadow-md shadow-pink-200 transition hover:brightness-105 active:scale-[0.99]"
        >
          <Send className="h-4 w-4" />
          <span>Confirm &amp; Submit Exam</span>
        </button>
      </div>
    </div>
  );
};
