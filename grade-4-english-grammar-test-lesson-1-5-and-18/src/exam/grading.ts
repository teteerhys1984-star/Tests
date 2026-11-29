import { ALL_PARTS, LESSONS, LESSON_TITLES, QUESTIONS } from "./bank";
import type { Answer, ExamResult, LessonResult, Part, PartResult, PartStatus } from "./types";

/** Lower-case, remove punctuation (keeps apostrophes) and squeeze spaces. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function orderedWords(part: Extract<Part, { kind: "order" }>, answer: unknown): string[] | null {
  if (!Array.isArray(answer)) return null;
  const out: string[] = [];
  for (const i of answer as unknown[]) {
    if (typeof i !== "number" || !Number.isInteger(i) || i < 0 || i >= part.words.length) return null;
    out.push(part.words[i]);
  }
  return out;
}

/** True when the student has filled in this branch completely. */
export function isAnswered(part: Part, answer: Answer | undefined): boolean {
  if (answer === undefined || answer === null) return false;
  switch (part.kind) {
    case "choice":
      return typeof answer === "string" && part.options.includes(answer);
    case "text":
      return typeof answer === "string" && answer.trim().length > 0;
    case "order": {
      if (!Array.isArray(answer) || answer.length !== part.words.length) return false;
      const words = orderedWords(part, answer);
      return words !== null && new Set(answer as number[]).size === part.words.length;
    }
    case "multi":
      return Array.isArray(answer) && (answer as string[]).length > 0;
  }
}

export function remainingCount(answers: Record<string, Answer>): number {
  return ALL_PARTS.filter((p) => !isAnswered(p, answers[p.id])).length;
}

export function answeredCount(answers: Record<string, Answer>): number {
  return ALL_PARTS.length - remainingCount(answers);
}

/** True when every branch in the exam has been answered. */
export function canSubmit(answers: Record<string, Answer>): boolean {
  return remainingCount(answers) === 0;
}

export function questionComplete(questionId: number, answers: Record<string, Answer>): boolean {
  const q = QUESTIONS.find((x) => x.id === questionId);
  return !!q && q.parts.every((p) => isAnswered(p, answers[p.id]));
}

export function questionAnsweredCount(questionId: number, answers: Record<string, Answer>): number {
  const q = QUESTIONS.find((x) => x.id === questionId);
  if (!q) return 0;
  return q.parts.filter((p) => isAnswered(p, answers[p.id])).length;
}

/** Marks earned and independent status for a single branch. */
export function gradePart(part: Part, answer: Answer | undefined): { earned: number; status: PartStatus } {
  if (!isAnswered(part, answer)) {
    return { earned: 0, status: "unanswered" };
  }
  let earned = 0;
  switch (part.kind) {
    case "choice":
      earned = answer === part.correct ? part.marks : 0;
      break;
    case "text": {
      const given = normalize(answer as string);
      earned = part.accepted.some((a) => normalize(a) === given) ? part.marks : 0;
      break;
    }
    case "order": {
      const words = orderedWords(part, answer) ?? [];
      earned = words.length === part.correct.length && words.every((w, i) => w === part.correct[i]) ? part.marks : 0;
      break;
    }
    case "multi": {
      const picked = new Set(answer as string[]);
      const right = new Set(part.correct);
      let errors = 0;
      picked.forEach((w) => {
        if (!right.has(w)) errors++;
      });
      right.forEach((w) => {
        if (!picked.has(w)) errors++;
      });
      earned = Math.max(0, part.marks - errors);
      break;
    }
  }
  const status: PartStatus = earned === part.marks ? "correct" : earned > 0 ? "partial" : "incorrect";
  return { earned, status };
}

export function formatSubmitted(part: Part, answer: Answer | undefined): string {
  if (!isAnswered(part, answer)) return "(no answer)";
  switch (part.kind) {
    case "choice":
      return answer as string;
    case "text":
      return (answer as string).trim();
    case "order":
      return (orderedWords(part, answer) ?? []).join(" ") + part.end;
    case "multi":
      return (answer as string[]).join(", ");
  }
}

export function formatCorrect(part: Part): string {
  switch (part.kind) {
    case "choice":
      return part.correct;
    case "text":
      return part.display;
    case "order":
      return part.correct.join(" ") + part.end;
    case "multi":
      return part.correct.join(", ");
  }
}

export function gradeExam(answers: Record<string, Answer>): ExamResult {
  const parts: PartResult[] = [];
  const byQuestion: ExamResult["byQuestion"] = [];
  for (const question of QUESTIONS) {
    const rs: PartResult[] = question.parts.map((part) => {
      const { earned, status } = gradePart(part, answers[part.id]);
      return {
        part,
        questionId: question.id,
        earned,
        max: part.marks,
        status,
        submitted: formatSubmitted(part, answers[part.id]),
        correctText: formatCorrect(part),
      };
    });
    parts.push(...rs);
    byQuestion.push({
      question,
      earned: rs.reduce((t, r) => t + r.earned, 0),
      max: rs.reduce((t, r) => t + r.max, 0),
      parts: rs,
    });
  }

  const byLesson: LessonResult[] = LESSONS.map((lesson) => {
    const lessonParts = parts.filter((r) => r.part.lesson === lesson);
    return {
      lesson,
      title: `Lesson ${lesson}: ${LESSON_TITLES[lesson]}`,
      earned: lessonParts.reduce((t, r) => t + r.earned, 0),
      max: lessonParts.reduce((t, r) => t + r.max, 0),
    };
  });

  const total = parts.reduce((t, r) => t + r.earned, 0);
  const max = parts.reduce((t, r) => t + r.max, 0);

  let full = 0;
  let partial = 0;
  let wrong = 0;
  for (const q of byQuestion) {
    if (q.earned === q.max) full++;
    else if (q.earned > 0) partial++;
    else wrong++;
  }

  return {
    total,
    max,
    percent: max === 0 ? 0 : Math.round((total / max) * 100),
    counts: {
      correct: parts.filter((r) => r.status === "correct").length,
      partial: parts.filter((r) => r.status === "partial").length,
      incorrect: parts.filter((r) => r.status === "incorrect").length,
      unanswered: parts.filter((r) => r.status === "unanswered").length,
      parts: parts.length,
    },
    questionCounts: { full, partial, wrong },
    parts,
    byQuestion,
    byLesson,
  };
}

/** Friendly English message for the results page. */
export function scoreMessage(percent: number): string {
  if (percent >= 90) return "Excellent work! You are an English star!";
  if (percent >= 75) return "Great job! You know a lot of English.";
  if (percent >= 50) return "Good try! Keep practising and you will get better.";
  return "Nice effort! Read the explanations below and try again.";
}
