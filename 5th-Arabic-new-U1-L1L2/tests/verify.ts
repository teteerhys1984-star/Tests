import { DISPLAY_ORDER, QUESTIONS, TOTAL_MARKS, BRANCH_LETTER, orderedQuestions } from "../src/data/questions";
import { gradeTest, isAnswered, normalize, gradeQuestion, branchLabel, branchModel } from "../src/lib/grade";
import { kindLabel } from "../src/lib/report";

let fails = 0;
const ok = (cond: boolean, msg: string) => {
  if (!cond) {
    fails++;
    console.log("  FAIL: " + msg);
  } else {
    console.log("  ok  : " + msg);
  }
};

const qs = orderedQuestions();

console.log("\n[1] عدد الأسئلة والعلامات");
ok(qs.length === 8, `عدد الأسئلة الرئيسية = ${qs.length} (المطلوب 8)`);
ok(TOTAL_MARKS === 100, `مجموع العلامات = ${TOTAL_MARKS} (المطلوب 100)`);

console.log("\n[2] الفروع: كل سؤال بثلاثة فروع أ، ب، ج");
let allThree = true;
let branchSumOk = true;
for (const q of qs) {
  if (q.branches.length !== 3) allThree = false;
  const keys = q.branches.map((b) => b.key).join(",");
  if (keys !== "a,b,c") allThree = false;
  const letters = q.branches.map((b) => BRANCH_LETTER[b.key]).join("");
  if (letters !== "أبج") allThree = false;
  const sum = q.branches.reduce((s, b) => s + b.marks, 0);
  if (sum !== q.marks) {
    branchSumOk = false;
    console.log(`       ${q.id}: فروع=${sum} لكن السؤال=${q.marks}`);
  }
}
ok(allThree, "كل سؤال يتكوّن بالضبط من ثلاثة فروع موسومة أ، ب، ج");
ok(branchSumOk, "مجموع علامات الفروع = علامة السؤال في كل سؤال");
const totalBranches = qs.reduce((n, q) => n + q.branches.length, 0);
ok(totalBranches === 24, `عدد الفروع الكلي = ${totalBranches} (8 × 3)`);

console.log("\n[3] خلط الترتيب");
ok(new Set(DISPLAY_ORDER).size === 8, "لا تكرار في الترتيب");
ok(DISPLAY_ORDER.every((id) => !!QUESTIONS[id]), "كل معرّف في الترتيب موجود فعلاً");
const irabPos = DISPLAY_ORDER.map((id, i) => (QUESTIONS[id].kind === "irab" ? i : -1)).filter((i) => i >= 0);
ok(irabPos.length === 2, `عدد أسئلة الإعراب = ${irabPos.length}`);
ok(Math.abs(irabPos[0] - irabPos[1]) > 1, `أسئلة الإعراب في المواقع ${irabPos.map((i) => i + 1).join(" و")} وغير متجاورين`);
const lessons = DISPLAY_ORDER.map((id) => QUESTIONS[id].source.lesson);
const firstLesson = lessons[0];
let run = 1;
for (let i = 1; i < lessons.length; i++) if (lessons[i] === firstLesson) run++;
ok(run < 8, `لا تُجمع أسئلة الدرس الأول كلها معاً (أطول تتابع = ${run})`);
const spellIds = ["q-hamza-fix", "q-classify", "q-hamza-fill"];
const seq = DISPLAY_ORDER.map((id) => (spellIds.includes(id) ? "إملاء" : "قواعد/إعراب"));
ok(seq.includes("إملاء") && seq.includes("قواعد/إعراب"), "الفئتان ممثلتان");
console.log("     الترتيب: " + DISPLAY_ORDER.join(" , "));
console.log("     النوع  : " + qs.map((q) => q.kind).join(" , "));
console.log("     القسم  : " + seq.join(" , "));

console.log("\n[4] التنويع في أنواع الأسئلة");
ok(new Set(qs.map((q) => q.kind)).size >= 5, `عدد أنواع الأسئلة المختلفة = ${new Set(qs.map((q) => q.kind)).size}`);
const allChoiceKeys = qs.every((q) =>
  q.branches.every((b) => (b.choices ?? []).every((c) => /^[A-D]$/.test(c.key)))
);
ok(allChoiceKeys, "حروف خيارات الاختيار من متعدد A,B,C,D حصراً");
ok(qs.some((q) => q.kind === "mcq"), "يوجد اختيار من متعدد");

console.log("\n[5] الإعراب — البنية والإعراب النموذجي");
const irab1 = QUESTIONS["q-irab-1"];
const irab2 = QUESTIONS["q-irab-2"];
ok(irab1.kind === "irab" && irab2.kind === "irab", "كلا السؤالين من نوع إعراب");
ok(irab1.sentence === "صنعَ العمّالُ مركباً.", `جملة السؤال الأول: ${irab1.sentence}`);
const w1 = irab1.branches.flatMap((b) => b.irabWords ?? []).map((w) => w.word);
ok(w1.join(" ") === "صنعَ العمّالُ مركباً", "ثلاث كلمات: فعل، فاعل، مفعول به");
const m1 = irab1.branches.flatMap((b) => b.irabWords ?? []).map((w) => w.model).join(" | ");
ok(m1.includes("فعل ماضٍ مبني على الفتح"), "«صنعَ»: فعل ماضٍ مبني على الفتح");
ok(m1.includes("فاعل مرفوع") && m1.includes("الضمة"), "«العمّالُ»: فاعل مرفوع بالضمة الظاهرة");
ok(m1.includes("مفعول به منصوب") && m1.includes("الفتحة"), "«مركباً»: مفعول به منصوب بالفتحة");

ok(irab2.sentence === "سارَ الصيادُ إلى شاطئِ البحرِ.", `جملة السؤال الثاني: ${irab2.sentence}`);
const w2 = irab2.branches.flatMap((b) => b.irabWords ?? []).map((w) => w.word);
ok(w2.join(" ") === "سارَ الصيادُ إلى شاطئِ البحرِ", "كل الكلمات الخمس مطلوبة");
ok(irab2.branches.length === 3, "سؤال الإعراب الثاني مقسّم إلى ثلاثة فروع");
const flat2 = irab2.branches.flatMap((b) => b.irabWords ?? []);
ok(flat2.length === 5, `عدد الكلمات المطلوبة إعرابها = ${flat2.length}`);
const m2 = flat2.map((w) => w.model);
ok(m2[0].includes("فعل ماضٍ مبني على الفتح"), "سارَ: فعل ماضٍ مبني على الفتح");
ok(m2[1].includes("فاعل مرفوع") && m2[1].includes("الضمة"), "الصيادُ: فاعل مرفوع بالضمة");
ok(m2[2].includes("حرف جر"), "إلى: حرف جر");
ok(m2[3].includes("اسم مجرور") && m2[3].includes("إلى") && m2[3].includes("الكسرة") && m2[3].includes("مضاف"), "شاطئِ: اسم مجرور بـ«إلى» بالكسرة وهو مضاف");
ok(m2[4].includes("مضاف إليه") && m2[4].includes("مجرور") && m2[4].includes("الكسرة"), "البحرِ: مضاف إليه مجرور بالكسرة");
ok(irab2.branches.some((b) => (b.irabWords ?? []).some((w) => w.word === "إلى")), "حرف الجر موجود كفرع مستقل");
ok(irab2.branches.some((b) => (b.irabWords ?? []).some((w) => w.word === "البحرِ")), "المضاف إليه موجود");

console.log("\n[6] صحة الإجابات النموذجية");
const t = QUESTIONS["q-type"].branches;
ok(t.map((b) => `${b.sentence}=${b.answer}`).join(" , ") ===
  "التعاونُ قوةٌ.=اسمية , فاضَ الماءُ على الشاطئِ.=فعلية , الزورقُ يتحرّكُ في الماءِ.=اسمية",
  "نوع الجملة صحيح مع الفخّ «الزورقُ يتحرّكُ»");
const mcq = QUESTIONS["q-hamza-fix"].branches;
ok(mcq[0].correct === "C", "الفرع (أ): الكلمة الخاطئة = C");
ok(mcq.map((b) => b.correct).join("") === "CBD", "حروف الإجابة الصحيحة في الفروع الثلاثة = C, B, D");
ok(mcq[0].choices?.find((c) => c.key === "C")?.text === "احسانٌ", "الخيار C هو «احسانٌ»");
ok(mcq[1].correct === "B" && mcq[1].choices?.find((c) => c.key === "B")?.text === "استعملَ", "الفرع (ب): همزة الوصل = B «استعملَ»");
ok(mcq[2].correct === "D" && mcq[2].choices?.find((c) => c.key === "D")?.text === "إلى", "الفرع (ج): همزة القطع = D «إلى»");
ok(new Set(mcq.map((b) => b.correct)).size === 3, "حروف الإجابة الصحيحة متعدّدة لا مكرّرة");

const cls = QUESTIONS["q-classify"].branches;
ok(cls.map((b) => `${b.word}=${b.answer}`).join(", ") === "إكرامٌ=قطع, انطلاقٌ=وصل, أحمدُ=قطع", "تصنيف الهمزات صحيح");

const fl = QUESTIONS["q-masdar"].branches;
ok(fl.map((b) => `${b.before}→${b.accept?.[0]}`).join(", ") === "أسهمَ→إسهام, أخبرَ→إخبار, قرأَ→قراءة", "المصادر صحيحة");

const hf = QUESTIONS["q-hamza-fill"].branches;
ok(hf.length === 3 && hf.every((b) => (b.accept ?? []).length > 0), "ثلاث جمل إكمال وكل فرع له إجابة مقبولة");

const tf = QUESTIONS["q-sentence-rules"].branches;
ok(tf.length === 3, "ثلاث عبارات صح/خطأ");
ok(tf.filter((b) => b.isTrue).length === 1, "عبارة واحدة صحيحة وعبارتان خاطئتان");
ok(tf.every((b) => (b.isTrue ? true : !!b.corrections?.some((c) => c.key === b.correctCorrection))), "لكل عبارة خاطئة تصحيح صحيح محدد");
ok(tf.reduce((s, b) => s + b.marks, 0) === 12, "مجموع علامات الفروع الثلاثة = 12");
ok(tf.every((b) => (b.verdictMarks ?? 0) + (b.correctionMarks ?? 0) === b.marks), "تفصيل علامة الصواب والتصحيح = علامة الفرع");

console.log("\n[7] منع التعبير الكتابي");
const banned = /فقرة|اكتب سطرين|أكتب فقرة|قصة|حوار|أعد صياغة|أعد كتابة|اكتب جمل|أنشئ ثلاث جمل|أركّب جملة/;
ok(qs.every((q) => !banned.test(q.instruction) && !q.branches.some((b) => banned.test(b.stem ?? "") || banned.test(b.text ?? "") || banned.test(b.sentence ?? ""))),
  "لا يوجد أي طلب لتعبير كتابي");

console.log("\n[8] عدم كشف المصدر للطالبة");
ok(qs.every((q) =>
  !/الدرس\s+(الأول|الثاني)|السمكة الذهبية|بالرأي والرأي الآخر/.test(q.instruction) &&
  !q.branches.some((b) => /الدرس\s+(الأول|الثاني)|السمكة الذهبية|بالرأي/.test((b.stem ?? "") + (b.text ?? "") + (b.sentence ?? "")))
), "لا يظهر اسم الدرس أو رقم الدرس في نص السؤال");
ok(qs.every((q) => !/الدرس|الوحدة|الفصل/.test(kindLabel(q.kind))), "عناوين الأنواع محايدة");

console.log("\n[9] لا حقول بيانات إضافية ولا مؤقت");
import { readFileSync } from "node:fs";
const files = [
  "src/App.tsx", "src/data/questions.ts", "src/components/QuizScreen.tsx",
  "src/components/ResultsScreen.tsx", "src/components/StartScreen.tsx",
  "src/components/TeacherArea.tsx", "src/lib/report.ts",
];
for (const f of files) {
  const txt = readFileSync(f, "utf8");
  ok(!/شعبة/.test(txt), `${f}: لا يحتوي «شعبة»`);
}
const uiFiles = files.filter((f) => f !== "src/lib/report.ts");
ok(!uiFiles.some((f) => /setTimeout|Date\.now|new Date|setInterval|countdown|timer|stopwatch|المؤقت/.test(readFileSync(f, "utf8"))), "لا مؤقت ولا بيانات زمنية في واجهة الطالبة");
ok(!/toLocaleTimeString|toLocaleDateString|elapsed|remaining|duration/.test(readFileSync("src/lib/report.ts", "utf8")), "التقرير لا يحتوي أي بيانات زمنية");

console.log("\n[10] التصحيح: إجابة كاملة = 100%");
const perfect: Record<string, any> = {
  "q-type": { a: "اسمية", b: "فعلية", c: "اسمية" },
  "q-hamza-fix": { a: "C", b: "B", c: "D" },
  "q-irab-1": {
    "صنعَ": "فعل ماضٍ مبني على الفتح.",
    "العمّالُ": "فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره.",
    "مركباً": "مفعول به منصوب وعلامته الفتحة الظاهرة على آخره.",
  },
  "q-classify": { a: "قطع", b: "وصل", c: "قطع" },
  "q-masdar": { a: "إسهام", b: "إخبار", c: "قراءة" },
  "q-irab-2": {
    "سارَ": "فعل ماضٍ مبني على الفتح.",
    "الصيادُ": "فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره.",
    "إلى": "حرف جر.",
    "شاطئِ": "اسم مجرور بـ«إلى» وعلامة جره الكسرة الظاهرة، وهو مضاف.",
    "البحرِ": "مضاف إليه مجرور وعلامة جره الكسرة الظاهرة على آخره.",
  },
  "q-hamza-fill": { a: "أقبلَ", b: "أخذَ", c: "إرادةٍ" },
  "q-sentence-rules": {
    a: { verdict: "خطأ", correction: "B" },
    b: { verdict: "خطأ", correction: "A" },
    c: { verdict: "صحيح" },
  },
};
const full = gradeTest(qs, perfect);
ok(full.total === 100, `العلامة الكاملة = ${full.total} (المطلوب 100)`);
ok(full.percent === 100, `النسبة = ${full.percent}%`);
ok(full.skippedQuestions === 0, `الأسئلة غير المجابة = ${full.skippedQuestions}`);
ok(full.totalBranches === 24, `مجموع الفروع = ${full.totalBranches}`);
ok(full.correctBranches === 24 && full.wrongBranches === 0 && full.skippedBranches === 0,
  `صحيحة=${full.correctBranches} خاطئة=${full.wrongBranches} غير مجاب=${full.skippedBranches}`);

console.log("\n[11] التصحيح الجزئي في الإعراب");
const p1 = gradeQuestion(irab1, {
  "صنعَ": "فعل ماضٍ مبني على الفتح.",
  "العمّالُ": "مبتدأ مرفوع بالضمة",
  "مركباً": "",
});
ok(p1.earned === 5, `الفرع (أ) وحده صحيح = ${p1.earned} من 15`);
ok(p1.branches[1].earned === 0, "تسمية الفاعل «مبتدأ» لا تمنح علامة");
const p2 = gradeQuestion(irab2, {
  "سارَ": "فعل ماضٍ",
  "الصيادُ": "فاعل",
  "إلى": "حرف جر",
  "شاطئِ": "اسم مجرور بالكسرة وهو مضاف",
  "البحرِ": "مبتدأ",
});
ok(p2.earned > 8 && p2.earned < 16, `إعراب ثانٍ جزئي = ${p2.earned} من 16`);
ok(p2.branches[0].earned === 2.5, `الفرع (أ) جزئي = ${p2.branches[0].earned} من 6 (كلمة صحيحة ونصف)`);
ok(p2.branches[2].words?.every((w) => w.word !== "البحرِ" || w.earned === 0), "«البحرِ» بلا علامة لأنها حُرّفت");
const p2full = gradeQuestion(irab2, perfect["q-irab-2"]);
ok(p2full.branches[0].earned === 6 && p2full.branches[1].earned === 4 && p2full.branches[2].earned === 6,
  `عند الإجابة الصحيحة: أ=6، ب=4، ج=6 من 16`);
ok(p2full.branches[0].words?.every((w) => w.earned === w.marks) === true,
  "لكل كلمة من الفرع (أ) علامة مستقلة كاملة (3 + 3)");

console.log("\n[12] إجابة فارغة وإجابة خاطئة");
const empty = gradeTest(qs, {});
ok(empty.total === 0, `العلامة = ${empty.total}`);
ok(empty.skippedQuestions === 8, `غير المجاب = ${empty.skippedQuestions} من 8`);
ok(empty.skippedBranches === 24, `الفروع غير المجابة = ${empty.skippedBranches} من 24`);
ok(qs.every((q) => !isAnswered(q, {})), "لا يُعد أي سؤال مقابلاً بلا إجابة");

const wrong = gradeTest(qs, {
  "q-type": { a: "فعلية", b: "اسمية", c: "فعلية" },
  "q-hamza-fix": { a: "A", b: "A", c: "A" },
  "q-classify": { a: "وصل", b: "قطع", c: "وصل" },
});
ok(wrong.total === 0, `العلامة = ${wrong.total}`);
ok(wrong.wrongBranches === 9, `الإجابات الخاطئة = ${wrong.wrongBranches} (3 جمل + 3 خيارات + 3 كلمات)`);

console.log("\n[13] التطبيع العربي");
ok(normalize("إرادةٍ") === normalize("اراده"), "الهمزة والتاء والتشكيل تُطبَّع");
ok(normalize("مفعولٌ به") === normalize("مفعولبه"), "المسافات والتشكيل تُزال");

console.log("\n[14] عناوين الفروع والإعراب");
ok(qs.every((q) => q.branches.every((b) => branchLabel(b).length > 0)), "لكل فرع عنوان معروض");
ok(qs.every((q) => q.branches.every((b) => branchModel(b).length > 0)), "لكل فرع إجابة نموذجية");

console.log("\n" + (fails === 0 ? "✔ كل الفحوص ناجحة" : `✘ عدد الفشل: ${fails}`));
process.exit(fails === 0 ? 0 : 1);
