import { renderToString } from "react-dom/server";
import { createElement } from "react";

/* بيئة وهمية للاختبار */
const store = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
};
(globalThis as any).window = globalThis;
(globalThis as any).scrollTo = () => {};
(globalThis as any).print = () => {};

const { orderedQuestions } = require("../src/data/questions");
const { gradeTest } = require("../src/lib/grade");
const { default: StartScreen } = require("../src/components/StartScreen");
const { default: QuizScreen } = require("../src/components/QuizScreen");
const { default: ResultsScreen } = require("../src/components/ResultsScreen");
const { default: TeacherArea } = require("../src/components/TeacherArea");
const { default: ContactBar } = require("../src/components/ContactBar");
const { default: App } = require("../src/App");

let fails = 0;
const ok = (c: boolean, m: string) => {
  console.log((c ? "  ok  : " : "  FAIL: ") + m);
  if (!c) fails++;
};
const has = (html: string, needle: string, label: string) => ok(html.includes(needle), label);

console.log("\n[عرض] شاشة البداية");
const start = renderToString(
  createElement(StartScreen, {
    name: "", onName: () => {}, onStart: () => {}, onResume: null,
    muted: false, onToggleMute: () => {}, onOpenTeacher: () => {},
  })
);
has(start, "اختبار اللغة العربية", "عنوان الاختبار ظاهر");
has(start, "الصف الخامس", "الصف ظاهر");
has(start, "اسم الطالبة", "حقل الاسم فقط");
has(start, "ابدئي الاختبار", "زر البداية");
ok(!start.includes("شعبة"), "لا حقل شعبة");
ok(!/رقم الطالبة|البريد|هاتف/.test(start), "لا معلومات شخصية");

console.log("\n[عرض] شاشة الأسئلة — الفروع الثلاثة");
const qs = orderedQuestions();
const quiz = renderToString(
  createElement(QuizScreen, {
    studentName: "ريما", questions: qs, answers: {}, current: 0,
    onCurrent: () => {}, onAnswer: () => {}, onSubmit: () => {},
    muted: false, onToggleMute: () => {},
  })
);
has(quiz, "تسليم الاختبار", "زر التسليم بالنص الحرفي");
has(quiz, "اختبار اللغة العربية – الصف الخامس", "العنوان في الشريط");
has(quiz, "ثلاثة فروع", "ذكر عدد الفروع");
ok(!quiz.includes("الدرس الأول") && !quiz.includes("الدرس الثاني"), "لا يكشف رقم الدرس");
ok(!quiz.includes("السمكة الذهبية") && !quiz.includes("بالرأي والرأي الآخر"), "لا يكشف اسم الدرس");
ok(!/الصحيح هو|إجابة صحيحة|تمّت الإجابة/.test(quiz), "لا تلميحات ولا تصحيح قبل التسليم");
ok(!/timer|المتبقي/.test(quiz), "لا مؤقت");

console.log("\n[عرض] شاشة الأسئلة — كل المواقع بثلاثة فروع");
for (let i = 0; i < qs.length; i++) {
  const h = renderToString(
    createElement(QuizScreen, {
      studentName: "ريما", questions: qs, answers: {}, current: i,
      onCurrent: () => {}, onAnswer: () => {}, onSubmit: () => {},
      muted: true, onToggleMute: () => {},
    })
  );
  const letters = ["أ", "ب", "ج"].every((L) => h.includes(">" + L + "<"));
  ok(h.includes("تسليم الاختبار") && letters && h.length > 5000,
    `الموقع ${i + 1}: يُعرض ويحوي الفروع أ، ب، ج`);
}

console.log("\n[عرض] سؤالا الإعراب");
const irabHtml = [2, 5]
  .map((i) =>
    renderToString(
      createElement(QuizScreen, {
        studentName: "ريما", questions: qs, answers: {}, current: i,
        onCurrent: () => {}, onAnswer: () => {}, onSubmit: () => {},
        muted: false, onToggleMute: () => {},
      })
    )
  )
  .join("\n---\n");
has(irabHtml, "صنعَ العمّالُ مركباً.", "جملة الإعراب الأولى معروضة");
has(irabHtml, "سارَ الصيادُ إلى شاطئِ البحرِ.", "جملة الإعراب الثانية معروضة");
ok((irabHtml.match(/placeholder="إعراب الكلمة…"/g) || []).length === 8, "ثمانية حقول إعراب (3 + 5)");

console.log("\n[عرض] شاشة النتائج");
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
const result = gradeTest(qs, answers);
const res = renderToString(
  createElement(ResultsScreen, {
    name: "ريما", questions: qs, result,
    onDownload: () => {}, onRestart: () => {},
    muted: false, onToggleMute: () => {},
  })
);
has(res, "ريما", "اسم الطالبة");
has(res, "العلامة النهائية", "العلامة");
has(res, "النسبة المئوية", "النسبة");
has(res, "عدد الإجابات الصحيحة", "الصحيحة");
has(res, "عدد الإجابات الخاطئة", "الخاطئة");
has(res, "عدد الأسئلة غير المجابة", "غير المجاب");
has(res, "الإعراب النموذجي", "الإعراب النموذجي");
has(res, "مضاف إليه مجرور", "إعراب المضاف إليه");
has(res, "تنزيل التقرير (TXT)", "زر التنزيل");
has(res, "إجابةكِ", "إجابة الطالبة");
has(res, "الإجابة النموذجية", "الإجابة النموذجية");
has(res, "علامة مستقلة لكل كلمة", "علامة مستقلة لكل كلمة في الإعراب");
ok(["أ", "ب", "ج"].every((L) => res.includes(">" + L + "<")), "الفروع موسومة أ، ب، ج في النتائج");
ok(!res.includes("الدرس الأول") && !res.includes("الدرس الثاني"), "لا يكشف المصدر بعد التسليم");
ok(!/المؤقت|الوقت المستغرق|الدقائق/.test(res), "لا بيانات زمنية");
ok(!res.includes("شعبة"), "لا حقل شعبة");

console.log("\n[عرض] منطقة المعلم");
const gate = renderToString(createElement(TeacherArea, { onExit: () => {} }));
has(gate, "منطقة المعلم", "عنوان المنطقة");
has(gate, "كلمة المرور", "بوابة كلمة المرور");
has(gate, "تنبيه أمني", "تنبيه أن كلمة المرور حاجز واجهة فقط");
ok(!gate.includes("الإجابة النموذجية") && !gate.includes("خريطة المصدر"),
  "لا تظهر الحلول ولا خريطة المصدر قبل إدخال كلمة المرور");

store.set("ar5_teacher_session_v1", "1");
const teacher = renderToString(createElement(TeacherArea, { onExit: () => {} }));
has(teacher, "خريطة المصدر", "خريطة مصدر كل سؤال للمعلم");
has(teacher, "الإجابة النموذجية", "الإجابات النموذجية للمعلم");
has(teacher, "توزيع العلامات", "توزيع العلامات على الفروع");
has(teacher, "محاولات الطالبات", "مراجعة محاولات الطالبات");
has(teacher, "الدرس الأول: السمكة الذهبية", "كشف المصدر في منطقة المعلم فقط");
ok(["أ", "ب", "ج"].every((L) => teacher.includes(">" + L + "<")), "الفروع موسومة أ، ب، ج في منطقة المعلم");
store.delete("ar5_teacher_session_v1");

console.log("\n[عرض] شريط التواصل");
const contact = renderToString(createElement(ContactBar));
has(contact, "المهندس سومر شاهين", "الاسم");
has(contact, "0930215022", "الهاتف");
has(contact, 'href="tel:0930215022"', "رقم الهاتف قابل للنقر");
has(contact, 'href="https://wa.me/963930215022"', "رابط واتساب صحيح");
ok(contact.includes("<svg"), "أيقونة واتساب بصيغة SVG");
ok(!/Arena|arena/.test(contact), "لا ذكر لمنصة Arena");

console.log("\n[عرض] التطبيق كاملاً");
const app = renderToString(createElement(App));
has(app, "اختبار اللغة العربية", "التطبيق يبدأ بشاشة البداية");
has(app, "المهندس سومر شاهين", "شريط التواصل في التطبيق");

console.log("\n" + (fails === 0 ? "✔ كل فحوص العرض ناجحة" : `✘ فشل: ${fails}`));
process.exit(fails ? 1 : 0);
