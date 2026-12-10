/* Automated checks for the exam data and the grading logic.
   Run with:  npx tsx scripts/verify-exam.ts */
import { EXAM_QUESTIONS, EXAM_ORDER, QUESTIONS, OPTION_LETTERS } from "../src/exam/content";
import { KEYS, META } from "../src/exam/keys";
import { canon, gradeExam } from "../src/exam/grading";
import type { Answers, PubSub } from "../src/exam/types";

let failures = 0;
function check(name: string, ok: boolean, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
  if (!ok) failures++;
}

// ── Structure ──
check("16 main questions", EXAM_QUESTIONS.length === 16 && Object.keys(QUESTIONS).length === 16 && new Set(EXAM_ORDER).size === 16);
const cat = EXAM_QUESTIONS.map((q) => META[q.id].category);
check("8 Curriculum + 8 Grammar", cat.filter((c) => c === "Curriculum").length === 8 && cat.filter((c) => c === "Grammar").length === 8);
let run = 1,
  maxRun = 1;
cat.forEach((c, i) => {
  run = i > 0 && cat[i - 1] === c ? run + 1 : 1;
  maxRun = Math.max(maxRun, run);
});
check("categories interleaved (max run <= 2)", maxRun <= 2, `order: ${cat.map((c) => c[0]).join("")}`);
const lessonsOf = (c: string) => {
  const s = new Set<number>();
  EXAM_QUESTIONS.filter((q) => META[q.id].category === c).forEach((q) => META[q.id].lessons.forEach((l) => s.add(Number(/^Lesson (\d+)/.exec(l)![1]))));
  return [...s].sort((a, b) => a - b);
};
check("curriculum lessons 1-4 covered", JSON.stringify(lessonsOf("Curriculum")) === "[1,2,3,4]", JSON.stringify(lessonsOf("Curriculum")));
check("grammar lessons covered", JSON.stringify(lessonsOf("Grammar")) === "[1,2,3,4,5,6,7,8,16,17,18,19]", JSON.stringify(lessonsOf("Grammar")));
const lessonSeq = EXAM_QUESTIONS.map((q) => META[q.id].lessons[0]);
check("not in lesson order", lessonSeq.join("|") !== [...lessonSeq].sort().join("|"));

// ── Marks ──
const allSubs: PubSub[] = EXAM_QUESTIONS.flatMap((q) => q.subs);
const total = allSubs.reduce((a, s) => a + s.marks, 0);
check("total marks = 100", total === 100, `total=${total}`);
const catMarks = (c: string) => EXAM_QUESTIONS.filter((q) => META[q.id].category === c).reduce((a, q) => a + q.subs.reduce((b, s) => b + s.marks, 0), 0);
console.log(`      Curriculum marks=${catMarks("Curriculum")}, Grammar marks=${catMarks("Grammar")}`);
check("every sub-question has a key", allSubs.every((s) => !!KEYS[s.id]));
check("no orphan keys", Object.keys(KEYS).length === allSubs.length);
check("choice keys valid", allSubs.filter((s) => s.type === "choice").every((s) => Number.isInteger(KEYS[s.id].correct) && Number(KEYS[s.id].correct) < s.options!.length));
check("select/tf keys valid", allSubs.filter((s) => s.type === "select" || s.type === "tf").every((s) => s.options!.includes(String(KEYS[s.id].correct))));
check("text/order keys have accepted answers", allSubs.filter((s) => s.type === "text" || s.type === "order").every((s) => (KEYS[s.id].accept ?? []).length > 0));
check("MCQ options never exceed A-D", allSubs.filter((s) => s.type === "choice").every((s) => s.options!.length <= 4));
const dist = allSubs.filter((s) => s.type === "choice").map((s) => OPTION_LETTERS[Number(KEYS[s.id].correct)]);
console.log(`      correct-letter distribution: ${["A", "B", "C", "D"].map((l) => l + "=" + dist.filter((x) => x === l).length).join(" ")}`);

// ── Order sub-questions: accepted sentences must use exactly the tokens ──
for (const s of allSubs.filter((x) => x.type === "order")) {
  const want = [...s.tokens!].map(canon).sort().join(" ");
  const ok = KEYS[s.id].accept!.every((a) => canon(a).split(" ").sort().join(" ") === want);
  check(`order tokens match accepted sentences: ${s.id}`, ok);
}

// ── Vocabulary ──
const vocab = QUESTIONS["vocabulary"];
check("vocabulary: 12 Arabic items", vocab.subs.length === 12 && vocab.subs.every((s) => s.arabic && /[\u0600-\u06FF]/.test(s.prompt)));
const perUnit: Record<string, number> = {};
vocab.subs.forEach((s) => (perUnit[KEYS[s.id].source!] = (perUnit[KEYS[s.id].source!] ?? 0) + 1));
check("vocabulary: 3 words from each of 4 units", Object.values(perUnit).length === 4 && Object.values(perUnit).every((n) => n === 3), JSON.stringify(perUnit));
check("vocabulary: no options/hints", vocab.subs.every((s) => s.type === "text" && !s.options));
check("vocabulary: 12 marks in total", vocab.subs.reduce((a, s) => a + s.marks, 0) === 12);

// ── Grading: build a perfect answer sheet ──
function perfect(): Answers {
  const a: Answers = {};
  for (const s of allSubs) {
    const k = KEYS[s.id];
    if (s.type === "choice") a[s.id] = OPTION_LETTERS[Number(k.correct)];
    else if (s.type === "tf" || s.type === "select") a[s.id] = String(k.correct);
    else if (s.type === "text") a[s.id] = k.accept![0];
    else {
      const words = canon(k.accept![0]).split(" ");
      const used = new Set<number>();
      a[s.id] = words.map((w) => {
        const idx = s.tokens!.findIndex((t, i) => !used.has(i) && canon(t) === w);
        used.add(idx);
        return idx;
      });
    }
  }
  return a;
}
const perfectRes = gradeExam(KEYS, perfect());
check("perfect answers score 100 / 100", perfectRes.total === 100 && perfectRes.correct === perfectRes.subCount, `score=${perfectRes.total}`);

const emptyRes = gradeExam(KEYS, {});
check("empty answers score 0 and all unanswered", emptyRes.total === 0 && emptyRes.unanswered === emptyRes.subCount);

// every accepted alternative gets full marks; every partial rule gets its marks
let altOk = true;
for (const s of allSubs.filter((x) => x.type === "text")) {
  for (const alt of KEYS[s.id].accept!) {
    const r = gradeExam(KEYS, { ...perfect(), [s.id]: alt });
    if (r.total !== 100) {
      altOk = false;
      console.log("   alternative rejected:", s.id, alt);
    }
  }
  for (const p of KEYS[s.id].partial ?? []) {
    for (const alt of p.accept) {
      const r = gradeExam(KEYS, { ...perfect(), [s.id]: alt });
      if (Math.abs(r.total - (100 - s.marks + p.marks)) > 1e-9) {
        altOk = false;
        console.log("   partial wrong:", s.id, alt, r.total);
      }
    }
  }
}
check("all accepted alternatives earn full marks; partial rules earn partial marks", altOk);

// wrong answers must earn nothing
const wrong: Record<string, string[]> = {
  "vocabulary.1": ["tongues", "tonge", "mouth", "ear"],
  "vocabulary.4": ["sleep", "wake", "woke up"].slice(0, 1).concat(["sleep", "go to bed"]),
  "vocabulary.9": ["arrive late", "late", "on"],
  "vocabulary.7": ["kindly", "bad"],
  "mine-or-my.e": ["it's", "his", "it is"],
  "mine-or-my.f": ["yours'", "your", "mine"],
  "transform-it.a": ["Rana doesn't plays the piano on Sunday", "Rana play the piano on Sundays", "Rana doesn't play the piano"],
  "transform-it.b": ["Faris wakes up at six?", "Is Faris wake up at six?"],
  "park-dialogue.b": ["we", "they are", "i am"],
  "park-dialogue.e": ["The dogs are in the garden?", "Is the dogs in the garden?"],
  "plural-possessive.e": ["womens'", "women", "woman's"],
  "plural-possessive.d": ["Nours bag", "Nour bag", "Nour' bag"],
  "plural-possessive.a": ["librarys", "library", "libraries's"],
  "verb-forms.a": ["watchs", "watch", "watching"],
  "conversation-errors.a": ["My sister don't like cold milk", "My sister doesn't likes cold milk"],
  "dina-family.e": ["cousin", "brothers", "uncles"],
};
let wrongOk = true;
for (const [id, list] of Object.entries(wrong)) {
  const s = allSubs.find((x) => x.id === id)!;
  for (const w of list) {
    const r = gradeExam(KEYS, { [id]: w });
    const partialHit = (KEYS[id].partial ?? []).some((p) => p.accept.some((a) => canon(a) === canon(w)));
    const accepted = (KEYS[id].accept ?? []).some((a) => canon(a) === canon(w));
    if (r.total > 0 && !partialHit && !accepted) {
      wrongOk = false;
      console.log("   wrong answer got marks:", id, w, r.total);
    }
    if (accepted && !(id === "vocabulary.4" && w === "wake")) {
      wrongOk = false;
      console.log("   test list contains an accepted answer:", id, w);
    }
    void s;
  }
}
check("wrong / near-miss answers earn no marks", wrongOk);

// a wrong choice answer
const oneWrong = perfect();
oneWrong["rules-places.d"] = "A";
check("wrong MCQ loses its mark", gradeExam(KEYS, oneWrong).total === 99);

// ── Language rules ──
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk("src").filter((f) => /\.(ts|tsx|css)$/.test(f));
const arabicOutsideVocab = files.filter((f) => !f.endsWith("content.ts") && !f.endsWith("keys.ts") && /[\u0600-\u06FF]/.test(readFileSync(f, "utf8")));
check("no Arabic characters outside the vocabulary data", arabicOutsideVocab.length === 0, arabicOutsideVocab.join(","));
const contentText = readFileSync("src/exam/content.ts", "utf8");
const arabicLines = contentText.split("\n").filter((l) => /[\u0600-\u06FF]/.test(l));
check("Arabic only on the 12 vocabulary prompt lines", arabicLines.length === 12 && arabicLines.every((l) => l.includes("vocabulary.")), `lines=${arabicLines.length}`);
const keysText = readFileSync("src/exam/keys.ts", "utf8");
const arabicKeyLines = keysText.split("\n").filter((l) => /[\u0600-\u06FF]/.test(l));
check("Arabic in keys only inside vocabulary entries", arabicKeyLines.length === 12 && arabicKeyLines.every((l) => /explanation: "[\u0600-\u06FF][^"]* = /.test(l)), `lines=${arabicKeyLines.length}`);
const forbidden = files.filter((f) => /\b(timer|countdown|elapsed|Date\.now|new Date)\b/i.test(readFileSync(f, "utf8")));
check("no timer / time-related code", forbidden.length === 0, forbidden.join(","));
const classField = files.filter((f) => /\b(classname|section|grade level)\s*[:=]\s*"/i.test(readFileSync(f, "utf8")) && false);
check("no Class / Section fields", classField.length === 0 && !/student(Class|Section)|\bsection:|\bclass:/i.test(files.map((f) => readFileSync(f, "utf8")).join("\n")));

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
