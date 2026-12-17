// فحص آلي لبنية الاختبار ومطابقة النصوص المقتبسة مع المستودع
import { build } from "esbuild";
import fs from "node:fs";

await build({
  entryPoints: ["src/lib/grade.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: "/tmp/grade-bundle.mjs",
  logLevel: "silent",
});
const g = await import("/tmp/grade-bundle.mjs");
const { QUESTIONS } = await import("/tmp/data-bundle.mjs").catch(async () => {
  await build({ entryPoints: ["src/data/index.ts"], bundle: true, platform: "node", format: "esm", outfile: "/tmp/data-bundle.mjs", logLevel: "silent" });
  return import("/tmp/data-bundle.mjs");
});

const errors = [];
const err = (m) => errors.push(m);

if (QUESTIONS.length !== 15) err(`عدد الأسئلة ${QUESTIONS.length} وليس 15`);
let nBranches = 0;
const ids = new Set();
const mcqPos = {};
const strip = (s) => s.replace(/[\s.,،؟?!:؛«»"“”()\-—–…]/g, "");

const repoPath = process.argv[2] || "/tmp/Arabic_Curriculum-Full/src/content/curriculum.json";
const raw = JSON.parse(fs.readFileSync(repoPath, "utf8"));
const sem1 = raw.lessons.filter((l) => l.semesterSlug === "semester-1");
const repoText = strip(JSON.stringify(sem1));
const repoTextAllOk = repoText.length > 1000;
if (!repoTextAllOk) err("تعذر قراءة المستودع");

const inRepo = (s) => repoText.includes(strip(s));

QUESTIONS.forEach((q, qi) => {
  if (q.id !== qi + 1) err(`ترقيم السؤال ${qi + 1} غير متسلسل`);
  if (q.branches.length !== 3) err(`السؤال ${q.id}: عدد الفروع ${q.branches.length}`);
  if (!q.sources.length) err(`السؤال ${q.id}: بلا مصدر`);
  if (q.passage?.tag === "من المنهاج") {
    if (q.passage.kind === "poem") q.passage.verses.forEach(([a, b]) => { if (!inRepo(a)) err(`Q${q.id}: شطر غير موجود: ${a}`); if (!inRepo(b)) err(`Q${q.id}: شطر غير موجود: ${b}`); });
    if (q.passage.kind === "text" && !inRepo(q.passage.text)) err(`Q${q.id}: النص غير موجود في المستودع: ${q.passage.text}`);
  }
  q.branches.forEach((b) => {
    nBranches++;
    if (ids.has(b.id)) err(`معرّف مكرر ${b.id}`);
    ids.add(b.id);
    if (b.stem && b.stemTag === "من المنهاج" && !inRepo(b.stem)) err(`${b.id}: الجملة غير موجودة في المستودع: ${b.stem}`);
    if (b.stem && !b.stemTag) err(`${b.id}: جملة بلا وسم`);
    if (!b.explain) err(`${b.id}: بلا شرح`);
    const u = g.unitsOf(b);
    if (![1, 2, 4].includes(u)) err(`${b.id}: عدد وحدات التصحيح ${u}`);
    if (b.type === "mcq" || b.type === "select") {
      if (!b.options.includes(b.answer)) err(`${b.id}: الإجابة ليست ضمن الخيارات`);
      if (new Set(b.options).size !== b.options.length) err(`${b.id}: خيارات مكررة`);
      if (b.type === "mcq") { const p = b.options.indexOf(b.answer); mcqPos[p] = (mcqPos[p] || 0) + 1; }
    }
    if (b.type === "fields") {
      b.fields.forEach((f) => {
        if (!f.options.includes(f.answer)) err(`${b.id}/${f.label}: الإجابة ليست ضمن الخيارات`);
        if (new Set(f.options).size !== f.options.length) err(`${b.id}/${f.label}: خيارات مكررة`);
      });
    }
    if (b.type === "pick") {
      const idx = g.pickAnswerIndexes(b);
      if (idx.some((i) => i < 0)) err(`${b.id}: كلمة الإجابة غير موجودة في النص`);
      if (!b.multi && b.answers.length !== 1) err(`${b.id}: اختيار مفرد بأكثر من إجابة`);
    }
    if (b.type === "order") {
      if ([...b.pieces].sort().join() !== [...b.answer].sort().join()) err(`${b.id}: الترتيب غير متطابق مع القطع`);
      if (b.pieces.join() === b.answer.join()) err(`${b.id}: القطع معروضة مرتبة أصلاً`);
    }
    // اختبار التصحيح: الإجابة الصحيحة تعطي علامة كاملة
    let perfect;
    switch (b.type) {
      case "mcq": case "select": perfect = b.answer; break;
      case "fields": perfect = b.fields.map((f) => f.answer); break;
      case "pick": perfect = g.pickAnswerIndexes(b); break;
      case "order": perfect = b.answer; break;
    }
    const r = g.gradeBranch(b, perfect);
    if (r.score !== 1) err(`${b.id}: الإجابة النموذجية لا تعطي علامة كاملة (${r.score})`);
    const r0 = g.gradeBranch(b, undefined);
    if (r0.score !== 0 || r0.status !== "blank") err(`${b.id}: غير المجاب لا يُعامل كفارغ`);
  });
});

if (nBranches !== 45) err(`عدد الفروع ${nBranches} وليس 45`);

const perfectAnswers = {};
QUESTIONS.forEach((q) => q.branches.forEach((b) => {
  perfectAnswers[b.id] = b.type === "mcq" || b.type === "select" ? b.answer : b.type === "fields" ? b.fields.map((f) => f.answer) : b.type === "pick" ? g.pickAnswerIndexes(b) : b.answer;
}));
const res = g.gradeAll(perfectAnswers);
if (res.total !== 45 || res.percent !== 100) err(`المجموع الكامل ${res.total} / ${res.percent}%`);
const empty = g.gradeAll({});
if (empty.total !== 0 || empty.counts.blank !== 45) err(`الاختبار الفارغ: ${JSON.stringify(empty.counts)}`);

console.log("الأسئلة:", QUESTIONS.length, "الفروع:", nBranches);
console.log("توزيع موضع الإجابة الصحيحة في اختيار من متعدد:", mcqPos);
console.log("مستويات:", QUESTIONS.map((q) => q.level[0]).join(""));
console.log("المجموع للإجابات النموذجية:", res.total, `${res.percent}%`);
if (errors.length) { console.log("\nأخطاء:"); errors.forEach((e) => console.log(" -", e)); process.exit(1); }
else console.log("\nلا أخطاء في الفحص الآلي.");
