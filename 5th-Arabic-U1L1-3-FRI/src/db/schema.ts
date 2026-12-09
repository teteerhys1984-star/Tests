import { jsonb, pgTable, real, serial, text } from "drizzle-orm/pg-core";

// محاولات الطلاب: الاسم والعلامة وتفاصيل النتيجة فقط.
// لا يوجد حقل شعبة ولا أي عمود زمني (وقت أو تاريخ).
export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(),
  studentName: text("student_name").notNull(),
  score: real("score").notNull(),
  maxScore: real("max_score").notNull(),
  payload: jsonb("payload").notNull(),
});
