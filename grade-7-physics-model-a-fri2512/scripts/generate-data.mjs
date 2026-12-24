/**
 * استخراج بنك الأسئلة ومفتاح الإجابات من مجلد المصدر المرفوع
 * `7th-Physics-Model-A-FRI-2512` دون أي تعديل على النصوص أو الدرجات.
 *
 * التشغيل من جذر المستودع:
 *   node --experimental-strip-types grade-7-physics-model-a-fri2512/scripts/generate-data.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const source = path.join(root, "7th-Physics-Model-A-FRI-2512");
const out = path.join(root, "grade-7-physics-model-a-fri2512", "src", "data", "exam.json");

const { QUESTIONS } = await import(
  pathToFileURL(path.join(source, "src", "data", "questions.ts")).href
);

const encSrc = fs.readFileSync(path.join(source, "src", "data", "answers.enc.ts"), "utf8");
const ENC = encSrc.match(/export const ENC = "([^"]+)"/)[1];
const KEY = encSrc.match(/export const KEY = "([^"]+)"/)[1];
const bin = Buffer.from(ENC, "base64");
const key = Buffer.from(KEY);
const clear = Buffer.alloc(bin.length);
for (let i = 0; i < bin.length; i++) clear[i] = bin[i] ^ key[i % key.length] ^ ((i * 31) & 255);
const ANSWERS = JSON.parse(clear.toString("utf8"));

// التحقق من اكتمال المفتاح ومطابقته لكل فرع قبل الكتابة
const ids = QUESTIONS.flatMap((q) => q.branches.map((b) => b.id));
if (ids.length !== 45) throw new Error(`Expected 45 branches, got ${ids.length}`);
for (const id of ids) if (!ANSWERS[id]) throw new Error(`Missing answer key for ${id}`);
const marks = ids.reduce((s, id) => s + ANSWERS[id].marks, 0);
if (marks !== 100) throw new Error(`Expected 100 marks, got ${marks}`);

fs.writeFileSync(out, JSON.stringify({ questions: QUESTIONS, answers: ANSWERS }, null, 2) + "\n");
console.log(`Wrote ${ids.length} branches / ${marks} marks → ${path.relative(root, out)}`);
