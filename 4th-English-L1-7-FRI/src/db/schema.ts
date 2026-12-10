import { doublePrecision, integer, jsonb, pgTable, serial, text, varchar } from "drizzle-orm/pg-core";
import type { AnswerMap, ExamResult } from "@/lib/exam/types";

export const examAttempts = pgTable("exam_attempts", {
  id: serial("id").primaryKey(),
  studentName: varchar("student_name", { length: 80 }).notNull(),
  answers: jsonb("answers").$type<AnswerMap>().notNull(),
  result: jsonb("result").$type<ExamResult>().notNull(),
  score: doublePrecision("score").notNull(),
  maxScore: integer("max_score").notNull(),
  percentage: doublePrecision("percentage").notNull(),
  feedback: text("feedback"),
});
