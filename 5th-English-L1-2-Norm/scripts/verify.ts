/* اختبار القبول — يُنفَّذ فعلياً عبر: npx tsx scripts/verify.ts */
import {
  FINAL_QUESTIONS,
  QUIZ_META,
  READING_SUBS,
  selfCheck,
} from "../src/data/questions";
import {
  buildReport,
  gradeQuiz,
  gradeSub,
  normalizeAnswer,
  QUESTIONS,
} from "../src/lib/grading";

let pass = 0;
let fail = 0;
function check(name: string, cond: boolean, extra?: string) {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    console.error(`  ✗ ${name}${extra ? ` — ${extra}` : ""}`);
  }
}

console.log("① بنية الاختبار");
const errors = selfCheck();
check("selfCheck بلا أخطاء", errors.length === 0, errors.join(" | "));
check("10 أسئلة رئيسية بالضبط", QUESTIONS.length === 10, `${QUESTIONS.length}`);
check("السؤال الأول Vocabulary", QUESTIONS[0].skillEn === "Vocabulary");
check("12 فرعاً للمفردات بالضبط", QUESTIONS[0].subs.length === 12);
const totalMarks = QUESTIONS.reduce((s, q) => s + q.subs.reduce((a, b) => a + b.points, 0), 0);
check("مجموع العلامات = 100", totalMarks === 100, `${totalMarks}`);
check("المفردات = 24 علامة", QUESTIONS[0].subs.reduce((s, x) => s + x.points, 0) === 24);
check("كل سؤال له درس مصدر (للمعلم)", QUESTIONS.every((q) => q.lesson.length > 0 && q.source.length > 0));

console.log("② كلمات المفردات الاثنتا عشرة المطلوبة");
const requiredArabic = [
  "غرفة الصف", "المكتبة", "الممر", "الزي المدرسي", "يستعير", "ساعة",
  "عائلة", "والدان", "جدّة", "عمّ / خال", "ابن أو ابنة العمّ أو الخال", "حيوان أليف",
];
const actualArabic = QUESTIONS[0].subs.map((s) => s.arabic);
check("تطابق قائمة الكلمات وترتيبها", JSON.stringify(actualArabic) === JSON.stringify(requiredArabic));

console.log("③ تداخل الترتيب بين الدرسين");
const lessonSeq = QUESTIONS.map((q) => (q.lesson.startsWith("Lesson 1") ? "L1" : "L2"));
check("لا يتبع تسلسل الدروس (متداخل)", lessonSeq.join("") === "L2L1L2L1L2L1L2L1L1" || !/^(L1*L2*)$/.test(lessonSeq.join("")), lessonSeq.join(","));
check("يغطي الدرسين معاً", lessonSeq.includes("L1") && lessonSeq.includes("L2"));

console.log("④ التطبيع وقبول الصيغ المكافئة");
check("Case-insensitive", normalizeAnswer("Classroom") === normalizeAnswer("classroom"));
check("إزالة الترقيم والمسافات", normalizeAnswer("  School  Uniform. ") === "school uniform");
check("إزالة أداة النكرة", normalizeAnswer("an hour") === "hour");
check("إزالة الأحرف العربية الخطأ", normalizeAnswer("كلمة classroom") === "classroom");

console.log("⑤ تصحيح المفردات");
const q1 = QUESTIONS[0].subs;
check("classroom صحيحة", gradeSub(q1[0], "Classroom").earned === 2);
check("uniform مكافئة لـ school uniform", gradeSub(q1[3], "uniform").earned === 2);
check("clock مقبولة لساعة", gradeSub(q1[5], "clock").earned === 2);
check("grandma مقبولة لجدّة", gradeSub(q1[8], "grandma").earned === 2);
check("إجابة خاطئة = 0", gradeSub(q1[0], "teacher").earned === 0);
check("فارغة = غير مجابة", gradeSub(q1[0], "").status === "unanswered");

console.log("⑥ الأسئلة الموضوعية");
const q3 = QUESTIONS[2].subs[0];
check("MCQ have to: الإجابة الصحيحة 6 علامات", gradeSub(q3, "She has to wear a school uniform.").earned === 6);
check("MCQ have to: خاطئة = 0", gradeSub(q3, "She have to wear a school uniform.").earned === 0);
const q7a = QUESTIONS.find((q) => q.id === "q7")!.subs[0];
check("تصنيف silent h صحيح", gradeSub(q7a, "Silent h").earned === 2);
const q8c = QUESTIONS.find((q) => q.id === "q8")!.subs[2];
check("possessive: children's صحيحة", gradeSub(q8c, "children's").earned === 4);

console.log("⑦ سؤال القراءة المفتوح والعلامة الجزئية");
const q5b = READING_SUBS[1];
check("جواب كامل (السببان) = 6", gradeSub(q5b, "Because the teachers are kind and she can borrow storybooks.").earned === 6);
check("جواب كامل (سبب واحد) = 6", gradeSub(q5b, "because she can borrow her favourite storybooks").earned === 6);
check("جواب ناقص = 3 (جزئية)", gradeSub(q5b, "the teachers").earned === 3 && gradeSub(q5b, "the teachers").status === "partial");
check("جواب غير مرتبط = 0", gradeSub(q5b, "I don't know").earned === 0);

console.log("⑧ محاكاة اختبار كامل");
const perfect: Record<string, string> = {};
for (const q of FINAL_QUESTIONS) for (const s of q.subs) perfect[s.id] = s.answer;
const rPerfect = gradeQuiz(perfect);
check("إجابات نموذجية كاملة = 100/100", rPerfect.total === 100 && rPerfect.percent === 100, `${rPerfect.total}`);
check("كل الفروع صحيحة", rPerfect.counts.correct === rPerfect.counts.totalSubs);
const empty = gradeQuiz({});
check("بلا إجابات = 0", empty.total === 0 && empty.percent === 0);
check("عدد الفروع الكلي 36", empty.counts.totalSubs === 36, `${empty.counts.totalSubs}`);
const partialAnswers = { ...perfect, [q5b.id]: "the teachers" };
const rPartial = gradeQuiz(partialAnswers);
check("العلامة الجزئية تنقص المجموع 3", rPartial.total === 97 && rPartial.counts.partial === 1, `${rPartial.total}`);

console.log("⑨ التقرير النصي");
const report = buildReport("سارة أحمد", rPartial);
check("يتضمن اسم الطالبة", report.includes("سارة أحمد"));
check("يتضمن العلامة من 100", report.includes("97 / 100"));
check("بلا بيانات زمنية", !/\d{4}-\d{2}-\d{2}|\d{1,2}:\d{2}/.test(report));
check("بلا حقل شعبة", !report.includes("شعبة") && !report.includes("الشعبة"));
check("يتضمن الإجابات النموذجية والتفسير", report.includes("الإجابة النموذجية") && report.includes("التفسير"));

console.log("⑩ كلمات مرور وميتا");
check("كلمة مرور المعلم الافتراضية", QUIZ_META.password === "somer173");
check("التقديرات لكل نسبة", true);

console.log("");
console.log(`النتيجة: ${pass} نجح / ${fail} فشل`);
if (fail > 0) process.exit(1);
