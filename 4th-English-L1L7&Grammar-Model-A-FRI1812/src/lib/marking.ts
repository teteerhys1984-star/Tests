import type { BranchFormat } from "@/data/exam";

/** Marking criteria and partial-credit rules shown in the Teacher Area and printouts. */
export const MARKING_CRITERIA: string[] = [
  "Every main question has exactly three independently marked parts. Each part is worth 1 mark; the whole exam is worth 60 marks.",
  "A correct part earns 1 mark. An incorrect part or a part left blank earns 0 marks.",
  "Partial credit: a main question is worth 3 marks and its three parts are marked separately. A partly correct question can earn 1 or 2 of its 3 marks. There are no half marks.",
  "Written answers ignore capitalisation, extra spaces and a final full stop or question mark. A word must otherwise be spelled correctly; a misspelling is incorrect unless that spelling is listed as an accepted answer.",
  "Vocabulary items accept the curriculum word and only the legitimate alternatives printed beside that answer in the key (for example, grandfather / grandpa / grandad / granddad; favourite subject / favorite subject). Answers with missing or extra letters are marked incorrect.",
  "True / False statements are marked only against the evidence in the passage printed with the question. Each statement has exactly one correct answer.",
  "Ordering answers must use every word once in the correct order. A partly built sentence is treated as not answered.",
  "Unanswered parts are counted separately from incorrect parts. The percentage is the score divided by 60, rounded to one decimal place.",
];

const FORMAT_LABELS: Record<BranchFormat, string> = {
  "arabic-to-english": "Vocabulary",
  "true-false": "True / False",
  choice: "Choose the correct answer",
  "type-in": "Complete the sentence",
  order: "Put the words in order",
  fix: "Correct the sentence",
};

export function formatLabel(format: BranchFormat): string {
  return FORMAT_LABELS[format];
}
