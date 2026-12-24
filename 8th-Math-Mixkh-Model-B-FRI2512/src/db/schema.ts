import { pgTable, serial, jsonb } from "drizzle-orm/pg-core";

export const attempts = pgTable("math8_attempts", {
  id: serial("id").primaryKey(),
  result: jsonb("result").notNull(),
});
