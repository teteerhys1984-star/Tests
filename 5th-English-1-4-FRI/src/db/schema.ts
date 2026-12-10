import { jsonb, pgTable, serial, text } from "drizzle-orm/pg-core";

/**
 * Submitted exam attempts (for the Teacher Area).
 * Only the student name and the submitted answers are stored. No time data is stored.
 * Scores are always recalculated from the answers with the answer key.
 */
export const attempts = pgTable("attempts", {
  seq: serial("seq").primaryKey(),
  attemptId: text("attempt_id").notNull().unique(),
  studentName: text("student_name").notNull(),
  answers: jsonb("answers").notNull(),
});
