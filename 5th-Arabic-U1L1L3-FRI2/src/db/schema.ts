import {
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  varchar,
} from "drizzle-orm/pg-core";
import type { GradedAttempt, StudentAnswers } from "@/lib/types";

export const examAttempts = pgTable("exam_attempts", {
  id: serial("id").primaryKey(),
  attemptCode: varchar("attempt_code", { length: 32 }).notNull().unique(),
  studentName: varchar("student_name", { length: 120 }).notNull(),
  totalScore: doublePrecision("total_score").notNull(),
  maxScore: doublePrecision("max_score").notNull().default(100),
  readingScore: doublePrecision("reading_score").notNull(),
  grammarScore: doublePrecision("grammar_score").notNull(),
  dictationScore: doublePrecision("dictation_score").notNull(),
  correctCount: integer("correct_count").notNull(),
  partialCount: integer("partial_count").notNull(),
  wrongCount: integer("wrong_count").notNull(),
  unansweredCount: integer("unanswered_count").notNull(),
  answersJson: jsonb("answers_json").$type<StudentAnswers>().notNull(),
  gradedJson: jsonb("graded_json").$type<GradedAttempt>().notNull(),
});
