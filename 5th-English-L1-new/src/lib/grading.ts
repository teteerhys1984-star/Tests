import {
  EXAM,
  LETTERS,
  MARKS_PER_BRANCH,
  TOTAL_MARKS,
  branchKey,
  type Branch,
  type Question,
} from "../data/exam";

export type Answers = Record<string, string | number | string[]>;

/** Lower-case, tidy, drop punctuation and a leading article. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u061f\u060c\u061b.,!?;:"'’“”«»()\[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(the|a|an)\s+/, "")
    .trim();
}

export function isAnswered(value: string | number | string[] | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return true;
  return value.length > 0;
}

function studentText(branch: Branch, value: string | number | string[] | undefined): string {
  if (!isAnswered(value)) return "";
  if (branch.kind === "mcq") {
    const i = Number(value);
    return `${LETTERS[i]}) ${branch.options[i]}`;
  }
  if (branch.kind === "order") return (value as string[]).join(" ");
  return String(value).trim();
}

function modelText(branch: Branch): string {
  if (branch.kind === "mcq") return `${LETTERS[branch.answer]}) ${branch.options[branch.answer]}`;
  if (branch.kind === "order") return branch.answer;
  return branch.en;
}

export function branchIsCorrect(
  branch: Branch,
  value: string | number | string[] | undefined,
): boolean {
  if (!isAnswered(value)) return false;
  if (branch.kind === "mcq") return Number(value) === branch.answer;
  if (branch.kind === "order") {
    const given = normalize((value as string[]).join(" "));
    return given === normalize(branch.answer);
  }
  const given = normalize(String(value));
  return branch.accept.some((a) => normalize(a) === given);
}

export interface BranchResult {
  key: string;
  label: string;
  prompt: string;
  answered: boolean;
  correct: boolean;
  student: string;
  model: string;
  explain: string;
}

export interface QuestionResult {
  id: string;
  position: number;
  instruction: string;
  kind: Question["kind"];
  score: number;
  total: number;
  branches: BranchResult[];
}

export interface ExamResult {
  name: string;
  score: number;
  total: number;
  percent: number;
  correct: number;
  wrong: number;
  unanswered: number;
  questions: QuestionResult[];
}

function branchLabel(q: Question, i: number, branch: Branch): string {
  if (q.kind === "vocab") return (branch as { ar: string }).ar;
  if (q.kind === "reading") return `${LETTERS[i]}`;
  if (branch.kind === "order") return `${i + 1}`;
  if (q.branches.length > 1) return `${i + 1}`;
  return "•";
}

export function gradeAttempt(name: string, answers: Answers): ExamResult {
  const questions: QuestionResult[] = [];
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;

  EXAM.forEach((q, position) => {
    let score = 0;
    const branches: BranchResult[] = q.branches.map((branch, i) => {
      const key = branchKey(q.id, i);
      const value = answers[key];
      const answered = isAnswered(value);
      const ok = answered && branchIsCorrect(branch, value);
      if (ok) {
        score += MARKS_PER_BRANCH;
        correct += 1;
      } else if (answered) {
        wrong += 1;
      } else {
        unanswered += 1;
      }
      return {
        key,
        label: branchLabel(q, i, branch),
        prompt: branch.kind === "text" ? "" : branch.prompt,
        answered,
        correct: ok,
        student: studentText(branch, value),
        model: modelText(branch),
        explain: branch.explain,
      };
    });
    questions.push({
      id: q.id,
      position: position + 1,
      instruction: q.instruction,
      kind: q.kind,
      score,
      total: q.branches.length * MARKS_PER_BRANCH,
      branches,
    });
  });

  const score = questions.reduce((n, q) => n + q.score, 0);
  return {
    name,
    score,
    total: TOTAL_MARKS,
    percent: Math.round((score / TOTAL_MARKS) * 100),
    correct,
    wrong,
    unanswered,
    questions,
  };
}

export function answeredCount(q: Question, answers: Answers): number {
  return q.branches.filter((_, i) => isAnswered(answers[branchKey(q.id, i)])).length;
}

export function isQuestionAnswered(q: Question, answers: Answers): boolean {
  return answeredCount(q, answers) > 0;
}
