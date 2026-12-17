// فحص آلي لبنية الاختبار ومفاتيح التصحيح (دون مستودع خارجي)
import { build } from "esbuild";

await build({
  entryPoints: ["src/quizData.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: "/tmp/model-b-data-bundle.mjs",
  logLevel: "silent",
});
const d = await import("/tmp/model-b-data-bundle.mjs");
const { questions, evaluateQuiz, getCorrectAnswerLabel } = d;

const errors = [];
const err = (m) => errors.push(m);

if (questions.length !== 15) err(`عدد الأسئلة ${questions.length} وليس 15`);
const ids = new Set();
let nBranches = 0;
let totalMax = 0;

questions.forEach((q, qi) => {
  if (q.id !== `q${qi + 1}`) err(`ترقيم السؤال ${qi + 1} غير متسلسل: ${q.id}`);
  if (!Array.isArray(q.branches) || q.branches.length !== 3) err(`السؤال ${q.id}: عدد الفروع ${q.branches?.length}`);
  if (!q.sources?.length) err(`السؤال ${q.id}: بلا مصدر`);
  q.branches.forEach((b) => {
    nBranches++;
    totalMax += b.maxPoints;
    if (ids.has(b.id)) err(`معرّف مكرر ${b.id}`);
    ids.add(b.id);
    if (!b.prompt?.trim()) err(`${b.id}: بلا نص`);
    if (!b.explanation?.trim()) err(`${b.id}: بلا شرح`);
    if (b.maxPoints !== 2) err(`${b.id}: الدرجة ${b.maxPoints} وليست 2`);
    if (b.type === "choice" || b.type === "select" || b.type === "wordPick") {
      if (!b.options.map((o) => o.value).includes(b.correct)) err(`${b.id}: الإجابة ليست ضمن الخيارات`);
      if (new Set(b.options.map((o) => o.value)).size !== b.options.length) err(`${b.id}: خيارات مكررة`);
    }
    if (b.type === "structured") {
      const sum = b.fields.reduce((s, f) => s + f.points, 0);
      if (Math.abs(sum - 2) > 1e-9) err(`${b.id}: مجموع حقول ${sum} وليس 2`);
      b.fields.forEach((f) => {
        if (!f.options.map((o) => o.value).includes(f.correct)) err(`${b.id}/${f.id}: الإجابة ليست ضمن الخيارات`);
      });
    }
    if (b.type === "matching") {
      const sum = b.rows.reduce((s, r) => s + r.points, 0);
      if (Math.abs(sum - 2) > 1e-9) err(`${b.id}: مجموع صفوف ${sum} وليس 2`);
      b.rows.forEach((r) => {
        if (!r.options.map((o) => o.value).includes(r.correct)) err(`${b.id}/${r.id}: الإجابة ليست ضمن الخيارات`);
      });
    }
    if (b.type === "reorder") {
      if ([...b.initialOrder].sort().join() !== [...b.correctOrder].sort().join()) err(`${b.id}: الترتيب غير متطابق`);
      if (b.initialOrder.join() === b.correctOrder.join()) err(`${b.id}: القطع معروضة مرتبة أصلاً`);
    }
    if (!getCorrectAnswerLabel(b)) err(`${b.id}: بلا تسمية إجابة صحيحة`);
  });
});

if (nBranches !== 45) err(`عدد الفروع ${nBranches} وليس 45`);
if (totalMax !== 90) err(`مجموع العلامات ${totalMax} وليس 90`);

// الإجابة الكاملة تعطي 90/90
const perfect = {};
for (const q of questions) {
  for (const b of q.branches) {
    if (b.type === "choice" || b.type === "select" || b.type === "wordPick") perfect[b.id] = b.correct;
    else if (b.type === "structured") perfect[b.id] = Object.fromEntries(b.fields.map((f) => [f.id, f.correct]));
    else if (b.type === "matching") perfect[b.id] = Object.fromEntries(b.rows.map((r) => [r.id, r.correct]));
    else perfect[b.id] = [...b.correctOrder];
  }
}
const res = evaluateQuiz(perfect);
if (res.score !== 90 || res.maxPoints !== 90 || res.percentage !== 100) err(`الإجابة الكاملة: ${res.score}/${res.maxPoints} (${res.percentage}%)`);
if (res.correct !== 45) err(`الإجابة الكاملة: صحيحة ${res.correct} وليس 45`);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`OK: 15 سؤالاً، 45 فرعاً، المجموع 90 علامة، الإجابة الكاملة 90/90 (100%)`);
