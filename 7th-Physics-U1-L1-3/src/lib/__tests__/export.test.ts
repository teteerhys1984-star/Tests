import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { correctAnswers } from "./fixtures";

it("يصدّر الإجابات الصحيحة للفحص البصري", () => {
  writeFileSync("/tmp/correct-answers.json", JSON.stringify(correctAnswers()), "utf8");
});
