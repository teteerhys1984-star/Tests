import { ALL_PARTS } from "./bank";
import type { Answer, Part } from "./types";

export function getPart(id: string): Part {
  const p = ALL_PARTS.find((x) => x.id === id);
  if (!p) throw new Error(`No part ${id}`);
  return p;
}

/** Build the fully correct answer for a branch. */
export function correctAnswer(part: Part): Answer {
  switch (part.kind) {
    case "choice":
      return part.correct;
    case "text":
      return part.display;
    case "multi":
      return [...part.correct];
    case "order": {
      const used = new Set<number>();
      return part.correct.map((w) => {
        const i = part.words.findIndex((x, idx) => x === w && !used.has(idx));
        used.add(i);
        return i;
      });
    }
  }
}

export function allCorrectAnswers(): Record<string, Answer> {
  return Object.fromEntries(ALL_PARTS.map((p) => [p.id, correctAnswer(p)]));
}

/** Answer an order branch by naming the words in the order the student tapped them. */
export function orderAnswer(id: string, words: string[]): number[] {
  const part = getPart(id);
  if (part.kind !== "order") throw new Error("not an order part");
  const used = new Set<number>();
  return words.map((w) => {
    const i = part.words.findIndex((x, idx) => x === w && !used.has(idx));
    used.add(i);
    return i;
  });
}
