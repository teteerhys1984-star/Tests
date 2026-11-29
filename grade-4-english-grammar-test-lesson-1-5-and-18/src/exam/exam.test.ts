import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ATTEMPT_KEY, EXAM_ID, EXAM_TITLE, MUTE_KEY, PENDING_PREFIX, RECEIPT_PREFIX } from "../config";
import { ALL_PARTS, LESSONS, QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "./bank";
import { gradeExam } from "./grading";
import { buildBackupReport, buildReport, CONTACT, downloadText, reportFileName } from "./report";
import { clearAttempt, loadAttempt, loadMuted, newAttempt, saveAttempt, saveMuted, validateName } from "./storage";
import { checkTeacherPassword } from "./teacher";
import { allCorrectAnswers } from "./testUtils";
import { elapsedMs, formatElapsed } from "./time";

const BLUEPRINT = [10, 8, 8, 10, 10, 8, 10, 8, 8, 8, 6, 6];

function memoryStore() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    data,
  };
}

function walk(dir: string, out: string[] = []): string[] {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|css|html|md|mjs)$/.test(f)) out.push(p);
  }
  return out;
}

function everyBankString(): string[] {
  const out: string[] = [];
  for (const q of QUESTIONS) {
    out.push(q.title, q.instructions, q.skills, q.criteria, q.partial);
    for (const p of q.parts) {
      out.push(p.prompt, p.explanation, p.skill, p.sentence ?? "");
      if (p.kind === "choice" || p.kind === "multi") out.push(...p.options, ...(p.kind === "choice" ? [p.correct] : p.correct));
      if (p.kind === "text") out.push(...p.accepted, p.display);
      if (p.kind === "order") out.push(...p.words, ...p.correct);
    }
  }
  return out;
}

describe("exam metadata and isolation", () => {
  it("uses the exact required EXAM_ID, EXAM_TITLE, and isolated storage keys", () => {
    expect(EXAM_ID).toBe("grade-4-english-grammar-test-lesson-1-5-and-18");
    expect(EXAM_TITLE).toBe("Grade 5 English Grammar Test Lesson 1-5 & 18");
    expect(ATTEMPT_KEY).toBe("grade-4-english-grammar-test-lesson-1-5-and-18.attempt.v1");
    expect(MUTE_KEY).toBe("grade-4-english-grammar-test-lesson-1-5-and-18.muted.v1");
    expect(PENDING_PREFIX).toBe("pending:grade-4-english-grammar-test-lesson-1-5-and-18:");
    expect(RECEIPT_PREFIX).toBe("sent:grade-4-english-grammar-test-lesson-1-5-and-18:");
  });
});

describe("exam structure", () => {
  it("has exactly 12 main questions and 92 branches with the blueprint marks", () => {
    expect(QUESTIONS).toHaveLength(12);
    expect(TOTAL_PARTS).toBe(92);
    expect(QUESTIONS.map((q) => q.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(QUESTIONS.map((q) => q.marks)).toEqual(BLUEPRINT);
  });
  it("branch marks add up to each question's marks and to exactly 100", () => {
    for (const q of QUESTIONS) expect(q.parts.reduce((t, p) => t + p.marks, 0), `Q${q.id}`).toBe(q.marks);
    expect(TOTAL_MARKS).toBe(100);
    expect(ALL_PARTS.reduce((t, p) => t + p.marks, 0)).toBe(100);
  });
  it("every question has several branches and unique ids", () => {
    for (const q of QUESTIONS) expect(q.parts.length, `Q${q.id}`).toBeGreaterThanOrEqual(4);
    const ids = ALL_PARTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("covers only Lessons 1, 2, 3, 4, 5 and 18 and all of them", () => {
    const used = new Set(ALL_PARTS.map((p) => p.lesson));
    expect([...used].sort((a, b) => a - b)).toEqual([...LESSONS].sort((a, b) => a - b));
    for (const q of QUESTIONS) for (const n of q.lessons) expect(LESSONS).toContain(n);
  });
  it("uses a variety of formats", () => {
    const kinds = new Set(ALL_PARTS.map((p) => p.kind));
    expect(kinds).toEqual(new Set(["choice", "text", "order", "multi"]));
    expect(ALL_PARTS.some((p) => p.kind === "choice" && p.style === "match")).toBe(true);
  });
  it("includes a sentence without an Object in the build question", () => {
    expect(QUESTIONS[1].parts.some((p) => p.kind === "order" && p.correct.length === 3 && p.correct.join(" ") === "The boy runs")).toBe(true);
  });
  it("order branches have a single unambiguous word list (unique tiles)", () => {
    for (const p of ALL_PARTS) {
      if (p.kind !== "order") continue;
      expect(new Set(p.words).size, p.id).toBe(p.words.length);
      expect([...p.words].sort()).toEqual([...p.correct].sort());
      expect(p.words.join(" ")).not.toBe(p.correct.join(" ")); // already scrambled
    }
  });
  it("does not introduce Do / Does (Lesson 3 teaches Verb to Be has no Do / Does)", () => {
    const visible = ALL_PARTS.flatMap((p) => [
      p.prompt,
      p.sentence ?? "",
      ...(p.kind === "choice" || p.kind === "multi" ? p.options : []),
      ...(p.kind === "text" ? [...p.accepted, p.display] : []),
      ...(p.kind === "order" ? [...p.words, ...p.correct] : []),
    ]);
    for (const s of visible) {
      expect(s).not.toMatch(/\b(does|doesn't|don't)\b/i);
      expect(s).not.toMatch(/(^|\s)Do\s+(he|she|it|they|we|you|I)\b/);
    }
  });
  it("never uses a / an before plural nouns in the article question", () => {
    const q7 = QUESTIONS[6].parts.flatMap((p) => (p.kind === "choice" ? [p.prompt, ...p.options, p.correct] : [p.prompt]));
    for (const s of q7) expect(s).not.toMatch(/\b(a|an) (doctors|books|apples|cats|students|boxes)\b/i);
  });
});

describe("English-only student interface and branding", () => {
  const arabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const allFiles = walk("src").concat(["index.html"]);
  // Only submit.ts (background Google Sheets payload for the teacher) and test files contain the teacher's Arabic grading labels.
  const studentUiFiles = allFiles.filter(
    (f) => !f.endsWith("submit.ts") && !f.endsWith(".test.ts") && !f.endsWith(".test.tsx"),
  );

  it("has no Arabic characters in any student-facing UI, style, bank, report, or page file", () => {
    for (const f of studentUiFiles) expect(readFileSync(f, "utf8"), f).not.toMatch(arabic);
  });
  it("sets explicit LTR and English language attributes on index.html", () => {
    const html = readFileSync("index.html", "utf8");
    expect(html).toContain('lang="en"');
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("<title>Grade 5 English Grammar Test Lesson 1-5 &amp; 18</title>");
  });
  it("never shows platform branding in the student interface", () => {
    for (const f of allFiles.filter((x) => !x.endsWith(".test.ts") && !x.endsWith(".test.tsx"))) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/arena/i);
    }
  });
  it("has no source or ZIP download in the student interface", () => {
    for (const f of allFiles.filter((x) => x.includes("components") || x.endsWith("App.tsx"))) {
      const s = readFileSync(f, "utf8");
      expect(s, f).not.toMatch(/\.zip|source code|project files|github/i);
    }
  });
  it("uses custom accessible confirmation UI instead of browser alert/confirm", () => {
    for (const f of allFiles.filter((x) => x.includes("components") || x.endsWith("App.tsx"))) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/window\.confirm|\bconfirm\(|\balert\(/);
    }
  });
  it("question text is English-only", () => {
    for (const s of everyBankString()) expect(s).not.toMatch(arabic);
  });
  it("contact details are correct", () => {
    expect(CONTACT.name).toBe("Eng. Somer Shaheen");
    expect(CONTACT.phone).toBe("0930215022");
    expect(CONTACT.whatsapp).toBe("https://wa.me/963930215022");
    const footer = readFileSync("src/components/Footer.tsx", "utf8");
    expect(footer).toContain("CONTACT.whatsapp");
    expect(footer).toContain("WhatsAppIcon");
  });
});

describe("timer behaviour", () => {
  it("formats HH:MM:SS", () => {
    expect(formatElapsed(0)).toBe("00:00:00");
    expect(formatElapsed(999)).toBe("00:00:00");
    expect(formatElapsed(1000)).toBe("00:00:01");
    expect(formatElapsed(61_000)).toBe("00:01:01");
    expect(formatElapsed(3_661_000)).toBe("01:01:01");
    expect(formatElapsed(100 * 3600 * 1000)).toBe("100:00:00");
    expect(formatElapsed(-5)).toBe("00:00:00");
  });
  it("does not run before the start button is pressed", () => {
    expect(elapsedMs(null, null, 123456789)).toBe(0);
  });
  it("is based on timestamps, so refresh and navigation do not change it", () => {
    const started = 1_000_000;
    expect(elapsedMs(started, null, started + 90_000)).toBe(90_000);
    const store = memoryStore();
    saveAttempt(newAttempt("Mia", started), store);
    const restored = loadAttempt(store)!;
    expect(elapsedMs(restored.startedAt, restored.submittedAt, started + 125_000)).toBe(125_000);
  });
  it("stops at submission", () => {
    expect(elapsedMs(1000, 61_000, 999_999)).toBe(60_000);
  });
  it("never goes negative", () => {
    expect(elapsedMs(5000, null, 1000)).toBe(0);
  });
});

describe("saving and restoring", () => {
  it("restores an unfinished attempt and preserves attemptId after a refresh", () => {
    const store = memoryStore();
    const a = newAttempt("Sara", 5000, "attempt-fixed-123");
    a.answers = { q1a: "Khalil", q2a: [2, 1, 0], q6a: ["dog"] };
    a.currentQuestion = 3;
    saveAttempt(a, store);
    const b = loadAttempt(store)!;
    expect(b).toEqual(a);
    expect(b.attemptId).toBe("attempt-fixed-123");
    expect(b.submittedAt).toBeNull();
  });
  it("keeps a submitted attempt submitted (no automatic second attempt)", () => {
    const store = memoryStore();
    const a = { ...newAttempt("Sara", 5000), submittedAt: 9000 };
    saveAttempt(a, store);
    expect(loadAttempt(store)!.submittedAt).toBe(9000);
  });
  it("clears only when restart is chosen", () => {
    const store = memoryStore();
    saveAttempt(newAttempt("Sara", 1), store);
    expect(loadAttempt(store)).not.toBeNull();
    clearAttempt(store);
    expect(loadAttempt(store)).toBeNull();
  });
  it("ignores damaged data", () => {
    const store = memoryStore();
    store.setItem(ATTEMPT_KEY, "{not json");
    expect(loadAttempt(store)).toBeNull();
    store.setItem(ATTEMPT_KEY, JSON.stringify({ version: 1, name: "", startedAt: 1 }));
    expect(loadAttempt(store)).toBeNull();
  });
  it("keeps the question number in range", () => {
    const store = memoryStore();
    saveAttempt({ ...newAttempt("Mia", 1), currentQuestion: 99 }, store);
    expect(loadAttempt(store)!.currentQuestion).toBe(11);
  });
  it("remembers the mute choice under an isolated key", () => {
    const store = memoryStore();
    expect(loadMuted(store)).toBe(false);
    saveMuted(true, store);
    expect(loadMuted(store)).toBe(true);
    expect(store.getItem(MUTE_KEY)).toBe("1");
  });
});

describe("student name", () => {
  it("is required", () => {
    expect(validateName("").ok).toBe(false);
    expect(validateName("    ").ok).toBe(false);
    expect(validateName("").error).toMatch(/name/i);
  });
  it("accepts English names and tidies spaces", () => {
    expect(validateName("  Mia   Ali ")).toMatchObject({ ok: true, name: "Mia Ali" });
    expect(validateName("Anne-Marie O'Neil").ok).toBe(true);
  });
  it("asks for English letters", () => {
    expect(validateName("12345").ok).toBe(false);
    expect(validateName("Mia\u0627\u0644").ok).toBe(false);
  });
});

describe("TXT report download and teacher key", () => {
  const answers = allCorrectAnswers();
  const result = gradeExam(answers);
  const arabic = /[\u0600-\u06FF]/;

  it("puts the exam title and student's name in the file name", () => {
    expect(reportFileName("Mia Ali")).toBe("Grade_5_English_Grammar_Test_Lesson_1-5_and_18_Report_Mia_Ali.txt");
    expect(reportFileName("Mia Ali", true)).toContain("Backup");
    expect(reportFileName("Mia Ali", true)).toContain("Mia_Ali");
    expect(reportFileName("../../x")).not.toContain("/");
  });

  it("contains the literal exam title, score, unanswered count, lesson marks, explanations and English text only", () => {
    const text = buildReport("Mia Ali", result, 3_661_000, Date.UTC(2025, 0, 1));
    expect(text).toContain("Grade 5 English Grammar Test Lesson 1-5 & 18 - RESULT REPORT");
    expect(text).toContain("Student name: Mia Ali");
    expect(text).toContain("Final score: 100 / 100");
    expect(text).toContain("Unanswered: 0");
    expect(text).toContain("MARKS BY LESSON");
    expect(text).toContain("Lesson 1: Sentence Structure: 19 / 19");
    expect(text).toContain("Lesson 18: Singular and Plural: 15 / 15");
    expect(text).toContain("Time taken: 01:01:01");
    expect(text).toContain("Your answer:");
    expect(text).toContain("Correct answer:");
    expect(text).toContain("Why:");
    expect(text).not.toMatch(arabic);

    const backup = buildBackupReport("Mia Ali", result, 1000, Date.UTC(2025, 0, 1));
    expect(backup).toContain("BACKUP REPORT");
    expect(backup).not.toMatch(arabic);
    expect(backup.split("\r\n").filter((l) => /^\d+[a-j] \|/.test(l))).toHaveLength(result.counts.parts);
  });

  it("downloads a UTF-8 TXT Blob with BOM", async () => {
    const capturedBlobs: Blob[] = [];
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = (obj: Blob | MediaSource) => {
      if (obj instanceof Blob) capturedBlobs.push(obj);
      return "blob:test-report";
    };
    URL.revokeObjectURL = () => {};
    try {
      const report = buildReport("Mia Ali", result, 45_000, Date.UTC(2026, 10, 29));
      const ok = downloadText(reportFileName("Mia Ali"), report);
      expect(ok).toBe(true);
      expect(capturedBlobs).toHaveLength(1);
      expect(capturedBlobs[0].type).toBe("text/plain;charset=utf-8");
      const buf = await new Promise<Uint8Array>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(capturedBlobs[0]);
      });
      // UTF-8 BOM: EF BB BF
      expect([...buf.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
      const decoded = new TextDecoder("utf-8").decode(buf);
      expect(decoded).toContain("Grade 5 English Grammar Test Lesson 1-5 & 18");
      expect(decoded).toContain("Mia Ali");
    } finally {
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });

  it("teacher password gate accepts only somer173", () => {
    expect(checkTeacherPassword("somer173")).toBe(true);
    expect(checkTeacherPassword("  somer173 ")).toBe(true);
    expect(checkTeacherPassword("wrong")).toBe(false);
    expect(checkTeacherPassword("")).toBe(false);
    expect(checkTeacherPassword("SOMER173")).toBe(false);
  });

  it("teacher page admits it is not real security", () => {
    expect(readFileSync("src/components/Teacher.tsx", "utf8")).toMatch(/not real security/);
  });
});
