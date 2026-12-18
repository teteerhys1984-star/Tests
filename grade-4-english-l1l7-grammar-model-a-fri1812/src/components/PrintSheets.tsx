import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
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
  curriculumLessonUsage,
  grammarLessonUsage,
} from "@/lib/report";
import type { Attempt } from "@/lib/storage";

/**
 * Renders print-only content outside #root and opens the browser print dialog.
 * On screen the sheet is hidden; in print the app behind it is hidden.
 */
export function PrintPortal({
  children,
  onDone,
}: {
  children: ReactNode;
  onDone: () => void;
}) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const doneRef = useRef(onDone);
  const printedFor = useRef<HTMLDivElement | null>(null);
  doneRef.current = onDone;

  useEffect(() => {
    const element = document.createElement("div");
    element.id = "print-root";
    document.body.appendChild(element);
    setNode(element);
    return () => {
      element.remove();
    };
  }, []);

  useEffect(() => {
    if (!node || printedFor.current === node) return;
    const timer = window.setTimeout(() => {
      printedFor.current = node;
      window.print();
      doneRef.current();
    }, 90);
    return () => window.clearTimeout(timer);
  }, [node]);

  return node ? createPortal(children, node) : null;
}

function extrasLine(answer: string, extras: string[]): string {
  return `${answer}${extras.length > 0 ? ` (also accepted: ${extras.join(", ")})` : ""}`;
}

function statusLabel(status: "correct" | "incorrect" | "unanswered"): string {
  if (status === "correct") return "Correct";
  if (status === "incorrect") return "Incorrect";
  return "Not answered";
}

/* ------------------------------------------------------------------ */
/* Teacher guide                                                      */
/* ------------------------------------------------------------------ */

export function TeacherGuidePrint({ attempts }: { attempts: Attempt[] }) {
  const grammarUsage = grammarLessonUsage();
  const curriculumUsage = curriculumLessonUsage();

  return (
    <div className="print-sheet">
      <h1>English Exam – Grade 4</h1>
      <p className="print-sub">
        Teacher Guide · exam key, full explanations, marking rules, sources and
        student attempts
      </p>
      <p>
        Main questions: 20 · Graded parts: {TOTAL_BRANCHES} · Total marks:{" "}
        {TOTAL_MARKS} · Marks per part: 1 · Curriculum questions: 10 · Grammar
        questions: 10
      </p>

      <h2>Marking criteria and partial credit</h2>
      <ul className="print-list">
        {MARKING_CRITERIA.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>

      <h2>Source map and coverage</h2>
      <p>
        <strong>Curriculum repository:</strong>{" "}
        https://github.com/jakm92331-debug/English-Curriculum-SY · files
        read: syrian-english-curriculum-platform/src/data/grade4Lesson1.ts to
        grade4Lesson7.ts (Pupil&apos;s Book, Workbook, Vocabulary and Grammar,
        Lesson Test). Only Grade 4 Lessons 1–7 are used.
      </p>
      <p>
        <strong>Grammar repository:</strong>{" "}
        https://github.com/johntaylorjt8870-cell/English-Course · files read:
        src/lessons/lesson*/data.ts for lessons 1, 2, 3, 4, 5, 16, 17, 18, 19,
        20, 21 and 22 (rules, examples and exercise banks). No other grammar
        lesson is used.
      </p>
      <p>
        <strong>Coverage, curriculum:</strong>{" "}
        {curriculumUsage
          .map(
            (row) =>
              `Lesson ${row.lesson} — ${row.count} branch(es), questions ${row.questions.join(", ")}`,
          )
          .join("; ")}
        .
      </p>
      <p>
        <strong>Coverage, grammar:</strong>{" "}
        {grammarUsage
          .map(
            (row) =>
              `Lesson ${row.lesson} — ${row.count} branch(es), questions ${row.questions.join(", ")}`,
          )
          .join("; ")}
        .
      </p>

      <h2>Exam key — all 20 main questions and 60 branches</h2>
      {QUESTIONS.map((question) => (
        <div key={question.id} className="print-q">
          <h3>
            Question {question.number} ·{" "}
            {question.category === "curriculum"
              ? "Curriculum (Grade 4)"
              : "Grammar course"}{" "}
            · {question.focus}
          </h3>
          <p className="print-muted">
            <strong>Source summary:</strong> {question.sourceSummary}
          </p>
          {question.intro ? (
            <p>
              <strong>Student instruction:</strong> {question.intro}
            </p>
          ) : null}
          {question.passage ? (
            <div className="print-passage">
              <p>
                <strong>{question.passage.title}</strong> ·{" "}
                {question.passage.source.lesson} ·{" "}
                {question.passage.source.section}
              </p>
              {question.passage.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : null}
          {question.branches.map((branch, index) => {
            const letter = String.fromCharCode(97 + index);
            const extras = acceptedAnswers(branch).slice(1);
            return (
              <div key={branch.id} className="print-branch">
                <p>
                  <strong>
                    Part {letter} · {formatLabel(branch.format)} · 1 mark
                  </strong>
                </p>
                <p>
                  <strong>Task:</strong>{" "}
                  {branchTaskText(branch).replace(/\n/g, " ")}
                </p>
                <p>
                  <strong>Answer key:</strong>{" "}
                  {extrasLine(branch.answer, extras)}
                </p>
                <p>
                  <strong>Explanation:</strong> {branch.explanation}
                </p>
                <p className="print-source">
                  <strong>Source:</strong> {branch.source.lesson} ·{" "}
                  {branch.source.section} · File: {branch.source.file}
                </p>
              </div>
            );
          })}
        </div>
      ))}

      <h2>Student attempts</h2>
      {attempts.length === 0 ? (
        <p>No student attempts have been recorded.</p>
      ) : (
        <table className="print-table">
          <thead>
            <tr>
              <th>Attempt</th>
              <th>Student Name</th>
              <th>Total Score</th>
              <th>Percentage</th>
              <th>Correct</th>
              <th>Incorrect</th>
              <th>Unanswered</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((attempt, index) => {
              const result = gradeExam(attempt.answers);
              return (
                <tr key={attempt.id}>
                  <td>{index + 1}</td>
                  <td>{attempt.name}</td>
                  <td>
                    {result.score} / {result.total}
                  </td>
                  <td>{formatPercentage(result.percentage)}</td>
                  <td>{result.correct}</td>
                  <td>{result.incorrect}</td>
                  <td>{result.unanswered}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One attempt                                                        */
/* ------------------------------------------------------------------ */

export function AttemptPrint({
  attempt,
  attemptNumber,
}: {
  attempt: Attempt;
  attemptNumber: number;
}) {
  const result = gradeExam(attempt.answers);

  return (
    <div className="print-sheet">
      <h1>English Exam – Grade 4</h1>
      <p className="print-sub">Attempt {attemptNumber} · Result Report</p>
      <p>
        <strong>Student Name:</strong> {attempt.name}
      </p>
      <p>
        <strong>Total Score:</strong> {result.score} / {result.total} ·{" "}
        <strong>Percentage:</strong> {formatPercentage(result.percentage)} ·{" "}
        <strong>Correct:</strong> {result.correct} ·{" "}
        <strong>Incorrect:</strong> {result.incorrect} ·{" "}
        <strong>Unanswered:</strong> {result.unanswered}
      </p>

      <h2>Results for all 20 questions and 60 branches</h2>
      {result.questions.map((item) => (
        <div key={item.question.id} className="print-q">
          <h3>
            Question {item.question.number} · {item.score} / {item.maxScore}
          </h3>
          {item.branches.map(({ branch, grade }, index) => {
            const letter = String.fromCharCode(97 + index);
            const extras = acceptedAnswers(branch).slice(1);
            return (
              <div key={branch.id} className="print-branch">
                <p>
                  <strong>
                    Part {letter} · {statusLabel(grade.status)} · {grade.score}{" "}
                    / {grade.maxScore}
                  </strong>
                </p>
                <p>
                  <strong>Task:</strong>{" "}
                  {branchTaskText(branch).replace(/\n/g, " ")}
                </p>
                <p>
                  <strong>Student&apos;s answer:</strong>{" "}
                  {grade.status === "unanswered"
                    ? "Not answered"
                    : grade.studentText}
                </p>
                <p>
                  <strong>Correct answer:</strong>{" "}
                  {extrasLine(branch.answer, extras)}
                </p>
                <p>
                  <strong>Explanation:</strong> {branch.explanation}
                </p>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
