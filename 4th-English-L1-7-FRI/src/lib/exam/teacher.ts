import { examQuestions, TOTAL_MARKS } from "./bank";

export function teacherContent() {
  return {
    questions: examQuestions,
    totalMarks: TOTAL_MARKS,
    distribution: examQuestions.map((question, index) => ({
      number: index + 1,
      questionId: question.id,
      title: question.title,
      source: question.source,
      lesson: question.lesson,
      marks: question.subQuestions.reduce((sum, item) => sum + item.marks, 0),
      parts: question.subQuestions.length,
    })),
  };
}

export function isTeacherRequest(request: Request): boolean {
  const expected = process.env.TEACHER_PASSWORD || "somer173";
  const provided = request.headers.get("x-teacher-key");
  return provided === expected;
}
