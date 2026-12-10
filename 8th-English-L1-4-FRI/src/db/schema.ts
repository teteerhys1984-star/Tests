import { jsonb, pgTable, real, uuid, varchar } from "drizzle-orm/pg-core";
import type { AttemptResult, ExamAnswers } from "@/exam/types";

export const attempts = pgTable("attempts", {
  id: uuid("id").primaryKey(),
  studentName: varchar("student_name", { length: 80 }).notNull(),
  answers: jsonb("answers").$type<ExamAnswers>().notNull(),
  result: jsonb("result").$type<AttemptResult>().notNull(),
  score: real("score").notNull(),
});
