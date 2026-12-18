import { useState } from "react";
import clsx from "clsx";
import { Download, Lock, Printer, Trash } from "@/components/Icons";
import {
  AttemptPrint,
  PrintPortal,
  TeacherGuidePrint,
} from "@/components/PrintSheets";
import { ExamReview } from "@/components/Review";
import {
  MARKS_PER_BRANCH,
  QUESTIONS,
  TOTAL_BRANCHES,
  TOTAL_MARKS,
  acceptedAnswers,
  branchTaskText,
  formatPercentage,
  gradeExam,
} from "@/data/exam";
import { MARKING_CRITERIA, formatLabel } from "@/lib/marking";
import {
  attemptReportFilename,
  buildResultReport,
  curriculumLessonUsage,
  downloadTextFile,
  grammarLessonUsage,
  type LessonUsage,
} from "@/lib/report";
import type { Attempt } from "@/lib/storage";

type TeacherViewProps = {
  onBack: () => void;
  backLabel: string;
  attempts: Attempt[];
  onDeleteAttempt: (id: string) => void;
};

type TeacherTab = "key" | "attempts";

type PrintTarget =
  | { kind: "guide" }
  | { kind: "attempt"; attempt: Attempt; number: number };

function UsageTable({
  rows,
  scope,
}: {
  rows: LessonUsage[];
  scope: "Grade 4" | "Grammar";
}) {
  return (
    <div className="table-wrap mt-2">
      <table className="data-table">
        <thead>
          <tr>
            <th scope="col">Lesson</th>
            <th scope="col">Branches</th>
            <th scope="col">Questions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.lesson}>
              <td>
                {scope === "Grade 4" ? "Grade 4 · " : "Grammar · "}
                Lesson {row.lesson}
              </td>
              <td>{row.count}</td>
              <td>{row.questions.join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Password-protected Teacher Area: the complete exam key, explanations,
 * marking criteria, partial-credit rules, source references, coverage and
 * all student attempts on this device.
 */
export function TeacherView({
  onBack,
  backLabel,
  attempts,
  onDeleteAttempt,
}: TeacherViewProps) {
  const [tab, setTab] = useState<TeacherTab>("key");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [printTarget, setPrintTarget] = useState<PrintTarget | null>(null);

  const curriculumCount = QUESTIONS.filter(
    (question) => question.category === "curriculum",
  ).length;
  const grammarCount = QUESTIONS.length - curriculumCount;
  const grammarUsage = grammarLessonUsage();
  const curriculumUsage = curriculumLessonUsage();

  const handleDownloadAttempt = (attempt: Attempt, attemptNumber: number) => {
    const text = buildResultReport(
      attempt.name,
      attempt.answers,
      `ATTEMPT ${attemptNumber} REPORT`,
    );
    downloadTextFile(
      attemptReportFilename(attempt.name, attemptNumber),
      text,
    );
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">
            <Lock className="h-4 w-4 text-lavender" /> Teacher Area
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
            Exam key, marking and results
          </h1>
          <p className="mt-2 max-w-3xl text-base font-semibold leading-relaxed text-ink-soft">
            Everything the teacher needs: all 20 questions and 60 branches with
            answers and explanations, the marking rules, exact source
            references, coverage and the student attempts saved on this device.
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          {backLabel}
        </button>
      </header>

      <section
        className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        aria-label="Exam at a glance"
      >
        <div className="stat-card stat-neutral">
          <p className="stat-label">Main questions</p>
          <p className="stat-value">{QUESTIONS.length}</p>
        </div>
        <div className="stat-card stat-neutral">
          <p className="stat-label">Graded branches</p>
          <p className="stat-value">{TOTAL_BRANCHES}</p>
        </div>
        <div className="stat-card stat-neutral">
          <p className="stat-label">Total marks</p>
          <p className="stat-value">{TOTAL_MARKS}</p>
        </div>
        <div className="stat-card stat-neutral">
          <p className="stat-label">Marks per branch</p>
          <p className="stat-value">{MARKS_PER_BRANCH}</p>
        </div>
        <div className="stat-card stat-neutral">
          <p className="stat-label">Curriculum questions</p>
          <p className="stat-value">{curriculumCount}</p>
        </div>
        <div className="stat-card stat-neutral">
          <p className="stat-label">Grammar questions</p>
          <p className="stat-value">{grammarCount}</p>
        </div>
      </section>

      <div
        className="tabs mt-5"
        role="tablist"
        aria-label="Teacher Area sections"
      >
        <button
          type="button"
          id="teacher-tab-key"
          role="tab"
          aria-selected={tab === "key"}
          aria-controls="teacher-panel-key"
          className={clsx("tab-btn", tab === "key" && "is-active")}
          onClick={() => setTab("key")}
        >
          Exam key &amp; marking
        </button>
        <button
          type="button"
          id="teacher-tab-attempts"
          role="tab"
          aria-selected={tab === "attempts"}
          aria-controls="teacher-panel-attempts"
          className={clsx("tab-btn", tab === "attempts" && "is-active")}
          onClick={() => setTab("attempts")}
        >
          Student attempts ({attempts.length})
        </button>
      </div>

      {tab === "key" ? (
        <section
          id="teacher-panel-key"
          role="tabpanel"
          aria-labelledby="teacher-tab-key"
          className="mt-4"
        >
          <div className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Marking &amp; partial credit</p>
                <h2 className="font-display text-2xl font-extrabold">
                  How every part is marked
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPrintTarget({ kind: "guide" })}
              >
                <Printer className="h-5 w-5" /> Print teacher guide
              </button>
            </div>
            <ul className="mt-3 grid gap-2 lg:grid-cols-2">
              {MARKING_CRITERIA.map((rule) => (
                <li key={rule} className="criteria-item">
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          <div className="card mt-4 p-4 sm:p-5">
            <p className="eyebrow">Source map &amp; coverage</p>
            <h2 className="font-display text-2xl font-extrabold">
              Only the specified sources are used
            </h2>
            <div className="mt-3 space-y-3 text-sm font-semibold leading-relaxed text-ink-soft">
              <p>
                <strong className="text-ink">Curriculum repository:</strong>{" "}
                <a
                  className="source-link"
                  href="https://github.com/jakm92331-debug/English-Curriculum-SY"
                  target="_blank"
                  rel="noreferrer"
                >
                  English Curriculum – Grade 4
                </a>{" "}
                <code className="break-all">
                  https://github.com/jakm92331-debug/English-Curriculum-SY
                </code>
                . Files read:{" "}
                <code>
                  syrian-english-curriculum-platform/src/data/grade4Lesson1.ts
                </code>{" "}
                to <code>grade4Lesson7.ts</code> (Pupil&apos;s Book, Workbook,
                Vocabulary and Grammar, Lesson Test). Only Grade 4 Lessons 1–7
                are used for the ten curriculum questions: fifteen vocabulary
                prompts, two authentic reading passages with three True / False
                statements each, and three additional questions.
              </p>
              <p>
                <strong className="text-ink">Grammar repository:</strong>{" "}
                <a
                  className="source-link"
                  href="https://github.com/johntaylorjt8870-cell/English-Course"
                  target="_blank"
                  rel="noreferrer"
                >
                  English Grammar Course
                </a>{" "}
                <code className="break-all">
                  https://github.com/johntaylorjt8870-cell/English-Course
                </code>
                . Files read:{" "}
                <code>
                  src/lessons/lesson*/data.ts
                </code>{" "}
                for lessons 1, 2, 3, 4, 5, 16, 17, 18, 19, 20, 21 and 22
                (explanations, rules, examples and exercise banks). Only these
                twelve lessons are used for the ten grammar questions. No other
                grammar lesson is used.
              </p>
              <p>
                All required source files were accessible when this exam was
                built. The two reading passages and the fifteen Arabic
                vocabulary prompts are taken from the curriculum data; all
                grammar sentences were written fresh to test the rules taught
                in the specified lessons.
              </p>
            </div>

            <div className="mt-4 grid gap-5 lg:grid-cols-2">
              <div>
                <h3 className="font-display text-lg font-extrabold">
                  Grammar lesson usage
                </h3>
                <UsageTable rows={grammarUsage} scope="Grammar" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold">
                  Grade 4 lesson usage
                </h3>
                <UsageTable rows={curriculumUsage} scope="Grade 4" />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="eyebrow">Complete exam key</p>
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                All 20 main questions &amp; 60 branches
              </h2>
            </div>
            <p className="text-sm font-semibold text-ink-soft">
              Teacher-only labels: curriculum questions are marked in teal,
              grammar questions in lavender.
            </p>
          </div>

          {QUESTIONS.map((question) => (
            <article
              key={question.id}
              id={`key-${question.id}`}
              className="card key-card mt-4 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="q-number q-number-sm" aria-hidden="true">
                    {question.number}
                  </span>
                  <div>
                    <p className="eyebrow">Question {question.number}</p>
                    <h3 className="font-display text-xl font-extrabold sm:text-2xl">
                      Question {question.number}
                    </h3>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span
                    className={clsx(
                      "teacher-badge",
                      question.category === "curriculum"
                        ? "badge-curriculum"
                        : "badge-grammar",
                    )}
                  >
                    {question.category === "curriculum"
                      ? "Curriculum · Grade 4"
                      : "Grammar course"}
                  </span>
                  <span className="teacher-badge badge-format">
                    {question.focus}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-sm font-semibold leading-relaxed text-ink-soft">
                <strong className="text-ink">Source summary:</strong>{" "}
                {question.sourceSummary}
              </p>
              {question.intro ? (
                <p className="mt-1 text-sm font-semibold leading-relaxed text-ink-soft">
                  <strong className="text-ink">
                    Instruction shown to students:
                  </strong>{" "}
                  {question.intro}
                </p>
              ) : null}
              {question.passage ? (
                <div className="key-passage mt-3">
                  <p className="text-sm font-extrabold">
                    {question.passage.title} · {question.passage.source.lesson}
                  </p>
                  {question.passage.paragraphs.map((paragraph, index) => (
                    <p key={index} className="mt-1.5">
                      {paragraph}
                    </p>
                  ))}
                  <p className="source-ref mt-2">
                    <strong>Passage source:</strong>{" "}
                    {question.passage.source.lesson} ·{" "}
                    {question.passage.source.section} · File:{" "}
                    {question.passage.source.file}
                  </p>
                </div>
              ) : null}

              <div className="mt-3 space-y-3">
                {question.branches.map((branch, index) => {
                  const letter = String.fromCharCode(97 + index);
                  const extras = acceptedAnswers(branch).slice(1);
                  return (
                    <div key={branch.id} className="key-branch">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="part-badge" aria-hidden="true">
                          {letter}
                        </span>
                        <span className="teacher-badge badge-format">
                          {formatLabel(branch.format)}
                        </span>
                        <span className="ml-auto text-xs font-extrabold text-ink-soft">
                          1 mark
                        </span>
                      </div>
                      <p className="task-text mt-2">
                        {branchTaskText(branch).replace(/\n/g, " ")}
                      </p>
                      <p className="answer-key-line mt-2">
                        <strong>Answer key:</strong> {branch.answer}
                        {extras.length > 0
                          ? ` (also accepted: ${extras.join(", ")})`
                          : ""}
                      </p>
                      <p className="explanation">
                        <strong>Why this is the answer: </strong>
                        {branch.explanation}
                      </p>
                      <div className="source-ref">
                        <strong>Source:</strong> {branch.source.lesson} ·{" "}
                        {branch.source.section}
                        <br />
                        File: <code>{branch.source.file}</code> ·{" "}
                        <a
                          className="source-link"
                          href={branch.source.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          open source file
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section
          id="teacher-panel-attempts"
          role="tabpanel"
          aria-labelledby="teacher-tab-attempts"
          className="mt-4"
        >
          <div className="card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">Student attempts</p>
                <h2 className="font-display text-2xl font-extrabold">
                  Results saved on this device
                </h2>
                <p className="mt-1 max-w-3xl text-sm font-semibold leading-relaxed text-ink-soft">
                  A new attempt is saved each time a student selects Submit
                  Exam. Open an attempt to review the student&apos;s answers
                  beside the correct answers and explanations, download a TXT
                  report, or print the attempt.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPrintTarget({ kind: "guide" })}
              >
                <Printer className="h-5 w-5" /> Print teacher guide
              </button>
            </div>
          </div>

          {attempts.length === 0 ? (
            <div className="empty-state mt-4">
              <p className="eyebrow">No attempts yet</p>
              <h3 className="mt-1 font-display text-2xl font-extrabold">
                Student results will appear here
              </h3>
              <p className="mt-2 max-w-2xl text-base font-semibold leading-relaxed text-ink-soft">
                As soon as a student selects Submit Exam, their name, answers
                and full result are stored here for review. Nothing is shown
                here yet.
              </p>
            </div>
          ) : (
            attempts.map((attempt, index) => {
              const attemptNumber = index + 1;
              const result = gradeExam(attempt.answers);
              return (
                <article
                  key={attempt.id}
                  className="card attempt-card mt-4 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">Attempt {attemptNumber}</p>
                      <h3 className="mt-1 font-display text-2xl font-extrabold">
                        {attempt.name}
                      </h3>
                      <p className="mt-1 text-sm font-semibold text-ink-soft">
                        Score {result.score} / {result.total} ·{" "}
                        {formatPercentage(result.percentage)} · Correct{" "}
                        {result.correct} · Incorrect {result.incorrect} ·
                        Unanswered {result.unanswered}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() =>
                          setPrintTarget({
                            kind: "attempt",
                            attempt,
                            number: attemptNumber,
                          })
                        }
                      >
                        <Printer className="h-4 w-4" /> Print attempt
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-small"
                        onClick={() =>
                          handleDownloadAttempt(attempt, attemptNumber)
                        }
                      >
                        <Download className="h-4 w-4" /> Download TXT
                      </button>
                      {confirmingId === attempt.id ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-danger btn-small"
                            onClick={() => {
                              onDeleteAttempt(attempt.id);
                              setConfirmingId(null);
                            }}
                          >
                            <Trash className="h-4 w-4" /> Delete this attempt
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-small"
                            onClick={() => setConfirmingId(null)}
                          >
                            Keep it
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-ghost btn-small"
                          onClick={() => setConfirmingId(attempt.id)}
                        >
                          <Trash className="h-4 w-4" /> Delete
                        </button>
                      )}
                    </div>
                  </div>

                  <details className="attempt-details mt-4">
                    <summary className="cursor-pointer font-display text-lg font-extrabold">
                      View the student&apos;s answers, the correct answers and
                      all explanations
                    </summary>
                    <div className="mt-4">
                      <ExamReview
                        result={result}
                        idPrefix={`attempt-${attempt.id}`}
                      />
                    </div>
                  </details>
                </article>
              );
            })
          )}
        </section>
      )}

      {printTarget ? (
        <PrintPortal onDone={() => setPrintTarget(null)}>
          {printTarget.kind === "guide" ? (
            <TeacherGuidePrint attempts={attempts} />
          ) : (
            <AttemptPrint
              attempt={printTarget.attempt}
              attemptNumber={printTarget.number}
            />
          )}
        </PrintPortal>
      ) : null}
    </main>
  );
}
