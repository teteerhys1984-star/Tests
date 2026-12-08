import { writeFileSync } from "node:fs";
import { orderedQuestions } from "../src/data/questions";
import { gradeTest } from "../src/lib/grade";
import { buildReport, safeFileName } from "../src/lib/report";

/* ---- localStorage وهمي لاختبار الحفظ والاستعادة ---- */
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
};

const { loadAttempt, saveAttempt, validOrder, saveRecord, loadRecords, nextRecordId } =
  require("../src/lib/storage");

let fails = 0;
const ok = (c: boolean, m: string) => {
  console.log((c ? "  ok  : " : "  FAIL: ") + m);
  if (!c) fails++;
};

const qs = orderedQuestions();
const answers: Record<string, any> = {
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

console.log("\n[A] الحفظ والاستعادة");
saveAttempt({
  v: 1,
  name: "ريما",
  order: qs.map((q) => q.id),
  answers: { "q-type": { a: "اسمية" }, "q-hamza-fix": { a: "B" } },
  current: 4,
  submitted: false,
});
const back = loadAttempt();
ok(!!back, "المحاولة تُستعاد بعد التحديث");
ok(back?.name === "ريما", `الاسم محفوظ: ${back?.name}`);
ok(back?.current === 4, `موضع السؤال محفوظ: ${back?.current}`);
ok(JSON.stringify(back?.order) === JSON.stringify(qs.map((q) => q.id)), "ترتيب الأسئلة نفسه بعد الاستعادة");
ok(back?.answers?.["q-hamza-fix"]?.a === "B", "إجابة فرع (ب) محفوظة قبل التسليم");
ok(JSON.stringify(validOrder(["a", "b"])) === JSON.stringify(qs.map((q) => q.id)), "ترتيب غير صالح يُستبدل بالترتيب الأصلي");

console.log("\n[B] سجلات المعلم");
const id1 = nextRecordId();
saveRecord({ id: id1, name: "ريما", order: qs.map((q) => q.id), answers, total: 100, marks: 100, percent: 100 });
const id2 = nextRecordId();
saveRecord({ id: id2, name: "لمى", order: qs.map((q) => q.id), answers: {}, total: 0, marks: 100, percent: 0 });
ok(id1 !== id2, `معرّفات مميزة: ${id1} و${id2}`);
ok(loadRecords().length === 2, `عدد السجلات = ${loadRecords().length}`);
saveRecord({ id: id1, name: "ريما", order: qs.map((q) => q.id), answers, total: 95, marks: 100, percent: 95 });
ok(loadRecords().length === 2, "إعادة تسجيل نفس المحاولة لا يكرّرها");

console.log("\n[C] تقرير TXT");
const result = gradeTest(qs, answers);
const report = buildReport({
  name: "ريما",
  order: qs.map((q) => q.id),
  questions: qs,
  answers,
  result,
});
writeFileSync("/tmp/report.txt", "\uFEFF" + report, "utf8");
ok(report.includes("اسم الطالبة: " + "ريما"), "اسم الطالبة في التقرير");
ok(report.includes(`العلامة النهائية: ${result.total} من ${result.marks}`), "العلامة في التقرير");
ok(report.includes(`${result.percent}%`), "النسبة في التقرير");
ok(report.includes("عدد الفروع الصحيحة"), "عدّاد الفروع الصحيحة");
ok(report.includes("الفرع (أ)") && report.includes("الفرع (ب)") && report.includes("الفرع (ج)"), "الفروع الثلاثة موسومة أ، ب، ج");
ok(report.includes("إجابة الطالبة") && report.includes("الإجابة النموذجية"), "إجابة الطالبة والإجابة النموذجية");
ok(report.includes("العلامات الجزئية") || report.includes("علامات الكلمات"), "العلامات الجزئية لكل كلمة");
ok(report.includes("الإعراب النموذجي الكامل للجملة"), "الإعراب النموذجي الكامل");
ok(report.includes("فعل ماضٍ مبني على الفتح"), "إعراب «صنعَ»");
ok(report.includes("مضاف إليه مجرور"), "إعراب «البحرِ»");
ok(report.includes("التوضيح"), "التوضيحات في التقرير");
ok(!/شعبة|الوقت المستغرق|المدة|دقيقة|ثانية|الساعة|تاريخ|وقت الإجابة/.test(report), "لا حقول إضافية ولا بيانات زمنية عن الاختبار");
ok(!/الدرس الأول|الدرس الثاني/.test(report), "لا يكشف التقرير مصدر السؤال");
ok(safeFileName("ريم").endsWith(".txt"), `اسم الملف: ${safeFileName("ريم")}`);
const lines = report.split("\n");
ok(lines.length > 90, `عدد أسطر التقرير = ${lines.length}`);
const branchLines = lines.filter((l) => /^  الفرع \([أبج]\)/.test(l));
ok(branchLines.length === 24, `عدد أسطر الفروع في التقرير = ${branchLines.length} (المطلوب 24)`);

console.log("\n--- عيّنة من التقرير (أول 40 سطراً) ---");
console.log(lines.slice(0, 40).join("\n"));

console.log("\n" + (fails === 0 ? "✔ كل فحوص التقرير والحفظ ناجحة" : `✘ فشل: ${fails}`));
process.exit(fails ? 1 : 0);
