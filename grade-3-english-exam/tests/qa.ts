import { QUESTIONS, ALL_SUBS, TOTAL_MARKS, subMarks, type Sub } from "../src/data/exam";
import { markExam, markSub, parseTime, evalSub } from "../src/lib/marking";
import { buildReport } from "../src/lib/store";
let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log("FAIL:", m); } else console.log("ok  :", m); };

ok(QUESTIONS.length === 7, "7 questions");
ok(QUESTIONS.every((q) => q.subs.length === 2), "2 subparts each");
ok(ALL_SUBS.length === 14, "14 subparts");
ok(TOTAL_MARKS === 100, "total marks = " + TOTAL_MARKS);
ok(QUESTIONS.filter((q) => q.passage).length === 1, "exactly one passage");
ok(ALL_SUBS.every((s) => s.sources.every((x) => x.lesson >= 5 && x.lesson <= 10)), "lessons 5-10 only");
console.log("lessons used:", [...new Set(ALL_SUBS.flatMap((s) => s.sources.map((x) => x.lesson)))].sort());
ok(QUESTIONS.map((q) => q.subs[0].sources[0].lesson).join() !== [...QUESTIONS.map((q) => q.subs[0].sources[0].lesson)].sort().join(), "question order not lesson order");
console.log("marks:", ALL_SUBS.map((s) => s.id + "=" + subMarks(s)).join(" "));
const txt = JSON.stringify(QUESTIONS).toLowerCase();
ok(!/\bclass\b|\bsection\b/.test(txt.replace(/classroom/g, "")), "no class/section words in data");
ok(!/translate|arabic/.test(txt.replace(/"arabic"/g, "")), "no translation wording");

function perfect(s: Sub): unknown {
  switch (s.kind) {
    case "wordbank": return s.items.map((i) => i.answer);
    case "match": return s.stems.map((i) => i.answer);
    case "mcq": return s.items.map((i) => i.answer);
    case "tf": return s.items.map((i) => i.answer);
    case "order": return s.items.map((i) => { const t = i.answer.split(" "); const used: number[] = []; return t.map((w) => { const k = i.tiles.findIndex((x, j) => !used.includes(j) && x.toLowerCase() === w.toLowerCase()); used.push(k); return k; }); });
    case "rewrite": return s.items.map((i) => i.answer);
    case "fill": return s.items.flatMap((i) => i.segments.filter((x) => typeof x !== "string").map((b: any, n) => b.time ? `${b.time.h}:${String(b.time.m).padStart(2, "0")}` : b.accept[n === 0 ? 0 : 1] ?? b.accept[0]));
  }
}
const all: Record<string, unknown> = {};
ALL_SUBS.forEach((s) => (all[s.id] = perfect(s)));
let r = markExam(all);
ok(r.score === 100 && r.correct === 14, "perfect answers = 100 (" + r.score + ", correct " + r.correct + ")");
r = markExam({});
ok(r.score === 0 && r.unanswered === 14, "empty = 0, 14 unanswered");

const T = (s: string) => JSON.stringify(parseTime(s));
for (const [s, e] of [["quarter past four", '{"h":4,"m":15}'], ["a quarter past four", '{"h":4,"m":15}'], ["It's half past 9.", '{"h":9,"m":30}'], ["5:45", '{"h":5,"m":45}'], ["quarter to six", '{"h":5,"m":45}'], ["Five o'clock", '{"h":5,"m":0}'], ["5 o’clock", '{"h":5,"m":0}'], ["two thirty", '{"h":2,"m":30}'], ["2.30", '{"h":2,"m":30}'], ["half past two.", '{"h":2,"m":30}'], ["banana", "null"], ["quarter to one", '{"h":12,"m":45}']]) ok(T(s) === e, `parseTime(${s}) -> ${T(s)}`);

const s2A = ALL_SUBS.find((s) => s.id === "2A")!;
const sc = (s: Sub, a: unknown) => markSub(s, a).earned;
ok(sc(s2A, ["quarter past four", "Half past nine", "quarter to six."]) === 9, "2A full words");
ok(sc(s2A, ["quarter past five", "9:30", ""]) === 4, "2A partial (1+3+0)");
ok(sc(s2A, ["tea", "", ""]) === 0, "2A wrong");
const s2B = ALL_SUBS.find((s) => s.id === "2B")!;
ok(sc(s2B, ["Mona often rides her bike on Friday.", "I like listening to music.", "Tom doesn't like playing chess on Monday."]) === 6, "2B full");
ok(sc(s2B, ["Mona often rides her bike on friday.", "i like listening to music.", "tom doesn’t like playing chess on monday"]) === 2, "2B partial: " + sc(s2B, ["Mona often rides her bike on friday.", "i like listening to music.", "tom doesn’t like playing chess on monday"]));
ok(sc(s2B, ["mona often rides her bike on friday", "", ""]) === 0, "2B all lowercase = 0");
ok(sc(s2B, ["Mona rides her bike on Friday.", "", ""]) === 0, "2B changed words = 0");
const s3B = ALL_SUBS.find((s) => s.id === "3B")!;
ok(sc(s3B, [[2, 1, 3, 0, 4], [], []]) === 3, "3B item1 correct");
ok(sc(s3B, [[2, 3, 1, 0, 4], [], []]) === 1, "3B one swap = 1");
ok(sc(s3B, [[2, 1, 3, 0], [], []]) === 0, "3B incomplete = 0");
const it2 = (s3B as any).items[1];
const mk = (words: string[]) => { const used: number[] = []; return words.map((w) => { const k = it2.tiles.findIndex((x: string, j: number) => !used.includes(j) && x.toLowerCase() === w.toLowerCase()); used.push(k); return k; }); };
ok(sc(s3B, [[], mk("I'd like to go to the zoo.".split(" ")), []]) === 3, "3B item2 correct");
ok(sc(s3B, [[], mk("I'd like to go the to zoo.".split(" ")), []]) === 1, "3B item2 swap partial");
const s5A = ALL_SUBS.find((s) => s.id === "5A")!;
ok(sc(s5A, ["Music", "science", "Maths", "Art"]) === 4, "5A either order");
ok(sc(s5A, ["Music", "music", "maths", "art"]) === 3, "5A duplicate subject");
const s7B = ALL_SUBS.find((s) => s.id === "7B")!;
ok(sc(s7B, ["half past two", "the cartoons", "5 o'clock"]) === 9, "7B full");
ok(sc(s7B, ["quarter past two", "films", "five"]) === 4, "7B partial " + sc(s7B, ["quarter past two", "films", "five"]));
const s1B = ALL_SUBS.find((s) => s.id === "1B")!;
ok(sc(s1B, [2, 3, 0, 0]) === 6, "1B partial");
const rep = buildReport("Lina ✓", markExam(all));
ok(rep.includes("Student name: Lina") && !/class|section|time spent/i.test(rep.replace(/classroom/gi, "")), "report content");
ok(evalSub(s5A, undefined).every((x) => x.status === "blank"), "blank rows");
console.log(rep.split("\r\n").slice(0, 14).join("\n"));
console.log(fails ? `${fails} FAILURES` : "ALL PASSED");
