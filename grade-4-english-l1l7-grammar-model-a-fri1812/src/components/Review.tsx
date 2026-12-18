import {
  acceptedAnswers,
  branchTaskText,
  type BranchStatus,
  type ExamResult,
  type QuestionGrade,
} from "@/data/exam";
import { Check, Minus, X } from "./Icons";

const STATUS_LABEL: Record<BranchStatus, string> = {
  correct: "Correct",
  incorrect: "Incorrect",
  unanswered: "Not answered",
};

function StatusIcon({ status }: { status: BranchStatus }) {
  if (status === "correct") return <Check className="h-3.5 w-3.5" />;
  if (status === "incorrect") return <X className="h-3.5 w-3.5" />;
  return <Minus className="h-3.5 w-3.5" />;
}

/**
 * Full post-submission review of one main question: the student's answer,
 * the correct answer, the explanation and the mark for each of its parts.
 * Only render this after submission or inside the password-protected Teacher Area.
 */
export function QuestionReview({
  item,
  idPrefix = "review",
}: {
  item: QuestionGrade;
  idPrefix?: string;
}) {
  const { question, branches, score, maxScore } = item;
  return (
    <section
      id={`${idPrefix}-${question.id}`}
      className="card review-card"
      aria-labelledby={`${idPrefix}-${question.id}-title`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="q-number q-number-sm" aria-hidden="true">
            {question.number}
          </span>
          <div>
            <p className="eyebrow">Review</p>
            <h3
              id={`${idPrefix}-${question.id}-title`}
              className="font-display text-xl font-extrabold sm:text-2xl"
            >
              Question {question.number}
            </h3>
          </div>
        </div>
        <span className="score-chip">
          {score} / {maxScore}
        </span>
      </div>

      {question.passage ? (
        <div className="passage-card mt-4" lang="en">
          {question.passage.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      ) : null}

      <div className="mt-2">
        {branches.map(({ branch, grade }, index) => {
          const letter = String.fromCharCode(97 + index);
          const extras = acceptedAnswers(branch).slice(1);
          const studentValue =
            grade.status === "unanswered" ? "Not answered" : grade.studentText;
          return (
            <div key={branch.id} className="review-row">
              <span className="part-badge" aria-hidden="true">
                {letter}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="task-text">
                    Part {letter}. {branchTaskText(branch).replace(/\n/g, " ")}
                  </p>
                  <span className={`status-pill ${grade.status}`}>
                    <StatusIcon status={grade.status} />
                    {STATUS_LABEL[grade.status]} · {grade.score} /{" "}
                    {grade.maxScore}
                  </span>
                </div>

                <dl className="answer-grid">
                  <div>
                    <dt className="answer-label">Your answer</dt>
                    <dd
                      className={
                        grade.status === "unanswered"
                          ? "answer-value is-muted"
                          : "answer-value"
                      }
                    >
                      {studentValue}
                    </dd>
                  </div>
                  <div>
                    <dt className="answer-label">Correct answer</dt>
                    <dd className="answer-value">
                      {branch.answer}
                      {extras.length > 0 ? (
                        <span className="accepted-note">
                          {" "}
                          Also accepted: {extras.join(", ")}
                        </span>
                      ) : null}
                    </dd>
                  </div>
                </dl>

                <p className="explanation">
                  <strong>Why this is the answer: </strong>
                  {branch.explanation}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Review list for all twenty questions, in exam order. */
export function ExamReview({
  result,
  idPrefix = "review",
}: {
  result: ExamResult;
  idPrefix?: string;
}) {
  return (
    <div className="space-y-4">
      {result.questions.map((item) => (
        <QuestionReview
          key={item.question.id}
          item={item}
          idPrefix={idPrefix}
        />
      ))}
    </div>
  );
}
