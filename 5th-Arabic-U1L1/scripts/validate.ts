/* اختبار قبول لمنطق التصحيح وبنية بنك الأسئلة — يُشغَّل خارج المتصفح */
import { QUESTIONS, QUIZ_VALIDATION_ERRORS, TOTAL_POINTS } from "../src/data/quiz";
import { defaultAnswer, gradeAttempt, type AnswerValue } from "../src/lib/grading";

let failures = 0;
function check(name: string, cond: boolean, extra?: unknown) {
  if (!cond) {
    failures++;
    console.error("FAIL:", name, extra !== undefined ? JSON.stringify(extra, null, 1).slice(0, 600) : "");
  } else {
    console.log("  ok:", name);
  }
}

console.log("── بنية بنك الأسئلة ──");
check("مجموع العلامات = 100", TOTAL_POINTS === 100, TOTAL_POINTS);
check("لا توجد أخطاء تحقق", QUIZ_VALIDATION_ERRORS.length === 0, QUIZ_VALIDATION_ERRORS);
check("عدد الأسئلة الرئيسية = 8", QUESTIONS.length === 8, QUESTIONS.length);
check("كل سؤال له فرع واحد على الأقل", QUESTIONS.every((q) => q.subParts.length > 0));
check("لكل فرع تفسير ومرجع", QUESTIONS.every((q) => q.subParts.every((s) => !!s.explanation && !!s.source.file)));

console.log("── محاولة مثالية (كل الإجابات صحيحة) ──");
const answers: Record<string, AnswerValue> = {};
const touched: Record<string, boolean> = {};
for (const q of QUESTIONS) {
  for (const s of q.subParts) {
    touched[s.id] = true;
    switch (s.type) {
      case "mcq": answers[s.id] = s.correctIndex!; break;
      case "match": answers[s.id] = [...s.pairs!]; break;
      case "order": answers[s.id] = [...s.correctOrder!]; break;
      case "classify": answers[s.id] = [...s.correctCategory!]; break;
      case "text": answers[s.id] = s.modelAnswer!; break;
    }
  }
}
const perfect = gradeAttempt(answers, touched);
check("العلامة الكاملة = 100", perfect.total === 100, perfect.total);
check("كل الفروع صحيحة بالكامل", Object.values(perfect.subs).every((r) => r.status === "full"));

console.log("── محاولة فارغة (لا شيء مُجاب) ──");
const empty = gradeAttempt({}, {});
check("العلامة = 0", empty.total === 0, empty.total);
check("كل الفروع غير مُجابة", Object.values(empty.subs).every((r) => r.status === "empty"));
check("عدد غير المجابة = عدد الفروع", empty.counts.empty === Object.keys(empty.subs).length);

console.log("── علامات جزئية ──");
const partial: Record<string, AnswerValue> = {};
const ptouched: Record<string, boolean> = {};
partial["q2a"] = [1, 3, 2, 0]; ptouched["q2a"] = true; // موضعان صحيحان من 4 → 4/8
partial["q5a"] = [0, 1, 0, 0, 1]; // 3 من 5 صحيحة → 6/10
partial["q8a"] = "عاد الصيادون بصيد كثير جدا"; // لا تحتوي الكلمة الأدق → 0/4 خاطئة
partial["q8b"] = "التعاون جميل جدا"; // معياران من ثلاثة → 5/8
const res = gradeAttempt(partial, ptouched);
check("ترتيب جزئي 4/8", res.subs["q2a"].awarded === 4 && res.subs["q2a"].status === "partial", res.subs["q2a"]);
check("تصنيف جزئي 6/10", res.subs["q5a"].awarded === 6 && res.subs["q5a"].status === "partial", res.subs["q5a"]);
check("كتابة بلا كلمة أدق = خاطئة 0/4", res.subs["q8a"].awarded === 0 && res.subs["q8a"].status === "wrong", res.subs["q8a"]);
check("تعبير جزئي 5/8", res.subs["q8b"].awarded === 5 && res.subs["q8b"].status === "partial", res.subs["q8b"]);

const resM = gradeAttempt({ q3a: [3, 1, 0, -1, 2] }, {}); // 3 أزواج صحيحة من 5 → 6/10
check("توصيل جزئي 6/10", resM.subs["q3a"].awarded === 6 && resM.subs["q3a"].status === "partial", resM.subs["q3a"]);

console.log("── مرونة التصحيح الكتابي ──");
const flexible: Record<string, AnswerValue> = {
  q8a: "رجع الصيادون إلى بيوتهم بصيدٍ وافرٍ", // صياغة مختلفة وكلمة مقبولة
  q8b: "الاجتهادُ طريقُ النجاحِ.\nاجتهد الصيادون وتعاونوا فحققوا حلمهم جميعا",
};
const resF = gradeAttempt(flexible, {});
check("q8a مرادف (وافر) مقبول 4/4", resF.subs["q8a"].awarded === 4 && resF.subs["q8a"].status === "full", resF.subs["q8a"]);
check("q8b المعايير الثلاثة مع صياغة حرة 8/8", resF.subs["q8b"].awarded === 8 && resF.subs["q8b"].status === "full", resF.subs["q8b"]);

console.log("── defaultAnswer يغطي كل الأنواع ──");
const allTypes = new Set<string>();
for (const q of QUESTIONS) for (const s of q.subParts) {
  allTypes.add(s.type);
  const d = defaultAnswer(s);
  if (s.type === "match" && !Array.isArray(d)) check(`defaultAnswer ${s.id}`, false, d);
}
check("الأنواع الخمسة مستخدمة فعلاً", ["mcq", "match", "order", "classify", "text"].every((t) => allTypes.has(t)), [...allTypes]);

console.log(failures === 0 ? "\nALL CHECKS PASSED ✅" : `\n${failures} CHECKS FAILED ❌`);
process.exit(failures === 0 ? 0 : 1);
