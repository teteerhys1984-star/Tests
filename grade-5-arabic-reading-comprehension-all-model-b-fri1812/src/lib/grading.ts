import type { AnswerSlot, QuizQuestion } from "@/content/assessment";

export type SavedAnswers = Record<string, string>;

export type SlotResult = {
  slot: AnswerSlot;
  answer: string;
  answered: boolean;
  correct: boolean;
  earnedPoints: number;
};

export type BranchResult = {
  questionId: number;
  branchId: string;
  maxPoints: number;
  earnedPoints: number;
  status: "correct" | "partial" | "incorrect" | "unanswered";
  slots: SlotResult[];
};

export type QuestionResult = {
  questionId: number;
  maxPoints: number;
  earnedPoints: number;
  branches: BranchResult[];
};

export type QuizResult = {
  score: number;
  maxScore: number;
  percent: number;
  counts: { correct: number; partial: number; incorrect: number; unanswered: number };
  questions: QuestionResult[];
};

export function normalizeArabic(value: string) {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[\u060C\u061B\u061F.,!?:;…()«»“”"'ـ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function gradeQuiz(questions: QuizQuestion[], answers: SavedAnswers): QuizResult {
  const counts = { correct: 0, partial: 0, incorrect: 0, unanswered: 0 };

  const questionResults = questions.map((question) => {
    const branches = question.branches.map((item): BranchResult => {
      const slots = item.slots.map((slot): SlotResult => {
        const answer = (answers[slot.id] ?? "").trim();
        const answered = answer.length > 0;
        const normalizedAnswer = normalizeArabic(answer);
        const correct =
          answered && slot.acceptedAnswers.some((expected) => normalizeArabic(expected) === normalizedAnswer);

        return {
          slot,
          answer,
          answered,
          correct,
          earnedPoints: correct ? slot.points : 0,
        };
      });

      const earnedPoints = slots.reduce((total, item) => total + item.earnedPoints, 0);
      const allEmpty = slots.every((item) => !item.answered);
      const allCorrect = slots.every((item) => item.correct);
      const status: BranchResult["status"] = allEmpty
        ? "unanswered"
        : allCorrect
          ? "correct"
          : earnedPoints > 0
            ? "partial"
            : "incorrect";

      counts[status] += 1;
      return {
        questionId: question.id,
        branchId: item.id,
        maxPoints: item.maxPoints,
        earnedPoints,
        status,
        slots,
      };
    });

    return {
      questionId: question.id,
      maxPoints: branches.reduce((total, item) => total + item.maxPoints, 0),
      earnedPoints: branches.reduce((total, item) => total + item.earnedPoints, 0),
      branches,
    };
  });

  const score = questionResults.reduce((total, item) => total + item.earnedPoints, 0);
  const maxScore = questionResults.reduce((total, item) => total + item.maxPoints, 0);

  return {
    score,
    maxScore,
    percent: maxScore ? (score / maxScore) * 100 : 0,
    counts,
    questions: questionResults,
  };
}

export function isBranchComplete(question: QuizQuestion, branchId: string, answers: SavedAnswers) {
  const item = question.branches.find((entry) => entry.id === branchId);
  return Boolean(item?.slots.every((slot) => (answers[slot.id] ?? "").trim().length > 0));
}

export function buildReport(studentName: string, result: QuizResult, questions: QuizQuestion[]) {
  const lines = [
    "اختبار اللغة العربية – الصف الخامس – الوحدات الأولى والثانية والثالثة – الفهم القرائي",
    `اسم الطالبة: ${studentName}`,
    `العلامة: ${printNumber(result.score)} من ${printNumber(result.maxScore)}`,
    `النسبة المئوية: ${printNumber(result.percent)}%`,
    `الإجابات الصحيحة بالكامل: ${result.counts.correct}`,
    `الإجابات الصحيحة جزئياً: ${result.counts.partial}`,
    `الإجابات غير الصحيحة: ${result.counts.incorrect}`,
    `الإجابات غير المجابة: ${result.counts.unanswered}`,
    "",
    "تفصيل الإجابات والتصحيح",
  ];

  for (const question of questions) {
    const questionResult = result.questions.find((item) => item.questionId === question.id);
    if (!questionResult) continue;

    lines.push(
      "",
      `السؤال ${question.id}: ${printNumber(questionResult.earnedPoints)} من ${printNumber(questionResult.maxPoints)}`,
      `المصدر: ${question.source.grade}، ${question.source.semester}، ${question.source.unitTitle}، ${question.source.lessonTitle}`,
      `موضع الدرس في المصدر: ${question.source.headings.join("، ") || "الأبيات المحددة"}`,
      `الملف: ${question.source.file} (${question.source.lessonSlug})`,
      `الصفحة: ${question.source.pageReference}`,
    );

    question.branches.forEach((branch, branchIndex) => {
      const branchResult = questionResult.branches[branchIndex];
      if (!branchResult) return;
      const branchLetter = ["أ", "ب", "ج"][branchIndex] ?? String(branchIndex + 1);
      lines.push(
        `  الفرع ${branchLetter}: ${printNumber(branchResult.earnedPoints)} من ${printNumber(branchResult.maxPoints)}`,
      );

      branch.slots.forEach((slot, slotIndex) => {
        const slotResult = branchResult.slots[slotIndex];
        if (!slotResult) return;
        const response = slotResult.answered ? slotResult.answer : "غير مجابة";
        const accepted = slot.acceptedAnswers.join(" / ");
        const label = slot.kind === "text" ? "كلمة البيت" : "الاختيار";
        const poemStatus = slot.kind === "text" ? (slotResult.correct ? "صحيحة" : "ناقصة أو غير مطابقة") : "";
        lines.push(
          `    ${label} ${slotIndex + 1}: إجابة الطالبة: ${response}`,
          `    الإجابة النموذجية: ${slot.modelAnswer}`,
          `    البدائل المقبولة: ${accepted}`,
          `    العلامة: ${printNumber(slotResult.earnedPoints)} من ${printNumber(slot.points)}${poemStatus ? `؛ ${poemStatus}` : ""}`,
        );
      });

      if (branch.acceptedPhrases.length) {
        lines.push(`    صياغات مقبولة للمعنى: ${branch.acceptedPhrases.join(" / ")}`);
      }
      lines.push(`    معيار العلامة الجزئية: ${branch.rubric}`);
    });
  }

  return lines.join("\n");
}

export function printNumber(value: number) {
  return Number.isInteger(value) ? String(value) : String(Number(value.toFixed(2)));
}