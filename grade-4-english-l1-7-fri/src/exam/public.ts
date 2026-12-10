import { examQuestions } from "./bank";
import type { PublicMainQuestion, PublicSubQuestion, SubQuestion } from "./types";

function toPublicSubQuestion(item: SubQuestion): PublicSubQuestion {
  if (item.kind === "choice") {
    return { id: item.id, kind: item.kind, prompt: item.prompt, options: item.options };
  }
  if (item.kind === "order") {
    return { id: item.id, kind: item.kind, prompt: item.prompt, tokens: item.tokens };
  }
  return {
    id: item.id,
    kind: item.kind,
    prompt: item.prompt,
    arabic: item.arabic,
    placeholder: item.placeholder,
  };
}

export function getPublicExam(): PublicMainQuestion[] {
  return examQuestions.map((question) => ({
    id: question.id,
    title: question.title,
    instruction: question.instruction,
    passage: question.passage,
    wordBank: question.wordBank,
    subQuestions: question.subQuestions.map(toPublicSubQuestion),
  }));
}
