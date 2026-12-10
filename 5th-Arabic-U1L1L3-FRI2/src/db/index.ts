import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __examTableReady?: Promise<void>;
};

export const pool =
  globalForDb.__arenaNextJsPostgresqlPool ??
  new Pool({
    connectionString: databaseUrl,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__arenaNextJsPostgresqlPool = pool;
}

export const db = drizzle(pool, { schema });

export async function ensureExamTable(): Promise<void> {
  if (!globalForDb.__examTableReady) {
    globalForDb.__examTableReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS exam_attempts (
          id SERIAL PRIMARY KEY,
          attempt_code VARCHAR(32) NOT NULL UNIQUE,
          student_name VARCHAR(120) NOT NULL,
          total_score DOUBLE PRECISION NOT NULL,
          max_score DOUBLE PRECISION NOT NULL DEFAULT 100,
          reading_score DOUBLE PRECISION NOT NULL,
          grammar_score DOUBLE PRECISION NOT NULL,
          dictation_score DOUBLE PRECISION NOT NULL,
          correct_count INTEGER NOT NULL,
          partial_count INTEGER NOT NULL,
          wrong_count INTEGER NOT NULL,
          unanswered_count INTEGER NOT NULL,
          answers_json JSONB NOT NULL,
          graded_json JSONB NOT NULL
        );
      `)
      .then(() => undefined)
      .catch((err) => {
        globalForDb.__examTableReady = undefined;
        throw err;
      });
  }
  return globalForDb.__examTableReady;
}
