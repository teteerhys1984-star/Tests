/**
 * فحص آلي لبنك الأسئلة: العدد، مجموع العلامات، مفاتيح الإجابة،
 * التصحيح الجزئي، وحدود الدرس (لا نظائر ولا أيونات ولا شحنات صافية...).
 * التشغيل: npx esbuild scripts/check.ts --bundle --platform=node --outfile=/tmp/check.cjs && node /tmp/check.cjs
 */
import { allBranches, questions, TOTAL_MARKS } from "../src/data/questions";
import { answerKey } from "../src/data/answers";
import { grade } from "../src/lib/grading";

const errors: string[] = [];
const ok = (cond: boolean, msg: string) => {
  if (!cond) errors.push(msg);
};

/* 1) الأعداد */
ok(questions.length === 12, `عدد الأسئلة = ${questions.length} والمطلوب 12`);
ok(allBranches.length === 36, `عدد الفروع = ${allBranches.length} والمطلوب 36`);
ok(TOTAL_MARKS === 100, `مجموع العلامات = ${TOTAL_MARKS} والمطلوب 100`);
questions.forEach((q) => {
  ok(q.branches.length === 3, `${q.id}: عدد الفروع = ${q.branches.length}`);
  ok(q.branches.every((b) => Number.isFinite(b.weight)), `${q.id}: علامة غير صالحة`);
  const w = q.branches.reduce((s, b) => s + b.weight, 0);
  ok(w > 0, `${q.id}: مجموع علامات السؤال صفر`);
});

/* 2) المفاتيح */
allBranches.forEach((b) => {
  const k = answerKey[b.id];
  ok(!!k, `لا يوجد مفتاح إجابة للفرع ${b.id}`);
  if (!k) return;
  ok(!!k.explain && k.explain.length > 30, `${b.id}: الشرح قصير جداً`);
});

/* 3) تصحيح الإجابة الكاملة = 100، والفراغ = 0 */
function fullAnswer(b: (typeof allBranches)[number]): unknown {
  const k = answerKey[b.id].answer;
  switch (k.kind) {
    case "index":
      return String(k.value);
    case "bool":
      return k.value ? "true" : "false";
    case "text":
      return k.value;
    case "list": {
      const rec: Record<string, string> = {};
      if (b.kind === "classify") {
        k.values.forEach((v, i) => (rec[String(i)] = v));
      } else if (b.kind === "match") {
        const cols = (b.colHeaders ?? []).length;
        k.values.forEach((v, i) => (rec[`${Math.floor(i / cols)}:${i % cols}`] = v));
      } else {
        (b.fields ?? []).forEach((f, i) => (rec[f.id] = k.values[i]));
      }
      return rec;
    }
    case "indices": {
      const rec: Record<string, string> = {};
      k.values.forEach((v, i) => (rec[String(i)] = String(v)));
      return rec;
    }
    case "symbol":
      return { A: k.A, Z: k.Z, X: k.X };
    case "order":
      return k.values;
  }
}

let total = 0;
allBranches.forEach((b) => {
  const g = grade(b, fullAnswer(b));
  ok(g.awarded === b.weight, `${b.id}: الإجابة الكاملة تعطي ${g.awarded} والعلامة ${b.weight}`);
  total += g.awarded;
  const empty = grade(b, undefined);
  ok(empty.awarded === 0, `${b.id}: الفراغ يعطي ${empty.awarded}`);
  ok(!empty.answered, `${b.id}: الفراغ محسوب كمجاب`);
});
ok(Math.abs(total - 100) < 1e-9, `مجموع العلامات الممنوحة = ${total}`);

/* 4) العلامات الجزئية */
const partialTable = allBranches.find((b) => b.kind === "table")!;
const recPartial: Record<string, string> = {};
(partialTable.fields ?? []).forEach((f, i) => {
  const k = answerKey[partialTable.id].answer;
  if (k.kind === "list") recPartial[f.id] = i === 0 ? k.values[0] : "";
});
const gp = grade(partialTable, recPartial);
ok(gp.awarded > 0 && gp.awarded < partialTable.weight, `الجدول: لا علامة جزئية (${gp.awarded})`);

/* 5) حدود الدرس */
const FORBIDDEN = [
  "نظائر",
  "النظائر",
  "أيون",
  "أيونات",
  "الايون",
  "الآيون",
  "شحنة صافية",
  "الشحنة الصافية",
  "وحدة كتلة",
  "ك.د.ذ",
  "كتلة ذرية",
  "amu",
];
const corpus = [
  ...allBranches.map((b) => b.prompt + " " + (b.options ?? []).join(" ") + " " + (b.segments ?? []).join(" ") + " " + (b.blanks ?? []).flatMap((x) => x.options).join(" ")),
  ...Object.values(answerKey).map((k) => k.explain + " " + (k.steps ?? []).join(" ")),
].join(" \n ");
FORBIDDEN.forEach((f) => ok(!corpus.includes(f), `المصطلح المحظور «${f}» ورد في المحتوى`));

/* 6) الفروع التفسيرية = قوائم منسدلة فقط */
const EXPLAIN_WORDS = ["اشرح", "فسّر", "علّل", "لماذا", "استنتج"];
allBranches.forEach((b) => {
  const isExplain = EXPLAIN_WORDS.some((w) => b.prompt.includes(w));
  if (isExplain) ok(b.kind === "dropdowns", `${b.id}: فرع تفسيري وليس قوائم منسدلة (${b.kind})`);
  if (b.kind === "dropdowns")
    ok(b.blanks !== undefined && (b.blanks?.length ?? 0) >= 3, `${b.id}: عدد الفراغات أقل من 3`);
});

/* 7) اللوحة العلمية تظهر فقط حيث تُطلب */
const BOARD_KINDS = ["number", "numbers", "table", "symbol"];
allBranches.forEach((b) => {
  const needsBoard = BOARD_KINDS.includes(b.kind);
  const explains = EXPLAIN_WORDS.some((w) => b.prompt.includes(w));
  if (explains) ok(!needsBoard, `${b.id}: فرع تفسيري مزوّد بلوحة كتابة`);
  if (b.kind === "mcq" || b.kind === "tf" || b.kind === "match" || b.kind === "classify" || b.kind === "order") {
    ok(!needsBoard, `${b.id}: نوع لا يحتاج لوحة مزوّد باللوحة`);
  }
  if (needsBoard) ok(!!b.fields || b.kind === "number", `${b.id}: لوحة بلا حقل إجابة مستقل`);
});

/* 8) موضعا A وZ في الرموز */
allBranches
  .filter((b) => b.kind === "symbol")
  .forEach((b) => {
    const k = answerKey[b.id].answer;
    if (k.kind === "symbol") {
      ok(Number(k.A) > Number(k.Z), `${b.id}: العدد الكلي يجب أن يكون أكبر من العدد الذري`);
      ok(Number(k.Z) >= 1 && Number(k.Z) <= 92, `${b.id}: العدد الذري غير منطقي`);
      ok(k.X.length >= 1 && k.X.length <= 2, `${b.id}: رمز العنصر غير صالح`);
    }
  });

/* 9) التنوّع */
const kinds = new Map<string, number>();
allBranches.forEach((b) => kinds.set(b.kind, (kinds.get(b.kind) ?? 0) + 1));
const mcqCount = kinds.get("mcq") ?? 0;
const tfCount = kinds.get("tf") ?? 0;
ok(mcqCount + tfCount < allBranches.length / 2, "الاختبار مسيّط على الاختيار والصح والخطأ");

/* 10) المصادر */
allBranches.forEach((b) => ok(/ص\s*\d+/.test(b.source), `${b.id}: المصدر بلا رقم صفحة (${b.source})`));

/* النتيجة */
console.log("أنواع الفروع:", Object.fromEntries(kinds));
console.log("عدد الأسئلة:", questions.length, "| الفروع:", allBranches.length, "| العلامات:", TOTAL_MARKS);
if (errors.length) {
  console.log("\n❌ فشل " + errors.length + " فحصاً:");
  errors.forEach((e) => console.log(" - " + e));
  process.exit(1);
} else {
  console.log("\n✅ جميع الفحوص ناجحة");
}
